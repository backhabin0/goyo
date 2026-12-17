'use strict';
/* ================= 시대 라디오/전축 =================
   시대마다 직접 지은 곡 5개를 Web Audio 합성으로 연주해요. 실제 노래·가수·방송은 하나도 없어요(제목, 악단, 사연 모두 지어낸 것).
   곡은 제목에서 만든 씨앗으로 멜로디를 지어서, 같은 곡은 언제 들어도 같은 가락이에요.
   곡 사이에는 가끔 진행자 멘트와 청취자 사연이 자막으로 나와요. */
const RADIO={
  joseon:{fx:'live',host:'악공',songs:[
    {t:'청사초롱 굿거리',by:'저잣거리 악공',st:'gutgeori',bpm:66,key:62,sc:'yo',lead:'flute',prog:'0_M 0_M 5_M 0_M 7_M 5_M 0_M 0_M'},
    {t:'연못가 세마치',by:'저잣거리 악공',st:'semachi',bpm:76,key:64,sc:'yo',lead:'pluck',prog:'0_M 0_M 7_M 0_M 5_M 7_M 0_M 0_M'},
    {t:'장터 자진가락',by:'장구잡이와 대금',st:'jajin',bpm:100,key:62,sc:'yo',lead:'flute',prog:'0_M 5_M 0_M 7_M 0_M 5_M 7_M 0_M'},
    {t:'달빛 정자 산조',by:'정자 마루 가야금',st:'sanjo',bpm:58,key:57,sc:'gye',lead:'pluck',prog:'0_m 0_m 5_m 0_m 7_m 5_m 0_m 0_m'},
    {t:'연 날리는 아이',by:'저잣거리 악공',st:'semachi',bpm:88,key:67,sc:'yo',lead:'flute',prog:'0_M 7_M 0_M 5_M 0_M 7_M 5_M 0_M'}],
    talk:['악공이 줄을 고르며 말해요. "다음 가락은 {t}이오."','장구잡이가 이마의 땀을 훔쳐요. "자, 한 가락 더 갑니다!"','구경꾼 하나가 엽전을 던지며 외쳐요. "얼씨구, 좋다!"','대금 부는 이가 숨을 고르고 {t}을(를) 시작해요.'],letters:[]},
  gaehwa:{fx:'gramo',host:'유성기',songs:[
    {t:'전차 종소리 창가',by:'신식 창가 합창단',st:'changga',bpm:100,key:60,sc:'pen',lead:'reed',prog:'0_M 0_M 5_M 0_M 0_M 7_M 7_7 0_M',B:'5_M 0_M 5_M 7_M 0_M 9_m 7_7 0_M'},
    {t:'은행잎 왈츠',by:'양관 현악 사중주',st:'waltz',bpm:138,key:65,sc:'maj',lead:'mbox',prog:'0_M 0_M 7_7 7_7 7_7 7_7 0_M 0_M',B:'5_M 5_M 0_M 0_M 2_m 7_7 0_M 0_M'},
    {t:'시계탑 아래서',by:'양관 현악 사중주',st:'waltz',bpm:126,key:57,sc:'min',lead:'reed',prog:'0_m 0_m 5_m 5_m 7_7 7_7 0_m 0_m',B:'8_M 8_M 3_M 3_M 5_m 7_7 0_m 0_m'},
    {t:'가배 한 잔의 노래',by:'끽다점 풍금',st:'changga',bpm:84,key:62,sc:'maj',lead:'mbox',prog:'0_M 9_m 5_M 7_M 0_M 9_m 2_m 7_7',B:'5_M 0_M 2_m 7_M 5_M 0_M 7_7 0_M'},
    {t:'새 길 행진곡',by:'거리 취주악단',st:'march',bpm:112,key:58,sc:'maj',lead:'brass',prog:'0_M 0_M 7_7 0_M 5_M 0_M 7_7 0_M',B:'7_M 7_M 0_M 0_M 2_7 2_7 7_M 7_7'}],
    talk:['유성기 바늘을 새 음반에 올려요. 지지직… {t}.','음반 가게 주인이 말해요. "이번 음반은 신식 {by} 것이라오."','태엽을 끝까지 감고, 다음 음반 {t}이(가) 돌아가요.'],letters:['끽다점 창가 손님이 청한 곡이에요. "가배 한 잔에 이 노래면 그만이오."','전차 차장이 쉬는 참에 부탁한 음반이에요.']},
  y60:{fx:'am',host:'진행자 고요',show:'골목 라디오 노래 선물',songs:[
    {t:'연탄 한 장의 사랑',by:'골목 사중창단',st:'trot',bpm:124,key:57,sc:'trotm',lead:'reed',prog:'0_m 0_m 5_m 0_m 7_7 7_7 0_m 0_m',B:'5_m 5_m 0_m 0_m 7_7 7_7 0_m 0_m'},
    {t:'빨랫줄 위의 참새',by:'언덕 위 악단',st:'swing',bpm:150,key:60,sc:'maj',lead:'egtr',prog:'0_6 9_m7 2_m7 7_7 0_6 9_m7 2_m7 7_7',B:'5_M 5_m 0_M 9_7 2_m7 7_7 0_6 0_6'},
    {t:'달동네 언덕길',by:'골목 사중창단',st:'trot',bpm:92,key:55,sc:'trotm',lead:'reed',prog:'0_m 5_m 0_m 7_7 0_m 5_m 7_7 0_m'},
    {t:'만화방 아저씨',by:'명랑 소년 합창단',st:'trot',bpm:132,key:62,sc:'trotM',lead:'egtr',prog:'0_M 0_M 7_7 7_7 7_7 7_7 0_M 0_M',B:'5_M 5_M 0_M 0_M 2_7 2_7 7_7 7_7'},
    {t:'전파사 앞 트위스트',by:'언덕 위 악단',st:'twist',bpm:152,key:64,sc:'maj',lead:'organ',prog:'0_M 0_M 5_M 0_M 7_7 5_M 0_M 7_7'}],
    talk:['{show}, 저는 {host}예요. 다음 곡은 {by}의 {t}입니다.','해 질 녘 골목에도 노래 한 자락 보내 드려요. {t}.','라디오 앞에 모여 앉은 동네 분들 반갑습니다. 이어서 {t} 들으시죠.'],
    letters:['청주에 사는 연탄 가게 막내딸이 보낸 엽서입니다. "오늘이 아버지 생신이에요. 노래 한 곡 부탁드려요."','"서울로 올라간 형에게 이 노래를 보냅니다. 형, 밥은 잘 챙겨 먹지?" 시골 동생이 보낸 사연이에요.','"우리 골목에 텔레비전이 처음 들어왔어요. 그래도 저는 라디오가 좋아요." 만화방 단골 학생의 엽서예요.']},
  y70:{fx:'radio',host:'진행자 고요',show:'읍내 다이얼 쇼',songs:[
    {t:'느티나무 정거장',by:'통기타 두 사람',st:'folk',bpm:100,key:62,sc:'maj',lead:'harm',prog:'0_M 7_M 9_m 5_M 0_M 7_M 5_M 7_M',B:'5_M 7_M 4_m 9_m 2_m 7_M 0_M 0_M'},
    {t:'읍내 고고',by:'장날 그룹사운드',st:'gogo',bpm:128,key:57,sc:'min',lead:'organ',prog:'0_m7 0_m7 5_7 5_7 0_m7 0_m7 7_7 7_7'},
    {t:'소나기 지나간 들판',by:'통기타 두 사람',st:'folk',bpm:86,key:57,sc:'min',lead:'harm',prog:'0_m 8_M 3_M 10_M 0_m 8_M 10_M 0_m'},
    {t:'철길 따라 걷는 밤',by:'읍내 포크 동아리',st:'folk',bpm:92,key:64,sc:'maj',lead:'flute',arp:1,prog:'0_M 9_m 5_M 7_M 0_M 9_m 2_m 7_7'},
    {t:'다방 창가에서',by:'장날 그룹사운드',st:'trot',bpm:112,key:57,sc:'trotm',lead:'egtr',prog:'0_m 5_m 10_M 3_M 8_M 5_m 7_7 0_m'}],
    talk:['{show}, 다이얼 맞춰 주셔서 고맙습니다. 다음은 {by}의 {t}.','매미 소리에 지지 않게 볼륨 조금 올려 주세요. {t}입니다.','버스 기다리시는 분들, 이 노래 한 곡이면 금방 옵니다. {t}.'],
    letters:['"이번 장날에 처음으로 통기타를 샀어요." 읍내 고등학생의 엽서입니다.','"논일 마치고 들으라고 아내가 신청했대요." 들판에서 일하시는 분께 보내는 사연이에요.','"기차 타고 도시로 간 친구야, 여름방학엔 꼭 내려와." 단짝 친구의 엽서입니다.']},
  y80:{fx:'fm',host:'DJ 고요',show:'노을 엽서 시간',songs:[
    {t:'아파트 불빛 랑데부',by:'노을빛 밴드',st:'citypop',bpm:108,key:65,sc:'maj',lead:'ep',prog:'5_M7 4_m7 2_m7 0_M7 5_M7 4_m7 2_m7 7_7',B:'2_m7 7_7 0_M7 9_m7 2_m7 4_7 9_m7 7_7'},
    {t:'그네 위의 노을',by:'창가의 소녀',st:'ballad',bpm:76,key:60,sc:'maj',lead:'flute',prog:'0_M 7_M 9_m 4_m 5_M 0_M 2_m 7_7'},
    {t:'토요일 밤 롤러장',by:'반짝이 사운드',st:'disco',bpm:120,key:62,sc:'min',lead:'strings',prog:'0_m7 0_m7 5_7 5_7 3_M7 3_M7 7_7 7_7'},
    {t:'포장마차 블루스',by:'노을빛 밴드',st:'citypop',bpm:84,key:57,sc:'min',lead:'brass',prog:'0_m7 5_m7 10_7 3_M7 8_M7 2_d 7_7 0_m7'},
    {t:'5층 창문의 별',by:'창가의 소녀',st:'citypop',bpm:100,key:63,sc:'maj',lead:'lead',prog:'0_M7 9_m7 5_M7 7_7 4_m7 9_m7 2_m7 7_7'}],
    talk:['{show}, 저는 {host}예요. 노을이 예쁜 저녁이네요. {by}의 {t}.','놀이터에서 아직 안 들어온 친구들, 저녁 먹을 시간이에요. 그 전에 {t} 한 곡.','엽서 고르다 보니 어느새 해가 졌어요. 다음 곡 {t}.'],
    letters:['"5층 우리 집 창문에서 놀이터가 다 보여요. 동생이 그네를 제일 높이 타요." 아파트 꼬마의 엽서예요.','"포장마차 사장님, 어묵 국물 늘 고맙습니다." 퇴근길 회사원의 사연입니다.','"카세트에 이 노래를 녹음하려고 녹음 버튼에 손을 올려 두고 기다리고 있어요." 중학생 청취자의 엽서예요.']},
  y90:{fx:'fm',host:'DJ 고요',show:'하굣길 신청곡',songs:[
    {t:'하굣길 삐삐 소리',by:'방과 후 2인조',st:'dance90',bpm:124,key:57,sc:'min',lead:'lead',prog:'0_m 8_M 10_M 0_m 0_m 8_M 10_M 7_m'},
    {t:'운동장 스탠드에서',by:'노트 한 권',st:'ballad',bpm:72,key:62,sc:'maj',lead:'ep',prog:'0_M 4_m 9_m 7_M 5_M 4_m 2_m 7_7'},
    {t:'문방구 앞 오후 세 시',by:'방과 후 2인조',st:'njs',bpm:100,key:60,sc:'min',lead:'brass',prog:'0_m7 5_7 0_m7 5_7 8_M7 7_7 0_m7 7_7'},
    {t:'분식집 라디오',by:'떡볶이 세 접시',st:'acoustic',bpm:96,key:64,sc:'maj',lead:'glock',prog:'0_M 7_M 9_m 5_M 0_M 7_M 5_M 7_M'},
    {t:'비디오 가게 형',by:'방과 후 2인조',st:'dance90',bpm:128,key:62,sc:'min',lead:'lead',prog:'0_m 10_M 8_M 7_M 0_m 10_M 8_M 7_7'}],
    talk:['{show}! {host}입니다. 삐삐 음성 사서함으로 신청해 주신 곡, {by}의 {t}.','학원 가기 전 딱 한 곡만 듣고 가요. {t}.','오늘 받아쓰기 시험 본 친구들, 다들 수고했어요. {t} 보냅니다.'],
    letters:['"8282! 빨리 오라는 삐삐를 받았는데 오락기 판이 안 끝나요." 문방구 앞 학생의 사연입니다.','"공중전화 앞 줄이 너무 길어서 노래 신청을 겨우 했어요." 하굣길 친구의 엽서예요.','"분식집 이모, 떡볶이 국물 더 주셔서 감사해요." 단골 손님의 사연이에요.']},
  y00d:{fx:'fm',host:'DJ 고요',show:'봄날 문자 사연',songs:[
    {t:'벚꽃 단지 산책',by:'봄비 트리오',st:'acoustic',bpm:104,key:67,sc:'maj',lead:'glock',prog:'0_M 4_m 5_M 7_M 0_M 4_m 2_m 7_M'},
    {t:'노란 학원 차',by:'놀이터 친구들',st:'pop',bpm:116,key:62,sc:'maj',lead:'lead',prog:'0_M 7_M 9_m 5_M 0_M 7_M 5_M 7_7'},
    {t:'슬러시 파란 맛',by:'놀이터 친구들',st:'pop',bpm:124,key:65,sc:'pen',lead:'glock',prog:'0_M 5_M 0_M 7_M 0_M 5_M 7_M 0_M'},
    {t:'놀이터 해 질 녘',by:'봄비 트리오',st:'piano',bpm:78,key:60,sc:'maj',lead:'piano',prog:'0_M 7_M 9_m 4_m 5_M 0_M 5_M 7_M'},
    {t:'폴더 닫는 소리',by:'문자 한 칸',st:'rnb',bpm:88,key:58,sc:'min',lead:'ep',prog:'0_m7 5_m7 8_M7 7_7 0_m7 5_m7 3_M7 7_7'}],
    talk:['{show}, {host}예요. 문자 보내 주신 분들 고마워요. {by}의 {t}.','벚꽃이 한창이네요. 산책하면서 듣기 좋은 {t}.','학원 차 기다리는 친구들, 이 노래 끝나면 딱 올 거예요. {t}.'],
    letters:['"MP3에 이 노래만 스무 번 넣었어요." 단지 놀이터 친구가 보낸 문자예요.','"디카로 벚꽃 사진 백 장 찍었어요. 엄마가 그만 찍으래요." 봄날 사진가의 문자입니다.','"문방구 뽑기에서 드디어 원하는 걸 뽑았어요!" 행운의 청취자 문자예요.']},
  y00:{fx:'fm',host:'DJ 고요',show:'밤거리 라디오',songs:[
    {t:'전광판 아래 우리',by:'골목 네온 밴드',st:'rock',bpm:132,key:64,sc:'maj',lead:'lead',prog:'0_M 7_M 9_m 5_M 0_M 7_M 5_M 7_M'},
    {t:'편의점 파라솔',by:'새벽 두 시',st:'piano',bpm:74,key:65,sc:'maj',lead:'piano',prog:'0_M 4_m 9_m 7_M 5_M 4_m 2_m 7_M'},
    {t:'막차 정류장의 노래',by:'새벽 두 시',st:'rnb',bpm:84,key:61,sc:'min',lead:'ep',prog:'0_m7 8_M7 5_m7 7_7 0_m7 8_M7 10_7 7_7'},
    {t:'네온 골목',by:'골목 네온 밴드',st:'electro',bpm:120,key:57,sc:'min',lead:'lead',prog:'0_m 0_m 8_M 8_M 3_M 3_M 10_M 10_M'},
    {t:'불꽃이 지는 밤',by:'새벽 두 시',st:'ballad',bpm:70,key:63,sc:'maj',lead:'strings',prog:'0_M 7_M 9_m 4_m 5_M 0_M 2_m 7_7'}],
    talk:['{show}, {host}입니다. 오늘 밤 거리가 참 뜨겁네요. {by}의 {t}.','막차 시간 확인하셨죠? 그 전에 {t} 한 곡.','편의점 파라솔 아래 앉아 계신 분들께 보냅니다. {t}.'],
    letters:['"응원하다 목이 다 쉬었어요. 그래도 내일 또 나올 거예요." 거리 응원 청취자의 문자예요.','"폴더폰 배터리가 한 칸 남았는데 이 노래는 꼭 듣고 갈래요." 막차 기다리는 분의 문자입니다.','"편의점 알바 끝나고 듣는 이 시간이 제일 좋아요." 야간 근무자의 문자예요.']}
};

