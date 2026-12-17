/* 고요 시간여행 · joseon 시대 맵. core.js가 이 시대에 들어갈 때만 불러와요.
   2단계: 한양 저잣거리를 3배쯤 넓혔어요. 구역(북→남, 서→동)
   - 성문과 성곽길(북쪽 성벽 안쪽 길, 성곽 쉼터)
   - 운종가 시전 거리(가운데 큰길: 비단·유기·옹기전, 주막)
   - 장터(서쪽: 엿장수, 약장수, 탈춤 마당, 씨름판, 윷놀이·투호)
   - 한강 나루(맨 서쪽: 강 건너는 나룻배, 지나가는 돛단배)
   - 반가 골목(북동쪽: 꽃담과 솟을대문, 연못 정원)
   - 초가 마을(동쪽: 장독대, 디딜방아, 외양간, 우물)
   - 개울 빨래터와 징검다리(남쪽 개울, 물레방아)
   - 단오 마당(개울 건너: 그네, 널뛰기, 서낭당, 보리밭) */
'use strict';
function jar(x,z,s,col){const g=geo('jar',()=>{const pts=[];for(let i=0;i<=12;i++){const t=i/12;pts.push(new THREE.Vector2(Math.max(.01,.32+Math.sin(t*Math.PI)*.18-(t>.9?.12:0)),t*.75))}return new THREE.LatheGeometry(pts,18)});const m=mesh(g,mat(col||0x4a2e1c,.35,.1),x,0,z);m.scale.setScalar(s);mesh(cyl(.2*s,.22*s,.06*s,14),mat(col||0x4a2e1c,.4),x,.76*s,z);return m}
function lantern(x,z,h,col){mesh(cyl(.05,.06,h,8),mat(0x3a2a1a),x,h/2,z);mesh(box(.5,.05,.05),mat(0x3a2a1a),x+.22,h-.05,z);const l=mesh(cyl(.17,.17,.42,12),new THREE.MeshStandardMaterial({color:col||0xd04030,emissive:col||0xd04030,emissiveIntensity:.9,roughness:.7}),x+.42,h-.35,z);mesh(cyl(.19,.19,.06,12),mat(0x2a6a9a),x+.42,h-.13,z);mesh(cyl(.19,.19,.06,12),mat(0x2a6a9a),x+.42,h-.57,z);return halo(x+.42,h-.35,z,2.2,0xffa060,.7)}
function kite(W,x,y,z,col){const g=new THREE.Group();g.position.set(x,y,z);P.add(g);const t=tex(64,64,(c,w,h)=>{c.fillStyle=col;c.fillRect(0,0,w,h);c.fillStyle='#f4efe2';c.beginPath();c.arc(w/2,h/2,12,0,7);c.fill();c.strokeStyle='#222';c.lineWidth=2;c.beginPath();c.moveTo(0,0);c.lineTo(w,h);c.moveTo(w,0);c.lineTo(0,h);c.stroke()});
  const k=new THREE.Mesh(new THREE.PlaneGeometry(1.4,1.8),new THREE.MeshBasicMaterial({map:t,side:THREE.DoubleSide,fog:false}));g.add(k);const lg=new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0,-.9,0),new THREE.Vector3(.3,-4,0),new THREE.Vector3(-.2,-7,0)]);g.add(new THREE.Line(lg,new THREE.LineBasicMaterial({color:0xf0e0c0})));
  (W.kites=W.kites||[]).push({g,ph:rnd()*6,y});return g}
function oxcart(){const g=new THREE.Group();const ox=mat(0x6a3e20,.9);const b=mesh(sph(.5,14,10),ox,1.6,1,0,g);b.scale.set(1.6,.9,.8);mesh(sph(.28,12,8),ox,2.6,1.15,0,g);[[1.1,.25],[1.1,-.25],[2.1,.25],[2.1,-.25]].forEach(([x,z])=>mesh(cyl(.08,.07,.8,6),ox,x,.4,z,g));
  [1,-1].forEach(s=>{const h=mesh(cyl(.03,.01,.3,6),mat(0xd8d0b8),2.7,1.4,s*.15,g);h.rotation.x=s*.8});const wd=mat(0x7a5a38);mesh(box(1.8,.12,1.3),wd,-.4,1,0,g);[1,-1].forEach(s=>mesh(box(1.8,.3,.06),wd,-.4,1.2,s*.62,g));
  [1,-1].forEach(s=>{const w=wheel(g,-.4,.7,s*.72,.7,.08);w.material=wd});for(let i=0;i<5;i++)mesh(sph(.22,8,6),mat(0xa88a52),-.9+i*.25,1.3,(rnd()-.5)*.6,g);return g}
function lotus(x,z){const p=mesh(new THREE.CircleGeometry(.5+rnd()*.3,14),mat(0x4a7a3a,.8),x,.07,z);p.rotation.x=-Math.PI/2;if(rnd()<.35){const f=mesh(sph(.16,10,8),new THREE.MeshStandardMaterial({color:0xf0a0b8,emissive:0x602030,emissiveIntensity:.3}),x+.1,.22,z);f.scale.y=.8}}
function pond(W,x,z,w,d,o){waterShaderPlane(W,w,d,x,z,.06,{deep:o.deep||0x1a3a40,shallow:o.shallow||0x3a6a60,sky:o.sky||0xa0b8d0,hor:o.hor||0xf0c090,sunCol:o.sunCol,rip:.25,spec:.5});
  for(let i=0;i<Math.round((w+d)*1.6);i++){const t=i/Math.round((w+d)*1.6)*Math.PI*2;rock(x+Math.cos(t)*w/2*(1+rnd()*.06),z+Math.sin(t)*d/2*(1+rnd()*.06),.45+rnd()*.4,pick([0x6a665e,0x7a756c,0x5e5a52]))}
  const bk=ground(x-w/2-.6,z-d/2-.6,x+w/2+.6,z+d/2+.6,'dirt',4,.02);bk.material=mat(0x3a3428,1);bk.position.y=.03;
  if(o.lotus)for(let i=0;i<o.lotus;i++)lotus(x+(rnd()-.5)*w*.8,z+(rnd()-.5)*d*.8);W.obs.push([x-w/2,z-d/2,x+w/2,z+d/2])}
function boat(col){const g=new THREE.Group();const wd=mat(col||0x6a4a30,.85);const hull=mesh(box(4,.5,1.3),wd,0,.25,0,g);[-1,1].forEach(s=>{const e=mesh(box(1,.5,1.3),wd,s*2.3,.35,0,g);e.rotation.z=-s*.35});mesh(box(3.6,.08,1.1),mat(0x8a6a48),0,.48,0,g);return g}
function boatman(g,top,hatKind){const av=makeAvatar(top,0x1d1714);scene.remove(av.g);g.add(av.g);av.g.position.set(-1.2,.5,0);av.g.rotation.y=-Math.PI/2;av.kind='stand';if(hatKind)hat(av,hatKind);av.cur=poseTarget(av,0);av.cur.aLx=1.2;av.cur.aRx=1.6;applyPose(av);
  const p=mesh(cyl(.03,.03,4,6),mat(0x6a4a30),-1.5,1.6,.3,g);p.rotation.z=.4;return av}

/* ---------- 2단계 소품 ---------- */
/* 꽃담: 회벽에 붉은 벽돌 무늬와 꽃·수(壽) 무늬를 박은 담. 축에 나란한 선분만 받아요 */
const ggotTex=()=>rtex('ggotdam',256,128,(g,w,h)=>{g.fillStyle='#e8dcc4';g.fillRect(0,0,w,h);speck(g,w,h,900,['rgba(120,90,60,.12)','rgba(255,255,255,.25)'],1,3);
  g.fillStyle='#8a4a32';for(let y=h-26;y<h;y+=9)for(let x=(y%18?0:9);x<w;x+=18)g.fillRect(x,y,16,7);
  [[64,52],[192,52]].forEach(([cx,cy],i)=>{g.fillStyle='#9a5a3a';g.fillRect(cx-30,cy-30,60,60);g.fillStyle='#e8dcc4';g.fillRect(cx-25,cy-25,50,50);g.strokeStyle='#9a5a3a';g.lineWidth=5;
    if(i){for(let k=0;k<6;k++){const a=k/6*Math.PI*2;g.beginPath();g.ellipse(cx+Math.cos(a)*10,cy+Math.sin(a)*10,9,5,a,0,7);g.stroke()}g.beginPath();g.arc(cx,cy,4,0,7);g.stroke()}
    else{g.beginPath();g.moveTo(cx-14,cy-14);g.lineTo(cx+14,cy-14);g.lineTo(cx+14,cy);g.lineTo(cx-14,cy);g.lineTo(cx-14,cy+14);g.lineTo(cx+14,cy+14);g.stroke()}});
  g.fillStyle='#5a3a26';g.fillRect(0,0,w,6)},1,1);
