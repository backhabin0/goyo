'use strict';
/* ================= 고요 시간여행 1단계: 동네의 하루 =================
   틀어 두기(카메라 산책 + 시간대·날씨), 탈것, 작은 놀이, 사 먹기, 동네 사람들의 하루, 추억 쪽지.
   시대마다 다른 내용(좌표, 대사, 간식, 쪽지)은 각 시대 파일의 defineEra(id,{life:{...}})에 있어요.
   core.js의 함수 선언은 전역이라 여기서 감싸서(extraActs, poseTarget, tapAt, camTick, inputTick, modalOpen) 끼어들고,
   맵을 지을 때·다 지은 뒤·매 프레임·상태 보내기는 HOOKS로 받아요. */
const LF={amb:null,ride:null,snack:null,game:null,hoop:null,walkers:[],memoTags:[],pedAt:0,shotCache:{},rideToastT:0};
const lifeOf=id=>(ERAS[id]&&ERAS[id].life)||{};
const rr=(a,b)=>a+Math.random()*(b-a);
const LV=new THREE.Vector3(),LV2=new THREE.Vector3();

/* ---------- 말풍선과 자막 ---------- */
const bubs=[];
function bubble(obj,text,sec,y){
  for(let i=bubs.length-1;i>=0;i--)if(bubs[i].obj===obj){bubs[i].el.remove();bubs.splice(i,1)}
  const el=document.createElement('div');el.className='tag bub';el.textContent=text;labelsEl.appendChild(el);
  bubs.push({el,obj,y:y==null?1.3:y,until:performance.now()+(sec||3.2)*1000});
}
function bubTick(now){for(let i=bubs.length-1;i>=0;i--){const b=bubs[i];if(now>b.until||!b.obj.parent){b.el.remove();bubs.splice(i,1);continue}place(b.el,b.obj,b.y)}}
function bubClear(){bubs.splice(0).forEach(b=>b.el.remove())}
const capEl=$('#lifeCap');let capTimer=0;
/* 화면 아래 자막: 장수 외침, 라디오 진행자 멘트가 같이 써요 */
function caption(text,sec){capEl.textContent=text;capEl.classList.add('show');clearTimeout(capTimer);capTimer=setTimeout(()=>capEl.classList.remove('show'),(sec||6)*1000)}
function sayMe(text,sec){bubble(player.head,text,sec||2.8,1.3)}

/* ---------- 작은 소품 만들기 (맵 지을 때 P=world.group) ---------- */
function table(x,z,ry,h,col){const g=grp(x,z,ry);const wd=mat(col||0x6a4a30,.85);h=h||.62;mesh(box(.86,.06,.6),wd,0,h,0,g);[[-.36,-.24],[.36,-.24],[-.36,.24],[.36,.24]].forEach(([a,b])=>mesh(box(.05,h,.05),wd,a,h/2,b,g));g.userData.top=h+.03;return g}
/* 추억 쪽지 물건: 앞면이 -z를 봐요 */
const MEMO_MAKE={
  tv(g,y){const wd=mat(0x5a3a24,.6);mesh(box(.62,.5,.44),wd,0,y+.25,0,g);mesh(box(.46,.36,.02),std(0x8a9488,.25,0,0x26302a),-.04,y+.27,-.225,g);
    [.22].forEach(x=>{mesh(cyl(.03,.03,.02,10),mat(0xd8c8a0),x,y+.34,-.225,g).rotation.x=Math.PI/2;mesh(cyl(.03,.03,.02,10),mat(0xd8c8a0),x,y+.22,-.225,g).rotation.x=Math.PI/2});
    [-1,1].forEach(s=>{const a=mesh(cyl(.008,.008,.5,4),mat(0xbababa,.3,.7),s*.12,y+.7,.05,g);a.rotation.z=s*.45})},
  colortv(g,y){const b=mat(0x2a2624,.5);mesh(box(.7,.54,.48),b,0,y+.27,0,g);mesh(box(.54,.4,.02),std(0x3a5a8a,.2,0,0x2a5a9a),-.04,y+.29,-.245,g);mesh(box(.08,.3,.01),mat(0xbab0a0),.29,y+.29,-.245,g)},
  phone(g,y){const b=mat(0x161616,.35);mesh(box(.26,.1,.22),b,0,y+.05,0,g);const d=mesh(cyl(.075,.075,.02,16),mat(0xe8e2d2,.5),0,y+.11,-.02,g);d.rotation.x=-.4;const h=mesh(box(.3,.05,.07),b,0,y+.15,.04,g);[-1,1].forEach(s=>mesh(box(.07,.06,.09),b,s*.13,y+.13,.04,g))},
  cassette(g,y){const b=mat(0x9a9aa0,.35,.5),k=mat(0x1a1a1a,.7);mesh(box(.56,.26,.14),b,0,y+.13,0,g);[-1,1].forEach(s=>{const c=mesh(cyl(.085,.085,.02,18),k,s*.17,y+.13,-.075,g);c.rotation.x=Math.PI/2});mesh(box(.14,.07,.02),mat(0x3a3a40),0,y+.15,-.075,g);mesh(box(.42,.03,.03),k,0,y+.31,0,g);[-1,1].forEach(s=>mesh(box(.03,.06,.03),k,s*.2,y+.28,0,g))},
  pager(g,y){mesh(box(.2,.05,.14),mat(0x2a2a2e,.6),0,y+.025,0,g);mesh(box(.13,.012,.05),std(0x9ac87a,.3,0,0x5a8a3a),0,y+.056,-.02,g)},
  lamp(g,y){mesh(cyl(.12,.1,.04,14),mat(0x8a6a48),0,y+.02,0,g);mesh(cyl(.05,.07,.16,12),mat(0xd8d0c0,.4),0,y+.12,0,g);mesh(cyl(.006,.006,.04,4),mat(0xf4e8c8),0,y+.22,0,g);const f=mesh(sph(.035,8,6),new THREE.MeshBasicMaterial({color:0xffb050}),0,y+.27,0,g);f.scale.y=1.6},
  dadeum(g,y){mesh(box(.7,.18,.36),mat(0x8a8a84,.9),0,.09,0,g);[-1,1].forEach(s=>{const c=mesh(cyl(.035,.045,.5,8),mat(0xb89a6a),s*.12,.22,-.05,g);c.rotation.z=Math.PI/2;c.rotation.y=s*.2});mesh(box(.5,.03,.3),mat(0xf0ece0,.9),0,.195,0,g)},
  gramo(g,y){mesh(box(.42,.18,.42),mat(0x5a3a24,.5),0,y+.09,0,g);mesh(cyl(.17,.17,.015,24),mat(0x111111,.3),0,y+.19,0,g);const arm=mesh(cyl(.01,.01,.24,4),mat(0xc8a850,.3,.8),.12,y+.25,.05,g);arm.rotation.z=1.2;
    const horn=mesh(new THREE.CylinderGeometry(.22,.025,.5,18,1,true),new THREE.MeshStandardMaterial({color:0xc8a040,roughness:.3,metalness:.8,side:THREE.DoubleSide}),.14,y+.5,.14,g);horn.rotation.x=-.9;horn.rotation.z=.3},
  watch(g,y){const w=mesh(cyl(.07,.07,.02,20),mat(0xd8b050,.25,.9),0,y+.012,0,g);mesh(cyl(.058,.058,.022,20),mat(0xf4f0e0,.5),0,y+.014,0,g);mesh(cyl(.012,.012,.03,8),mat(0xd8b050,.25,.9),0,y+.012,-.085,g).rotation.x=Math.PI/2},
  yeontan(g,y){const c=mat(0x2a2a2c,.95);for(let i=0;i<3;i++)mesh(cyl(.15,.15,.14,16),c,0,.07+i*.145,0,g);mesh(cyl(.15,.15,.14,16),mat(0xc8b8a8,.9),.34,.07,0,g);const t=mesh(box(.03,.6,.03),mat(0x5a5a5a,.4,.6),-.3,.3,0,g);t.rotation.z=.3},
  radio(g,y){mesh(box(.44,.28,.18),mat(0x7a4a2a,.5),0,y+.14,0,g);mesh(box(.26,.2,.02),mat(0xd8c8a0,.9),-.06,y+.14,-.095,g);mesh(cyl(.04,.04,.03,12),mat(0xe8e0c8),.15,y+.14,-.095,g).rotation.x=Math.PI/2},
  flip(g,y){const s=mat(0xc8c8d0,.3,.6);const a=mesh(box(.1,.012,.2),s,0,y+.006,0,g);const b=mesh(box(.1,.012,.2),s,0,y+.08,.12,g);b.rotation.x=-1.1;mesh(box(.08,.004,.11),std(0x6ab0e8,.2,0,0x3a80c8),0,y+.084,.115,g).rotation.x=-1.1},
  mp3(g,y){mesh(box(.08,.13,.02),mat(0xf4f4f4,.3),0,y+.01,0,g).rotation.x=-Math.PI/2;mesh(cyl(.02,.02,.004,14),mat(0xbababa),0,y+.022,.02,g);[-1,1].forEach(s=>mesh(sph(.025,8,6),mat(0xf4f4f4,.3),s*.07,y+.02,-.12,g))},
  jipsin(g,y){[-1,1].forEach(s=>{const b=mesh(box(.12,.05,.3),mat(0xc8a868,1),s*.08,y+.025,0,g);b.rotation.y=s*.12;mesh(cyl(.006,.006,.2,4),mat(0x9a7a42),s*.08,y+.06,-.05,g).rotation.z=Math.PI/2})},
  yeopjeon(g,y){const c=mat(0x8a6a3a,.4,.7);for(let i=0;i<9;i++){const m=mesh(cyl(.035,.035,.012,10),c,-.2+i*.05,y+.04+Math.sin(i*.6)*.01,0,g);m.rotation.z=Math.PI/2}mesh(cyl(.006,.006,.6,4),mat(0xc83a2a),0,y+.04,0,g).rotation.z=Math.PI/2},
  dcam(g,y){mesh(box(.16,.09,.05),mat(0xb8b8c0,.3,.6),0,y+.045,0,g);mesh(cyl(.03,.03,.04,14),mat(0x2a2a2a,.3),.03,y+.045,-.04,g).rotation.x=Math.PI/2}
};
const MEMO_ONGROUND=new Set(['dadeum','yeontan']);
/* 손에 드는 간식 */
function snackMesh(k){const g=new THREE.Group();const stick=()=>mesh(cyl(.008,.008,.24,5),mat(0xd8c8a0),0,-.06,0,g);
  const S={gukbap:()=>{mesh(cyl(.11,.07,.08,14),mat(0xe8e2d2,.4),0,0,0,g);const so=mesh(cyl(.1,.1,.01,14),mat(0x9a6a3a,.5),0,.035,0,g);mesh(box(.04,.02,.02),mat(0xf0ece0),.03,.045,.02,g);const sp=mesh(cyl(.006,.006,.2,4),mat(0xc8b890,.3,.6),.05,.08,0,g);sp.rotation.z=.6},
    yeot:()=>{mesh(cyl(.03,.03,.3,8),mat(0xc89a50,.4),0,.05,0,g)},
    yakgwa:()=>{const m=mesh(cyl(.08,.08,.04,8),mat(0x8a4a1a,.6),0,.02,0,g);m.rotation.x=Math.PI/2},
    bam:()=>{mesh(cyl(.07,.04,.14,10),mat(0xe0d0a8,.9),0,0,0,g);[[-.02,.08],[.025,.085],[0,.1]].forEach(([x,y])=>mesh(sph(.03,8,6),mat(0x6a3a1a,.5),x,y,0,g))},
    hotteok:()=>{const m=mesh(sph(.1,12,8),mat(0xb8782a,.6),0,.03,0,g);m.scale.set(1,1,.35)},
    goguma:()=>{const m=mesh(sph(.06,10,8),mat(0x7a3a4a,.7),0,.05,0,g);m.scale.set(1,2,1);mesh(cyl(.05,.05,.03,10),mat(0xf0c050,.5),0,.15,0,g)},
    candy:()=>{mesh(sph(.06,12,8),mat(0xf06a8a,.25),0,.04,0,g);mesh(box(.02,.06,.002),mat(0xffffff),0,.04,-.058,g)},
    icebar:()=>{stick();mesh(box(.08,.18,.04),mat(0xf0a8c0,.4),0,.13,0,g)},
    beondegi:()=>{mesh(cyl(.07,.03,.14,10),mat(0xf4ecd8,.9),0,0,0,g);for(let i=0;i<4;i++)mesh(sph(.025,6,5),mat(0x7a4a24,.6),(i%2-.5)*.04,.08,(i>1?.02:-.02),g)},
    dalgona:()=>{stick();const d=mesh(cyl(.08,.08,.012,18),mat(0xd8901a,.35),0,.12,0,g);d.rotation.x=Math.PI/2},
    jjondeugi:()=>{mesh(box(.05,.26,.012),mat(0xe06a2a,.5),0,.08,0,g)},
    bung:()=>{const b=mesh(sph(.08,12,8),mat(0xc8862a,.6),0,.08,0,g);b.scale.set(.6,1.6,.4);const t=mesh(cyl(0,.05,.06,6),mat(0xc8862a,.6),0,-.07,0,g);t.scale.z=.4},
    tteokkochi:()=>{stick();[0,1,2].forEach(i=>{const m=mesh(sph(.035,8,6),mat(0xc83a2a,.4),0,.07+i*.06,0,g);m.scale.set(1,1.3,1)})},
    eomuk:()=>{stick();[0,1,2].forEach(i=>mesh(box(.08,.045,.02),mat(0xd8b880,.7),(i%2-.5)*.02,.07+i*.05,0,g))},
    cup:()=>{mesh(cyl(.07,.05,.12,12),mat(0xf4f0e8,.8),0,0,0,g);mesh(cyl(.065,.065,.01,12),mat(0xc83a1a,.4),0,.06,0,g)},
    hotdog:()=>{stick();const m=mesh(sph(.045,10,8),mat(0xc8902a,.6),0,.13,0,g);m.scale.y=2.4},
    cotton:()=>{stick();mesh(sph(.13,12,10),mat(0xf8b8d8,.9),0,.15,0,g)},
    ramen:()=>{mesh(cyl(.08,.06,.12,14),mat(0xf4f0e8,.7),0,0,0,g);mesh(cyl(.08,.08,.01,14),mat(0xc83a2a,.5),0,.06,0,g)},
    dakkochi:()=>{stick();[0,1,2].forEach(i=>mesh(sph(.04,8,6),mat(0x8a4a1a,.5),0,.07+i*.06,0,g))},
    ice:()=>{mesh(cyl(.05,.035,.1,12),mat(0xf4f0e8,.7),0,0,0,g);mesh(sph(.06,10,8),mat(0xf4e0b0,.5),0,.07,0,g)}};
  (S[k]||S.candy)();g.traverse(o=>{if(o.isMesh)o.castShadow=false});return g}