/* ---------- 음악 기초 ---------- */
const SCALES={maj:[0,2,4,5,7,9,11],min:[0,2,3,5,7,8,10],pen:[0,2,4,7,9],yo:[0,2,5,7,9],gye:[0,3,5,7,10],trotm:[0,2,3,7,8],trotM:[0,2,4,7,9]};
const CHQ={M:[0,4,7],m:[0,3,7],'7':[0,4,7,10],M7:[0,4,7,11],m7:[0,3,7,10],d:[0,3,6],'6':[0,4,7,9],s:[0,5,7]};
const mtof=m=>440*Math.pow(2,(m-69)/12);
function parseProg(s){return s.trim().split(/\s+/).map(tk=>{const [r,q]=tk.split('_');return {r:+r,q:CHQ[q]||CHQ.M}})}
function hashStr(s){let h=2166136261;for(const ch of s){h^=ch.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0}
/* 박자 틀: beats(마디당 박), sub(박당 쪼갬) */
const METER={gutgeori:[4,3],semachi:[3,3],jajin:[4,3],sanjo:[4,2],waltz:[3,2],swing:[4,3],njs:[4,3]};
const meterOf=st=>METER[st]||[4,2];
/* 마디 리듬(쪼갬 단위). 음수는 쉼표 */
function rhythmPool(beats,sub){const U=beats*sub;
  if(sub===3&&beats===4)return[[3,3,3,3],[2,1,3,2,1,3],[6,3,3],[3,1,2,6],[9,3],[3,3,6],[2,1,2,1,6],[12]];
  if(sub===3&&beats===3)return[[3,3,3],[2,1,3,3],[6,3],[3,6],[9],[2,1,2,1,3]];
  if(beats===3)return[[2,2,2],[4,2],[3,1,2],[6],[2,4],[2,1,1,2]];
  return[[2,2,2,2],[3,1,2,2],[2,1,1,4],[4,2,2],[1,1,2,2,2],[6,2],[8],[2,2,4],[-1,1,2,2,2],[3,3,2],[1,1,1,1,4]].filter(r=>r.reduce((a,b)=>a+Math.abs(b),0)===U)}
function compose(song){
  const R=mulberry32(hashStr(song.t));const pk=a=>a[Math.floor(R()*a.length)];
  const [beats,sub]=meterOf(song.st);const sc=SCALES[song.sc]||SCALES.maj,n=sc.length;const A=parseProg(song.prog),B=song.B?parseProg(song.B):A.slice(4).concat(A.slice(0,4));
  const pool=rhythmPool(beats,sub);const slow=song.bpm<80||song.st==='sanjo';
  /* 음계 계단 번호 → 미디 번호 */
  const deg2m=d=>song.key+12+Math.floor(d/n)*12+sc[((d%n)+n)%n];
  const nearestChordDeg=(d,ch)=>{let best=d,bd=99;for(let k=d-3;k<=d+3;k++){const pc=(sc[((k%n)+n)%n])%12;if(ch.q.some(iv=>(ch.r+iv)%12===pc)){const dd=Math.abs(k-d);if(dd<bd){bd=dd;best=k}}}return best};
  function phrase(prog,lo,hi,start){const bars=[];let d=start;const motif=[pk(pool),pk(pool)];
    for(let b=0;b<8;b++){const ch=prog[b%prog.length];let rh=b<2?motif[b]:b<4?motif[b-2]:b===4||b===5?(R()<.6?motif[b-4]:pk(pool)):b===7?(beats===3?[6]:sub===3?[6,6]:[4,4]):pk(pool);
      if(slow&&b%2===1&&R()<.5)rh=beats===3?[6]:sub===3?[9,3]:[6,2];
      const notes=[];let u=0;rh.forEach((len,i)=>{const L=Math.abs(len);if(len<0){u+=L;return}
        if(i===0||u%sub===0&&(u/sub)%2===0)d=nearestChordDeg(d,ch);else{const r=R();d+=r<.36?1:r<.72?-1:r<.84?2:r<.94?-2:0}
        if(d<lo)d+=2;if(d>hi)d-=2;if(b===7&&i===rh.length-1){d=nearestChordDeg(d,{r:0,q:[0]});if(Math.abs(d-start)>n)d=start}
        notes.push({u,len:L,m:deg2m(d)});u+=L});
      bars.push(notes)}
    return bars}
  const A1=phrase(A,1,n+5,n),Bm=phrase(B,3,n+7,n+2);
  let order=['i','A','A','B','A'];const barSec=beats*60/song.bpm;if(barSec*8*4<70)order=['i','A','A','B','A','B','A'];order.push('o');
  return {beats,sub,A,B,A1,Bm,order,spb:60/song.bpm}
}

/* ---------- 악기 (합성) ---------- */
let RB=null;/* {c,bus,dry} */
function vEnv(g,t,a,peak,hold,rel){g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(peak,t+a);g.gain.setValueAtTime(peak,t+a+hold);g.gain.exponentialRampToValueAtTime(.0001,t+a+hold+rel)}
function osc(type,f,t,end,dest,det){const o=RB.c.createOscillator();o.type=type;o.frequency.value=f;if(det)o.detune.value=det;o.connect(dest);o.start(t);o.stop(end+.05);return o}
function gn(v){const g=RB.c.createGain();g.gain.value=v||0;return g}
function lpf(f,q){const b=RB.c.createBiquadFilter();b.type='lowpass';b.frequency.value=f;if(q)b.Q.value=q;return b}
function noiseAt(t,dur,v,type,freq,q,dest){const c=RB.c,s=c.createBufferSource();s.buffer=whiteBuf(c);const f=c.createBiquadFilter();f.type=type;f.frequency.value=freq;if(q)f.Q.value=q;const g=c.createGain();g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);s.connect(f).connect(g).connect(dest||RB.bus);s.start(t,Math.random()*1.5);s.stop(t+dur+.02)}
function vib(o,t,rate,depth,delay){const l=RB.c.createOscillator(),lg=RB.c.createGain();l.frequency.value=rate;lg.gain.setValueAtTime(0,t);lg.gain.linearRampToValueAtTime(depth,t+(delay||.25)+.2);l.connect(lg).connect(o.frequency);l.start(t);l.stop(t+8);return l}
const INST={
  pluck(t,m,d,v){const f=mtof(m),g=gn();g.connect(RB.bus);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.004);g.gain.exponentialRampToValueAtTime(v*.3,t+.22);g.gain.exponentialRampToValueAtTime(.0001,t+d+.7);
    const o=osc('triangle',f,t,t+d+.8,g);const h=gn(.35);h.connect(g);osc('sine',f*2.01,t,t+d+.8,h);vib(o,t,5.2,f*.016,.3)},
  flute(t,m,d,v){const f=mtof(m),g=gn();g.connect(RB.bus);vEnv(g,t,.07,v,Math.max(.02,d-.1),.16);const o=osc('sine',f,t,t+d+.3,g);const h=gn(.18);h.connect(g);const o2=osc('triangle',f,t,t+d+.3,h);vib(o,t,5,f*.013,.3);vib(o2,t,5,f*.013,.3);
    noiseAt(t,Math.min(.4,d),v*.12,'bandpass',f*2.2,2)},
  mbox(t,m,d,v){const f=mtof(m);const g=gn();g.connect(RB.bus);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.003);g.gain.exponentialRampToValueAtTime(.0001,t+1.4);osc('sine',f,t,t+1.5,g);const g2=gn();g2.connect(RB.bus);g2.gain.setValueAtTime(v*.25,t);g2.gain.exponentialRampToValueAtTime(.0001,t+.3);osc('sine',f*4,t,t+.35,g2)},
  reed(t,m,d,v){const f=mtof(m),l=lpf(1700),g=gn();l.connect(g);g.connect(RB.bus);vEnv(g,t,.03,v*.45,Math.max(.02,d-.08),.1);osc('square',f,t,t+d+.2,l);osc('square',f,t,t+d+.2,l,7)},
  organ(t,m,d,v){const f=mtof(m),g=gn();g.connect(RB.bus);vEnv(g,t,.01,v*.6,Math.max(.02,d-.05),.06);[[1,.55],[2,.3],[3,.15],[4,.08]].forEach(([h,a])=>{const gg=gn(a);gg.connect(g);const o=osc('sine',f*h,t,t+d+.1,gg);if(h===1)vib(o,t,6.2,f*.004,.05)})},
  piano(t,m,d,v){const f=mtof(m),g=gn();g.connect(RB.bus);const L=Math.min(2.6,.8+d+(72-m)*.02);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.004);g.gain.exponentialRampToValueAtTime(v*.35,t+.25);g.gain.exponentialRampToValueAtTime(.0001,t+L);
    osc('triangle',f,t,t+L,g);const g2=gn(.35);g2.connect(g);osc('sine',f*2,t,t+L,g2);const g3=gn(.12);g3.connect(g);osc('sine',f*3.01,t,t+.6,g3)},
  ep(t,m,d,v){const c=RB.c,f=mtof(m),g=gn();g.connect(RB.bus);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.006);g.gain.exponentialRampToValueAtTime(v*.3,t+1.2);g.gain.setValueAtTime(v*.3,t+Math.max(.05,d));g.gain.exponentialRampToValueAtTime(.0001,t+d+.4);
    const car=osc('sine',f,t,t+d+.5,g);const mod=c.createOscillator();mod.frequency.value=f;const mg=c.createGain();mg.gain.setValueAtTime(f*1.4,t);mg.gain.exponentialRampToValueAtTime(f*.15,t+.9);mod.connect(mg).connect(car.frequency);mod.start(t);mod.stop(t+d+.5);
    const tg=gn();tg.connect(RB.bus);tg.gain.setValueAtTime(v*.12,t);tg.gain.exponentialRampToValueAtTime(.0001,t+.15);osc('sine',f*7,t,t+.2,tg)},
  gtr(t,m,d,v){const c=RB.c,f=mtof(m),l=lpf(3200,1),g=gn();l.connect(g);g.connect(RB.bus);l.frequency.setValueAtTime(3600,t);l.frequency.exponentialRampToValueAtTime(700,t+.35);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v*.55,t+.003);g.gain.exponentialRampToValueAtTime(.0001,t+Math.min(2,d+.6));osc('sawtooth',f,t,t+d+.7,l)},
  egtr(t,m,d,v){const f=mtof(m),l=lpf(2400,2),g=gn();l.connect(g);g.connect(RB.bus);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v*.42,t+.004);g.gain.exponentialRampToValueAtTime(v*.18,t+.3);g.gain.setValueAtTime(v*.18,t+Math.max(.05,d));g.gain.exponentialRampToValueAtTime(.0001,t+d+.25);
    const o=osc('square',f,t,t+d+.3,l);vib(o,t,5.6,f*.01,.25)},
  harm(t,m,d,v){const f=mtof(m),l=lpf(1600,1.5),g=gn();l.connect(g);g.connect(RB.bus);vEnv(g,t,.05,v*.38,Math.max(.02,d-.1),.12);const o=osc('square',f,t,t+d+.2,l);vib(o,t,6,f*.012,.2);noiseAt(t,Math.min(.3,d),v*.06,'bandpass',f*3,3)},
  brass(t,m,d,v){const f=mtof(m),l=lpf(500,1.2),g=gn();l.connect(g);g.connect(RB.bus);l.frequency.setValueAtTime(500,t);l.frequency.linearRampToValueAtTime(2600,t+.07);l.frequency.linearRampToValueAtTime(1500,t+.3);vEnv(g,t,.03,v*.4,Math.max(.02,d-.06),.1);osc('sawtooth',f,t,t+d+.2,l);osc('sawtooth',f,t,t+d+.2,l,9)},
  strings(t,m,d,v){const f=mtof(m),l=lpf(2300),g=gn();l.connect(g);g.connect(RB.bus);vEnv(g,t,.3,v*.3,Math.max(.05,d-.3),.45);[-9,0,8].forEach(dt=>osc('sawtooth',f,t,t+d+.6,l,dt))},
  pad(t,m,d,v){const f=mtof(m),l=lpf(1100),g=gn();l.connect(g);g.connect(RB.bus);vEnv(g,t,.45,v*.22,Math.max(.05,d-.45),.6);[-7,7].forEach(dt=>osc('sawtooth',f,t,t+d+.7,l,dt))},
  lead(t,m,d,v){const f=mtof(m),l=lpf(2800,1),g=gn();l.connect(g);g.connect(RB.bus);vEnv(g,t,.01,v*.32,Math.max(.02,d-.05),.08);const o=osc('square',f,t,t+d+.15,l);vib(o,t,5.5,f*.008,.35)},
  glock(t,m,d,v){const f=mtof(m+12),g=gn();g.connect(RB.bus);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v*.8,t+.002);g.gain.exponentialRampToValueAtTime(.0001,t+1.1);osc('sine',f,t,t+1.2,g);const g2=gn();g2.connect(RB.bus);g2.gain.setValueAtTime(v*.18,t);g2.gain.exponentialRampToValueAtTime(.0001,t+.25);osc('sine',f*2.76,t,t+.3,g2)},
  bass(t,m,d,v){const f=mtof(m),l=lpf(650),g=gn();l.connect(g);g.connect(RB.bus);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.006);g.gain.exponentialRampToValueAtTime(v*.45,t+.25);g.gain.setValueAtTime(v*.45,t+Math.max(.03,d-.05));g.gain.exponentialRampToValueAtTime(.0001,t+d+.08);osc('triangle',f,t,t+d+.1,l);osc('sine',f,t,t+d+.1,l)},
  sbass(t,m,d,v){const f=mtof(m),l=lpf(1800,4),g=gn();l.connect(g);g.connect(RB.bus);l.frequency.setValueAtTime(2000,t);l.frequency.exponentialRampToValueAtTime(320,t+.18);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v*.7,t+.004);g.gain.setValueAtTime(v*.6,t+Math.max(.03,d-.04));g.gain.exponentialRampToValueAtTime(.0001,t+d+.06);osc('sawtooth',f,t,t+d+.08,l)},
  ubass(t,m,d,v){const f=mtof(m),g=gn();g.connect(RB.bus);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.005);g.gain.exponentialRampToValueAtTime(.0001,t+Math.min(.6,d+.25));osc('sine',f,t,t+.7,g);const g2=gn(.3);g2.connect(g);osc('triangle',f*2,t,t+.3,g2)},
  pgtr(t,m,d,v){const c=RB.c,f=mtof(m),ws=c.createWaveShaper();const cv=new Float32Array(256);for(let i=0;i<256;i++){const x=i/128-1;cv[i]=Math.tanh(x*4)}ws.curve=cv;const l=lpf(2200),g=gn();ws.connect(l).connect(g);g.connect(RB.bus);vEnv(g,t,.005,v*.22,Math.max(.02,d-.05),.06);osc('sawtooth',f,t,t+d+.1,ws);osc('sawtooth',f*1.5,t,t+d+.1,ws,4)}
};
const DRUM={
  kick(t,v){const c=RB.c,o=c.createOscillator(),g=c.createGain();o.frequency.setValueAtTime(140,t);o.frequency.exponentialRampToValueAtTime(42,t+.13);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+.32);o.connect(g).connect(RB.bus);o.start(t);o.stop(t+.35)},
  snare(t,v){noiseAt(t,.17,v*.5,'bandpass',1900,.8);const g=gn();g.connect(RB.bus);g.gain.setValueAtTime(v*.5,t);g.gain.exponentialRampToValueAtTime(.0001,t+.08);osc('triangle',190,t,t+.1,g)},
  rim(t,v){noiseAt(t,.03,v*.4,'bandpass',2600,3);const g=gn();g.connect(RB.bus);g.gain.setValueAtTime(v*.25,t);g.gain.exponentialRampToValueAtTime(.0001,t+.04);osc('square',1700,t,t+.05,g)},
  hat(t,v){noiseAt(t,.04,v*.35,'highpass',7500)},
  ohat(t,v){noiseAt(t,.24,v*.25,'highpass',7000)},
  clap(t,v){[0,.012,.025].forEach(k=>noiseAt(t+k,.09,v*.35,'bandpass',1500,1.2))},
  tamb(t,v){noiseAt(t,.12,v*.22,'highpass',6200,1)},
  shaker(t,v){noiseAt(t,.06,v*.14,'bandpass',6500,1.4)},
  /* 장구: 덩(양쪽), 쿵(북편), 덕(채편) */
  d(t,v){DRUM.k(t,v);DRUM.t(t,v)},
  k(t,v){const c=RB.c,o=c.createOscillator(),g=c.createGain();o.frequency.setValueAtTime(110,t);o.frequency.exponentialRampToValueAtTime(62,t+.25);g.gain.setValueAtTime(v*.9,t);g.gain.exponentialRampToValueAtTime(.0001,t+.4);o.connect(g).connect(RB.bus);o.start(t);o.stop(t+.45);noiseAt(t,.1,v*.15,'lowpass',400)},
  t(t,v){noiseAt(t,.07,v*.55,'bandpass',2400,2);const g=gn();g.connect(RB.bus);g.gain.setValueAtTime(v*.25,t);g.gain.exponentialRampToValueAtTime(.0001,t+.05);osc('sine',420,t,t+.06,g)}
};