function ggotdam(W,x0,z0,x1,z1,h){h=h||2.2;const len=Math.hypot(x1-x0,z1-z0);if(len<.3)return;const a=Math.atan2(-(z1-z0),x1-x0);const t=ggotTex().clone();t.needsUpdate=true;t.repeat.set(len/4,1);
  const m=mesh(new THREE.BoxGeometry(len,h,.45),new THREE.MeshStandardMaterial({map:t,roughness:.95}),(x0+x1)/2,h/2,(z0+z1)/2);m.rotation.y=a;
  const c=mesh(new THREE.BoxGeometry(len+.3,.24,.85),giwaMat,(x0+x1)/2,h+.1,(z0+z1)/2);c.rotation.y=a;
  W.obs.push([Math.min(x0,x1)-.3,Math.min(z0,z1)-.3,Math.max(x0,x1)+.3,Math.max(z0,z1)+.3])}
/* 솟을대문: 가운데 지붕이 솟은 대문. 문 사이(2.4m)로 드나들어요. ry 0이면 문이 북남으로 열려요 */
function sosdaemun(W,x,z,ry,o){o=o||{};const g=grp(x,z,ry);const red=mat(0x6a3a22,.8),wall=mat(0xece4d2,.9);
  [-1,1].forEach(s=>{mesh(cyl(.16,.18,4.2,10),red,s*1.35,2.1,0,g);mesh(box(2.2,2.6,1.6),wall,s*2.55,1.3,0,g);mesh(roofGeo(2.2,1.6,.9,.55,'giwa'),giwaMat,s*2.55,2.6,0,g)});
  const dr=mat(0x5a2e1a,.75);[-1,1].forEach(s=>{const d=mesh(box(1.25,3.2,.08),dr,s*1.85,1.7,.7*s,g);d.rotation.y=s*1.3});
  mesh(box(3.2,.3,1.9),red,0,4.15,0,g);mesh(roofGeo(3.2,1.9,1.2,.7,'giwa'),giwaMat,0,4.25,0,g);mesh(box(2.2,.25,.3),mat(0x2a2c30),0,5.55,0,g);
  if(o.sign){const p=sign(o.sign,0,3.7,.97,0,.42,{bg:'#2a1a10',fg:'#e8d08a',font:SERIF,border:'#b8904a',back:false});p.parent.remove(p);g.add(p);p.position.set(0,3.7,.97)}
  [-1,1].forEach(s=>{const c=Math.cos(ry),sn=Math.sin(ry);const cx=x+c*s*2.55,cz=z-sn*s*2.55;W.obs.push(rectObs(cx,cz,2.4,1.8,ry))});
  [-1,1].forEach(s=>{const c=Math.cos(ry),sn=Math.sin(ry);W.obs.push(rectObs(x+c*s*1.35,z-sn*s*1.35,.4,.4,ry))});return g}
function haystack(x,z,s){mesh(new THREE.ConeGeometry(1*s,1.8*s,12),mat(0xc8a860,1),x,.9*s,z);mesh(cyl(.95*s,1*s,.5*s,12),mat(0xb8985a,1),x,.25*s,z);mesh(new THREE.ConeGeometry(.25*s,.4*s,8),mat(0x9a7a42,1),x,1.95*s,z)}
function jangseung(x,z,ry,text,col){const g=grp(x,z,ry);mesh(cyl(.26,.3,3.2,10),mat(0x8a6a48,.95),0,1.6,0,g);mesh(sph(.34,12,10),mat(0x8a6a48,.95),0,3.2,0,g);
  const hat=mesh(cyl(.5,.5,.06,14),mat(0x2a2420),0,3.5,0,g);mesh(cyl(.2,.24,.4,12),mat(0x2a2420),0,3.7,0,g);
  [-.12,.12].forEach(e=>mesh(sph(.06,8,6),mat(0x1a1410),e,3.25,.3,g));mesh(box(.3,.06,.05),mat(col||0xa83a2a),0,3.0,.31,g);
  const p=sign(text,0,1.9,.29,0,1.5,{bg:'#e8dcc4',fg:'#2a1a10',font:SERIF,vert:true,fs:60,back:false,night:false});p.parent.remove(p);g.add(p);p.position.set(0,1.9,.29);return g}
function sotdae(x,z,h){mesh(cyl(.06,.08,h,8),mat(0x8a6a48),x,h/2,z);const b=mesh(sph(.18,10,8),mat(0x6a5a48),x+.1,h+.08,z);b.scale.set(1.6,.7,.7);mesh(new THREE.ConeGeometry(.05,.22,6),mat(0x6a5a48),x+.42,h+.12,z).rotation.z=-Math.PI/2}
function well(W,x,z){mesh(cyl(.9,.95,.8,16,1,true),mat(0x8a8478,.95),x,.4,z).material.side=THREE.DoubleSide;mesh(new THREE.CircleGeometry(.8,16),mat(0x1a2a2a,.2,.2),x,.81,z).rotation.x=-Math.PI/2;
  [-1,1].forEach(s=>mesh(box(.12,2.2,.12),mat(0x6a4a30),x+s*1,1.1,z));mesh(box(2.2,.12,.12),mat(0x6a4a30),x,2.2,z);mesh(cyl(.02,.02,1.5,5),mat(0xc8b890),x,1.45,z);mesh(cyl(.16,.13,.25,10),mat(0x6a4a30),x,.75,z);W.obs.push([x-1.1,z-1,x+1.1,z+1])}
function laundry(x0,z0,x1,z1,h){const n=Math.max(2,Math.round(Math.hypot(x1-x0,z1-z0)/1.1));[[x0,z0],[x1,z1]].forEach(([x,z])=>mesh(cyl(.04,.05,h+.2,6),mat(0x6a5038),x,(h+.2)/2,z));
  const l=mesh(cyl(.008,.008,Math.hypot(x1-x0,z1-z0),4),mat(0xd8d0b8),(x0+x1)/2,h,(z0+z1)/2);l.rotation.z=Math.PI/2;l.rotation.y=Math.atan2(-(z1-z0),x1-x0);
  for(let i=1;i<n;i++){if(rnd()<.25)continue;const t=i/n,w=.45+rnd()*.35,hh=.5+rnd()*.5;const c=mesh(new THREE.PlaneGeometry(w,hh),new THREE.MeshStandardMaterial({color:pick([0xf4f0e4,0xe8e2d2,0xd8dcd8,0xc8d4e0,0xe8d8c0,0xc85a6a]),roughness:.95,side:THREE.DoubleSide}),x0+(x1-x0)*t,h-hh/2,z0+(z1-z0)*t);c.rotation.y=Math.atan2(-(z1-z0),x1-x0);c.userData.noShadow=true}}
function puddle(x,z,s){const m=mesh(new THREE.CircleGeometry(1,20),new THREE.MeshStandardMaterial({color:0x2a3038,roughness:.08,metalness:.4}),x,.03,z);m.rotation.x=-Math.PI/2;m.scale.set(s*(1+rnd()*.6),s,1);m.rotation.z=rnd()*3;m.userData.noShadow=true}
function flag(x,z,h,col){mesh(cyl(.05,.06,h,6),mat(0x6a4a30),x,h/2,z);const f=mesh(new THREE.PlaneGeometry(1.1,.75),new THREE.MeshStandardMaterial({color:col,roughness:.9,side:THREE.DoubleSide}),x+.58,h-.45,z);f.userData.noShadow=true;return f}
/* 초롱 줄: 줄에 작은 초롱을 매달아요. 밤에 하나씩 켜져요 */
function lanternString(x0,z0,x1,z1,h,n,cols){[[x0,z0],[x1,z1]].forEach(([x,z])=>mesh(cyl(.06,.07,h+.3,6),mat(0x5a3a22),x,(h+.3)/2,z));const len=Math.hypot(x1-x0,z1-z0);
  const l=mesh(cyl(.01,.01,len,4),mat(0x3a2a1a),(x0+x1)/2,h-.25,(z0+z1)/2);l.rotation.z=Math.PI/2;l.rotation.y=Math.atan2(-(z1-z0),x1-x0);
  for(let i=1;i<n;i++){const t=i/n,sag=Math.sin(t*Math.PI)*.45,x=x0+(x1-x0)*t,z=z0+(z1-z0)*t,c=cols[i%cols.length];mesh(cyl(.13,.13,.3,10),new THREE.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:.95,roughness:.7}),x,h-.5-sag,z);if(i%2===0)halo(x,h-.5-sag,z,1.6,0xffa060,.55)}}
