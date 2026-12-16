// 고요 Worker: POST /api/feedback 만 처리하고, 나머지는 정적 파일(public/)로 넘겨요.

const KINDS = ["새 공간 제안", "불편한 점", "좋았던 점", "기타"];
const LIMIT_PER_MINUTE = 3;
const MAX_BODY_BYTES = 16 * 1024;

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS feedback (
     id INTEGER PRIMARY KEY AUTOINCREMENT,
     created_at TEXT NOT NULL DEFAULT (datetime('now')),
     kind TEXT NOT NULL,
     message TEXT NOT NULL,
     nickname TEXT,
     contact TEXT,
     page TEXT,
     ip_hash TEXT NOT NULL,
     support_amount INTEGER,
     depositor TEXT,
     support_status TEXT DEFAULT 'none'
   )`,
  `CREATE INDEX IF NOT EXISTS feedback_ip_time ON feedback (ip_hash, created_at)`,
];

// 예전에 만들어진 테이블에 없을 수 있는 컬럼들. 없는 것만 ALTER TABLE로 추가해요.
const ADDED_COLUMNS = [
  ["support_amount", "INTEGER"],
  ["depositor", "TEXT"],
  ["support_status", "TEXT DEFAULT 'none'"],
];

const SUPPORT_MIN = 1000;
const SUPPORT_MAX = 1000000;

let schemaReady = false;

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/feedback") {
      if (request.method !== "POST") {
        return json({ ok: false, error: "POST 요청만 받아요." }, 405, { Allow: "POST" });
      }
      try {
        return await handleFeedback(request, env, url);
      } catch (err) {
        console.error("feedback error", err);
        return json({ ok: false, error: "잠시 문제가 생겼어요. 조금 뒤에 다시 보내 주세요." }, 500);
      }
    }

    if (url.pathname.startsWith("/api/")) {
      return json({ ok: false, error: "없는 주소예요." }, 404);
    }

    return env.ASSETS.fetch(request);
  },
};

async function handleFeedback(request, env, url) {
  // 다른 사이트에서 보낸 요청은 막아요.
  const origin = request.headers.get("Origin");
  if (origin) {
    let host = "";
    try { host = new URL(origin).host; } catch {}
    if (host !== url.host) return json({ ok: false, error: "허용되지 않은 요청이에요." }, 403);
  }

  const len = Number(request.headers.get("Content-Length") || 0);
  if (len > MAX_BODY_BYTES) return json({ ok: false, error: "내용이 너무 길어요." }, 413);

  const raw = await request.text();
  if (raw.length > MAX_BODY_BYTES) return json({ ok: false, error: "내용이 너무 길어요." }, 413);

  let body;
  try { body = JSON.parse(raw); } catch { body = null; }
  if (!body || typeof body !== "object") return json({ ok: false, error: "보낸 내용을 읽지 못했어요." }, 400);

  // 숨김 입력칸(honeypot)이 채워져 있으면 봇으로 보고, 저장하지 않고 성공처럼 응답해요.
  if (str(body.website)) return json({ ok: true });

  const kind = str(body.kind);
  const message = str(body.message);
  const nickname = str(body.nickname);
  const contact = str(body.contact);
  const page = str(body.page).slice(0, 200);

  if (!KINDS.includes(kind)) return json({ ok: false, error: "의견 종류를 골라 주세요." }, 400);
  const mlen = chars(message);
  if (mlen < 2) return json({ ok: false, error: "내용을 2자 이상 적어 주세요." }, 400);
  if (mlen > 1000) return json({ ok: false, error: "내용은 1000자까지 적을 수 있어요." }, 400);
  if (chars(nickname) > 20) return json({ ok: false, error: "닉네임은 20자까지예요." }, 400);
  if (chars(contact) > 100) return json({ ok: false, error: "연락처는 100자까지예요." }, 400);

  // 후원과 함께 보낸 의견: 금액과 입금자명을 확인하고 'pending'(입금 확인 대기)으로 저장해요.
  const isSupport = body.support === true;
  let supportAmount = null;
  let depositor = null;
  let supportStatus = "none";
  if (isSupport) {
    supportAmount = body.support_amount;
    if (!Number.isInteger(supportAmount) || supportAmount < SUPPORT_MIN || supportAmount > SUPPORT_MAX) {
      return json({ ok: false, error: "후원 금액은 1,000원부터 1,000,000원까지 적을 수 있어요." }, 400);
    }
    depositor = str(body.depositor);
    if (!depositor) return json({ ok: false, error: "입금자명을 적어 주세요." }, 400);
    if (chars(depositor) > 20) return json({ ok: false, error: "입금자명은 20자까지예요." }, 400);
    supportStatus = "pending";
  }

  await ensureSchema(env.DB);

  // IP 원문은 저장하지 않고 해시만 남겨요.
  const ip = request.headers.get("CF-Connecting-IP") || "unknown";
  const ipHash = await sha256(`${env.IP_SALT || "goyo-feedback"}:${ip}`);

  const recent = await env.DB
    .prepare(`SELECT COUNT(*) AS n FROM feedback WHERE ip_hash = ? AND created_at > datetime('now', '-60 seconds')`)
    .bind(ipHash)
    .first();
  if ((recent?.n ?? 0) >= LIMIT_PER_MINUTE) {
    return json({ ok: false, error: "조금 천천히 보내 주세요. 1분 뒤에 다시 보낼 수 있어요." }, 429, { "Retry-After": "60" });
  }

  await env.DB
    .prepare(
      `INSERT INTO feedback (kind, message, nickname, contact, page, ip_hash, support_amount, depositor, support_status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .bind(kind, message, nickname || null, contact || null, page || null, ipHash, supportAmount, depositor, supportStatus)
    .run();

  return json({ ok: true });
}

async function ensureSchema(db) {
  if (schemaReady) return;
  for (const sql of SCHEMA) await db.prepare(sql).run();

  const { results } = await db.prepare(`PRAGMA table_info(feedback)`).all();
  const have = new Set((results || []).map((c) => c.name));  for (const [name, type] of ADDED_COLUMNS) {
    if (have.has(name)) continue;
    try {
      await db.prepare(`ALTER TABLE feedback ADD COLUMN ${name} ${type}`).run();
    } catch (err) {
      // 다른 요청이 거의 동시에 먼저 추가했다면 그대로 넘어가요.
      if (!/duplicate column/i.test(String(err && err.message))) throw err;
    }
  }
  schemaReady = true;
}

function str(v) {
  return typeof v === "string" ? v.trim() : "";
}

function chars(s) {
  return [...s].length;
}

async function sha256(text) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...headers },
  });
}