/* ---------- 반주 틀 (마디마다) ---------- */
/* ch: 화음 미디 번호들(가운데 음역), r: 화음 근음(낮은 음역), b: 박 길이(초), T: 마디 시작, E: 이벤트 넣기 */
function chordNotes(key,c,base){return c.q.map(iv=>{let m=key+c.r+iv;while(m<base)m+=12;while(m>=base+12)m-=12;return m}).sort((a,b)=>a-b)}
const STYLE={
  gutgeori(E,T,b,ch,r){[[0,'d'],[1,'t'],[1.667,'t'],[2,'k'],[2.333,'t'],[2.5,'t'],[2.667,'t'],[3,'k'],[3.667,'t']].forEach(([x,k])=>E(T+x*b,'D',k,.5));[0,2].forEach(x=>{E(T+x*b,'pluck',r+12,b*1.5,.12);E(T+x*b+.02,'pluck',r+19,b*1.5,.08)})},
  semachi(E,T,b,ch,r){[[0,'d'],[1,'k'],[1.667,'t'],[2,'k'],[2.667,'t']].forEach(([x,k])=>E(T+x*b,'D',k,.5));E(T,'pluck',r+12,b*2,.12);E(T+.03,'pluck',r+19,b*2,.08)},
  jajin(E,T,b,ch,r){[[0,'d'],[1,'k'],[1.667,'t'],[2,'k'],[3,'t'],[3.333,'t'],[3.667,'t']].forEach(([x,k])=>E(T+x*b,'D',k,.48));[0,2].forEach(x=>E(T+x*b,'pluck',r+12,b,.1))},
  sanjo(E,T,b,ch,r){E(T,'D','d',.35);E(T+2*b,'D','k',.3);E(T,'pluck',r+12,b*3,.1)},
  waltz(E,T,b,ch,r,bar){E(T,'ubass',bar%2?r+7-12:r,b,.32);[1,2].forEach(x=>ch.forEach((m,i)=>E(T+x*b,'reed',m,b*.5,.05)))},
  changga(E,T,b,ch,r,bar){E(T,'ubass',r,b,.3);E(T+2*b,'ubass',r+7-12,b,.26);[0,1,2,3].forEach(x=>ch.forEach(m=>E(T+x*b,'organ',m,b*.8,.045)))},
  march(E,T,b,ch,r){E(T,'ubass',r,b,.32);E(T+2*b,'ubass',r-5,b,.28);[0,1,2,3].forEach(x=>E(T+x*b,'D','snare',x%2?.18:.32));[.5,1.5,2.5,3.5].forEach(x=>E(T+x*b,'D','snare',.1));ch.forEach(m=>{E(T+b,'brass',m,b*.4,.12);E(T+3*b,'brass',m,b*.4,.12)})},
  trot(E,T,b,ch,r){E(T,'ubass',r,b,.34);E(T+2*b,'ubass',r-5,b,.3);[1,3].forEach(x=>{E(T+x*b,'D','snare',.2);ch.forEach((m,i)=>E(T+x*b+i*.008,'gtr',m,b*.4,.13))});[0,1,2,3].forEach(x=>E(T+(x+.5)*b,'D','tamb',.35))},
  swing(E,T,b,ch,r){const walk=[r,r+4,r+7,r+9];[0,1,2,3].forEach(x=>{E(T+x*b,'bass',walk[x],b*.9,.3);E(T+x*b,'D','hat',.25);E(T+(x+.667)*b,'D','hat',.18)});E(T+b,'D','snare',.15);E(T+3*b,'D','snare',.15);[1.667,3.667].forEach(x=>ch.forEach(m=>E(T+x*b,'brass',m,b*.25,.09)))},
  twist(E,T,b,ch,r){[0,2].forEach(x=>E(T+x*b,'D','kick',.5));[1,3].forEach(x=>E(T+x*b,'D','snare',.3));for(let i=0;i<8;i++)E(T+i*b/2,'D','hat',.22);[r,r,r+7,r+9,r+12,r+9,r+7,r+4].forEach((m,i)=>E(T+i*b/2,'bass',m,b*.45,.28));[.5,1.5,2.5,3.5].forEach(x=>ch.forEach(m=>E(T+x*b,'organ',m,b*.35,.05)))},
  folk(E,T,b,ch,r,bar,song){const up=ch.map(m=>m+12);if(song.arp){const seq=[r+12,ch[1],ch[2],up[0],ch[2],ch[1],up[0],ch[2]];seq.forEach((m,i)=>E(T+i*b/2,'gtr',m,b*.9,.14))}
    else[[0,1],[1,1],[1.5,-1],[2.5,-1],[3,1],[3.5,-1]].forEach(([x,dir])=>{const ns=dir>0?ch.concat(up[0]):[up[0]].concat(ch.slice().reverse());ns.forEach((m,i)=>E(T+x*b+i*.012,'gtr',m,b*.8,dir>0?.11:.07))});
    E(T,'bass',r,b*1.8,.22);E(T+2*b,'bass',r+7,b*1.8,.18);for(let i=0;i<8;i++)E(T+i*b/2,'D','shaker',i%2?.5:.8)},
  gogo(E,T,b,ch,r){[0,1.5,2].forEach(x=>E(T+x*b,'D','kick',.5));[1,3].forEach(x=>E(T+x*b,'D','snare',.32));for(let i=0;i<8;i++)E(T+i*b/2,'D','hat',.22);for(let i=0;i<8;i++)E(T+i*b/2,'bass',i%2?r+12:r,b*.45,.26);ch.forEach(m=>E(T,'organ',m,b*3.9,.045))},
  citypop(E,T,b,ch,r){[0,1.75,2.5].forEach(x=>E(T+x*b,'D','kick',.48));[1,3].forEach(x=>{E(T+x*b,'D','snare',.28);E(T+x*b,'D','clap',.18)});for(let i=0;i<16;i++)E(T+i*b/4,'D','hat',i%4===2?.24:.12);
    [[0,r,.6],[.75,r+12,.25],[1.5,r,.4],[2,r+7,.35],[2.75,r+12,.25],[3.5,r+10,.3]].forEach(([x,m,l])=>E(T+x*b,'sbass',m,b*l,.3));ch.forEach(m=>{E(T,'ep',m+12,b*1.6,.07);E(T+2.5*b,'ep',m+12,b*1.2,.06)});ch.forEach(m=>E(T,'pad',m,b*3.9,.05))},
  disco(E,T,b,ch,r){[0,1,2,3].forEach(x=>{E(T+x*b,'D','kick',.5);E(T+(x+.5)*b,'D','ohat',.3)});[1,3].forEach(x=>E(T+x*b,'D','snare',.28));for(let i=0;i<8;i++)E(T+i*b/2,'sbass',i%2?r+12:r,b*.4,.28);ch.forEach(m=>E(T,'strings',m+12,b*3.9,.06))},
  ballad(E,T,b,ch,r){const seq=[r+12,ch[1]+12,ch[2]+12,ch[0]+24,ch[2]+12,ch[1]+12,ch[0]+24,ch[2]+12];seq.forEach((m,i)=>E(T+i*b/2,'ep',m,b*.9,.05));E(T,'bass',r,b*3.8,.22);E(T,'D','kick',.32);E(T+2.5*b,'D','kick',.22);[1,3].forEach(x=>E(T+x*b,'D','rim',.3));ch.forEach(m=>E(T,'pad',m+12,b*3.9,.04))},
  dance90(E,T,b,ch,r){[0,1,2,3].forEach(x=>{E(T+x*b,'D','kick',.55);E(T+(x+.5)*b,'D','ohat',.28);E(T+(x+.5)*b,'sbass',r+12,b*.4,.26);E(T+x*b,'sbass',r,b*.3,.2)});[1,3].forEach(x=>E(T+x*b,'D','clap',.3));[.5,1.75,3].forEach(x=>ch.forEach(m=>E(T+x*b,'piano',m+12,b*.4,.06)))},
  njs(E,T,b,ch,r){[0,.667,2.333].forEach(x=>E(T+x*b,'D','kick',.5));[1,3].forEach(x=>{E(T+x*b,'D','snare',.35);E(T+x*b,'D','clap',.22)});for(let i=0;i<4;i++){E(T+i*b,'D','hat',.22);E(T+(i+.667)*b,'D','hat',.16)}
    [[0,r],[.667,r+12],[2,r+7],[2.667,r+10]].forEach(([x,m])=>E(T+x*b,'sbass',m,b*.5,.3));[1.667,3.667].forEach(x=>ch.forEach(m=>E(T+x*b,'brass',m+12,b*.25,.08)))},
  acoustic(E,T,b,ch,r){const seq=[r+12,ch[1]+12,ch[2]+12,ch[1]+12,ch[0]+24,ch[2]+12,ch[1]+12,ch[2]+12];seq.forEach((m,i)=>E(T+i*b/2,'gtr',m,b*.8,.11));E(T,'bass',r,b*1.8,.2);E(T+2*b,'bass',r+7,b*1.8,.16);[0,2].forEach(x=>E(T+x*b,'D','kick',.3));[1,3].forEach(x=>E(T+x*b,'D','rim',.25));for(let i=0;i<8;i++)E(T+i*b/2,'D','shaker',i%2?.5:.8)},
  pop(E,T,b,ch,r){[0,1.5,2].forEach(x=>E(T+x*b,'D','kick',.5));[1,3].forEach(x=>E(T+x*b,'D','snare',.3));for(let i=0;i<8;i++)E(T+i*b/2,'D','hat',.2);for(let i=0;i<8;i++)E(T+i*b/2,'bass',r,b*.45,.24);[0,1,2,3].forEach(x=>ch.forEach(m=>E(T+x*b,'piano',m+12,b*.6,.045)))},
  piano(E,T,b,ch,r){[r,r+7,r+12,r+7].forEach((m,i)=>E(T+i*b,'piano',m,b*1.2,.09));[.5,1.5,2.5,3.5].forEach(x=>ch.forEach(m=>E(T+x*b,'piano',m+12,b*.6,.04)));ch.forEach(m=>E(T,'strings',m+12,b*3.9,.04));E(T,'D','kick',.22);E(T+2*b,'D','rim',.28)},
  rnb(E,T,b,ch,r){[0,.75,2.5].forEach(x=>E(T+x*b,'D','kick',.5));E(T+2*b,'D','clap',.32);E(T+2*b,'D','snare',.2);for(let i=0;i<8;i++)E(T+i*b/2+(i%2?b*.08:0),'D','hat',.16);[[0,r],[.75,r],[2.5,r+7],[3.25,r+10]].forEach(([x,m])=>E(T+x*b,'sbass',m,b*.6,.3));ch.forEach(m=>E(T,'ep',m+12,b*3,.06))},
  rock(E,T,b,ch,r){[0,1.5,2].forEach(x=>E(T+x*b,'D','kick',.55));[1,3].forEach(x=>E(T+x*b,'D','snare',.38));for(let i=0;i<8;i++){E(T+i*b/2,'D','hat',.2);E(T+i*b/2,'pgtr',r+12,b*.45,.12);E(T+i*b/2,'bass',r,b*.45,.26)}},
  electro(E,T,b,ch,r){[0,1,2,3].forEach(x=>E(T+x*b,'D','kick',.55));[1,3].forEach(x=>E(T+x*b,'D','clap',.3));for(let i=0;i<16;i++){E(T+i*b/4,'D','hat',i%2?.1:.18);E(T+i*b/4,'lead',ch[i%ch.length]+12+(i%8>5?12:0),b*.2,.07)}[.5,1.5,2.5,3.5].forEach(x=>E(T+x*b,'sbass',r,b*.4,.3))}
};