/* 가게·좌판 */
function snackStall(s){const g=grp(s.x,s.z,s.ry||0);const kind=s.stall||'table';
  if(kind==='cart'){const wd=mat(s.col||0x3a6a9a,.6);mesh(box(1.3,.7,.7),wd,0,.6,0,g);mesh(box(1.4,.05,.8),mat(0xd8d0c0),0,.97,0,g);[-1,1].forEach(k=>wheel(g,k*.45,.25,.4,.25,.06));
    const cp=mesh(box(1.6,.04,1),mat(s.awn||0xd84a3a,.8),0,1.85,0,g);[-1,1].forEach(k=>mesh(cyl(.02,.02,.9,5),mat(0x8a8a8a,.4,.5),k*.7,1.42,.4,g))}
  else if(kind==='box'){mesh(box(.8,.55,.5),mat(s.col||0x3a7ac8,.5),0,.28,0,g);mesh(box(.84,.06,.54),mat(0xf4f0e8,.6),0,.58,0,g)}
  else if(kind==='pot'){for(let i=0;i<3;i++)mesh(box(.26,.3,.26),mat(0x6a6258),Math.cos(i*2.1)*.36,.15,Math.sin(i*2.1)*.36,g);mesh(cyl(.42,.32,.42,16),mat(0x1e1e1e,.6,.4),0,.5,0,g);mesh(cyl(.4,.4,.02,16),mat(0xb08050,.5),0,.7,0,g);mesh(cyl(.2,.2,.02,10),std(0xff7a2a,.6,0,0xc83a10),0,.05,0,g)}
  else if(kind==='brazier'){mesh(cyl(.3,.24,.45,14),mat(0x3a3a3a,.8,.3),0,.23,0,g);mesh(cyl(.26,.26,.02,14),std(0xff7a2a,.6,0,0xc83a10),0,.45,0,g);mesh(box(.5,.3,.4),mat(0xc8b890,.95),.55,.15,0,g)}
  else{const t=table(0,0,0,.7,s.col);g.add(t);t.position.set(0,0,0);mesh(box(.9,.02,.64),mat(s.cloth||0xe8dcc0,.95),0,.74,0,g)}
  const top=kind==='cart'?1.0:kind==='box'?.62:kind==='brazier'?.47:kind==='pot'?.72:.76;
  for(let i=0;i<5;i++){const it=snackMesh(s.k);it.scale.setScalar(.8);it.position.set(-.3+i*.15,top+.06,-.05+(i%2)*.1);it.rotation.z=(i%2?.3:-.3);g.add(it)}
  if(s.sign!==false){const sg=sign(s.sign||`${s.name} ${s.price}`,0,0,0,0,.24,{bg:s.signBg||'#f4ecd8',fg:s.signFg||'#3a2a1a',fs:56,font:s.serif?SERIF:SANS,back:false});sg.parent.remove(sg);g.add(sg);sg.position.set(0,top+.42,.0);sg.rotation.y=0}
  const w=kind==='cart'?1.5:kind==='brazier'?1.2:.95,d=kind==='cart'?.9:.65;return {g,obs:rectObs(s.x,s.z,w,d,s.ry||0)};
}

/* ---------- 놀이 소품 ---------- */
const DDAKJI_COL=[[0xd8403a,0x3a6ac8],[0x3aa860,0xf0c030],[0x8a4ac8,0xf08a30]];
function ddakjiMesh(ci){const g=new THREE.Group();const c=DDAKJI_COL[ci%3];mesh(box(.3,.03,.3),mat(c[0],.8),0,.015,0,g);const x1=mesh(box(.4,.032,.04),mat(c[1],.8),0,.016,0,g);x1.rotation.y=Math.PI/4;const x2=mesh(box(.4,.032,.04),mat(c[1],.8),0,.016,0,g);x2.rotation.y=-Math.PI/4;return g}

/* ---------- 맵 지을 때 (병합 전): 좌판, 쪽지 물건, 놀이 자리 ---------- */
HOOKS.build.push(W=>{
  const L=lifeOf(W.id);W.life=L;W.lifeDyn=[];
  (L.snacks||[]).forEach(s=>{const st=snackStall(s);W.obs.push(st.obs);
    const ix=s.x+(-Math.sin(s.ry||0))*-1.1,iz=s.z+(-Math.cos(s.ry||0))*-1.1;
    W.ints.push({x:s.ix!=null?s.ix:ix,z:s.iz!=null?s.iz:iz,r:1.9,k:'R',label:`${s.name} 사 먹기 · ${s.price}`,fn:()=>buySnack(s)})});
  (L.memos||[]).forEach(m=>{const g=grp(m.x,m.z,(m.ry||0)+Math.PI);let y=0;if(!MEMO_ONGROUND.has(m.k)){const t=table(0,0,0,m.h||.62,m.col);g.add(t);t.position.set(0,0,0);y=t.userData.top}
    (MEMO_MAKE[m.k]||MEMO_MAKE.radio)(g,y);W.obs.push(rectObs(m.x,m.z,.9,.65,m.ry||0));
    const h=mesh(box(1,1.3,.9),M.hit,m.x,.65,m.z);h.rotation.y=m.ry||0;h.userData.memo=m;W.hits.push(h);
    const fx=Math.sin(m.ry||0),fz=Math.cos(m.ry||0);
    W.ints.push({x:m.x+fx*.9,z:m.z+fz*.9,r:1.6,k:'R',label:`추억 쪽지 · ${m.t}`,fn:()=>openMemo(m)});m.ax=m.x;m.ay=y+.6;m.az=m.z});
  (L.games||[]).forEach(gm=>{gm.state=null;const fx=-Math.sin(gm.ry||0),fz=-Math.cos(gm.ry||0);
    if(gm.type==='band'){const w=gm.w||2.6,px=Math.cos(gm.ry||0)*w/2,pz=-Math.sin(gm.ry||0)*w/2;[-1,1].forEach(s=>{mesh(cyl(.05,.06,.8,8),mat(0x8a6a48),gm.x+px*s,.4,gm.z+pz*s);W.obs.push([gm.x+px*s-.08,gm.z+pz*s-.08,gm.x+px*s+.08,gm.z+pz*s+.08])});
      const b=mesh(box(w,.012,.012),mat(0xf0e8d0,.7),gm.x,.42,gm.z);b.rotation.y=gm.ry||0}
    if(gm.type==='marble'){const r=mesh(geo('mring',()=>new THREE.RingGeometry(.48,.52,32)),new THREE.MeshBasicMaterial({color:0xf4f0e0,transparent:true,opacity:.7,depthWrite:false}),gm.x,.02,gm.z);r.rotation.x=-Math.PI/2;r.userData.noShadow=true}
    if(gm.type==='hoop')mesh(cyl(.03,.03,.9,6),mat(0x7a5a38),gm.x+.25,.45,gm.z).rotation.z=.25;
    if(GXB[gm.type])GXB[gm.type](W,gm);
    const lab={ddakji:'딱지치기',marble:'구슬치기',jegi:'제기차기',gonggi:'공기놀이',band:'고무줄놀이',hoop:'굴렁쇠 굴리기',swing:'단오 그네 뛰기',neol:'널뛰기',tuho:'투호 던지기',yut:'윷 던지기',lantern:'등불 띄우기'}[gm.type];
    const it={x:gm.ix!=null?gm.ix:gm.x,z:gm.iz!=null?gm.iz:gm.z,r:gm.ir||(gm.type==='band'?2.2:1.9),k:'R',label:lab,fn:()=>playGame(gm)};
    if(gm.type==='jegi')it.toggle=()=>gm.state&&gm.state.on?'제기 차기 (R을 박자 맞춰 톡톡)':null;
    if(gm.type==='hoop')it.toggle=()=>LF.hoop?null:null;
    W.ints.push(it)});
});

/* ---------- 맵을 다 지은 뒤 ---------- */
HOOKS.map.push(W=>{
  rideOff(true);gameStopAll();if(LF.snack)dropSnack();bubClear();
  LF.memoTags.forEach(t=>t.el.remove());LF.memoTags=(W.life.memos||[]).map(m=>{const el=document.createElement('div');el.className='tag memo';el.textContent='추억 쪽지';el.hidden=true;labelsEl.appendChild(el);const o=new THREE.Object3D();o.position.set(m.x,m.ay+.25,m.z);scene.add(o);return {el,o,m}});
  /* 움직이는 놀이 조각은 병합하지 않으려고 지은 뒤에 붙여요 */
  (W.life.games||[]).forEach(gm=>{const P0=W.group;
    if(gm.type==='ddakji'){gm.tgt=ddakjiMesh(1);gm.tgt.position.set(gm.x,0,gm.z);P0.add(gm.tgt);gm.mine=ddakjiMesh(0);gm.mine.visible=false;P0.add(gm.mine)}
    if(gm.type==='marble'){gm.mb=[0,1,2,3].map(i=>{const m=new THREE.Mesh(sph(.05,10,8),std([0x3a8ad8,0xd84a3a,0x3ab060,0xf0c030][i],.15,.1));m.castShadow=false;P0.add(m);return m});marbleReset(gm)}
    if(gm.type==='jegi'){const g=new THREE.Group();mesh(cyl(.06,.06,.03,12),mat(0xd8b850,.4,.6),0,0,0,g);const t=mesh(cyl(.09,.01,.22,8,1),mat(0xf06a8a,.9),0,.12,0,g);g.visible=false;P0.add(g);gm.jg=g}
    if(gm.type==='gonggi'){gm.st=[0,1,2,3,4].map(i=>{const m=new THREE.Mesh(sph(.045,8,6),mat([0xf04a6a,0xf0c030,0x3ab0e0,0x6ac04a,0xb06ae0][i],.4));P0.add(m);return m});gonggiReset(gm)}
    if(GXM[gm.type])GXM[gm.type](W,gm);
    if(gm.type==='hoop'){const g=new THREE.Group();const t=new THREE.Mesh(geo('hoop',()=>new THREE.TorusGeometry(.36,.022,6,28)),mat(0x8a8a90,.35,.7));g.add(t);g.position.set(gm.x,.37,gm.z);g.rotation.set(-.15,(gm.ry||0)+Math.PI/2,0);P0.add(g);gm.hp=g}
  });
  initWalkers(W);LF.pedAt=performance.now()+rr(40,80)*1000;
  skyCapture();if(LF.amb){LF.amb.shots=ambShots();LF.amb.i=-1;skyStart();ambNext()}
});

