/* 고요 시간여행 · y70 시대 맵. core.js가 이 시대에 들어갈 때만 불러와요. */
'use strict';
function bicycle(col){const g=new THREE.Group();const fm=mat(col||0x2a2a2a,.4,.6);[.55,-.55].forEach(x=>{const w=mesh(geo('btire',()=>new THREE.TorusGeometry(.33,.03,6,20)),mat(0x111111),x,.35,0,g)});
  const f=mesh(box(1.1,.04,.04),fm,0,.62,0,g);mesh(box(.04,.4,.04),fm,-.15,.45,0,g);mesh(box(.04,.5,.04),fm,.5,.6,0,g);mesh(box(.04,.04,.45),fm,.52,.88,0,g);return g}
function train(n){const g=new THREE.Group();const cars=[];for(let i=0;i<n;i++){const c=new THREE.Group();const col=i===0?0x2a4a7a:0x3a5a8a;mesh(box(14,2.8,2.8),mat(col,.5,.2),0,2,0,c);mesh(box(14.02,.4,2.82),mat(0xe8e0c8),0,2.4,0,c);
  const gl=new THREE.MeshStandardMaterial({color:0x223040,roughness:.2,metalness:.4,emissive:0xffe0a0,emissiveIntensity:.15});for(let k=-5;k<=5;k+=1.25)mesh(box(.8,.7,2.84),gl,k,2.75,0,c);mesh(box(14,.3,2.6),mat(0x2a2a2a),0,3.5,0,c);
  [-5,5].forEach(x=>[1,-1].forEach(s=>wheel(c,x,.5,s*1.1,.45,.2)));c.position.x=-i*14.4;g.add(c);cars.push(c)}return g}
function riderBike(col,top){const g=bicycle(col);const av=makeAvatar(top,pick(HAIRS));scene.remove(av.g);g.add(av.g);av.g.position.set(-.1,.3,0);av.g.rotation.y=-Math.PI/2;av.kind='idle';av.cur=poseTarget(av,0);av.cur.aLx=av.cur.aRx=1.3;applyPose(av);return g}
function wondumak(W,x,z,face){const g=grp(x,z,face);const wd=mat(0x6a4a30,.9);[-1,1].forEach(a=>[-1,1].forEach(b=>mesh(cyl(.1,.12,4.2,8),wd,a*1.4,2.1,b*1.4,g)));
  mesh(box(3.2,.15,3.2),new THREE.MeshStandardMaterial({map:plank(32,40,48,2,2),roughness:.8}),0,1.8,0,g);mesh(roofGeo(3,3,1.6,.6,'choga'),chogaMat,0,4.1,0,g);
  for(let i=0;i<6;i++){const l=mesh(box(.08,.06,.6),wd,1.9,.3+i*.3,1.4,g)}[1.9].forEach(xx=>[-1,1].forEach(s=>mesh(box(.06,1.9,.06),wd,xx,.95,1.4+s*.28,g)));
  const fx=-Math.sin(face),fz=-Math.cos(face);const seats=[];[[-.6],[.6]].forEach(([ox])=>{const oz=-1.2;const lx=Math.cos(face)*ox+Math.sin(face)*oz,lz=-Math.sin(face)*ox+Math.cos(face)*oz;
    seats.push(addSeat(W,{x:x+lx,z:z+lz,face,hipsY:1.95,top:0,reach:0,items:'none',route:[[x+fx*2.6,z+fz*2.6],[x+lx+fx*.1,z+lz+fz*.1],[x+lx,z+lz]]}))});W.obs.push(rectObs(x,z,3.2,3.2,face));return seats}