/* ---------- 곡을 이벤트 목록으로 ---------- */
function songEvents(song){const C=compose(song),b=C.spb,barB=C.beats,ev=[];let T=0;const E=(t,ins,a,c,d)=>ev.push({t,ins,a,c,d});
  const st=STYLE[song.st]||STYLE.pop,lead=song.lead||'piano',key=song.key;const lv={flute:.16,pluck:.2,reed:.16,mbox:.12,brass:.13,egtr:.16,organ:.13,harm:.17,ep:.13,strings:.14,lead:.12,glock:.12,piano:.16}[lead]||.14;
  const playBar=(prog,i,mel)=>{const ch=prog[i%prog.length];const cn=chordNotes(key,ch,key-3),r=key+ch.r-24+(ch.r>6?-12:0)+12;st(E,T,b,cn,r,i,song);
    if(mel)mel.forEach(n=>E(T+n.u*b/C.sub,lead,n.m,n.len*b/C.sub*.95,lv));T+=barB*b};
  C.order.forEach(sec=>{
    if(sec==='i'){for(let i=0;i<4;i++)playBar(C.A,i,null)}
    else if(sec==='A'){for(let i=0;i<8;i++)playBar(C.A,i,C.A1[i])}
    else if(sec==='B'){for(let i=0;i<8;i++)playBar(C.B,i,C.Bm[i])}
    else{const ch=chordNotes(key,{r:0,q:C.A[0].q},key-3);ch.forEach(m=>E(T,lead==='pluck'||lead==='flute'?'pluck':'piano',m,b*barB*1.5,.08));E(T,'bass',key-12,b*barB,.22);T+=barB*b*2}});
  ev.sort((a,b)=>a.t-b.t);return {ev,len:T}}