/* ================= 사 먹기 ================= */
function buySnack(s){
  if(LF.ride)return;if(LF.snack)dropSnack();
  sayMe(s.say||`${s.name} 하나 주세요!`,2.4);if(s.price)toast(`${s.name} · ${s.price}`);coinSfx();
  setTimeout(()=>{if(!world||world.life!==lifeOf(curMap))return;const m=snackMesh(s.k);m.position.set(0,-.5,-.07);m.rotation.x=-.75;player.armL.add(m);LF.snack={k:s.k,name:s.name,bites:3,mesh:m,eatT:0};player.snackHold=true;pub()},500);
}
function dropSnack(){if(!LF.snack)return;LF.snack.mesh.parent&&LF.snack.mesh.parent.remove(LF.snack.mesh);LF.snack=null;player.snackHold=false;player.snackEat=0;pub()}
const YUM=['냠냠','오물오물','음~ 맛있다','바삭!','쫀득쫀득','후후, 뜨거워'];
function eatSnack(){const s=LF.snack;if(!s||player.snackEat>0)return;player.snackEat=1.1;s.bites--;pub();
  sayMe(s.bites>0?pick(YUM):'다 먹었다! 맛있다',2);eatSfx();
  if(s.bites<=0)setTimeout(()=>{if(LF.snack===s)dropSnack()},1000);else s.mesh.scale.setScalar(.6+s.bites*.14)}

/* ================= 작은 놀이 ================= */
function gameStopAll(){(world&&world.life&&world.life.games||[]).forEach(gm=>{if(gm.state&&GXS[gm.type])GXS[gm.type](gm);gm.state=null;if(gm.jg)gm.jg.visible=false;if(gm.mine)gm.mine.visible=false});LF.game=null;if(LF.hoop)hoopDrop(true)}
function faceTo(x,z){const p=player.g.position;player.face=Math.atan2(-(x-p.x),-(z-p.z))}
function setKind(k){if(player.kind!==k){player.kind=k;pub()}}
function playGame(gm){
  if(player.seat||LF.ride)return;
  if(gm.type==='hoop'){if(LF.hoop)hoopDrop();else hoopTake(gm);return}
  if(gm.type==='jegi'){jegiPress(gm);return}
  if(GXP[gm.type]){GXP[gm.type](gm);return}
  if(LF.game&&LF.game!==gm){}
  if(gm.state)return;
  if(gm.type==='band'){const p=player.g.position;if(Math.hypot(p.x-gm.x,p.z-gm.z)>.5){walkTo(gm.x,gm.z+.01,()=>playGame(gm));return}}
  faceTo(gm.x,gm.z);gm.state={t:0,hit:Math.random()};LF.game=gm;gameSfx(gm.type,0);
}
function gameTick(dt){
  const W=world;if(!W||!W.life)return;
  (W.life.games||[]).forEach(gm=>{const s=gm.state;
    if(gm.type==='jegi'){jegiTick(gm,dt);return}
    if(GXT[gm.type]){GXT[gm.type](gm,dt);return}
    if(!s)return;s.t+=dt;const t=s.t;
    if(gm.type==='ddakji'){
      if(t<.45)setKind('toss');else if(t<1.1)setKind('slam');else setKind('stand');
      if(t>=.45&&!s.thrown){s.thrown=true;gameSfx('ddakji',1);const p=player.g.position;gm.mine.visible=true;gm.mine.position.set(gm.x+(p.x-gm.x)*.25+.12,0,gm.z+(p.z-gm.z)*.25-.08);gm.mine.rotation.y=Math.random()*3;s.flip=s.hit<.38}
      if(s.thrown&&s.flip&&t<.85){const u=clamp((t-.45)/.4,0,1);gm.tgt.position.y=Math.sin(u*Math.PI)*.35;gm.tgt.rotation.x=(gm.flipped?Math.PI:0)+u*Math.PI}
      if(s.thrown&&!s.flip&&t<.75){gm.tgt.position.y=Math.max(0,Math.sin((t-.45)*20))*.03}
      if(t>.9&&!s.said){s.said=true;if(s.flip){gm.flipped=!gm.flipped;sayMe(pick(['넘어갔다!','뒤집혔다! 내 거다','야호, 딱지 땄다']))}else sayMe(pick(['꿈쩍도 안 하네','바람만 휙~','한 번만 더!','딱지가 너무 두껍잖아']))}
      if(t>2.6){gm.mine.visible=false;gm.tgt.position.y=0;gm.tgt.rotation.x=gm.flipped?Math.PI:0;gm.state=null;LF.game=null}}
    else if(gm.type==='marble'){
      setKind(t<2.2?'crouch':'stand');const m=gm.mb[3];
      if(t>.35&&t<1.05){const u=(t-.35)/.7,p=player.g.position;const sx=p.x+(gm.x-p.x)*.35,sz=p.z+(gm.z-p.z)*.35;m.position.set(sx+(gm.x-sx)*u,.05,sz+(gm.z-sz)*u);m.visible=true}
      if(t>=1.05&&!s.hitDone){s.hitDone=true;s.ok=s.hit<.45;if(s.ok){gameSfx('marble',1);s.dir=Math.random()*6.28}else gameSfx('marble',2)}
      if(s.ok&&t>1.05&&t<2){const u=(t-1.05)/.95;const b=gm.mb[0];b.position.x=gm.x+.12+Math.cos(s.dir)*u*1.1;b.position.z=gm.z+Math.sin(s.dir)*u*1.1}
      if(t>1.3&&!s.said){s.said=true;sayMe(s.ok?pick(['딱! 맞았다','구슬 하나 땄다!','명중이다']):pick(['데구루루… 아깝다','살짝 빗나갔네','손가락이 미끄러졌어']))}
      if(t>3.2){marbleReset(gm);gm.state=null;LF.game=null}}
    else if(gm.type==='gonggi'){
      setKind(t<2.6?'crouch':'stand');const a=gm.st[0];const cyc=t%0.8,up=cyc<.8?Math.sin(cyc/.8*Math.PI):0;
      if(t<2.4){a.position.y=.05+up*.7;const k=Math.floor(t/.8);if(k>=1)gm.st[k].position.y=.05+Math.min(.1,cyc*.2)}
      if(t>2.5&&!s.said){s.said=true;gonggiReset(gm);sayMe(pick(['한 알 성공!','두 알도 거뜬하지','꺾기까지 해냈다','앗, 하나 떨어뜨렸다','손등에 다 올렸다!']));gameSfx('gonggi',1)}
      if(t>3.4){gm.state=null;LF.game=null}}
    else if(gm.type==='band'){
      setKind(t<3.2?'hop':'stand');if(Math.floor(t*2.33)!==s.k){s.k=Math.floor(t*2.33);if(t<3.2)gameSfx('band',1)}
      if(t>3.3&&!s.said){s.said=true;sayMe(pick(['폴짝폴짝! 발에 딱 걸었다','한 단 더 올려 볼까?','휴, 숨차다~','무릎 높이까지 성공!']))}
      if(t>3.6){gm.state=null;LF.game=null}}
    const p=player.g.position;if(gm.state&&Math.hypot(p.x-gm.x,p.z-gm.z)>3.5){gm.state=null;LF.game=null;setKind('stand')}
  });
  if(LF.hoop)hoopTick(dt);
}
function marbleReset(gm){[[.12,0],[-.08,.1],[-.06,-.11]].forEach(([a,b],i)=>gm.mb[i].position.set(gm.x+a,.05,gm.z+b));gm.mb[3].visible=false}
function gonggiReset(gm){gm.st.forEach((m,i)=>m.position.set(gm.x+Math.cos(i*1.3)*.18,.05,gm.z+Math.sin(i*1.3)*.18))}
/* 제기차기: R을 누를 때 제기가 발 근처로 내려와 있으면 다시 차올려요. 점수는 없어요. */
function jegiPress(gm){
  const s=gm.state;if(!s||!s.on){gm.state={on:true,y:1.05,vy:1.6,n:0,drop:0};gm.jg.visible=true;LF.game=gm;sayMe('제기 차기 시작!',1.6);return}
  if(s.drop)return;if(s.y<1.15&&s.vy<=.5){s.vy=3.9;s.n++;player.kickT=.3;setKind('kick');gameSfx('jegi',1);if(s.n%3===1||Math.random()<.35)sayMe(pick(['통!','또 통!','통통!','가볍다~','발등에 착!']),1.1)}
}
function jegiTick(gm,dt){const s=gm.state;if(!s||!s.on)return;const p=player.g.position,f=player.face;
  if(player.kickT>0){player.kickT-=dt;if(player.kickT<=0&&player.kind==='kick')setKind('stand')}
  const fx=p.x-Math.sin(f)*.42,fz=p.z-Math.cos(f)*.42;
  if(s.drop){s.drop-=dt;if(s.drop<=0){gm.state=null;gm.jg.visible=false;if(LF.game===gm)LF.game=null}return}
  s.vy-=5.6*dt;s.y+=s.vy*dt;gm.jg.position.set(fx,Math.max(.02,s.y),fz);gm.jg.rotation.z=Math.sin(s.y*3)*.3;
  if(s.y<=.03){s.drop=1.4;s.y=.02;sayMe(s.n>=6?'오늘 발이 가볍다! 툭, 떨어졌다':pick(['앗, 떨어졌다~','아이고, 발이 꼬였네','한 번 더 해 볼까?']),2.2)}
  if(Math.hypot(p.x-gm.x,p.z-gm.z)>4||player.seat){gm.state=null;gm.jg.visible=false;if(LF.game===gm)LF.game=null}}
/* 굴렁쇠: 집어 들면 걷는 동안 앞에서 굴러가요 */
function hoopTake(gm){LF.hoop={gm,roll:0,last:player.g.position.clone(),said:0};const st=mesh(cyl(.012,.012,.7,5),mat(0x7a5a38),0,-.6,-.2,player.armR);st.rotation.x=.9;LF.hoop.stick=st;player.hoopOn=true;sayMe('또르르르~',1.8);gameSfx('hoop',1);pub()}
function hoopDrop(silent){const h=LF.hoop;if(!h)return;h.stick.parent&&h.stick.parent.remove(h.stick);const gm=h.gm;if(gm.hp){gm.hp.position.set(gm.x,.37,gm.z);gm.hp.rotation.set(-.15,(gm.ry||0)+Math.PI/2,0)}LF.hoop=null;player.hoopOn=false;if(!silent){sayMe('굴렁쇠는 제자리에!',1.6);pub()}}
function hoopTick(dt){const h=LF.hoop,p=player.g.position,f=player.face;if(player.seat||LF.ride){hoopDrop(true);return}
  const d=Math.hypot(p.x-h.last.x,p.z-h.last.z);h.last.copy(p);h.roll+=d/.36;h.said+=d;if(h.said>14){h.said=0;if(Math.random()<.5)sayMe(pick(['또르르~','굴렁굴렁','안 넘어지게 살살']),1.4)}
  h.gm.hp.position.set(p.x-Math.sin(f)*.8,.37,p.z-Math.cos(f)*.8);h.gm.hp.rotation.set(0,f+Math.PI/2,-h.roll)}

/* ================= 탈것 ================= */
function rideDefs(){return world?world.movers.filter(m=>m.ride&&!m.period):[]}
function nearRide(){const p=player.g.position;let best=null,bd=1e9;for(const m of rideDefs()){const q=m.g.position,r=m.ride.r||3.6;const d=Math.hypot(q.x-p.x,q.z-p.z);if(d<r&&d<bd){bd=d;best=m}}return best}
function stopName(m,i){if(i<0)return null;return m.ping?(m.ride.ends||['출발지','종점'])[i]:m.stops&&m.stops[i]?m.stops[i][2]:null}
function nextStop(m){if(m.ping)return stopName(m,m.dir>0?1:0);if(m.stops)return stopName(m,m.next==null?0:m.next);return null}
function board(m){
  if(player.seat)standUp();if(player.full.length||player.target)cancelPath();gameStopAll();
  const d=m.ride;LF.ride={m,d,pov:!!d.pov,since:performance.now()};player.kind='idle';player.sitY=.55;
  if(d.pov){player.g.visible=false;m.g.visible=false;rideFrame.className='rideframe '+(d.frame||(d.name==='전차'?'tram':d.name.includes('버스')?'bus':'taxi'));rideFrame.hidden=false;goal.az=goal.base=0;goal.po=1.2;camera.fov=d.fov||62;camera.updateProjectionMatrix()}else{goal.r=d.camR||9;goal.po=1.05}
  viewMode='ride';hint.hidden=true;toast(d.hello||`${d.name}에 탔어요. 정류장에 서면 E로 내려요`);rideSfx(d);pub();
}
const rideFrame=$('#rideFrame');
function rideOff(silent){const R=LF.ride;if(!R)return;LF.ride=null;player.g.visible=true;R.m.g.visible=true;rideFrame.hidden=true;player.g.position.y=0;player.kind='stand';
  if(viewMode==='ride'){viewMode='all';setOverview(!!silent)}
  if(!silent)pub()}