/* 가게 앞 물건: 비단 필, 놋그릇, 옹기, 쌀가마, 말린 생선, 짚신, 한지 두루마리, 시루 */
function goods(W,kind,x,z,ry){const g=grp(x,z,ry);const wd=mat(0x6a4a30);
  if(kind==='silk'){mesh(box(1.8,.08,.6),wd,0,.9,0,g);[-1,1].forEach(s=>mesh(box(.08,.9,.6),wd,s*.86,.45,0,g));[0xc83a4a,0x3a5ab8,0xe8c040,0x5a9a6a,0xd88aa8,0x8a5ab0].forEach((c,i)=>{const r=mesh(cyl(.13,.13,.55,12),mat(c,.6),-.7+i*.28,1.08,0,g);r.rotation.x=Math.PI/2})}
  else if(kind==='brass'){mesh(box(1.6,.5,.7),wd,0,.25,0,g);for(let i=0;i<7;i++){const b=mesh(sph(.16,14,8),mat(0xd8a840,.25,.85),-.6+(i%4)*.4,.53,(i<4?-.14:.16),g);b.scale.y=.45}}
  else if(kind==='onggi'){for(let i=0;i<5;i++){const j=jar(0,0,.7+(i%3)*.25,pick([0x4a2e1c,0x5a3a22,0x3e2818]));g.add(j);j.position.set(-1+i*.5,0,(i%2)*.4)}}
  else if(kind==='rice'){for(let i=0;i<4;i++){const s=mesh(cyl(.32,.36,.75,10),mat(0xd8c8a0,.95),-.5+(i%2)*.7,.38+(i>1?.7:0),0,g);s.rotation.z=Math.PI/2}}
  else if(kind==='fish'){mesh(box(1.8,.08,.08),wd,0,1.9,0,g);[-1,1].forEach(s=>mesh(cyl(.04,.04,1.9,5),wd,s*.9,.95,0,g));for(let i=0;i<7;i++){const f=mesh(box(.08,.45,.14),mat(0x8a7a5a,.7),-.75+i*.25,1.55,0,g);f.rotation.z=.08}}
  else if(kind==='shoes'){mesh(box(1.4,.5,.6),wd,0,.25,0,g);for(let i=0;i<6;i++){const s=mesh(box(.12,.07,.32),mat(0xc8a868,1),-.55+i*.22,.54,0,g);s.rotation.y=(i%2)*.2}}
  else if(kind==='paper'){mesh(box(1.4,.5,.6),wd,0,.25,0,g);for(let i=0;i<6;i++){const r=mesh(cyl(.08,.08,.55,10),mat(0xf2ecd8,.95),-.5+i*.2,.6,0,g);r.rotation.x=Math.PI/2}}
  else if(kind==='tteok'){mesh(cyl(.4,.36,.5,14),mat(0x6a4a30,.8),0,.25,0,g);mesh(cyl(.42,.42,.05,14),mat(0xe8e0d0),0,.52,0,g);[0xf0e8d8,0x8ab06a,0xe8a0b0].forEach((c,i)=>mesh(box(.18,.06,.18),mat(c,.8),-.15+i*.15,.58,0,g))}
  W.obs.push(rectObs(x,z,kind==='onggi'?2.6:2,1,ry))}
function sailboat(){const g=boat(0x5a4028);mesh(cyl(.06,.08,5.4,8),mat(0x5a4028),0,3,0,g);const s=mesh(new THREE.PlaneGeometry(2.6,3.4),new THREE.MeshStandardMaterial({color:0xe8dcc0,roughness:.95,side:THREE.DoubleSide}),.1,3.4,0,g);s.rotation.y=Math.PI/2;
  for(let i=0;i<4;i++)mesh(box(.04,.04,2.6),mat(0x5a4028),.12,1.9+i*.9,0,g);return g}
function dancerMask(av,col){const m=mesh(sph(.34,16,12),mat(col||0xf4ecd8,.6),0,.38,-.18,av.head.parent);m.scale.set(1,1.05,.75);
  [-.12,.12].forEach(e=>mesh(sph(.05,8,6),mat(0x1a1410),e,.44,-.43,av.head.parent));mesh(box(.16,.04,.02),mat(0xa82a2a),0,.27,-.43,av.head.parent);
  const sl=mat(pick([0xf4f0e4,0xe8c860,0xc85a6a]),.9);[av.armL,av.armR].forEach(a=>{const s=mesh(box(.16,.7,.08),sl,0,-.75,0,a);s.userData.noShadow=true})}