/* ---------- 라디오 진행 ---------- */
const RS={on:false,era:null,i:-1,song:null,ev:null,ei:0,t0:0,len:0,state:'idle',until:0,crack:0,bag:[]};
function radioChain(c,dest,fx){const bus=c.createGain();bus.gain.value=.5;let tail=bus;
  const hp=c.createBiquadFilter();hp.type='highpass';const lp=c.createBiquadFilter();lp.type='lowpass';
  if(fx==='gramo'){hp.frequency.value=320;lp.frequency.value=3200;lp.Q.value=1.4}else if(fx==='am'){hp.frequency.value=220;lp.frequency.value=4600}else if(fx==='radio'){hp.frequency.value=90;lp.frequency.value=7500}else{hp.frequency.value=30;lp.frequency.value=16000}
  tail.connect(hp).connect(lp);lp.connect(dest);
  const dl=c.createDelay(1);dl.delayTime.value=fx==='live'?.23:.17;const fb=c.createGain();fb.gain.value=fx==='live'?.32:.22;const wet=c.createGain();wet.gain.value=.22;const dlf=c.createBiquadFilter();dlf.type='lowpass';dlf.frequency.value=2200;lp.connect(dl);dl.connect(dlf).connect(fb).connect(dl);dlf.connect(wet).connect(dest);
  return {bus,nodes:[bus,hp,lp,dl,fb,wet,dlf]}}