function alight(){const R=LF.ride;if(!R)return;const m=R.m,q=m.g.position,ry=m.g.rotation.y;const px=Math.sin(ry),pz=Math.cos(ry);
  const nm=stopName(m,m.atStop);let best=null,bd=1e9;
  for(const s of [1,-1])for(const k of [2,2.8,3.6,4.6]){const x=q.x+px*k*s,z=q.z+pz*k*s;if(x<BX[0]||x>BX[2]||z<BX[1]||z>BX[3])continue;const ix=nearestFree(cellX(x),cellZ(z));if(ix<0)continue;const fx=GX0+((ix%GW)+.5)*CS,fz=GZ0+(((ix/GW)|0)+.5)*CS;const dd=Math.hypot(fx-q.x,fz-q.z)+(k-2)*.1;if(dd<bd){bd=dd;best=[fx,fz]}}
  if(!best){const ix=nearestFree(cellX(clampX(q.x)),cellZ(clampZ(q.z)));if(ix<0){toast('내릴 자리가 없어요. 다음 정류장에서 내려요');return}best=[GX0+((ix%GW)+.5)*CS,GZ0+(((ix/GW)|0)+.5)*CS]}
  rideOff();player.g.position.set(best[0],0,best[1]);faceTo(q.x,q.z);player.face+=Math.PI;toast(nm?`${nm}에서 내렸어요`:'내렸어요');pub()}
function rideActs(acts){const R=LF.ride,m=R.m;const at=stopName(m,m.atStop);
  if(at)acts.push({k:'E',label:`${at}에서 내리기`,fn:alight,hot:true});
  else{const nx=nextStop(m);acts.push({k:'E',label:nx?`다음 정류장: ${nx}`:'정류장에서 내려요',fn:()=>toast('탈것이 정류장에 서면 내릴 수 있어요')})}
  if(LF.snack)acts.push({k:'Q',label:`${LF.snack.name} 한 입`,fn:eatSnack})}
let ridePubT=0;
function rideTick(dt,now){const R=LF.ride;if(!R)return;const m=R.m;if(!world||world.movers.indexOf(m)<0){rideOff(true);return}
  m.g.updateMatrixWorld(true);LV.set(...(R.d.seat||[0,.5,0]));m.g.localToWorld(LV);player.g.position.copy(LV);
  const yaw=m.ping?Math.atan2(-(m.seg[0].b[1]-m.seg[0].a[1]),m.seg[0].b[0]-m.seg[0].a[0]):m.g.rotation.y;
  player.face=yaw-Math.PI/2+(R.d.face||0);player.g.rotation.y=player.face;
  if(player.sipT<=0&&player.kind!=='idle')player.kind='idle';player.sitY=.55;
  if(now-ridePubT>150){ridePubT=now;pub()}
  if(viewMode==='ride'&&!R.pov){goal.t.set(LV.x,LV.y+1.1,LV.z)}}
function rideCam(){const R=LF.ride;if(!R||!R.pov||viewMode!=='ride')return false;const m=R.m;
  const yaw=(m.ping?Math.atan2(-(m.seg[0].b[1]-m.seg[0].a[1]),m.seg[0].b[0]-m.seg[0].a[0]):m.g.rotation.y)-Math.PI/2+(R.d.look||0)+cam.az;
  const pitch=clamp((1.2-cam.po)*.7,-.45,.6);LV.set(...(R.d.eye||[0,1.6,0]));m.g.localToWorld(LV);camera.position.copy(LV);
  LV2.set(LV.x-Math.sin(yaw)*10,LV.y+Math.tan(pitch)*10,LV.z-Math.cos(yaw)*10);camera.lookAt(LV2);return true}

/* ================= 동네 사람들: 말 걸기와 하루 일과 ================= */
function nearNpc(){if(!world)return null;const p=player.g.position;let best=null,bd=2.1;for(const n of world.npcs){const q=n.av.g.position;if(q.y>.3)continue;const d=Math.hypot(q.x-p.x,q.z-p.z);if(d<bd){bd=d;best=n}}return best}
let lineBag=[];
function talkNpc(n){const L=world.life;const pool=L.lines||['안녕하세요.'];if(!lineBag.length)lineBag=pool.map((_,i)=>i).sort(()=>Math.random()-.5);const line=pool[lineBag.pop()]||pool[0];
  const p=player.g.position,q=n.av.g.position;if(!n.path){n.faceBack=n.faceBack==null?n.av.face:n.faceBack;n.av.face=Math.atan2(-(p.x-q.x),-(p.z-q.z));n.turnT=5}
  if(n.rt){n.rt.pause=5}faceTo(q.x,q.z);bubble(n.av.head,line,4.6,.8);talkSfx()}
/* 동네 주민: 시대마다 몇 명이 집, 가게, 자리, 놀이터 사이를 오가요(틀어 두기 밤엔 집으로) */
const RES_TOPS={joseon:[0xf2eee4,0xe8e2d2,0xc8d0d8,0xe6d6c0],gaehwa:[0x2a2a2e,0x5a4a3a,0xf2eee4,0x3a4a5a],y60:[0x8a7a6a,0x5a6a7a,0xd8c8b0,0x6a5a4a],y70:[0xf0e8d8,0x6a8aa8,0xc8a86a,0x8a4a3a]};
function addResidents(W){const L=W.life||{};const n=L.residents==null?3:L.residents;if(!n)return[];const rng=mulberry32(W.id.length*71+3),B=W.bounds,out=[];const tops=RES_TOPS[W.id]||TOPS;
  for(let k=0;k<200&&out.length<n;k++){const x=B[0]+5+rng()*(B[2]-B[0]-10),z=B[1]+5+rng()*(B[3]-B[1]-10);if(isBlocked(x,z)||isBlocked(x+.6,z)||isBlocked(x-.6,z)||isBlocked(x,z+.6)||isBlocked(x,z-.6))continue;if(out.some(o=>Math.hypot(o.av.g.position.x-x,o.av.g.position.z-z)<8))continue;if(!astar(W.door[0],W.door[1],x,z))continue;
    const P0=P;P=W.group;const o=npc(W,{x,z,top:tops[Math.floor(rng()*tops.length)],hair:HAIRS[Math.floor(rng()*HAIRS.length)],face:rng()*6.28,hat:L.resHat||undefined});P=P0;o.res=true;out.push(o)}return out}
function initWalkers(W){LF.walkers=[];addResidents(W);const cands=W.npcs.filter(n=>!n.path&&!n.cheer&&!n.swing&&!n.av.sitting&&(!n.kind||n.kind==='stand')&&n.av.g.parent===W.group&&!isBlocked(n.av.g.position.x,n.av.g.position.z));
  const picks=cands.filter(n=>n.res);for(const n of cands){if(n.res)continue;const q=n.av.g.position;if(picks.every(o=>Math.hypot(o.av.g.position.x-q.x,o.av.g.position.z-q.z)>6))picks.push(n);if(picks.length>=7)break}
  const spots=[];(W.ints||[]).forEach(i=>spots.push([i.x,i.z]));W.seats.forEach(s=>spots.push(s.ap));if(W.staff)spots.push(W.staff.ip);
  picks.forEach(n=>{const q=n.av.g.position;const near=spots.filter(s=>Math.hypot(s[0]-q.x,s[1]-q.z)<(n.res?60:24)&&!isBlocked(s[0],s[1]));if(near.length<2)return;
    n.rt={home:[q.x,q.z,n.av.face],spots:near,state:'idle',until:performance.now()+rr(6,30)*1000,pts:null,i:0,pause:0,away:false};LF.walkers.push(n)})}
function walkersTick(dt,now){const night=LF.sky&&LF.sky.on&&LF.sky.night>.6;
  for(const n of world.npcs)if(n.turnT>0){n.turnT-=dt;if(n.turnT<=0&&n.faceBack!=null&&!n.rt){n.av.face=n.faceBack;n.faceBack=null}}
  for(const n of LF.walkers){const r=n.rt,av=n.av,q=av.g.position;
    if(r.pause>0){r.pause-=dt;if(av.kind==='walk')av.kind='stand';continue}
    if(r.state==='idle'){if(now<r.until)continue;let tgt;if(r.away||night)tgt=r.home;else tgt=pick(r.spots);if(night&&!r.away){r.until=now+20000;continue}
      const pts=astar(q.x,q.z,tgt[0],tgt[1]);if(!pts||!pts.length){r.until=now+rr(10,25)*1000;continue}r.pts=pts;r.i=0;r.state='walk';r.away=tgt!==r.home;av.kind='walk'}
    else if(r.state==='walk'){const [tx,tz]=r.pts[r.i];const dx=tx-q.x,dz=tz-q.z,d=Math.hypot(dx,dz),st=1.05*dt;
      if(d<=st){q.x=tx;q.z=tz;r.i++;if(r.i>=r.pts.length){r.state='idle';av.kind='stand';r.until=now+rr(15,45)*1000;if(!r.away)av.face=r.home[2]}}
      else{q.x+=dx/d*st;q.z+=dz/d*st;av.face=Math.atan2(-dx,-dz);av.kind='walk'}}}
}
/* 장수 외침: 몇 분마다 한 번, 소리와 자막으로 */
function pedTick(now){if(!world||!world.life||!(world.life.peddlers||[]).length||now<LF.pedAt)return;LF.pedAt=now+rr(140,260)*1000;const p=pick(world.life.peddlers);caption(p.cap,7);pedSound(p.k)}

/* ================= 추억 쪽지 ================= */
const memoSheet=$('#memoSheet');
function openMemo(m){$('#memoT').textContent=m.t;$('#memoD').textContent=m.d;$('#memoEra').textContent=MAPS[curMap].cap;memoSheet.dataset.era=curMap;memoSheet.hidden=false;keys.clear();talkSfx();setTimeout(()=>$('#memoX').focus(),0)}
function closeMemo(){memoSheet.hidden=true}
$('#memoX').addEventListener('click',closeMemo);memoSheet.addEventListener('click',e=>{if(e.target===memoSheet)closeMemo()});memoSheet.addEventListener('keydown',e=>{if(e.key==='Escape')closeMemo()});
function memoTagTick(){const p=player.g.position;for(const t of LF.memoTags){const d=Math.hypot(t.m.x-p.x,t.m.z-p.z);if(d>10||LF.amb||LF.ride){t.el.hidden=true;continue}place(t.el,t.o,0);t.el.style.opacity=d<2.2?0:clamp((10-d)/5,0,1)}}