function buildJoseon(W){
  eraBase(W,{env:{bg:0xe8a878,fog:[70,230],hemi:[0xffc8a0,0x3a2a30,.65],sun:[0xffa860,1.15,[-30,14,-18]],fill:[0x6a7ab8,.3,[20,10,20]],exp:1.05},
    sky:{top:0x2a3a72,hor:0xf4a878,bot:0x6a4a50,fog:[70,230],sun:[-1,.14,-.55],sunCol:0xffc890,sunSize:600},clouds:[18,0xffc8a8,40,90,.8],bounds:[-108,-34,96,104],door:[0,30]});
  /* 먼 산: 여러 겹으로 멀어질수록 옅게. 맨 뒤에 높은 봉우리 */
  ridges([[300,-2,70,0x5a5478,41,true],[260,-2,52,0x4a4468,31],[228,-2,34,0x5a4a6a,32],[200,-2,22,0x6a5070,33],[182,-2,12,0x7a5a72,34]]);
  ground(-110,-70,100,110,'dirt',9);ground(-6,-26,6,48,'sand',5,.012);
  /* ===== 성문과 성곽길 ===== */
  stoneWall(W,-76,-31,-9,-31,5.4,0,true);stoneWall(W,9,-31,96,-31,5.4,0,true);
  for(let x=-75;x<96;x+=2.2){if(Math.abs(x)<10)continue;mesh(box(1.2,.7,.5),mat(0x7a746a,.95),x,5.75,-31)}
  {const g=grp(0,-31,0);const st=rtex('gate',256,128,(c,w,h)=>{c.fillStyle='#6a645a';c.fillRect(0,0,w,h);for(let y=0;y<h;y+=16){let x=-(y/16%2)*16;while(x<w){c.fillStyle=`hsl(35,${6+rnd()*6}%,${50+rnd()*14}%)`;c.fillRect(x+1,y+1,30,14);x+=32}}},1,1);
    const sm=st.clone();sm.needsUpdate=true;sm.repeat.set(5,2);mesh(box(18,7,9),new THREE.MeshStandardMaterial({map:sm,roughness:.95}),0,3.5,0,g);
    const arch=new THREE.Shape();arch.moveTo(-2.2,0);arch.lineTo(-2.2,3.2);arch.absarc(0,3.2,2.2,Math.PI,0,true);arch.lineTo(2.2,0);const ag=new THREE.ShapeGeometry(arch,20);
    mesh(ag,mat(0x120c0a,1),0,0,4.52,g);const ad=mesh(ag,new THREE.MeshStandardMaterial({color:0x5a2a18,roughness:.8}),0,0,4.3,g);ad.scale.set(.96,.96,1);
    mesh(box(.12,5,.1),mat(0x2a1a10),0,2.6,4.33,g);
    const red=mat(0x8a2a1e,.7),grn=mat(0x3f7a6a,.7);mesh(box(15,.3,7),mat(0x8a8478),0,7.15,0,g);
    for(let i=0;i<6;i++)[-1,1].forEach(s=>mesh(cyl(.22,.25,3,10),red,-6.5+i*2.6,8.8,s*2.9,g));mesh(new THREE.BoxGeometry(12.5,2.4,5),[mat(0xece4d2),mat(0xece4d2),mat(0xece4d2),mat(0xece4d2),hanokWallMat(true),hanokWallMat(true)],0,8.7,0,g);
    mesh(box(15.4,.4,7.4),grn,0,10.4,0,g);mesh(roofGeo(15,7,2.6,1.7,'giwa'),giwaMat,0,10.5,0,g);mesh(box(9.4,.4,.5),mat(0x2a2c30),0,13.2,0,g);
    [-1,1].forEach(s=>{const e=mesh(box(.5,.8,.5),mat(0xd8d2c4),s*4.7,13.4,0,g);e.rotation.z=s*.3});
    const hp=sign('흥인문',0,9.9,3.75,0,.95,{bg:'#1e1410',fg:'#f2d68a',font:SERIF,border:'#c8a060',vert:false,fs:96,back:false});hp.parent.remove(hp);g.add(hp);hp.position.set(0,9.85,3.8);
    lantern(-3,-31+5.3,3.2);lantern(3,-31+5.3,3.2);halo(0,8.6,-26.4,5,0xffb070,.5);
    W.obs.push([-9,-36,9,-26.3])}
  /* 성벽 위 깃발과 각루 */
  [-60,-40,-20,20,40,60,80].forEach((x,i)=>flag(x,-31,8.6,[0xc83a3a,0x3a5ab8,0xe0b030,0x3a8a5a,0xf2eee4][i%5]));
  {const g=grp(88,-31,0);[-1,1].forEach(a=>[-1,1].forEach(b=>mesh(cyl(.15,.17,2.4,8),mat(0x8a2a1e,.7),a*1.6,6.6,b*1.4,g)));mesh(box(4,.25,3.6),mat(0x3f7a6a,.7),0,7.9,0,g);mesh(roofGeo(4,3.6,1.6,.9,'giwa'),giwaMat,0,8,0,g)}
  /* 성곽길: 성벽 안쪽을 따라 걷는 길. 성곽 쉼터에서 저잣거리를 내려다봐요 */
  ground(-74,-30.6,94,-26.6,'sand',5,.011);
  for(let x=-66;x<92;x+=18){if(Math.abs(x)<12)continue;lantern(x,-27,2.4,0xd04030)}
  {mesh(box(8,.45,2),mat(0x8a8478,.95),44,.22,-29.6);W.obs.push([40,-30.7,48,-28.7]);[41.2,42.8,44.4,46].forEach(x=>stepSeat(W,x,-28.3,Math.PI,.5));sign('성곽 쉼터',44,1.4,-30.62,0,.5,{bg:'#3a2a1a',fg:'#f2e2b0',font:SERIF,back:false})}
  {mesh(box(6,.45,2),mat(0x8a8478,.95),-44,.22,-29.6);W.obs.push([-47,-30.7,-41,-28.7]);[-45.6,-44,-42.4].forEach(x=>stepSeat(W,x,-28.3,Math.PI,.5))}
  npc(W,{x:-3.4,z:-25.4,face:0,top:0x2a3a6a,hat:'gat',kind:'stand'});npc(W,{x:3.4,z:-25.4,face:0,top:0x2a3a6a,hat:'gat',kind:'stand'});
  [-3.4,3.4].forEach(x=>{const s=mesh(cyl(.03,.03,2.6,6),mat(0x5a3a22),x+.45,1.3,-25.4);mesh(new THREE.ConeGeometry(.07,.3,6),mat(0xb8b8b0,.3,.8),x+.45,2.7,-25.4)});
  {const fl=[];for(let i=0;i<110;i++){const x=-76+rnd()*176,z=-36-rnd()*34;fl.push([x,z,1.1+rnd()*1.1])}pineForest(fl,null,true)}
  /* ===== 운종가 시전 거리 ===== */
  const L=[['주막',22],['포목전',13],['약방',4],['책방',-5],['유기전',-14],['갓방',-22],['옹기전',31.5]],R=[['미곡전',22],['지물포',13],['떡집',4],['객주',-5],['비단전',-14],['어물전',-22],['짚신전',31.5]];
  L.forEach(([n,z],i)=>hanok(W,-13,z,7,4.6,Math.PI/2,{sign:{text:n},lit:i<6?1:0,maru:i%2===0,smoke:i===0}));
  R.forEach(([n,z],i)=>hanok(W,13,z,7,4.6,-Math.PI/2,{sign:{text:n},lit:i<6?1:0,maru:i%2===1}));
  goods(W,'brass',-9.6,-14,Math.PI/2);goods(W,'silk',9.6,-14,-Math.PI/2);goods(W,'fish',9.6,-22,-Math.PI/2);goods(W,'rice',9.6,22.6,-Math.PI/2);goods(W,'paper',9.6,13,-Math.PI/2);goods(W,'tteok',9.4,6.2,-Math.PI/2);
  goods(W,'onggi',-9.8,31.5,Math.PI/2);goods(W,'shoes',9.6,31.5,-Math.PI/2);
  for(let z=30;z>-26;z-=8){lantern(-6.8,z,2.6,0xd04030);lantern(6.8,z,2.6,0x3060a0)}
  [[-5,10],[5,-10],[-5,-18]].forEach(([x,z])=>{const l=new THREE.PointLight(0xffa060,1.1,16);l.position.set(x,3,z);P.add(l)});
  [[-3.6,-8],[4.2,18],[-2.4,40],[3.4,-19]].forEach(([x,z])=>puddle(x,z,.7));
  /* 주막: 평상, 주모, 큰 느티나무 */
  staffAt(W,-8.4,22,-Math.PI/2,{top:0xe6d6c0,hair:0x1d1714,apron:0xc85a6a});
  pyeongsang(W,-8.2,26.8,Math.PI/2,{mat:0xd8c8a0,seats:[[-.55,-.55],[.55,-.55]]});pyeongsang(W,-8.2,17.2,Math.PI/2,{mat:0xd8c8a0});
  zelkova(-22,26,1.2);W.obs.push([-22.6,25.4,-21.4,26.6]);pyeongsang(W,-22,21.5,0,{w:3,lie:true,mat:0xc8b890});
  /* ===== 장터 ===== */
  ground(-70,-26,-17,42,'sand',5,.011);
  [[-24,14],[-30,14],[-36,14],[-24,6],[-30,6],[-36,6],[-27,-2],[-33,-2],[-42,6],[-42,14],[-39,-2]].forEach(([x,z],i)=>stall(W,x,z,i%2?Math.PI:0,[pick([0xe0c060,0xc85a3a,0x6a8a3a,0xf2eee4]),0xa86a3a,pick([0x3a5a8a,0xc85a6a,0xe0d0a0]),0x8a6a4a],i%3===0?0xf2eee4:null));
  bench(W,-20,0,Math.PI/2,{n:2});
  [[-26,14.9,Math.PI],[-32,5.1,0],[-36,14.9,Math.PI],[-42,5.1,0]].forEach(([x,z,f])=>npc(W,{x,z,face:f,top:pick(HANBOK),hat:'towel',kind:'stand'}));
  /* 약장수: 나무 궤짝 위에 약봉지, 깃발 */
  {mesh(box(1.2,.7,.7),mat(0x6a4a30),-30,.35,-15);for(let i=0;i<5;i++)mesh(box(.18,.1,.14),mat(0xe8dcc0),-30.4+i*.2,.75,-15);mesh(cyl(.04,.04,3,6),mat(0x5a3a22),-31,1.5,-15.6);
    const f=sign('만병 약방',-30.4,2.4,-15.6,0,.5,{bg:'#e8dcc4',fg:'#8a2a1e',font:SERIF,night:false});W.obs.push([-30.7,-15.4,-29.3,-14.6]);
    W.jx={yak:npc(W,{x:-30,z:-13.8,face:Math.PI,top:0xd8a040,hat:'gat',kind:'stand'})}}
  /* 탈춤 마당: 둥근 멍석 위에서 탈꾼 셋이 돌며 춤추고, 악사 둘이 장구와 피리를 불어요 */
  strawMat(-54,2,5.2);W.jx.tc=[-54,2];
  W.jx.dancers=[0xc83a4a,0x3a6ab8,0xe0c040].map((c,i)=>{const n=npc(W,{x:-54,z:2,top:c,skirt:0xf4f0e4,long:true,kind:'stand'});dancerMask(n.av,[0xf4ecd8,0xd8b070,0xe8c8b0][i]);return n});
  [-55.4,-52.6].forEach((x,i)=>{const n=npc(W,{x,z:-3.4,face:Math.PI,top:0xf2eee4,hat:'gat',sit:true,sitY:.22});if(!i){const d=mesh(cyl(.22,.22,.5,12),mat(0xa83a2a,.6),x,.42,-2.8);d.rotation.z=Math.PI/2}});
  bench(W,-54,9.6,0,{n:3,w:2.8,back:false});bench(W,-61.8,2,-Math.PI/2,{n:2,back:false});bench(W,-46.2,2,Math.PI/2,{n:2,back:false});
  [[-58,8],[-50,8.4],[-60,-3],[-48,-3]].forEach(([x,z])=>npc(W,{x,z,face:Math.atan2(-(-54-x),-(2-z)),top:pick(HANBOK),hat:pick(['gat','bun','towel']),kind:'stand'}));
  /* 씨름판: 모래판 둘레에 새끼줄, 씨름꾼 둘 */
  {const sm=mesh(new THREE.CircleGeometry(3.6,36),mat(0xd8c49a,1),-54,.03,26);sm.rotation.x=-Math.PI/2;sm.userData.noShadow=true;const rp=mesh(new THREE.TorusGeometry(3.7,.06,6,48),mat(0xb8985a),-54,.06,26);rp.rotation.x=Math.PI/2;
    W.jx.ssc=[-54,26];W.jx.wrestle=[0,1].map(i=>npc(W,{x:-54,z:26,top:0xf4f0e4,pants:0xf4f0e4,kind:'hold'}));
    [[-0,1],[1,1]].forEach(()=>0);bench(W,-54,32.4,0,{n:3,w:2.8,back:false});[[-59,30],[-49,30.4],[-58.6,21]].forEach(([x,z])=>npc(W,{x,z,face:Math.atan2(-(-54-x),-(26-z)),top:pick(HANBOK),hat:pick(['gat','towel']),kind:'stand'}))}
  [[-60,-20,2],[-48,-22,2],[-66,18,1.6],[-64,36,1.8]].forEach(([x,z,s])=>haystack(x,z,.8*s/2));
  [[-34,22],[-46,-10],[-62,12]].forEach(([x,z])=>puddle(x,z,.6));
  lanternString(-62,-6,-46,-6,3.2,8,[0xd04030,0x3060a0,0xe0b030]);lanternString(-62,10.5,-46,10.5,3.2,8,[0xd04030,0x3060a0,0xe0b030]);
  /* ===== 한강 나루 ===== */
  bank(-78,-34,-70,104,0x6a5a42);river(W,-100,-40,-76,110,{hor:0xf4a878,sky:0x8a90c0,sunCol:0xffb070,flow:[0,-.25]});/* 강은 막되 양쪽 나루 널판은 걸을 수 있게 비워요 */W.obs.pop();W.obs.push([-100,-40,-76,-15.1],[-100,-12.9,-76,110],[-96.4,-15.1,-79.6,-12.9]);
  /* 강가 갈대와 건넛마을 초가 두 채 */
  grassField([[-101,-34,-100.1,-17],[-101,-11,-100.1,104],[-76,-34,-75.4,-17],[-76,-11,-75.4,104]],2600,[0x9a9a5a,0xb8a868,0x7a8a4a,0xc8b878],1.3);
  [[-105,42],[-105,74]].forEach(([x,z])=>hanok(W,x,z,5,3.6,Math.PI/2,{roof:'choga',lit:1,smoke:true,wallH:2}));[[-104,50],[-104.6,66]].forEach(([x,z])=>haystack(x,z,.7));bank(-110,-34,-100,104,0x6a5a42);
  /* 버드나무는 물가 가장자리에 띄엄띄엄(나루 앞은 비워서 강이 보이게) */for(let z=-28;z<100;z+=9){if(z>-24&&z<-4)continue;willow(-76.4+(rnd()-.5)*.4,z+rnd()*2,1.05)}for(let z=-26;z<100;z+=12){if(z>-24&&z<-4)continue;willow(-106+(rnd()-.5)*.6,z+rnd()*3,.95)}
  {const pl=new THREE.MeshStandardMaterial({map:plank(28,35,38,1,3)});mesh(box(4,.3,2.2),pl,-77.6,.3,-14);mesh(box(4,.3,2.2),pl,-98.4,.3,-14);[-76,-79.4,-96.6,-100].forEach(x=>[-1,1].forEach(s=>mesh(cyl(.1,.1,1.2,6),mat(0x4a3220),x,.4,-14+s*1)))}
  sign('나루터',-74.6,2.2,-16.2,Math.PI/2,.5,{bg:'#3a2a1a',fg:'#f2e2b0',font:SERIF});mesh(cyl(.04,.04,2,6),mat(0x5a3a22),-74.6,1,-16.2);
  pyeongsang(W,-71,20,Math.PI/2,{mat:0xc8b890,lie:true});pyeongsang(W,-71,40,Math.PI/2,{mat:0xc8b890});pyeongsang(W,-71,62,Math.PI/2,{mat:0xc8b890});
  /* 강 건너 마을: 나룻배로만 건너가요 */
  hanok(W,-104.6,8,5,3.6,Math.PI/2,{roof:'choga',wallH:2,smoke:true});haystack(-104,-4,.7);haystack(-103.4,22,.8);jangseung(-101.6,-10,Math.PI/2,'천하대장군');jangseung(-101.6,-18,Math.PI/2,'지하여장군',0x3a5ab8);
  npc(W,{x:-101,z:30,face:-Math.PI/2,top:0xe8e2d2,hat:'gat',sit:true,sitY:.3});mesh(cyl(.02,.02,3.4,5),mat(0x6a4a30),-100.2,1.2,30).rotation.z=.9;
  W.jx.sails=[[-88,4,108,.9,0],[-93,4,108,.7,60],[-90,4,108,.8,130]].map(([x,z0,z1,sp,off])=>{const g=sailboat();g.position.set(x,.05,z0);g.rotation.y=Math.PI/2;W.group.add(g);return {g,x,z0,z1,sp,off}});
  {const fb=boat();boatman(fb,0xe8e2d2,'gat');mover(W,fb,[[-79.6,-14],[-96.6,-14]],1.2,{ping:true,wait:10,ride:{name:'나룻배',seat:[.7,.12,0],r:7,camR:10,ends:['나루터','건넛마을 나루'],hello:'나룻배에 올랐어요. 강 건너 나루에 닿으면 E로 내려요'}})}
  /* ===== 반가 골목 ===== */
  pond(W,31,-16,20,11,{lotus:26,hor:0xf4a878,sky:0x8a90c0,sunCol:0xffb070});
  jeongja(W,31,-6.5,0,{s:5.2,seats:[[-1.6,-2.15],[0,-2.15],[1.6,-2.15]]});
  for(let i=0;i<8;i++)tree(20+rnd()*24,-25+rnd()*1.5,1+rnd()*.4,'leaf',[0x6a7a3a,0x8a6a30,0x9a7a3a]);
  ground(42,-25.6,94,26,'sand',6,.011);
  /* 북쪽 집: 꽃담 둘레, 남쪽 솟을대문 */
  ggotdam(W,54,-25,90,-25);ggotdam(W,54,-25,54,-8);ggotdam(W,90,-25,90,-8);ggotdam(W,54,-8,68.3,-8);ggotdam(W,75.7,-8,90,-8);
  sosdaemun(W,72,-8,0,{sign:'청운당'});
  hanok(W,72,-18.5,13,5.2,0,{maru:true,roofH:2.1});hanok(W,59.6,-15,6,4,Math.PI/2,{smoke:true});
  stepSeat(W,69.6,-15.2,Math.PI,.88);stepSeat(W,74.4,-15.2,Math.PI,.88);
  for(let i=0;i<6;i++)jar(84+(i%3)*.7,-12.6+Math.floor(i/3)*.7,.7+rnd()*.4);mesh(box(2.6,.3,1.8),mat(0x8a8478,.95),84.7,.15,-12.2);W.obs.push([83.2,-13.2,86.2,-11.1]);
  niceTree(86,-20,1.3,'leaf',[0xc85a3a,0xd88a3a,0xa84a2a]);W.obs.push([85.6,-20.4,86.4,-19.6]);
  /* 남쪽 집: 북쪽 솟을대문, 별당 */
  ggotdam(W,54,0,68.3,0);ggotdam(W,75.7,0,90,0);ggotdam(W,54,0,54,20);ggotdam(W,90,0,90,20);ggotdam(W,54,20,90,20);
  sosdaemun(W,72,0,Math.PI,{sign:'송학재'});
  hanok(W,72,13,12,5,Math.PI,{maru:true});hanok(W,84.6,6.6,5,4,-Math.PI/2,{});
  {const bp=[];for(let i=0;i<40;i++){const x=56+rnd()*6,z=2+rnd()*16;bp.push([x,z])}bp.forEach(([x,z])=>{const h=4+rnd()*3;mesh(cyl(.05,.06,h,6),mat(0x6a8a3a,.7),x,h/2,z);const l=mesh(sph(.5,8,6),mat(0x5a8a3a,.9),x,h,z);l.scale.set(1,1.6,1)});W.obs.push([55,1,63,19])}
  lantern(66.8,-6.4,2.6,0xd04030);lantern(77.2,-6.4,2.6,0x3060a0);lantern(66.8,1.4,2.6,0xd04030);lantern(77.2,1.4,2.6,0x3060a0);
  laundry(78,-10.6,86,-10.6,1.8);
  /* ===== 초가 마을 ===== */
  [[24,26,0],[33,27,-.2],[42,24,.3],[22,15,.1],[31,15,-.1],[40,13,.2],[60,33,0],[71,32,.1],[82,34,-.12],[58,47,.15],[80,47,-.05],[90,40,-Math.PI/2]].forEach(([x,z,r])=>hanok(W,x,z,6,4,r,{roof:'choga',lit:rnd()<.4?1:0,smoke:rnd()<.6,wallH:2.1}));
  stoneWall(W,18,32,46,32,1.4);stoneWall(W,18,8,18,32,1.4);
  [[27,21],[36,21],[44,19],[64,56],[72,40]].forEach(([x,z])=>{mesh(box(2.4,.3,1.7),mat(0x8a8478,.95),x+.7,.15,z+.35);for(let i=0;i<5;i++)jar(x+(i%3)*.7,z+Math.floor(i/3)*.7,.8+rnd()*.5);W.obs.push([x-.6,z-.6,x+2,z+1.3])});
  well(W,70,52);
  /* 디딜방아: 초가 지붕 헛간 아래 방아 공이가 쿵덕쿵덕 */
  {const x=63,z=41;[-1,1].forEach(a=>[-1,1].forEach(b=>mesh(cyl(.1,.12,2.4,6),mat(0x5a3a22),x+a*1.8,1.2,z+b*1.3)));mesh(roofGeo(3.6,2.6,1,.4,'choga'),chogaMat,x,2.4,z);
    mesh(box(.5,.5,.5),mat(0x5a4a3a),x-1.2,.25,z);const pv=new THREE.Group();pv.position.set(x+.3,.55,z);W.group.add(pv);mesh(box(3.2,.18,.22),mat(0x7a5a38),0,0,0,pv);mesh(box(.18,.7,.18),mat(0x7a5a38),-1.5,-.3,0,pv);
    mesh(cyl(.3,.24,.4,10),mat(0x6a6258),x-1.2,.2,z);W.jx.didil={g:pv,x,z};W.obs.push([x-2,z-1.4,x+2,z+1.4]);
    npc(W,{x:x+1.4,z:z+.2,face:Math.PI/2,top:0xe8e2d2,hat:'towel',kind:'stand'})}
  /* 외양간과 소 */
  {const x=86,z=56;mesh(roofGeo(5,3.4,1.1,.4,'choga'),chogaMat,x,2.2,z);[-1,1].forEach(a=>[-1,1].forEach(b=>mesh(cyl(.1,.12,2.2,6),mat(0x5a3a22),x+a*2.4,1.1,z+b*1.6)));
    for(let i=0;i<5;i++)mesh(box(.08,1,.08),mat(0x6a4a30),x-2.4+i*1.2,.5,z+1.6);mesh(box(4.8,.06,.06),mat(0x6a4a30),x,.9,z+1.6);
    const ox=new THREE.Group();ox.position.set(x,0,z-.2);W.group.add(ox);const om=mat(0x7a4a24,.9);const b=mesh(sph(.6,14,10),om,0,1,0,ox);b.scale.set(1.6,.9,.85);[[.6,.25],[.6,-.25],[-.6,.25],[-.6,-.25]].forEach(([a,c])=>mesh(cyl(.09,.08,.8,6),om,a,.4,c,ox));
    const hd=new THREE.Group();hd.position.set(1,1.15,0);ox.add(hd);mesh(sph(.32,12,8),om,.2,0,0,hd);[1,-1].forEach(s=>{const h=mesh(cyl(.03,.01,.3,6),mat(0xd8d0b8),.25,.25,s*.16,hd);h.rotation.x=s*.8});
    mesh(box(.9,.35,.5),mat(0x6a4a30),2.1,.2,-.2,ox);W.jx.ox={g:ox,hd};W.obs.push([x-2.6,z-1.8,x+2.6,z+1.8])}
  [[88,26],[66,62],[94,50]].forEach(([x,z])=>haystack(x,z,.9));
  {const m=mesh(new THREE.PlaneGeometry(3,2),new THREE.MeshStandardMaterial({color:0xb8985a,roughness:1}),76,.03,40);m.rotation.x=-Math.PI/2;m.userData.noShadow=true;for(let i=0;i<60;i++)mesh(sph(.05,5,4),mat(0xc82a1a,.6),74.7+rnd()*2.6,.06,39.2+rnd()*1.6)}
  laundry(56,40,56,44,1.8);laundry(74,57,78,57,1.8);
  jangseung(51.2,26.4,-Math.PI/2,'천하대장군');jangseung(51.2,30.4,-Math.PI/2,'지하여장군',0x3a5ab8);sotdae(52,62,6);sotdae(53,62.6,5.4);
  pyeongsang(W,64.4,26,0,{mat:0xc8b890});zelkova(68,27.6,1);W.obs.push([67.5,27.1,68.5,28.1]);
  for(let x=74;x<93;x+=1.6){const r=mesh(box(1,.18,6),mat(0x5a4a32,1),x,.09,62);r.userData.noShadow=true}
  /* ===== 서당 ===== */
  hanok(W,26,44,9,5,Math.PI,{sign:{text:'서당'},lit:1,maru:true});for(let i=0;i<3;i++)npc(W,{x:23.5+i*2.2,z:40.6,face:Math.PI,top:pick([0x9ac0d8,0xe8c8a0,0xc8d8a0]),scale:.7,sit:true,sitY:.58});npc(W,{x:21,z:41,face:Math.PI*.5,top:0xf2eee4,hat:'gat',skirt:0xe8e2d2,long:true,kind:'stand'});
  {const fl=[];for(let i=0;i<20;i++)fl.push([10+rnd()*36,48+rnd()*10,1+rnd()*.6]);pineForest(fl,null,true)}
  ground(-6,36,6,48,'sand',5,.012);for(let z=38;z<48;z+=8){lantern(-6.8,z,2.6,0xd04030);lantern(6.8,z,2.6,0x3060a0)}
  hanok(W,-13,44,7,4.6,Math.PI/2,{sign:{text:'찻집'},lit:1,maru:true});hanok(W,13,44,7,4.6,-Math.PI/2,{sign:{text:'방앗간'},lit:1,smoke:true});
  /* 나루 마을(장터 남쪽): 초가 몇 채와 대장간, 평상 */
  [[-62,50,.1],[-52,48,-.1],[-42,51,.05],[-60,60,-.05],[-30,48,0]].forEach(([x,z,r])=>hanok(W,x,z,6,4,r,{roof:'choga',lit:rnd()<.4?1:0,smoke:rnd()<.5,wallH:2.1}));
  {const x=-38,z=60;[-1,1].forEach(a=>[-1,1].forEach(b=>mesh(cyl(.1,.12,2.6,6),mat(0x5a3a22),x+a*2,1.3,z+b*1.5)));mesh(roofGeo(4,3,1,.4,'choga'),chogaMat,x,2.6,z);mesh(box(1,.8,1),mat(0x5a5048),x-.8,.4,z);mesh(cyl(.25,.3,.15,10),std(0xff6a2a,.6,0,0xc83a10),x-.8,.85,z);mesh(box(.5,.6,.35),mat(0x3a3a3a,.4,.6),x+.8,.3,z);sign('대장간',x,2.1,z+1.52,0,.4,{bg:'#3a2a1a',fg:'#f2e2b0',font:SERIF,back:false});W.obs.push([x-2.2,z-1.7,x+2.2,z+1.7]);npc(W,{x:x+.2,z:z+2,face:0,top:0x6a5a4a,hat:'towel',kind:'stand'})}
  pyeongsang(W,-50,57,0,{mat:0xc8b890});laundry(-58,55,-52,55,1.8);[[-66,56],[-46,62]].forEach(([x,z])=>haystack(x,z,.8));[[-56,44],[-34,56]].forEach(([x,z])=>{for(let i=0;i<4;i++)jar(x+(i%2)*.7,z+Math.floor(i/2)*.7,.8+rnd()*.4)});
  [[-64,-20],[-58,-22],[-52,-18]].forEach(([x,z],i)=>stall(W,x,z,0,[pick([0xe0c060,0xc85a3a,0x6a8a3a]),0xa86a3a,0x8a6a4a,0xc85a6a],i===1?0xf2eee4:null));
  W.dynRoots=W.jx.sails.map(s=>s.g).concat([W.jx.didil.g]);
  W.chunk=0;
}
function extJoseon(W){
  /* ===== 개울 빨래터와 징검다리 ===== 서쪽 한강으로 흘러가요. 징검다리(x 0)·나무다리(x 40)·디딤돌(x 78)로 건너요 */
  waterShaderPlane(W,172,4,10,70,.05,{deep:0x2a4a4a,shallow:0x5a8a7a,sky:0x8a90c0,hor:0xf4a878,rip:.4,flow:[-.6,0]});
  [[-76,68,-1.1,72],[1.1,68,38.8,72],[41.2,68,76.9,72],[79.1,68,96,72]].forEach(o=>W.obs.push(o));
  for(let x=-75;x<96;x+=1.5){if(Math.abs(x)<1.6||Math.abs(x-40)<1.8||Math.abs(x-78)<1.6)continue;rock(x+(rnd()-.5)*.5,67.7,.45+rnd()*.3,0x8a8478);rock(x+(rnd()-.5)*.5,72.3,.45+rnd()*.3,0x8a8478)}
  for(let z=68.3;z<72;z+=.9){mesh(cyl(.42,.48,.22,9),mat(0x9a948a,.95),(rnd()-.5)*.25,.1,z);mesh(cyl(.38,.42,.2,9),mat(0x8a8478,.95),78+(rnd()-.5)*.25,.1,z)}
  {const pl=new THREE.MeshStandardMaterial({map:plank(28,35,40,1,3)});mesh(box(2.4,.18,6),pl,40,.35,70);[-1,1].forEach(s=>{mesh(box(.1,.1,6),mat(0x5a3a22),40+s*1.15,1,70);[67.4,70,72.6].forEach(z=>mesh(cyl(.06,.06,.9,6),mat(0x5a3a22),40+s*1.15,.55,z))})}
  /* 빨래터: 넓적한 빨랫돌, 빨래하는 아낙들, 빨랫줄 */
  [-28,-24.5,-21].forEach((x,i)=>{mesh(box(1.4,.2,.9),mat(0x9a948a,.95),x,.1,67);W.jx.wash=(W.jx.wash||[]).concat([npc(W,{x,z:66,face:Math.PI,top:pick(HANBOK_W),hat:'bun',skirt:pick(HANBOK_W),long:true,kind:'crouch'})])});
  W.obs.push([-29,66.4,-20.2,67.5]);laundry(-34,62,-26,62,1.9);laundry(-20,62,-12,62.4,1.9);
  stepSeat(W,-16,66.8,Math.PI,.42);stepSeat(W,-14.4,66.8,Math.PI,.42);stepSeat(W,-8,66.8,Math.PI,.42);[-16,-14.4,-8].forEach(x=>mesh(box(1,.38,.7),mat(0x8a8478,.95),x,.19,67.1));
  stepSeat(W,6.4,66.8,Math.PI,.42);mesh(box(1,.38,.7),mat(0x8a8478,.95),6.4,.19,67.1);
  /* 물레방아 */
  {const x=90,z=74.6;mesh(box(4,3,3),mat(0xd8ccb0,.9),x+2.4,1.5,z+1.6);mesh(roofGeo(4,3,1.1,.4,'choga'),chogaMat,x+2.4,3,z+1.6);const wg=new THREE.Group();wg.position.set(x-.3,1.7,z-1.6);W.group.add(wg);
    const wm=mat(0x6a4a30,.85);mesh(new THREE.TorusGeometry(1.6,.1,6,24),wm,0,0,-.35,wg);mesh(new THREE.TorusGeometry(1.6,.1,6,24),wm,0,0,.35,wg);for(let i=0;i<10;i++){const a=i/10*Math.PI*2;const p=mesh(box(.12,.5,.8),wm,Math.cos(a)*1.6,Math.sin(a)*1.6,0,wg);p.rotation.z=a}
    mesh(cyl(.12,.12,.9,8),wm,0,0,0,wg).rotation.x=Math.PI/2;W.jx.wheel=wg;(W.dynRoots=W.dynRoots||[]).push(wg);W.obs.push([x-2,z-.4,x+4.6,z+3.2])}
  lanternString(-12,64.4,12,64.4,3,10,[0xd04030,0xe0b030,0x3060a0]);
  /* ===== 단오 마당 ===== 그네, 널뛰기, 투호, 윷놀이, 오방색 깃발, 초롱 줄 */
  ground(-62,76,62,104,'field',8,.011);
  zelkova(-22,86,1.5);W.obs.push([-22.8,85.2,-21.2,86.8]);zelkova(26,96,1.3);W.obs.push([25.3,95.3,26.7,96.7]);
  [-40,-30,-20,-10,10,20,30,40].forEach((x,i)=>flag(x,77.6,4.6,[0x3a5ab8,0xc83a3a,0xf4f0e4,0x1a1a1a,0xe0b030][i%5]));
  lanternString(-34,79.4,-6,79.4,3.4,10,[0xd04030,0x3060a0,0xe0b030]);lanternString(6,79.4,34,79.4,3.4,10,[0xd04030,0x3060a0,0xe0b030]);
  pyeongsang(W,-5,99,0,{mat:0xd8c8a0});pyeongsang(W,5,99,0,{mat:0xd8c8a0});pyeongsang(W,38,90,Math.PI/2,{mat:0xc8b890});
  [[-12,94,0],[-2,93.4,0],[12,93.6,0]].forEach(([x,z,f])=>npc(W,{x,z,face:f,top:pick(HANBOK_W),hat:'bun',skirt:pick(HANBOK_W),long:true,cheer:true}));
  /* 차일 아래 국수 솥 */
  {const g=grp(-34,90,0);[-1,1].forEach(a=>[-1,1].forEach(b=>mesh(cyl(.05,.05,2.6,6),mat(0x6a4a30),a*2,1.3,b*1.6,g)));const c=mesh(box(4.4,.04,3.6),mat(0xf2eee4,.9),0,2.62,0,g);c.rotation.x=.06;
    mesh(cyl(.5,.42,.55,14),mat(0x2a2a2a,.6,.4),0,.6,0,g);mesh(cyl(.45,.45,.03,14),mat(0xe8e0c8),0,.88,0,g);for(let i=0;i<3;i++)mesh(box(.3,.3,.3),mat(0x6a6258),Math.cos(i*2.1)*.42,.15,Math.sin(i*2.1)*.42,g);
    W.obs.push([-35,89,-33,91]);npc(W,{x:-34,z:88.6,face:0,top:0xe6d6c0,hat:'bun',skirt:0x6a7ab8,long:true,kind:'stand'})}
  /* 서낭당: 오색 천을 맨 고목과 돌무더기 */
  {const x=-46,z=84;mesh(cyl(.6,.9,4,10),mat(0x4a3a2c,.95),x,2,z);for(let i=0;i<10;i++){const b=mesh(geo('blob',()=>new THREE.IcosahedronGeometry(1,3)),mat(pick([0x4a6a30,0x56783a,0x3e5c2a]),.92),x+(rnd()-.5)*4,5+rnd()*2,z+(rnd()-.5)*4);b.scale.set(1.6+rnd(),1+rnd()*.5,1.6+rnd())}
    for(let i=0;i<12;i++){const a=i/12*Math.PI*2;const c=mesh(new THREE.PlaneGeometry(.12,.8),new THREE.MeshStandardMaterial({color:[0xc83a3a,0x3a5ab8,0xe0b030,0xf4f0e4,0x3a8a5a][i%5],side:THREE.DoubleSide}),x+Math.cos(a)*.95,2.4,z+Math.sin(a)*.95);c.rotation.y=-a;c.userData.noShadow=true}
    for(let i=0;i<26;i++){const r=1.6*Math.pow(rnd(),.5),a=rnd()*6.28;rock(x+2.4+Math.cos(a)*r*.6,z+Math.sin(a)*r*.6,.3+rnd()*.25,pick([0x8a8478,0x7a746a]))}W.obs.push([x-1,z-1,x+1,z+1],[x+1.4,z-1,x+3.4,z+1])}
  /* 보리밭 */
  grassField([[-62,90,-40,102],[44,78,62,88],[-62,78,-54,90],[-60,-24,-40,-22],[20,32,46,36],[56,22,92,25]],9000,[0xb8a050,0xc8b060,0xa89040,0x8a9a40],.5);
  {const fl=[];for(let i=0;i<22;i++)fl.push([64+rnd()*30,80+rnd()*22,1+rnd()*.6]);for(let i=0;i<14;i++)fl.push([-106+rnd()*30,96+rnd()*8,1+rnd()*.5]);pineForest(fl,null,true)}
  /* ===== 사람들 ===== */
  const walkLoop=[[-3,32],[-3,-22],[3,-22],[3,32]];
  for(let i=0;i<5;i++)npc(W,{x:0,z:0,top:pick(HANBOK),hat:'gat',skirt:0xe8e2d2,long:true,path:walkLoop,speed:.9+rnd()*.3});
  for(let i=0;i<4;i++)npc(W,{x:0,z:0,top:pick(HANBOK_W),hat:'bun',skirt:pick(HANBOK_W),long:true,path:walkLoop.slice().reverse(),speed:.8+rnd()*.3});
  npc(W,{x:0,z:0,top:0xd8d0b8,jige:true,path:[[-20,20],[-46,20],[-46,-6],[-20,-6]],speed:.7});
  npc(W,{x:0,z:0,top:0xe6d6c0,hat:'bun',skirt:0x6a7ab8,long:true,path:[[-22,10],[-45,10],[-45,2],[-22,2]],speed:.6});
  for(let i=0;i<3;i++)npc(W,{x:0,z:0,top:pick(HANBOK_W),scale:.72,path:[[22,4],[34,4],[34,-1],[22,-1]],speed:1.4+rnd()*.4});
  npc(W,{x:0,z:0,top:pick(HANBOK),hat:'gat',skirt:0xe8e2d2,long:true,path:[[-60,-27.4],[80,-27.4],[80,-27],[-60,-27]],speed:.7});
  npc(W,{x:0,z:0,top:pick(HANBOK_W),hat:'bun',skirt:pick(HANBOK_W),long:true,path:[[46,-4],[93,-4],[93,-3.4],[46,-3.4]],speed:.6});
  npc(W,{x:0,z:0,top:0xd8d0b8,jige:true,path:[[50,24],[93,24],[93,24.6],[50,24.6]],speed:.65});
  npc(W,{x:0,z:0,top:pick(HANBOK),hat:'towel',path:[[-75,-24],[-75,98],[-74.8,98],[-74.8,-24]],speed:.55});
  for(let i=0;i<4;i++)npc(W,{x:0,z:0,top:pick(HANBOK_W),scale:.7,path:[[-40,82],[40,82],[40,102],[-40,102]],speed:1.2+rnd()*.5});
  /* 탈것: 소달구지 두 대가 반 바퀴씩 떨어져 다녀서 1분 안에 와요 */
  const oxLoop=[[-4.6,30],[-4.6,-18],[4.6,-18],[4.6,30]],oxStops=[[0,-18,'성문 앞'],[0,30,'노을 마루 앞']],oxRide={name:'소달구지',seat:[-.6,.66,0],r:3.4,camR:8,hello:'소달구지 짐칸에 올라탔어요. 정류장에 서면 E로 내려요'};
  mover(W,oxcart(),oxLoop,1.05,{stops:oxStops,dwell:8,ride:oxRide});mover(W,oxcart(),oxLoop,1.05,{off:65.6,stops:oxStops,dwell:8,ride:oxRide});
  [[-12,30,-38],[8,34,-46],[24,28,-40],[-28,32,-44],[-6,26,96],[16,30,92]].forEach(([x,y,z],i)=>kite(W,x,y,z,['#c83a3a','#3a5ab8','#e0b030','#3a8a5a','#c83a3a','#3a5ab8'][i]));
  W.events={name:'연날리기',every:0};
}
/* ---------- 2단계: 살아 움직이는 장면(탈춤, 씨름, 돛단배, 디딜방아, 소, 물레방아, 빨래 소리, 약장수) ---------- */
const JX_YAK=['자, 이 약으로 말할 것 같으면! 배 아픈 데 머리 아픈 데 다 좋소!','구경은 공짜요, 공짜! 가까이들 오시오~','한 봉지 잡숴 보시오, 걸음이 가벼워진다오!','어허, 지나가는 길손도 한번 보고 가시오!'];
const JX_SSI=['으랏차!','버텨라, 버텨!','들배지기다!','어이쿠, 아슬아슬하다!'];
function jxNear(x,z,r){const p=player.g.position;return Math.hypot(p.x-x,p.z-z)<r}
function jxTok(f,vol,dur){const c=sfxOut();if(!c)return;noiseHit(c,c.currentTime,dur||.08,vol,f,2)}
HOOKS.tick.push((dt,t)=>{const W=world;if(!W||W.id!=='joseon'||!W.jx)return;const X=W.jx;
  if(X.dancers){const [cx,cz]=X.tc;X.dancers.forEach((n,i)=>{const a=t*.32+i*2.094,av=n.av;av.g.position.set(cx+Math.cos(a)*1.7,0,cz+Math.sin(a)*1.7);av.face=Math.atan2(-Math.cos(a),-Math.sin(a))+Math.sin(t*1.3+i)*.6;av.kind=(Math.floor(t*.45+i*.7)%3===0)?'hop':'cheer'})}
  if(X.wrestle){const [cx,cz]=X.ssc,a=t*.5,sw=Math.sin(t*2.2)*.08;X.wrestle.forEach((n,i)=>{const s=i?-1:1,av=n.av;av.g.position.set(cx+Math.cos(a)*(.34+sw)*s,0,cz+Math.sin(a)*(.34+sw)*s);av.face=Math.atan2(Math.cos(a)*s,Math.sin(a)*s);av.kind='hold'})}
  if(X.sails)X.sails.forEach(s=>{const len=s.z1-s.z0,u=((t*s.sp+s.off)%len+len)%len,k=Math.min(1,u/10,(len-u)/10);s.g.position.set(s.x,.05+Math.sin(t*.8+s.off)*.04,s.z0+u);s.g.scale.setScalar(Math.max(.001,k));s.g.visible=k>.01});
  if(X.didil){const ph=(t*.8)%1,a=ph<.62?ph/.62*.32:.32*(1-(ph-.62)/.38*1.0);X.didil.g.rotation.z=-Math.max(0,a);if(ph<X.dph&&jxNear(X.didil.x,X.didil.z,16))jxTok(180,.22,.12);X.dph=ph}
  if(X.ox){X.ox.hd.rotation.z=Math.sin(t*.7)*.12-.05;X.ox.hd.rotation.y=Math.sin(t*.3)*.25}
  if(X.wheel)X.wheel.rotation.z-=dt*.6;
  if(X.wash){X.wash.forEach((n,i)=>{n.av.kind='crouch'});if(Math.floor(t*2.2)!==X.wk){X.wk=Math.floor(t*2.2);if(X.wk%3!==2&&jxNear(-24.5,66,14))jxTok(900,.12,.05)}}
  if(X.yak&&jxNear(-30,-14,11)&&t>(X.yakT||0)){X.yakT=t+8+Math.random()*4;bubble(X.yak.av.g,pick(JX_YAK),4,2.4)}
  if(X.wrestle&&jxNear(X.ssc[0],X.ssc[1],10)&&t>(X.ssiT||0)){X.ssiT=t+7+Math.random()*5;bubble(X.wrestle[Math.random()<.5?0:1].av.g,pick(JX_SSI),2.4,2.3)}
});
/* 1단계: 동네의 하루 (사 먹기, 놀이, 추억 쪽지, 동네 사람들 대사, 장수 소리, 틀어 두기 시간대·날씨) */
const LIFE_JOSEON={tod:'dusk',weather:['clear','clear','rain','fog'],residents:4,
  lines:['해 지기 전에 장 보고 들어가야지.','오늘 장터에 비단이 새로 들어왔다 하오.','연이 저리 높이 뜨는 걸 보니 내일은 맑겠구려.','이보시오, 성문 닫히기 전에 서두르시오.','주막 국밥 냄새가 여기까지 나는구려.','저 연못 연꽃이 참 곱소.','우리 집 누렁이 못 보셨소?','어허, 걸음이 가볍구먼. 좋은 일 있으시오?',
    '단옷날엔 창포물에 머리를 감아야 한다오.','탈춤 마당에 말뚝이가 나왔다던데 보셨소?','씨름판에서 황소가 걸렸다지 뭐요.','나룻배 타고 건너가면 강 건너 마을이 조용하니 좋소.','개울가 빨랫방망이 소리가 정겹구려.','솟을대문 집 도령이 과거 보러 간다 하오.'],
  peddlers:[{k:'water',cap:'"물 사려, 물~" 물장수가 물지게를 지고 골목을 지나가요.'},{k:'yeot',cap:'철컥철컥, 엿장수 가위 소리가 장터를 한 바퀴 돌아요.'},{k:'muk',cap:'"메밀묵 사려~" 해 질 녘 묵장수 목소리가 길게 늘어져요.'}],
  snacks:[{x:-25,z:9,ry:0,name:'엿',price:'엽전 한 닢',k:'yeot',stall:'table',cloth:0xd8c8a0,serif:true,say:'엿 한 가락 주시오!'},{x:6.6,z:12,ry:-1.5707963267948966,name:'군밤',price:'엽전 두 닢',k:'bam',stall:'brazier',serif:true,say:'군밤 한 봉지 주시오!'},
    {x:-9.6,z:19.8,ry:1.5707963267948966,name:'국밥',price:'엽전 세 닢',k:'gukbap',stall:'pot',serif:true,say:'주모, 국밥 한 그릇 말아 주시오!'},{x:8.4,z:3.2,ry:-1.5707963267948966,name:'약과',price:'엽전 한 닢',k:'yakgwa',stall:'table',cloth:0xe8d0a0,serif:true,say:'약과 하나 주시오!'}],
  memos:[{k:'dadeum',x:31,z:22.2,ry:0,t:'다듬잇돌',d:'해 질 녘이면 집집마다 또닥또닥 다듬이 소리가 났어요. 빨래한 옷감을 방망이로 두드려 구김을 펴던 소리예요.\n둘이 마주 앉아 박자를 맞추면 장단처럼 들렸대요.'},{k:'lamp',x:36,z:-5,ry:1.5707963267948966,t:'호롱불',d:'전깃불이 없던 시절, 밤에는 작은 호롱불 하나로 책을 읽고 바느질을 했어요.\n기름을 아끼느라 심지를 낮추면 방 안이 콩알만큼 밝았대요.'},
    {k:'jipsin',x:9.6,z:35.6,ry:-1.5707963267948966,t:'짚신',d:'볏짚을 꼬아 삼은 신발이에요. 먼 길 가는 사람은 봇짐에 짚신을 몇 켤레씩 매달고 다녔대요.\n닳으면 길가에 벗어 두고 새 짚신으로 갈아 신었지요.'},{k:'yeopjeon',x:-21,z:-8.6,ry:1.5707963267948966,t:'엽전 꾸러미',d:'가운데 네모난 구멍에 끈을 꿰어 꾸러미로 들고 다녔어요.\n장날이면 허리춤의 엽전 꾸러미가 짤랑짤랑 소리를 냈대요.'}],
  games:[{type:'jegi',x:-28,z:11.5},{type:'gonggi',x:-38,z:20},{type:'yut',x:-42,z:-12},{type:'tuho',x:-34,z:30},
    {type:'swing',x:-6,z:88,ry:0},{type:'neol',x:10,z:87,ry:0},{type:'tuho',x:20,z:84},{type:'yut',x:30,z:91},{type:'lantern',x:-4,z:66.8,flow:[-1,0],wz:70,len:70}]};
defineEra('joseon',{build:buildJoseon,ext:extJoseon,life:LIFE_JOSEON});