function scarecrow(x,z){mesh(cyl(.05,.05,2,6),mat(0x6a4a30),x,1,z);mesh(box(1.4,.08,.08),mat(0x6a4a30),x,1.5,z);mesh(box(.6,.7,.3),mat(pick([0x6a5a9a,0xa04a3a])),x,1.35,z);mesh(sph(.22,10,8),mat(0xe0d0b0),x,1.9,z);mesh(new THREE.ConeGeometry(.4,.3,12),mat(0xc8a858),x,2.15,z)}
function buildY70(W){W_cur=W;
  eraBase(W,{env:{bg:0xcfe4f4,fog:[80,240],hemi:[0xe8f4ff,0x5a5a3a,.8],sun:[0xfff4e0,1.55,[12,40,8]],fill:[0x9ab8e0,.35,[-20,10,20]],exp:1.0},
    sky:{top:0x2a6ad0,hor:0xd6eaf8,bot:0x7a8a6a,fog:[80,240],sun:[.3,.95,-.2],sunCol:0xfff8e0,sunSize:1400},clouds:[26,0xffffff,30,70,.95]});
  ridges([[230,-2,48,0x5a7a8a,61],[200,-2,34,0x6a8a7a,62],[175,-2,22,0x7a9a7a,63]]);
  ground(-90,-80,90,80,'grass',8);ground(-5,-21,5,40,'oldasph',6,.012);ground(-18,-21,18,-17,'dirt',5,.011);ground(-30,4,-14,18,'dirt',5,.011);
  /* paddies */
  const pad=[[14,-16,46,34],[-46,-16,-32,34],[-46,-70,46,-26]];pad.forEach(([x0,z0,x1,z1])=>{const g2=ground(x0,z0,x1,z1,'field',6,.013)});
  grassField(pad.map(([x0,z0,x1,z1])=>[x0+.5,z0+.5,x1-.5,z1-.5]),16000,[0x6a9a3a,0x7aaa44,0x5a8a32,0x8ab04a],.55);
  for(let x=14;x<46;x+=8)mesh(box(.5,.2,50),mat(0x7a6a4a),x,.1,9);for(let z=-16;z<34;z+=10)mesh(box(32,.2,.5),mat(0x7a6a4a),30,.1,z);
  scarecrow(24,20);scarecrow(38,-6);scarecrow(-40,10);scarecrow(-10,-40);
  /* railway */
  mesh(box(240,.5,4),mat(0x8a8274,.95),0,.25,-23);for(let x=-120;x<120;x+=.9)mesh(box(.22,.06,2.4),mat(0x4a3a2a),x,.53,-23);[-.72,.72].forEach(o=>mesh(box(240,.1,.08),mat(0x8a8a8a,.3,.8),0,.6,-23+o));
  mesh(box(6,.52,4.2),mat(0x5a5a5a),0,.27,-23);
  const arms=[];[[-4.2,-20.4,1],[4.2,-25.6,-1]].forEach(([x,z,s])=>{mesh(cyl(.09,.09,2.6,8),mat(0xe8e8e8),x,1.3,z);const pv=new THREE.Group();pv.position.set(x,1.1,z);P.add(pv);const arm=mesh(box(5.2,.14,.14),stripeMat(),-s*2.5,0,0,pv);pv.userData.s=s;arms.push(pv);
    const lt=mesh(sph(.14,10,8),new THREE.MeshStandardMaterial({color:0x601010,emissive:0xff2010,emissiveIntensity:0}),x,2.75,z);pv.userData.lt=lt;mesh(box(.9,.6,.05),signTexMat('건널목'),x,3.3,z)});
  W.obs.push([-46,-25.6,-4.8,-20.4],[4.8,-25.6,46,-20.4]);
  const tr=train(4);const tm=mover(W,tr,[[-110,-23],[150,-23]],0,{period:150,dur:38,y:.6});
  /* main street */
  const sw={floors:2,frame:'#e8e0d0',glass:'#3a4a58',winH:.48};
  const shops=[[-11,30,'읍내 다방','#3a2a1a','#f2d68a',0xd8c8b0,'tile'],[-11,21,'양품점','#f4f0e8','#c02020',0xc8d4c4,'plain'],[-11,12,'사진관','#1a3a6a','#fff',0xe0d8c4,'plain'],[-11,3,'약방','#f4f0e8','#1a5a3a',0xd4ccb0,'tile'],[-11,-6,'농약사','#2a6a3a','#fff',0xc8c0a8,'plain'],
    [11,30,'이발소','#f4f0e8','#1a1a6a',0xe0c8bc,'plain'],[11,21,'정미소','#5a4a3a','#f4f0e8',0xb8b0a0,'tin'],[11,12,'잡화점','#c02020','#fff',0xd8d0bc,'plain'],[11,3,'철물점','#f4f0e8','#2a2a2a',0xc8d4c4,'tile'],[11,-6,'국밥집','#8a2a1a','#fff',0xd8ccb0,'plain']];
  shops.forEach(([x,z,n,bg,fg,wc,st],i)=>{const ry=x<0?Math.PI/2:-Math.PI/2;bld(W,x,z,7.5,7,6.4,ry,{fac:Object.assign({},sw,{wall:hex(wc),style:st}),shop:true,shopCol:'#4a4038',roof:i%3===1?'slate':'parapet',roofCol:pick([0x3a5a7a,0x8a3a2a]),tank:i%4===2,sign:{text:n,bg,fg,h:.75,y:3.6},vsign:i%2?null:{text:n,bg:'#f4f0e8',fg:bg==='#f4f0e8'?fg:bg,h:2.2}})});
  W.barber=barberPole(6.9,1.5,27.2);
  /* bus stop */
  {mesh(box(5,.12,1.8),mat(0x6a7a8a,.5,.3),-6.6,2.6,12);[-2.3,2.3].forEach(o=>mesh(cyl(.06,.06,2.6,8),mat(0x5a6a7a),-7.3,1.3,12+o));sign('시외버스 정류장',-5.8,2.9,12,Math.PI/2,.38,{bg:'#f4f0e8',fg:'#1a3a8a'});bench(W,-7,12,-Math.PI/2,{n:2,w:2,back:false,light:50})}
  staffAt(W,-6.8,30,-Math.PI/2,{top:0xc04a5a,hair:0x1d1714,apron:0xf4f0e8});bench(W,-6.6,25.2,-Math.PI/2,{n:2,w:1.6,leg:0x8a3a2a});
  /* village tree square */
  zelkova(-22,12,1.4);pyeongsang(W,-22,7,0,{w:3,d:2,lie:true,mat:0xd8c8a0});pyeongsang(W,-26.5,12,Math.PI/2,{mat:0xd8c8a0});
  /* melon hut in the paddies */
  wondumak(W,28,4,Math.PI/2);
  bench(W,-8,-17.6,0,{n:2,back:false,w:1.6});
  const pp=[];for(let z=36;z>-18;z-=10)pp.push(pole(5.6,z,7.5));wires(pp,2,.6);
  tree(16,34,1.2);tree(-16,32,1.3);tree(-30,-6,1.3);tree(18,-12,1.1);
  /* people, bus, bikes */
  const sl=[[-6.4,36],[-6.4,-16],[-5.8,-16],[-5.8,36]],sr=[[6.4,-16],[6.4,36],[5.8,36],[5.8,-16]];
  for(let i=0;i<4;i++)npc(W,{x:0,z:0,top:pick([0xf4f0e8,0xc8d8e8,0xe8d8b0,0x8ab0d0]),pants:pick([0x3a3a40,0x5a4a3a]),hat:i===0?'towel':null,path:i%2?sl:sr,speed:.9+rnd()*.3});
  for(let i=0;i<3;i++)npc(W,{x:0,z:0,top:0x1a1c22,pants:0x1a1c22,hat:'cap',bag:0x5a3a2a,path:i%2?sr:sl,speed:1.1});
  npc(W,{x:0,z:0,top:pick(HANBOK),hat:'bun',skirt:0x5a5a7a,long:true,path:sl,speed:.6});
  npc(W,{x:-24,z:8.6,top:0xf4f0e8,pants:0x3a3a40,sit:true,face:0,sitY:.62,hat:'towel'});
  mover(W,busBox(0x3a6a9a,{bonnet:true,label:'읍내 ↔ 시내',stripe:0xf4f0e8}),[[-2.6,70],[-2.6,-14],[2.6,-14],[2.6,70]],3.2,{stops:[[-2.6,12,'시외버스 정류장'],[2.6,29,'이발소 앞']],dwell:7,ride:{name:'시골 버스',seat:[-1,.55,.5],eye:[-1,2.1,.5],pov:true,look:Math.PI/2,r:6,hello:'시골 버스에 탔어요. 창밖을 드래그로 둘러보고, 정류장에 서면 E로 내려요'}});
  mover(W,riderBike(0x2a2a2a,0xf4f0e8),[[2.6,-15],[2.6,40],[-2.6,40],[-2.6,-15]],2.2,{off:30});
  mover(W,riderBike(0x6a2a2a,0x1a1c22),[[-2.8,40],[-2.8,-15],[2.8,-15],[2.8,40]],2.6,{off:70});
  let lastPh=999;
  W.tick=(dt,t,now)=>{W.barber.offset.y-=dt*.4;const ph=(now+tm.off)%tm.period,lead=ph>tm.period-7?ph-tm.period:ph,on=lead>-7&&lead<tm.dur+2;
    arms.forEach(a=>{const tgt=on?0:-a.userData.s*1.4;a.rotation.z+=(tgt-a.rotation.z)*Math.min(1,dt*2);a.userData.lt.material.emissiveIntensity=on&&Math.floor(t*2.5)%2?2:0});
    if(lead>-7&&lead<-6&&!(lastPh>-7&&lastPh<-6)){eraSfx('crossing',new THREE.Vector3(0,0,-23));setTimeout(()=>eraSfx('train',new THREE.Vector3(0,0,-23)),2500)}lastPh=lead};
  W.pill=now=>{const ph=(now+tm.off)%tm.period;return ph<tm.dur?'기차가 지나가는 중':'다음 기차까지 '+cd(tm.period-ph)};W.pillOn=now=>((now+tm.off)%tm.period)<tm.dur;
}
function stripeMat(){const t=tex(128,16,(g,w,h)=>{for(let x=0;x<w;x+=16){g.fillStyle=(x/16)%2?'#f4f4f4':'#d02020';g.fillRect(x,0,16,h)}});return new THREE.MeshStandardMaterial({map:t,roughness:.6})}
function signTexMat(txt){const t=signTex(txt,{bg:'#f4f0e8',fg:'#c02020',fs:70});return new THREE.MeshStandardMaterial({map:t})}
function extY70(W){W.bounds=[-60,-21,46,50];
  /* stream with stepping stones + kids (west) */
  bank(-60,-21,-48,60,0x7a7050);creek(W,-54,-21,60,6);for(let z=0;z<6;z++)mesh(cyl(.45,.5,.3,10),mat(0x9a948a),-54,.15,12+z*.0+(z-2.5)*0+0,null).position.set(-56.5+z,.15,12+Math.sin(z)*.4);
  for(let i=0;i<3;i++){const n=npc(W,{x:-54+(i-1)*1.4,z:20+i*2,face:pick([0,Math.PI]),top:pick([0xf4f4f4,0xe8d8a0]),scale:.66,kind:'cheer',y:-.25});}
  pyeongsang(W,-45.5,24,Math.PI/2,{lie:true,mat:0xd8c8a0});zelkova(-46,32,1.1);
  /* rural school + playground (south) */
  bld(W,20,46,22,8,7,Math.PI,{fac:{wall:'#e8dcc0',style:'wood',floors:2,cols:8,frame:'#5a4a3a'},roof:'slate',roofCol:0x3a5a7a,sign:{text:'읍내 국민학교',bg:'#f4f0e8',fg:'#2a3a6a',font:SERIF,h:.9,y:5.6}});
  ground(8,30,34,42,'dirt',5,.013);for(let i=0;i<3;i++)npc(W,{x:0,z:0,top:0x1a1c22,hat:'cap',pants:0x1a1c22,scale:.75,path:[[12,32],[30,32],[30,40],[12,40]],speed:1.7});
  mesh(cyl(.06,.08,8,8),mat(0xd8d8d8,.3,.6),26,4,33);[-1,1].forEach(s=>mesh(cyl(.05,.05,1.8,6),mat(0x9a9a9a,.3,.7),14+s*.8,.9,31));mesh(cyl(.03,.03,1.8,6),mat(0xbababa,.3,.8),14,1.8,31).rotation.z=Math.PI/2;}