/* ================= 틀어 두기: 카메라 산책 ================= */
const AMB_SHOT=24;
const ambBtn=$('#ambBtn'),ambFade=$('#ambFade'),ambCap=$('#ambCap');
function ambShots(){const id=curMap;if(LF.shotCache[id])return LF.shotCache[id];const W=world;const out=[];
  const batch=new Set();(W.batchRoots||[]).forEach(R=>R.list.forEach(b=>{if(b.mesh)batch.add(b.mesh)}));
  const objs=[];W.group.traverse(o=>{if(!o.isMesh||batch.has(o)||o.material===M.hit||o===skyDome||o.userData.seat)return;const m=o.material;if(Array.isArray(m)||!m||m.visible===false||(m.transparent&&m.opacity<.35))return;if(POOL.roots.has(o.parent)||o.userData.pooled)return;objs.push(o)});
  const rc=new THREE.Raycaster();rc.layers.enableAll();
  const clear=(e,a,need)=>{LV.set(a[0]-e[0],a[1]-e[1],a[2]-e[2]);const len=LV.length();LV.normalize();rc.set(LV2.set(...e),LV);rc.far=len;const h=rc.intersectObjects(objs,false)[0];return !h||h.distance>Math.min(need,len*.8)};
  const c=W.cam,t=c.t;const R=overviewR(),po=c.po;
  const ov=az=>[t[0]+R*Math.sin(po)*Math.sin(az),t[1]+R*Math.cos(po),t[2]+R*Math.sin(po)*Math.cos(az)];
  out.push({e0:ov(-.2),e1:ov(.2),a0:t.slice(),a1:t.slice(),fov:c.fov||55,name:'overview'});
  out.push({e0:[t[0]-7,t[1]+24,t[2]+16],e1:[t[0]+7,t[1]+24,t[2]+14],a0:[t[0]-2,0,t[2]-6],a1:[t[0]+2,0,t[2]-8],fov:50,name:'crane'});
  const mv=W.movers.find(m=>m.ride&&!m.period)||W.movers.find(m=>!m.period);if(mv)out.push({follow:mv,fov:52,name:'follow',ph:Math.random()*6});
  /* 자리 시점: 서로 멀리 떨어진 자리를 골라요 */
  const seats=W.seats.slice();const chosen=[];
  while(seats.length&&chosen.length<6){let best=null,bd=-1;for(const s of seats){const d=chosen.length?Math.min(...chosen.map(o=>Math.hypot(o.x-s.x,o.z-s.z))):Math.hypot(s.x-t[0],s.z-t[2]);if(d>bd){bd=d;best=s}}seats.splice(seats.indexOf(best),1);if(chosen.length&&bd<7)break;
    const fx=-Math.sin(best.face),fz=-Math.cos(best.face),px=-fz,pz=fx,ey=(best.hipsY||.6)+.95;
    const e0=[best.x-fx*1.1-px*.7,ey+.2,best.z-fz*1.1-pz*.7],e1=[best.x-fx*1.1+px*.7,ey,best.z-fz*1.1+pz*.7],a=[best.x+fx*22,ey-.6,best.z+fz*22];
    if(clear(e0,a,7)&&clear(e1,a,7)){chosen.push(best);out.push({e0,e1,a0:a,a1:[a[0]+px*1.5,a[1],a[2]+pz*1.5],fov:58,name:'seat'+best.id})}}
  /* 골목 시점: 빈 칸 몇 곳에서 맵 가운데 쪽을 봐요 */
  const rng=mulberry32(id.length*131+7);const st=[];const B=W.bounds;
  for(let k=0;k<60&&st.length<3;k++){const x=B[0]+6+rng()*(B[2]-B[0]-12),z=B[1]+6+rng()*(B[3]-B[1]-12);if(isBlocked(x,z)||isBlocked(x+1.2,z)||isBlocked(x-1.2,z)||isBlocked(x,z+1.2)||isBlocked(x,z-1.2))continue;
    if(out.some(o=>o.e0&&Math.hypot(o.e0[0]-x,o.e0[2]-z)<10))continue;const dx=t[0]-x,dz=t[2]-z,dl=Math.hypot(dx,dz)||1;if(dl<8)continue;
    const e0=[x,1.7,z],a=[x+dx/dl*20,1.3,z+dz/dl*20];if(!clear(e0,a,9))continue;const px=-dz/dl,pz=dx/dl;st.push(1);out.push({e0,e1:[x+px*1.2,1.9,z+pz*1.2],a0:a,a1:[a[0]-px*2,a[1],a[2]-pz*2],fov:60,name:'street'})}
  return LF.shotCache[id]=out}
/* 탭을 숨겼다 돌아오면 브라우저가 Wake Lock을 풀어서 다시 잡아요 */
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&(LF.amb||running))keepAwake(true)});
function ambStart(){if(LF.amb||!curMap||modalOpen()||!world)return;soundPop.hidden=true;
  LF.amb={shots:ambShots(),i:-1,t:AMB_SHOT,prev:viewMode};document.body.classList.add('amb');viewMode='amb';keepAwake(true);hint.hidden=true;
  ambFade.classList.add('on');setTimeout(()=>{if(LF.amb)ambNext()},700);skyStart();if(sndOn===false){}
}
function ambStop(){const A=LF.amb;if(!A)return;LF.amb=null;document.body.classList.remove('amb');ambFade.classList.add('on');ambCap.classList.remove('show');
  if(!running)keepAwake(false);skyRevert();
  setTimeout(()=>{if(LF.amb)return;if(LF.ride){viewMode='ride';if(!LF.ride.pov){camera.fov=world.cam.fov||55;camera.updateProjectionMatrix()}}else{viewMode='all';setOverview(true);camera.fov=world?world.cam.fov||55:55;camera.updateProjectionMatrix()}ambFade.classList.remove('on')},260)}
function ambNext(){const A=LF.amb;if(!A)return;A.i=(A.i+1)%A.shots.length;A.t=0;const s=A.shots[A.i];camera.fov=s.fov||55;camera.updateProjectionMatrix();ambFade.classList.remove('on');ambCaption()}
function ambCaption(){const S=LF.sky;const now=typeof radioNow==='function'?radioNow():'';ambCap.innerHTML='';const b=document.createElement('b');b.textContent=MAPS[curMap].cap;const sm=document.createElement('span');sm.textContent=[S?TOD_NAME[S.curTod]:'',S?WEATHER_NAME[S.curW]:''].filter(Boolean).join(' · ');ambCap.append(b,sm);if(now){const m=document.createElement('span');m.textContent='♪ '+now;ambCap.append(m)}ambCap.classList.add('show');clearTimeout(ambCap._t);ambCap._t=setTimeout(()=>ambCap.classList.remove('show'),6500)}
const ease=u=>u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2;
function ambCam(dt){const A=LF.amb;if(!A||A.i<0)return!!A;A.t+=dt;const s=A.shots[A.i],u=ease(clamp(A.t/AMB_SHOT,0,1));
  if(s.follow){/* 탈것을 옆·뒤에서 따라가요. 옆은 비어 있는 쪽으로 */const m=s.follow,q=m.g.position,ry=m.g.rotation.y,fx=Math.cos(ry),fz=-Math.sin(ry),sx=Math.sin(ry),sz=Math.cos(ry);
    if(A.t<.05||s.side==null){s.side=isBlocked(q.x+sx*7,q.z+sz*7)&&!isBlocked(q.x-sx*7,q.z-sz*7)?-1:1}
    const ex=q.x+sx*7.5*s.side-fx*7,ez=q.z+sz*7.5*s.side-fz*7;LV2.set(q.x+fx*2,q.y+1.4,q.z+fz*2);camera.position.lerp(LV.set(ex,3.6,ez),A.t<.05?1:1-Math.exp(-dt*1.6));camera.lookAt(LV2)}
  else{camera.position.set(s.e0[0]+(s.e1[0]-s.e0[0])*u,s.e0[1]+(s.e1[1]-s.e0[1])*u,s.e0[2]+(s.e1[2]-s.e0[2])*u);camera.lookAt(s.a0[0]+(s.a1[0]-s.a0[0])*u,s.a0[1]+(s.a1[1]-s.a0[1])*u,s.a0[2]+(s.a1[2]-s.a0[2])*u)}
  if(A.t>AMB_SHOT-1.1&&!ambFade.classList.contains('on'))ambFade.classList.add('on');if(A.t>=AMB_SHOT)ambNext();return true}
ambBtn.addEventListener('click',e=>{e.stopPropagation();ambStart()});
['keydown','pointerdown','wheel','touchstart'].forEach(ev=>document.addEventListener(ev,e=>{if(!LF.amb)return;if(ev==='keydown'&&(e.key==='Shift'||e.key==='Control'||e.key==='Alt'||e.key==='Meta'))return;e.preventDefault();e.stopPropagation();ambStop()},{capture:true,passive:false}));

/* ---------- 시간대와 날씨 ---------- */
const TOD_NAME={day:'낮',dusk:'노을',night:'밤'},WEATHER_NAME={clear:'맑음',rain:'비',snow:'눈',fog:'안개'};
const GEN={day:{bg:0xbcd4ea,fog:0xc8d8e8,top:0x4a86d0,hor:0xcfe0ee,bot:0x9aa49a,sunCol:0xfff2d8,hemi:[0xeaf2ff,0x6a6050,.78],sun:[0xfff4e0,1.15],fill:[0xbcd0ff,.35],exp:1},
  dusk:{bg:0xe8a07a,fog:0xd89a80,top:0x3a3a78,hor:0xf2a070,bot:0x5a4048,sunCol:0xffa060,hemi:[0xffc8a0,0x4a3a40,.56],sun:[0xffa060,.8],fill:[0x8a7ab8,.3],exp:.96},
  night:{bg:0x141a30,fog:0x141a30,top:0x04061a,hor:0x1a2240,bot:0x08090f,sunCol:0x7080b0,hemi:[0x6a7ab8,0x16161e,.38],sun:[0x9ab0ff,.22],fill:[0x4a5a9a,.22],exp:.92}};
const PAL_KEYS=['bg','fog','top','hor','bot','sunCol','hemiC','hemiG','sunC','fillC'];
function palFromGen(g){return {bg:new THREE.Color(g.bg),fog:new THREE.Color(g.fog),top:new THREE.Color(g.top),hor:new THREE.Color(g.hor),bot:new THREE.Color(g.bot),sunCol:new THREE.Color(g.sunCol),hemiC:new THREE.Color(g.hemi[0]),hemiG:new THREE.Color(g.hemi[1]),hemiI:g.hemi[2],sunC:new THREE.Color(g.sun[0]),sunI:g.sun[1],fillC:new THREE.Color(g.fill[0]),fillI:g.fill[1],exp:g.exp}}
function palCopy(p){const o={};for(const k in p)o[k]=p[k]&&p[k].isColor?p[k].clone():p[k];return o}
function palMix(a,b,k,out){out=out||palCopy(a);for(const key in a){if(a[key]&&a[key].isColor)out[key].copy(a[key]).lerp(b[key],k);else out[key]=a[key]+(b[key]-a[key])*k}return out}
function skyCapture(){const u=skyDome&&skyDome.material.uniforms;const base={bg:scene.background.clone(),fog:scene.fog.color.clone(),top:u?u.uTop.value.clone():scene.background.clone(),hor:u?u.uHor.value.clone():scene.background.clone(),bot:u?u.uBot.value.clone():scene.background.clone(),sunCol:u?u.uSunCol.value.clone():new THREE.Color(0xffffff),
    hemiC:hemi.color.clone(),hemiG:hemi.groundColor.clone(),hemiI:hemi.intensity,sunC:sun.color.clone(),sunI:sun.intensity,fillC:fill.color.clone(),fillI:fill.intensity,exp:renderer.toneMappingExposure};
  const L=world.life||{};const tods=L.tods||['day','dusk','night'];const bt=L.tod||'day';const pal={};tods.forEach(k=>{pal[k]=k===bt?base:palMix(base,palFromGen(GEN[k]),.78)});if(!pal[bt])pal[bt]=base;
  const far=new Map();world.group.traverse(o=>{const m=o.material;if(!m||Array.isArray(m)||o===skyDome)return;if(m.fog===false&&(m.isMeshBasicMaterial||m.isSpriteMaterial)&&m.color&&!far.has(m))far.set(m,m.color.clone())});
  LF.sky={far,base,pal,tods:tods.includes(bt)?tods:[bt].concat(tods),bt,fogN:scene.fog.near,fogF:scene.fog.far,on:false,rev:0,cur:palCopy(base),w:{rain:0,snow:0,fog:0},curW:'clear',curTod:bt,night:bt==='night'?1:0,t:0,wNext:0,wTarget:'clear'}}