function radioStart(c,mg,ivs){radioStop();const era=curMap&&RADIO[curMap]?curMap:'joseon';const R=RADIO[era];const ch=radioChain(c,mg,R.fx);RB={c,bus:ch.bus,nodes:ch.nodes};
  Object.assign(RS,{on:true,era,state:'gap',until:c.currentTime+1.2,song:null,ev:null});if(RS.eraLast!==era){RS.eraLast=era;RS.i=Math.floor(Math.random()*R.songs.length)-1}
  ivs.push(setInterval(radioPump,60));radioUI()}
function radioStop(){if(!RB)return;const n=RB.nodes,c=RB.c;try{n[0].gain.setTargetAtTime(0,c.currentTime,.2)}catch(e){}setTimeout(()=>n.forEach(x=>{try{x.disconnect()}catch(e){}}),1500);RB=null;RS.on=false;RS.song=null;radioUI()}
function radioNow(){return RS.on&&RS.song?`${RS.song.t} · ${RS.song.by}`:''}
function radioNext(){if(!RS.on||!RB)return;RS.ev=null;RS.song=null;RS.state='gap';RS.until=RB.c.currentTime+.4;RS.skipTalk=true;try{const g=RB.bus;g.gain.setTargetAtTime(0,RB.c.currentTime,.05);g.gain.setTargetAtTime(.5,RB.c.currentTime+.4,.05)}catch(e){}}
function fillTpl(tpl,s){const R=RADIO[RS.era];return tpl.replace(/\{t\}/g,s?s.t:'').replace(/\{by\}/g,s?s.by:'').replace(/\{show\}/g,R.show||'').replace(/\{host\}/g,R.host||'')}
function jingle(t){if(RS.era==='joseon'||RS.era==='gaehwa')return;[72,76,79,84].forEach((m,i)=>INST.glock(t+i*.14,m,.3,.1))}
function radioPump(){if(!RS.on||!RB)return;const c=RB.c,now=c.currentTime,ahead=document.hidden?1.5:.3;const R=RADIO[RS.era];
  if(RS.state==='play'){while(RS.ei<RS.ev.length&&RS.t0+RS.ev[RS.ei].t<now+ahead){const e=RS.ev[RS.ei++],t=Math.max(now,RS.t0+e.t);try{if(e.ins==='D')DRUM[e.a](t,e.c);else INST[e.ins](t,e.a,e.c,e.d)}catch(err){}}
    if(R.fx==='gramo'&&now>RS.crack){RS.crack=now+.15;for(let k=0;k<3;k++)if(Math.random()<.5)noiseAt(now+.05+Math.random()*.15,.012,.05,'highpass',2500)}
    if(RS.ei>=RS.ev.length&&now>RS.t0+RS.len+.6){RS.state='gap';RS.song=null;RS.until=now+1.5;radioUI()}return}
  if(RS.state==='gap'&&now>=RS.until){const nx=R.songs[(RS.i+1)%R.songs.length];
    if(!RS.skipTalk&&RS.played>0&&Math.random()<.55){const lines=[];lines.push(fillTpl(pick(R.talk),nx));if(R.letters.length&&Math.random()<.5){if(!RS.bag.length)RS.bag=R.letters.map((_,i)=>i).sort(()=>Math.random()-.5);lines.unshift(R.letters[RS.bag.pop()])}
      jingle(now+.05);const txt=lines.join('  ');caption((R.show?R.show+' · ':'')+txt,Math.min(14,5+txt.length/14));RS.state='talk';RS.until=now+Math.min(11,3.5+txt.length/18);return}
    RS.skipTalk=false;radioPlay((RS.i+1)%R.songs.length);return}
  if(RS.state==='talk'&&now>=RS.until){radioPlay((RS.i+1)%R.songs.length)}}
function radioPlay(i){const R=RADIO[RS.era];RS.i=i;const s=R.songs[i];s._c=s._c||songEvents(s);RS.song=s;RS.ev=s._c.ev;RS.len=s._c.len;RS.ei=0;RS.t0=RB.c.currentTime+.15;RS.state='play';RS.played=(RS.played||0)+1;
  if(typeof caption==='function'&&!document.body.classList.contains('amb'))caption(`♪ ${s.t} · ${s.by}`,5);radioUI()}
const radioNowEl=$('#radioNow'),radioNextBtn=$('#radioNext');
function radioUI(){if(!radioNowEl)return;const on=sndOn&&(snd.kind==='music'||snd.kind==='both');radioNowEl.textContent=!on?'음악이 꺼져 있어요':RS.song?`♪ ${RS.song.t} · ${RS.song.by}`:'다음 곡을 고르는 중…';radioNextBtn.disabled=!on}
if(radioNextBtn)radioNextBtn.addEventListener('click',e=>{e.stopPropagation();radioNext();radioUI()});