/* 1단계: 동네의 하루 (사 먹기, 놀이, 추억 쪽지, 동네 사람들 대사, 장수 소리, 틀어 두기 시간대·날씨) */
const LIFE_Y70={tod:'day',weather:['clear','clear','rain'],
  lines:['버스 놓치면 한 시간 기다려야 혀.','다방에서 쌍화차 한 잔 할까?','기차 지나갈 시간이여.','올해 농사는 풍년이겠구먼.','매미 소리 한번 요란하네.','읍내 장날이 내일이지?','라디오에서 새 노래 나오더라. 통기타 치는 거.'],
  peddlers:[{k:'yeot',cap:'철컥철컥, 엿장수 가위 소리가 읍내 길을 따라와요.'},{k:'tofu',cap:'딸랑딸랑, 두부 장수 자전거가 지나가요.'},{k:'ice',cap:'"아이스께끼~ 시원한 아이스께끼!" 아이스박스를 멘 아이가 외치고 가요.'}],
  snacks:[{x:-5.6,z:20,ry:1.5707963267948966,name:'달고나',price:'10원',k:'dalgona',stall:'table',cloth:0xf0e0b0,say:'달고나 하나요! 별 모양으로요.'},{x:13.5,z:36,ry:1.5707963267948966,name:'쫀드기',price:'10원',k:'jjondeugi',stall:'table',cloth:0xe8d8c0,say:'쫀드기 두 개 주세요!'}],
  memos:[{k:'phone',x:-5.4,z:33.5,ry:1.5707963267948966,t:'다이얼 전화기',d:'번호 구멍에 손가락을 넣고 끝까지 돌렸다가 놓으면 드르륵 돌아왔어요. 9나 0이 들어간 번호는 한참 걸렸지요.\n동네에 전화 있는 집이 드물어 다방이나 가게로 전화를 받으러 뛰어가곤 했대요.'},{k:'radio',x:6.3,z:13,ry:-1.5707963267948966,t:'트랜지스터라디오',d:'건전지 넣은 작은 라디오를 들고 논두렁에도, 평상에도 갔어요. 다이얼을 살살 돌려 지지직 사이로 노래를 찾았지요.\n신청곡이 나오면 동네 사람들이 다 같이 귀를 기울였대요.'}],
  games:[{type:'band',x:21,z:36,ry:0},{type:'ddakji',x:-29,z:18},{type:'marble',x:-17,z:17},{type:'hoop',x:34,z:37}]};
defineEra('y70',{build:buildY70,ext:extY70,life:LIFE_Y70});