const PHASE_HOLD=210,PHASE_FADE=90;
function skyStart(){const S=LF.sky;if(!S)return;S.on=true;S.rev=0;S.t=0;S.wTarget=S.curW='clear';S.wNext=rr(90,200)}
function skyRevert(){const S=LF.sky;if(!S||!S.on)return;S.on=false;S.rev=2.5;S.from=palCopy(S.cur);S.wFrom={...S.w}}
const GRAY=new THREE.Color();
function skyTick(dt){const S=LF.sky;if(!S||(!S.on&&!(S.rev>0)))return;let P;
  if(S.on){S.t+=dt;const per=PHASE_HOLD+PHASE_FADE,n=S.tods.length,idx=Math.floor(S.t/per)%n,ph=S.t%per;const a=S.tods[idx],b=S.tods[(idx+1)%n];const k=ph<PHASE_HOLD?0:ease((ph-PHASE_HOLD)/PHASE_FADE);
    P=palMix(S.pal[a],S.pal[b],k,S.cur);const tod=k<.5?a:b;if(tod!==S.curTod){S.curTod=tod;if(LF.amb)ambCaption()}S.night=(a==='night'?1-k:0)+(b==='night'?k:0);S.light=(LT_LV[a]||0)*(1-k)+(LT_LV[b]||0)*k;
    S.wNext-=dt;if(S.wNext<=0){const list=(world.life&&world.life.weather)||['clear'];let nx=pick(list);if(nx===S.wTarget&&list.length>1)nx=pick(list);const ch=nx!==S.wTarget;S.wTarget=nx;S.wNext=rr(240,420);if(LF.amb&&ch)setTimeout(()=>{if(LF.amb)ambCaption()},30000)}
    for(const key of ['rain','snow','fog']){const tg=S.wTarget===key?1:0;S.w[key]+=(tg-S.w[key])*Math.min(1,dt/18)}S.curW=S.wTarget==='clear'||S.w[S.wTarget]>.5?S.wTarget:S.curW}
  else{S.rev-=dt;const k=1-clamp(S.rev/2.5,0,1);P=palMix(S.from,S.base,k,S.cur);for(const key of ['rain','snow','fog'])S.w[key]=S.wFrom[key]*(1-k);if(S.rev<=0){P=S.base;S.w={rain:0,snow:0,fog:0};S.night=S.bt==='night'?1:0}}
  const w=S.w,dim=1-.18*w.rain-.12*w.fog,gray=Math.min(.7,w.rain*.45+w.fog*.55+w.snow*.25);
  const tint=c=>{const l=c.r*.3+c.g*.59+c.b*.11;GRAY.setRGB(l,l,l);return c.lerp(GRAY,gray).multiplyScalar(dim)};
  scene.background.copy(P.bg);tint(scene.background);scene.fog.color.copy(P.fog);tint(scene.fog.color);
  scene.fog.near=S.fogN*(1-.7*w.fog-.3*w.rain-.2*w.snow);scene.fog.far=S.fogF*(1-.62*w.fog-.3*w.rain-.25*w.snow);
  hemi.color.copy(P.hemiC);hemi.groundColor.copy(P.hemiG);hemi.intensity=P.hemiI*(1-.15*w.rain);sun.color.copy(P.sunC);sun.intensity=P.sunI*(1-.6*w.rain-.5*w.fog-.4*w.snow);fill.color.copy(P.fillC);fill.intensity=P.fillI;renderer.toneMappingExposure=P.exp*(1-.08*w.rain);
  const u=skyDome&&skyDome.material.uniforms;if(u){u.uTop.value.copy(P.top);tint(u.uTop.value);u.uHor.value.copy(P.hor);tint(u.uHor.value);u.uBot.value.copy(P.bot);tint(u.uBot.value);u.uSunCol.value.copy(P.sunCol).multiplyScalar(1-.8*Math.max(w.rain,w.fog,w.snow))}
  /* 먼 산·구름·스카이라인은 빛을 받지 않아서 직접 어둡게/물들여요 */
  const lum=c=>c.r*.3+c.g*.59+c.b*.11;const fk=clamp((lum(P.hor)+lum(P.top))/Math.max(.02,lum(S.base.hor)+lum(S.base.top)),.16,1.3);
  S.far.forEach((c0,m)=>{m.color.copy(c0).multiplyScalar(fk).lerp(scene.fog.color,Math.min(.85,.75*w.fog+.35*w.rain+.3*w.snow))});
  if(!S.on&&S.rev<=0){scene.fog.near=S.fogN;scene.fog.far=S.fogF;S.far.forEach((c0,m)=>m.color.copy(c0))}
  precipTick(dt,w)}
/* 비와 눈: 카메라 둘레 상자 안에서만 내려요. 각각 드로우콜 하나 */
const PRE={rain:null,snow:null,rainSnd:null};
function precipTick(dt,w){
  if(w.rain>.01&&!PRE.rain){const n=1400,pos=new Float32Array(n*6);for(let i=0;i<n;i++){const x=rr(-22,22),y=rr(0,18),z=rr(-22,22);pos.set([x,y,z,x+.04,y-.55,z],i*6)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));
    PRE.rain=new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:0xb8c8d8,transparent:true,opacity:0,depthWrite:false,fog:false}));PRE.rain.frustumCulled=false;scene.add(PRE.rain)}
  if(w.snow>.01&&!PRE.snow){const n=1500,pos=new Float32Array(n*3);for(let i=0;i<n;i++)pos.set([rr(-22,22),rr(0,16),rr(-22,22)],i*3);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));
    PRE.snow=new THREE.Points(g,new THREE.PointsMaterial({color:0xffffff,size:.11,transparent:true,opacity:0,depthWrite:false,map:leafTex,alphaTest:.05}));PRE.snow.frustumCulled=false;scene.add(PRE.snow)}
  const cp=camera.position;
  if(PRE.rain){const m=PRE.rain;m.visible=w.rain>.01;m.material.opacity=.42*w.rain;if(m.visible){m.position.set(cp.x,0,cp.z);const a=m.geometry.attributes.position,arr=a.array;const dy=17*dt;for(let i=0;i<arr.length;i+=6){arr[i+1]-=dy;arr[i+4]-=dy;if(arr[i+4]<0){const y=rr(14,18);arr[i+1]=y;arr[i+4]=y-.55}}a.needsUpdate=true}}
  if(PRE.snow){const m=PRE.snow;m.visible=w.snow>.01;m.material.opacity=.9*w.snow;if(m.visible){m.position.set(cp.x,0,cp.z);const a=m.geometry.attributes.position,arr=a.array,tt=performance.now()/1000;for(let i=0;i<arr.length;i+=3){arr[i+1]-=dt*(.7+(i%7)*.06);arr[i]+=Math.sin(tt*.8+i)*dt*.25;if(arr[i+1]<0)arr[i+1]=rr(12,16)}a.needsUpdate=true}}
  rainSound(w.rain)}
function rainSound(v){const c=actx;const on=v>.02&&sndOn&&sndNodes&&snd.kind!=='music';
  if(on&&(!PRE.rainSnd||PRE.rainSnd.nodes!==sndNodes)){if(PRE.rainSnd)try{PRE.rainSnd.src.stop()}catch(e){}const s=c.createBufferSource();s.buffer=whiteBuf(c);s.loop=true;const f=c.createBiquadFilter();f.type='bandpass';f.frequency.value=2600;f.Q.value=.4;const g=c.createGain();g.gain.value=0;s.connect(f).connect(g).connect(sndNodes.g);s.start();PRE.rainSnd={src:s,g,nodes:sndNodes}}
  if(PRE.rainSnd){PRE.rainSnd.g.gain.value=on?v*.09:0;if(!on&&v<.02&&PRE.rainSnd.nodes!==sndNodes){try{PRE.rainSnd.src.stop()}catch(e){}PRE.rainSnd=null}}}

/* ================= 효과음 (합성) ================= */
function coinSfx(){const c=sfxOut();if(!c)return;const t=c.currentTime+.02;beep(c,1568,t,.12,'square',.03);beep(c,2093,t+.08,.25,'square',.025)}
function eatSfx(){const c=sfxOut();if(!c)return;const t=c.currentTime+.05;for(let i=0;i<3;i++)noiseHit(c,t+i*.13,.05,.06,1400+i*200,1.2)}
function talkSfx(){const c=sfxOut();if(!c)return;const t=c.currentTime+.02;for(let i=0;i<4;i++)beep(c,420+Math.random()*180,t+i*.07,.05,'triangle',.025)}
function rideSfx(d){const c=sfxOut();if(!c)return;const t=c.currentTime+.02;if(d.bell)[0,.3].forEach(k=>beep(c,1318,t+k,.6,'sine',.05));else beep(c,520,t,.15,'triangle',.04,780)}
function gameSfx(k,ph){const c=sfxOut();if(!c||!ph)return;const t=c.currentTime+.01;
  if(k==='ddakji'){noiseHit(c,t,.08,.35,900,.7);beep(c,160,t,.1,'sine',.1,60)}
  else if(k==='marble'){if(ph===1){beep(c,2600,t,.05,'sine',.08);beep(c,3100,t+.06,.04,'sine',.05)}else noiseHit(c,t,.4,.03,2200,2)}
  else if(k==='jegi'){beep(c,300,t,.06,'triangle',.08,180);noiseHit(c,t,.03,.08,2000,1)}
  else if(k==='gonggi'){for(let i=0;i<4;i++)beep(c,1800+i*120,t+i*.05,.04,'sine',.04)}
  else if(k==='band'){beep(c,180,t,.18,'sine',.05,90)}
  else if(k==='hoop'){for(let i=0;i<6;i++)beep(c,900+i*40,t+i*.06,.05,'triangle',.02)}}
/* 장수 소리: 풍경 소리를 켰을 때만 나요 */
function pedSound(k){const c=actx;if(!c||!sndOn||!sndNodes||snd.kind==='music')return;const out=c.createGain();out.gain.value=.55;const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=2400;out.connect(lp).connect(sndNodes.g);const t0=c.currentTime+.1;
  const clack=(t)=>{const s=c.createBufferSource();s.buffer=whiteBuf(c);const f=c.createBiquadFilter();f.type='bandpass';f.frequency.value=3400;f.Q.value=9;const g=c.createGain();g.gain.setValueAtTime(.5,t);g.gain.exponentialRampToValueAtTime(.0001,t+.06);s.connect(f).connect(g).connect(out);s.start(t,Math.random());s.stop(t+.08);
    const o=c.createOscillator(),og=c.createGain();o.type='square';o.frequency.value=2300;og.gain.setValueAtTime(.03,t);og.gain.exponentialRampToValueAtTime(.0001,t+.05);o.connect(og).connect(out);o.start(t);o.stop(t+.06)};
  const bell=(t,f)=>{[1,2.76,5.4].forEach((h,i)=>{const o=c.createOscillator(),g=c.createGain();o.frequency.value=f*h;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime([.09,.04,.015][i],t+.005);g.gain.exponentialRampToValueAtTime(.0001,t+1.1/(i+1));o.connect(g).connect(out);o.start(t);o.stop(t+1.2)})};
  /* 사람 목소리 비슷한 외침: 톱니파를 모음 필터에 통과시켜요(말은 자막으로) */
  const call=(t,notes,mega)=>{let tt=t;notes.forEach(([m,d,v])=>{const o=c.createOscillator();o.type='sawtooth';o.frequency.setValueAtTime(440*Math.pow(2,(m-69)/12),tt);o.frequency.linearRampToValueAtTime(440*Math.pow(2,(m-69-(d>.5?1.5:0))/12),tt+d);
      const vib=c.createOscillator(),vg=c.createGain();vib.frequency.value=5.5;vg.gain.value=d>.5?6:2;vib.connect(vg).connect(o.frequency);
      const f1=c.createBiquadFilter();f1.type='bandpass';f1.frequency.value=v==='u'?420:v==='e'?500:800;f1.Q.value=5;const f2=c.createBiquadFilter();f2.type='bandpass';f2.frequency.value=v==='u'?900:v==='e'?1900:1250;f2.Q.value=6;
      const g=c.createGain();g.gain.setValueAtTime(.0001,tt);g.gain.linearRampToValueAtTime(mega?.22:.16,tt+.05);g.gain.setValueAtTime(mega?.22:.16,tt+d-.08);g.gain.linearRampToValueAtTime(.0001,tt+d);
      let src=o;if(mega){const ws=c.createWaveShaper();const cv=new Float32Array(256);for(let i=0;i<256;i++){const x=i/128-1;cv[i]=Math.tanh(x*3)}ws.curve=cv;o.connect(ws);src=ws}
      src.connect(f1).connect(g);src.connect(f2).connect(g);g.connect(out);o.start(tt);o.stop(tt+d+.02);vib.start(tt);vib.stop(tt+d+.02);tt+=d+.04});};
  if(k==='yeot'){[0,.18,.5,.68,.86,1.4,1.58,1.9,2.08,2.26].forEach(d=>clack(t0+d))}
  else if(k==='tofu'){for(let i=0;i<8;i++)bell(t0+i*.28,i%2?1046:988)}
  else if(k==='muk'){call(t0,[[64,.32,'a'],[66,.3,'a'],[69,1.1,'e']]);call(t0+2.3,[[62,.32,'e'],[64,.3,'i'],[66,1.2,'u']])}
  else if(k==='water'){call(t0,[[62,.35,'u'],[67,1.3,'a']]);call(t0+2,[[62,.35,'u'],[67,1.3,'a']])}
  else if(k==='news'){call(t0,[[69,.22,'i'],[69,.22,'u'],[71,.5,'o']]);call(t0+1.2,[[69,.22,'i'],[67,.6,'u']])}
  else if(k==='ice'){call(t0,[[67,.25,'a'],[69,.25,'i'],[71,.25,'u'],[69,.9,'e']])}
  else if(k==='egg'){call(t0,[[64,.28,'e'],[67,.28,'a'],[69,.28,'i'],[67,.3,'a'],[64,.9,'o']],true);call(t0+2.6,[[64,.28,'e'],[67,.28,'a'],[69,.28,'i'],[67,.3,'a'],[64,.9,'o']],true)}
  else if(k==='gomul'){call(t0,[[60,.3,'o'],[62,.3,'u'],[64,.3,'a'],[62,1,'i']],true)}
  setTimeout(()=>{try{out.disconnect()}catch(e){}},9000)}

/* ================= core 함수 감싸기 ================= */
const _extra=extraActs;
extraActs=function(acts){
  if(LF.amb){acts.length=0;return}
  if(LF.ride){acts.length=0;rideActs(acts);acts.push({k:'F',label:'손 흔들기',fn:emoteWave});return}
  if(LF.snack){for(let i=acts.length-1;i>=0;i--)if(acts[i].k==='Q')acts.splice(i,1);acts.push({k:'Q',label:`${LF.snack.name} 한 입 (${LF.snack.bites}/3)`,fn:eatSnack})}
  _extra(acts);
  if(LF.hoop&&!player.seat){for(let i=acts.length-1;i>=0;i--)if(acts[i].k==='R')acts.splice(i,1);acts.push({k:'R',label:'굴렁쇠 제자리에 두기',fn:()=>hoopDrop()})}
  if(!player.seat&&!player.full.length&&!acts.some(a=>a.k==='E')){const m=nearRide();if(m)acts.unshift({k:'E',label:`${m.ride.name} 타기`,fn:()=>board(m),hot:true});else{const n=nearNpc();if(n)acts.unshift({k:'E',label:'말 걸기',fn:()=>talkNpc(n)})}}
};
const _pose=poseTarget;
poseTarget=function(av,t){let T;const p=av.phase;
  switch(av.kind){
    case 'kick':T={hipsY:.55,legs:.5,swing:-.5,torso:-.05,head:.2,aLx:.3,aRx:.3,aLz:.5,aRz:-.5,bob:0};break;
    case 'hop':{const s=Math.sin(t*7.3+p);T={hipsY:.55,legs:0,swing:s*.35,torso:0,head:0,aLx:.2,aRx:.2,aLz:.4,aRz:-.4,bob:Math.abs(s)*.3};break}
    case 'crouch':T={hipsY:.3,legs:1.35,swing:0,torso:.42,head:.32,aLx:1.05,aRx:1.15+Math.sin(t*6+p)*.15,aLz:.15,aRz:-.1,bob:0};break;
    case 'slam':T={hipsY:.5,legs:.15,swing:0,torso:.45,head:.3,aLx:.2,aRx:.35,aLz:.12,aRz:-.1,bob:0};break;
    case 'hoop':T={hipsY:.55,legs:0,swing:0,torso:0,head:0,aLx:.05,aRx:.95,aLz:.12,aRz:-.05,bob:0};break;
    default:T=_pose(av,t)}
  if(av.hoopOn&&(av.kind==='walk'||av.kind==='stand')){T.aRx=.95;T.aRz=-.05}
  if(av.snackEat>0){T.aLx=2.45;T.aLz=-.5;T.head=-.12}else if(av.snackHold&&av.kind!=='walk'&&av.kind!=='hop'&&av.kind!=='kick'){T.aLx=Math.max(T.aLx,.75)}
  return T};
const _tap=tapAt;
tapAt=function(x,y,type){if(LF.amb)return;if(LF.ride){const now=performance.now();if(now-LF.rideToastT>2500){LF.rideToastT=now;toast('타고 있는 동안엔 정류장에서 E로 내려요')}return}
  const h=hitAt(x,y);if(h&&h.userData.memo){openMemo(h.userData.memo);return}_tap(x,y,type)};
const _input=inputTick;
inputTick=function(dt,now){if(LF.ride){if([...keys].some(k=>MOVE_KEYS.has(k))&&now-LF.rideToastT>3000){LF.rideToastT=now;toast('정류장에 서면 E로 내릴 수 있어요')}return}if(LF.amb){keys.clear();return}_input(dt,now)};
const _cam=camTick;
camTick=function(dt){if(LF.amb){ambCam(dt);return}_cam(dt);rideCam()};
const _modal=modalOpen;
modalOpen=function(){return _modal()||!memoSheet.hidden};
/* 놀이·자리 바뀜 정리: 앉으면 하던 놀이를 멈춰요 */
HOOKS.pub.push(pr=>{
  if(LF.ride){pr.st='ride';pr.walk=true;pr.seat=null;pr.ry=+player.g.position.y.toFixed(2);pr.rf=+player.face.toFixed(2);if(LF.ride.d.hide||LF.ride.pov)pr.rh=1}
  if(LF.snack){pr.sn=LF.snack.k;if(player.snackEat>0)pr.se=1}
  if(LF.hoop)pr.hp=1});
const SNACK_KINDS=new Set(['yeot','yakgwa','bam','hotteok','goguma','candy','icebar','beondegi','dalgona','jjondeugi','bung','tteokkochi','eomuk','cup','hotdog','cotton','ramen','dakkochi','ice']);
function remoteLife(){remotes.forEach(r=>{const pr=r.pres||{},av=r.av;const k=SNACK_KINDS.has(pr.sn)?pr.sn:null;
  if(av._snK!==k){if(av._snM){av._snM.parent&&av._snM.parent.remove(av._snM);av._snM=null}av._snK=k;if(k){const m=snackMesh(k);m.position.set(0,-.5,-.07);m.rotation.x=-.75;av.armL.add(m);av._snM=m}}
  av.snackHold=!!k;av.snackEat=pr.se?1:0;av.hoopOn=!!pr.hp})}

/* ================= 매 프레임 ================= */
HOOKS.tick.push((dt,t,now)=>{
  if(!world||!curMap)return;
  if(player.snackEat>0){player.snackEat-=dt;if(player.snackEat<=0){player.snackEat=0;pub()}}
  rideTick(dt,now);gameTick(dt);walkersTick(dt,now);pedTick(now);skyTick(dt);bubTick(now);memoTagTick();remoteLife();
  if(player.seat&&(LF.game||LF.hoop)){gameStopAll()}
});

/* ---------- 정류장: 다음 차까지 남은 시간 ----------
   모두의 시계가 같아서(Date.now) 누구 화면에서나 같은 시간이 나와요. */
function rideEta(m,i,now){
  if(m.ping){const T=m.L/m.speed,cyc=2*(T+m.wait),u=((now+m.off)%cyc+cyc)%cyc,p=i?m.wait+T:0;if(u>=p&&u<p+m.wait)return 0;return ((p-u)%cyc+cyc)%cyc}
  if(!m.stopS)return null;const st=m.stopS,n=st.length,T=m.L/m.speed+n*m.dwell,u=((now+m.off/m.speed)%T+T)%T;let p=0;
  for(let j=0;j<i;j++){const D=(j+1<n?st[j+1]:st[0]+m.L)-st[j];p+=m.dwell+D/m.speed}
  if(u>=p&&u<p+m.dwell)return 0;return ((p-u)%T+T)%T}
function stopList(){const out=[],seen=new Map();
  for(const m of rideDefs()){const pts=m.ping?[[m.seg[0].a[0],m.seg[0].a[1]],[m.seg[0].b[0],m.seg[0].b[1]]]:m.stops?m.stops.map(s=>[s[0],s[1]]):[];
    pts.forEach((q,i)=>{const key=m.ride.name+'|'+Math.round(q[0])+','+Math.round(q[1]);let s=seen.get(key);if(!s){s={x:q[0],z:q[1],name:stopName(m,i),ride:m.ride.name,ms:[]};seen.set(key,s);out.push(s)}s.ms.push([m,i])})}
  return out}
function etaText(sec){if(sec<=0)return '지금 서 있어요 · 가까이 가서 E로 타요';if(sec<15)return '곧 도착해요';if(sec<60)return `다음 차까지 약 ${Math.max(10,Math.round(sec/10)*10)}초`;return `다음 차까지 약 ${Math.round(sec/60)}분`}
HOOKS.map.push(W=>{(LF.stops||[]).forEach(s=>s.el.remove());LF.stops=stopList().map(s=>{const el=document.createElement('div');el.className='tag stop';el.hidden=true;
  const b=document.createElement('b'),sm=document.createElement('small');el.append(b,sm);b.textContent=`${s.name} · ${s.ride} 서는 곳`;labelsEl.appendChild(el);const o=new THREE.Object3D();o.position.set(s.x,0,s.z);return Object.assign(s,{el,sm,o,last:''})})});
function stopTick(now){if(!LF.stops)return;const p=player.g.position;
  for(const s of LF.stops){const d=Math.hypot(s.x-p.x,s.z-p.z);if(d>16||LF.amb||LF.ride){s.el.hidden=true;continue}
    let eta=1e9;for(const [m,i] of s.ms){const e=rideEta(m,i,now);if(e!=null)eta=Math.min(eta,e)}
    const t=etaText(eta);if(t!==s.last){s.sm.textContent=t;s.last=t}placeIn(s.el,s.o,2.4);s.el.style.opacity=clamp((16-d)/5,0,1)}}
/* 화면 가장자리에서 잘리지 않게 좌우를 안쪽으로 붙잡아요(휴대폰 폭) */
function placeIn(el,obj,yOff){obj.getWorldPosition(v3);v3.y+=yOff;v3.project(camera);if(v3.z>1||Math.abs(v3.x)>1.1||Math.abs(v3.y)>1.1){el.hidden=true;return}el.hidden=false;
  const hw=(el.offsetWidth||120)/2+6;const x=clamp((v3.x*.5+.5)*vw,hw,vw-hw);el.style.transform=`translate(${x}px,${(-v3.y*.5+.5)*vh}px) translate(-50%,-100%)`}
HOOKS.tick.push((dt,t,now)=>stopTick(Date.now()/1000));

/* ================= 2단계 놀이: 단오 그네, 널뛰기, 투호, 윷놀이, 등불 띄우기 =================
   GXB: 맵을 지을 때 움직이지 않는 소품(병합돼요) / GXM: 다 지은 뒤 움직이는 조각 / GXP: R을 눌렀을 때 / GXT: 매 프레임 / GXS: 멈출 때
   점수와 제한 시간은 없고, 결과는 말풍선으로만 보여요. */
function gxLocal(gm,lx,lz){const c=Math.cos(gm.ry||0),s=Math.sin(gm.ry||0);return [gm.x+c*lx+s*lz,gm.z-s*lx+c*lz]}
function gxEnd(gm){gm.state=null;if(LF.game===gm)LF.game=null;player.g.position.y=0;setKind('stand')}
const SW_L=7.4,SW_H=8.2;
const GXB={
  swing(W,gm){const g=grp(gm.x,gm.z,gm.ry||0),wd=mat(0x6a4a30,.85);[-1,1].forEach(s=>{const p=mesh(cyl(.16,.2,SW_H+.4,8),wd,s*1.5,(SW_H+.4)/2,0,g);[-1,1].forEach(k=>{const b=mesh(cyl(.08,.1,3.2,6),wd,s*1.5,1.4,k*.9,g);b.rotation.x=k*.5})});
    mesh(cyl(.13,.13,3.6,8),wd,0,SW_H,0,g).rotation.z=Math.PI/2;[[0xc83a3a,-1],[0x3a5ab8,1]].forEach(([c,s])=>{const r=mesh(box(.5,.05,.02),mat(c),s*1.5,SW_H-.6,.1,g)});
    [-1,1].forEach(s=>{const [x,z]=gxLocal(gm,s*1.5,0);W.obs.push([x-.3,z-.3,x+.3,z+.3])});gm.ir=2.2},
  neol(W,gm){const [x,z]=[gm.x,gm.z];const b=mesh(cyl(.28,.28,.9,10),mat(0xc8a860,1),x,.28,z);b.rotation.z=Math.PI/2;b.rotation.y=(gm.ry||0)+Math.PI/2;
    const [px,pz]=gxLocal(gm,1.5,0);gm.partner=npc(W,{x:px,z:pz,face:(gm.ry||0)+Math.PI/2,top:0xe0c860,hat:'bun',skirt:0xc85a6a,long:true,kind:'stand'});const [ix,iz]=gxLocal(gm,-1.5,0);gm.ix=ix;gm.iz=iz;gm.ir=2},
  tuho(W,gm){const pts=[];for(let i=0;i<=10;i++){const t=i/10;pts.push(new THREE.Vector2(t<.7?.2+Math.sin(t/.7*Math.PI)*.1:.09+(t-.7)*.1,t*.75))}
    const j=mesh(geo('tuhojar',()=>new THREE.LatheGeometry(pts,16)),mat(0x3a5a7a,.3,.2),gm.x,0,gm.z);for(let i=0;i<3;i++){const a=mesh(cyl(.008,.008,.7,4),mat(0xc8b890),gm.x+(i-1)*.03,.95,gm.z+(i-1)*.02);a.rotation.z=(i-1)*.15}
    W.obs.push([gm.x-.35,gm.z-.35,gm.x+.35,gm.z+.35]);const [qx,qz]=gxLocal(gm,0,2.4);gm.ix=qx;gm.iz=qz;gm.ir=2.2;mesh(cyl(.08,.08,.6,8),mat(0x6a4a30),qx+.7,.3,qz);const ln=mesh(box(1.2,.01,.06),mat(0xf2eee4,.8),qx,.015,qz-.3);ln.userData.noShadow=true},
  yut(W,gm){strawMat(gm.x,gm.z,1.3);gm.ir=2.4},
  lantern(W,gm){const m=mesh(box(.7,.04,.5),mat(0xc8a868,1),gm.x+.7,.03,gm.z-.2);for(let i=0;i<4;i++){mesh(cyl(.09,.11,.05,10),mat(0xe88aa8,.8),gm.x+.5+(i%2)*.3,.07+Math.floor(i/2)*.06,gm.z-.25+(i%2)*.1)}gm.ir=2.2}
};
function strawMat(x,z,r){const t=rtex('straw',128,128,(g,w,h)=>{g.fillStyle='#c8a868';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=4){g.fillStyle=y%8?'#b8985a':'#d4b878';g.fillRect(0,y,w,2)}speck(g,w,h,300,['rgba(90,60,20,.3)'],1,2)},2,2);
  const m=mesh(new THREE.CircleGeometry(r,40),new THREE.MeshStandardMaterial({map:t,roughness:1}),x,.025,z);m.rotation.x=-Math.PI/2;m.userData.noShadow=true;return m}
const GXM={
  swing(W,gm){const pv=new THREE.Group();pv.position.set(gm.x,SW_H,gm.z);pv.rotation.y=gm.ry||0;W.group.add(pv);const sw=new THREE.Group();pv.add(sw);const rp=mat(0xd8c8a0,.9);
    [-1,1].forEach(s=>mesh(cyl(.02,.02,SW_L,4),rp,s*.32,-SW_L/2,0,sw));mesh(box(.85,.06,.28),mat(0x8a6a48),0,-SW_L,0,sw);gm.sw=sw},
  neol(W,gm){const pl=new THREE.Group();pl.position.set(gm.x,.56,gm.z);pl.rotation.y=gm.ry||0;W.group.add(pl);mesh(box(3.4,.08,.36),new THREE.MeshStandardMaterial({map:plank(30,38,44,2,.4),roughness:.8}),0,0,0,pl);gm.pl=pl;gxNeolPose(gm,0,0)},
  tuho(W,gm){const a=new THREE.Group();mesh(cyl(.008,.008,.7,4),mat(0xd8c8a0),0,0,0,a);mesh(new THREE.ConeGeometry(.02,.06,5),mat(0x3a3a3a),0,.38,0,a);mesh(box(.05,.08,.005),mat(0xc83a3a),0,-.32,0,a);a.visible=false;W.group.add(a);gm.ar=a},
  yut(W,gm){gm.st=[0,1,2,3].map(i=>{const g=new THREE.Group();mesh(box(.07,.025,.42),mat(0xe8dcc0,.7),0,.012,0,g);mesh(box(.07,.025,.42),mat(0x8a5a32,.7),0,-.012,0,g);W.group.add(g);return g});gxYutRest(gm,[1,1,0,1])},
  lantern(W,gm){gm.floats=[]}
};
function gxYutRest(gm,faces){gm.st.forEach((g,i)=>{g.position.set(gm.x-.3+i*.2,.03,gm.z+(i%2)*.15);g.rotation.set(faces[i]?0:Math.PI,(i-1.5)*.4,0)})}
/* 널 양 끝 높이: 사람이 디딘 쪽은 아래로 */
function gxNeolPose(gm,yA,yB){const tilt=yA>yB?-.13:yA<yB?.13:.13;gm.pl.rotation.z=tilt;const eA=.56-Math.sin(tilt)*1.5,eB=.56+Math.sin(tilt)*1.5;if(gm.partner)gm.partner.av.g.position.y=eB+yB;return eA+yA}
const GXP={
  swing(gm){if(gm.state)return;const p=player.g.position;if(Math.hypot(p.x-gm.x,p.z-gm.z)>.6){walkTo(gm.x,gm.z,()=>GXP.swing(gm));return}gm.state={t:0,said:0};LF.game=gm;player.face=gm.ry||0;sayMe('발판에 올라섰다! 영차~',1.8)},
  neol(gm){if(gm.state)return;const p=player.g.position;if(Math.hypot(p.x-gm.ix,p.z-gm.iz)>.6){walkTo(gm.ix,gm.iz,()=>GXP.neol(gm));return}gm.state={t:0,said:0};LF.game=gm;player.face=(gm.ry||0)-Math.PI/2;bubble(gm.partner.av.g,'자, 하나 둘 셋!',1.8,2.2)},
  tuho(gm){if(gm.state)return;faceTo(gm.x,gm.z);const p=player.g.position;const d=Math.hypot(p.x-gm.x,p.z-gm.z);gm.state={t:0,hit:Math.random()<(d<2.2?.6:.42),from:new THREE.Vector3(p.x-Math.sin(player.face)*.3,1.35,p.z-Math.cos(player.face)*.3),miss:[(Math.random()-.5)*1.4,(Math.random()-.5)*1.4]};LF.game=gm;gameSfx('ddakji',0)},
  yut(gm){if(gm.state)return;faceTo(gm.x,gm.z);const fl=[0,1,2,3].map(()=>Math.random()<.6?1:0);gm.state={t:0,fl,spin:[0,1,2,3].map(()=>[(Math.random()-.5)*14,(Math.random()-.5)*8])};LF.game=gm;gameSfx('ddakji',0)},
  lantern(gm){if(gm.state)return;faceTo(gm.x,gm.wz);gm.state={t:0};LF.game=gm;
    const g=new THREE.Group();mesh(cyl(.2,.16,.06,10),mat(0xe88aa8,.8),0,0,0,g);for(let i=0;i<6;i++){const a=i/6*Math.PI*2;const p=mesh(sph(.08,6,5),mat(0xf4b0c8,.8),Math.cos(a)*.17,.05,Math.sin(a)*.17,g);p.scale.y=.6}
    mesh(cyl(.1,.12,.2,8),new THREE.MeshStandardMaterial({color:0xffd8a0,emissive:0xffa050,emissiveIntensity:1.2,roughness:.7}),0,.14,0,g);g.add(Object.assign(new THREE.Sprite(new THREE.SpriteMaterial({map:haloTex,color:0xffb070,transparent:true,opacity:.8,blending:THREE.AdditiveBlending,depthWrite:false})),{}));g.children[g.children.length-1].scale.set(1.3,1.3,1);g.children[g.children.length-1].position.y=.2;
    const p=player.g.position;g.position.set(gm.x+(Math.random()-.5)*.6,.12,gm.wz-(gm.wz>gm.z?1.6:-1.6));world.group.add(g);gm.floats.push({g,d:0,ph:Math.random()*6,side:(Math.random()-.5)*1.2});if(gm.floats.length>12){const o=gm.floats.shift();o.g.parent&&o.g.parent.remove(o.g)}
    sayMe(pick(['소원을 담아 띄워 보내요~','둥실둥실, 멀리멀리 가거라','등불아, 한강까지 잘 가렴','반짝반짝, 물 위에 별이 떴네']),2.4);gameSfx('gonggi',1)}
};
const GXS={swing(gm){gxEnd(gm);if(gm.sw)gm.sw.rotation.x=0},neol(gm){gxEnd(gm);if(gm.pl)gxNeolPose(gm,0,0)},tuho(gm){if(gm.ar)gm.ar.visible=false},yut(gm){},lantern(gm){}};
const SW_SAY=['하늘까지 닿겠다!','치맛자락이 바람에 펄럭펄럭~','저 멀리 성문까지 보인다!','발을 굴러 더 높이!'],NE_SAY=['폴짝! 담장 너머가 보인다','하나, 둘, 쿵!','더 높이 뛰어 봐요~','깔깔깔, 신난다!'];
const GXT={
  swing(gm,dt){const s=gm.state;if(!s)return;s.t+=dt;const t=s.t,T=5.4,amp=t<6?.95*t/6:t<11?.95:.95*Math.max(0,1-(t-11)/5),th=amp*Math.sin(t/T*Math.PI*2);gm.sw.rotation.x=th;
    const ry=gm.ry||0,lz=-SW_L*Math.sin(th),y=SW_H-SW_L*Math.cos(th)+.04;player.g.position.set(gm.x+Math.sin(ry)*lz,y,gm.z+Math.cos(ry)*lz);player.target=null;player.face=ry;setKind('hold');
    if(t>3.5+s.said*3.6&&t<12){s.said++;sayMe(pick(SW_SAY),2)}if(t>16){gxEnd(gm);gm.sw.rotation.x=0;player.g.position.set(gm.x,0,gm.z+.01);sayMe('휴, 가슴이 두근두근!',2)}},
  neol(gm,dt){const s=gm.state;if(!s){if(gm.pl)gxNeolPose(gm,0,0);return}s.t+=dt;const t=s.t,w=Math.sin(t/1.25*Math.PI*2),yA=Math.max(0,w)*1.15,yB=Math.max(0,-w)*1.15;
    const eA=gxNeolPose(gm,yA,yB);player.g.position.set(gm.ix,eA,gm.iz);player.target=null;player.face=(gm.ry||0)-Math.PI/2;setKind(yA>.05?'hop':'stand');gm.partner.av.kind=yB>.05?'hop':'stand';
    if(Math.floor(t/1.25)!==s.k){s.k=Math.floor(t/1.25);gameSfx('band',1)}if(t>1.6+s.said*2.4&&t<7){s.said++;sayMe(pick(NE_SAY),1.6)}if(t>7.5){gxEnd(gm);gxNeolPose(gm,0,0);gm.partner.av.kind='stand';player.g.position.set(gm.ix,0,gm.iz);sayMe('다리가 후들후들~ 재밌다!',2)}},
  tuho(gm,dt){const s=gm.state;if(!s)return;s.t+=dt;const t=s.t;setKind(t<.4?'toss':'stand');
    if(t>.3&&t<1.2){const u=(t-.3)/.9,to=s.hit?new THREE.Vector3(gm.x,.95,gm.z):new THREE.Vector3(gm.x+s.miss[0],.05,gm.z+s.miss[1]);const a=gm.ar;a.visible=true;const x=s.from.x+(to.x-s.from.x)*u,z=s.from.z+(to.z-s.from.z)*u,y=s.from.y+(to.y-s.from.y)*u+Math.sin(u*Math.PI)*1.2;
      const prev=a.position.clone();a.position.set(x,y,z);if(u>.02){const dir=a.position.clone().sub(prev).normalize();a.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),dir)}}
    if(t>=1.2&&!s.done){s.done=true;if(s.hit){gm.ar.position.set(gm.x,1.05,gm.z);gm.ar.quaternion.set(0,0,0,1);gameSfx('marble',1);sayMe(pick(['쏙! 들어갔다','항아리 속으로 퐁당!','명중이오, 명중!']),2)}else{gm.ar.rotation.set(Math.PI/2,0,Math.random()*3);gm.ar.position.y=.03;gameSfx('marble',2);sayMe(pick(['아이고, 빗나갔네','항아리 입이 너무 좁잖아','바람 탓이오, 바람 탓!']),2)}}
    if(t>3.2){gm.ar.visible=false;gm.state=null;if(LF.game===gm)LF.game=null}},
  yut(gm,dt){const s=gm.state;if(!s)return;s.t+=dt;const t=s.t;setKind(t<.4?'toss':'stand');
    if(t>.25&&t<1.25){const u=(t-.25)/1;gm.st.forEach((g,i)=>{g.position.y=.03+Math.sin(u*Math.PI)*1.6;g.rotation.x=s.spin[i][0]*u+(u>.9?0:0);g.rotation.z=s.spin[i][1]*u})}
    if(t>=1.25&&!s.done){s.done=true;gxYutRest(gm,s.fl);gm.st.forEach((g,i)=>{g.position.x+=(Math.random()-.5)*.6;g.position.z+=(Math.random()-.5)*.5});gameSfx('ddakji',1);
      const n=s.fl.reduce((a,b)=>a+b,0),nm=['모','도','개','걸','윷'][n];sayMe({'도':'도다! 한 칸이라도 어디요','개':'개! 두 칸 간다','걸':'걸이오, 걸!','윷':'윷이다! 한 번 더 던지시오','모':'모다~! 말이 훨훨 날아가네'}[nm],2.4)}
    if(t>3){gm.state=null;if(LF.game===gm)LF.game=null}},
  lantern(gm,dt){const s=gm.state;if(s){s.t+=dt;setKind(s.t<.9?'crouch':'stand');if(s.t>1.2){gm.state=null;if(LF.game===gm)LF.game=null}}
    const t=performance.now()/1000;gm.floats=gm.floats.filter(o=>{o.d+=dt*.35;const k=Math.min(1,o.d/1.5,(gm.len-o.d)/6);if(k<=0){o.g.parent&&o.g.parent.remove(o.g);return false}
      o.g.position.x+=gm.flow[0]*dt*.35;o.g.position.z+=gm.flow[1]*dt*.35+Math.sin(t*.5+o.ph)*dt*.04;o.g.position.y=.12+Math.sin(t*1.4+o.ph)*.025;o.g.rotation.y+=dt*.15;o.g.scale.setScalar(Math.max(.001,k));return true})}
};
