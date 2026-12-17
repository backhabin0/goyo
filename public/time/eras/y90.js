/* 고요 시간여행 · y90 시대 맵. core.js가 이 시대에 들어갈 때만 불러와요. */
'use strict';
function flag(x,z){mesh(cyl(.06,.08,9,8),mat(0xd8d8d8,.3,.6),x,4.5,z);const t=tex(96,64,(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h)});const f=mesh(new THREE.PlaneGeometry(1.8,1.2,8,1),new THREE.MeshStandardMaterial({map:t,side:THREE.DoubleSide}),x+.9,8.2,z);return f}
function buildY90(W){W_cur=W;
  eraBase(W,{env:{bg:0xf0d8b0,fog:[70,200],hemi:[0xfff0d8,0x4a4038,.72],sun:[0xffc890,1.35,[-28,18,-6]],fill:[0x8aa0d0,.35,[20,10,20]],exp:1.04},
    sky:{top:0x4a7ad0,hor:0xf8dcb0,bot:0x7a6a5a,fog:[70,200],sun:[-1,.28,-.2],sunCol:0xffd8a8,sunSize:800},clouds:[20,0xfff0e0,40,85,.85]});
  skylineRing(W,{col:'#8a8aa0',min:20,max:80,r:180});
  ground(-80,-70,80,70,'grass',8);ground(-4,0,4,40,'asphalt',5,.012);ground(-46,-6,46,2,'asphalt',5,.013);ground(-12,2,-4,40,'paving',3,.011);ground(4,2,12,40,'paving',3,.011);
  ground(-30,-26,30,-8,'dirt',6,.012);
  for(let x=-40;x<40;x+=4)mesh(box(2,.02,.2),mat(0xf0f0f0),x,.025,-2);for(let i=-3;i<=3;i++)mesh(box(.5,.02,3.6),mat(0xf0f0f0),i*1,.026,2.8);
  /* school */
  {const g=bld(W,0,-33,54,10,15,0,{fac:{wall:'#e8dcc4',style:'tile',floors:4,cols:20,frame:'#7a8a9a',glass:'#4a5a6a',winW:1.6},roof:'parapet',trim:0xc8b8a0});
   mesh(box(6,18,10.6),bmat({w:6,h:18,wall:'#d8ccb4',style:'tile',floors:5,cols:2}),0,9,-33);const ck=mesh(new THREE.CircleGeometry(1.4,32),new THREE.MeshStandardMaterial({map:clockTex}),0,16,-27.65);
   sign('햇빛 국민학교',0,12.4,-27.68,0,1.1,{bg:'#e8dcc4',fg:'#2a3a6a',font:SERIF,back:false});
   mesh(box(8,1.2,4),mat(0xa89c88),0,.6,-25);for(let i=0;i<3;i++)mesh(box(4,.3,.4),mat(0xa89c88),0,.15+i*.3,-22.8+i*.3)}
  [-1,1].forEach(s=>{stoneWall(W,s*30,-6,s*6,-6,1.6,0,false)});[-1,1].forEach(s=>{mesh(box(.8,2.6,.8),mat(0xb8b0a0),s*5.6,1.3,-6);W.obs.push([s*5.6-.5,-6.5,s*5.6+.5,-5.5])});
  stoneWall(W,-30,-6,-30,-30,1.6,0,false);stoneWall(W,30,-6,30,-30,1.6,0,false);
  for(let i=0;i<5;i++){const x=-24+i*1.4;mesh(cyl(.04,.04,1.6+i*.15,6),mat(0x9a9a9a,.3,.7),x,.8+i*.07,-20);}mesh(cyl(.025,.025,5.6,6),mat(0xb8b8b8,.3,.8),-21.2,1.9,-20).rotation.z=Math.PI/2;
  const fl=flag(-8,-22);
  for(let r=0;r<4;r++){mesh(box(1.2,.4*(r+1),16),mat(0xb8b0a0,.95),-27.8+r*1.2,.2*(r+1),-16);}W.obs.push([-30,-24.2,-25.2,-7.8]);
  [-21,-17,-13].forEach(z=>{stepSeat(W,-25.7,z,-Math.PI/2,.98);stepSeat(W,-24.5,z,-Math.PI/2,.58)});
  {const fl2=[];for(let x=-28;x<=28;x+=4)fl2.push([x,-29,.9+rnd()*.3]);}[-26,-18,18,26].forEach(x=>tree(x,-28,1.3,'leaf',[0x4a7a3a,0x5a8a40]));
  /* shops street */
  const S=[[-11,34,'서점','#1a4a2a','#fff','#d8d0c0'],[-11,26,'문방구','#f4d040','#c02020','#e8e0cc'],[-11,18,'분식','#c02020','#fff','#f0e8d8'],[-11,10,'만화 대여점','#2a4a9a','#fff','#d8d8d0'],
    [11,34,'피아노 학원','#f4f0e8','#3a3a8a','#e8d8d8'],[11,26,'비디오 대여','#1a1a1a','#ffd040','#d0d8e0'],[11,18,'게임방','#1a1a4a','#5af0ff','#c8c8d8'],[11,10,'노래방','#4a1a4a','#ff6ad0','#d8d0c8']];
  S.forEach(([x,z,n,bg,fg,wc],i)=>bld(W,x,z,7,7,i%2?9:6.5,x<0?Math.PI/2:-Math.PI/2,{fac:{wall:wc,style:'tile',frame:'#e8e0d0',glass:'#4a5868',lit:.25},shop:true,shopCol:'#4a4a4a',roof:'parapet',tank:i%3===0,awning:i%2?null:pick(['#c02020','#2a6aa0','#2a8a4a']),sign:{text:n,bg,fg,h:.8,y:3.4},vsign:i%3===1?{text:n,bg,fg,h:2.6,lit:.5}:null}));
  const scr=W._scr=[arcade(-6.9,24.4,-Math.PI/2,0x2a2a6a),arcade(-6.9,25.4,-Math.PI/2,0x6a1a1a),arcade(-6.9,26.4,-Math.PI/2,0x1a4a2a)];W.obs.push([-7.4,23.8,-6.4,27]);
  for(let i=0;i<2;i++){mesh(box(.6,1.2,.6),mat(0xe04040,.4),-6.9,.6,28.4+i*.8);mesh(sph(.25,12,8),new THREE.MeshStandardMaterial({color:0xcfe8ff,transparent:true,opacity:.5}),-6.9,1.45,28.4+i*.8)}W.obs.push([-7.3,28,-6.5,29.6]);
  staffAt(W,-7,18,-Math.PI/2,{top:0xf0c8c8,hair:0x3a2a1f,apron:0xf4f0e8});bench(W,-5.4,21.6,-Math.PI/2,{n:2,w:1.6,back:false,leg:0x2a6aa0});
  phoneBooth(5.4,6,-Math.PI/2,0x2a5aa0);phoneBooth(5.4,7.3,-Math.PI/2,0xe0a020);
  {mesh(box(5,.12,1.6),mat(0x5a6a7a,.5,.3),-10,2.6,4.2);[-2.2,2.2].forEach(o=>mesh(cyl(.06,.06,2.6,8),mat(0x5a6a7a),-10+o,1.3,4.8));sign('학교 앞 정류장',-10,2.9,3.45,0,.35,{bg:'#2a5aa0',fg:'#fff'});bench(W,-10,4.4,0,{n:2,w:2,back:false})}
  for(let z=36;z>2;z-=8){streetLamp(W,-5.2,z,'sodium',Math.PI/2);streetLamp(W,5.2,z-4,'sodium',-Math.PI/2)}
  const pp=[];for(let x=-44;x<46;x+=11)pp.push(pole(x,3.4,8));wires(pp,3,.7);
  [[-16,12],[16,30],[-16,30],[16,4]].forEach(([x,z])=>tree(x,z,1.1,'leaf',[0x4a7a3a,0x5a8a40]));
  /* students */
  const gate=[[-1.5,-4],[-1.5,38],[1.5,38],[1.5,-4]];
  for(let i=0;i<6;i++)npc(W,{x:0,z:0,top:i%2?0x2a3a5a:0xf4f4f4,pants:0x2a3a5a,skirt:i%3===0?0x2a3a5a:null,hat:i%3===0?'bun':null,bag:pick([0xc02020,0x2a6aa0,0xe0a020,0x2a8a4a]),scale:.82,path:i%2?gate:gate.slice().reverse(),speed:1+rnd()*.3});
  for(let i=0;i<4;i++)npc(W,{x:0,z:0,top:pick([0xe05a5a,0x5a8ad8,0xe8c040,0x5ab87a]),scale:.7,path:[[-18,-10],[18,-10],[18,-24],[-18,-24]].map(([a,b])=>[a*(.6+i*.1),b+(i%2)]),speed:1.6+rnd()*.4});
  [[-7.8,25.4]].forEach(([x,z])=>npc(W,{x,z,top:0xf4f4f4,pants:0x2a3a5a,bag:0x2a6aa0,scale:.8,face:Math.PI/2,kind:'stand'}));
  mover(W,busBox(0x2a8a5a,{label:'72번',stripe:0xf4f0e8}),[[-90,-4],[90,-4]],0,{period:70,dur:18,y:0});W.movers[W.movers.length-1].period=70;W.movers[W.movers.length-1].dur=18;
  mover(W,carBox(0xd8d8d0,{}),[[90,0],[-90,0]],0,{period:40,dur:12});W.movers[W.movers.length-1].period=40;W.movers[W.movers.length-1].dur=12;
  W.tick=(dt,t)=>{scr.forEach((s,i)=>s.material.color.setHSL(((t*.2+i*.3)%1),.8,.5));const pa=fl.geometry.attributes.position;for(let i=0;i<pa.count;i++){const x=pa.getX(i);pa.setZ(i,Math.sin(t*3+x*3)*.12*(x+.9))}pa.needsUpdate=true};
}
function overpass(W,x,z,len,ry){const g=grp(x,z,ry);const c=mat(0x6a8aa0,.6,.2),st=mat(0x8a8a88,.8);mesh(box(len,.5,2.6),c,0,5.4,0,g);[-1,1].forEach(s=>{mesh(box(len,1.1,.08),mat(0x3a6a8a,.5,.4),0,6.2,s*1.28,g);mesh(box(.6,5.4,.6),st,s*len/2.6,2.7,0,g)});
  [-1,1].forEach(s=>{const ramp=mesh(box(8,.4,2.2),st,s*(len/2+3.6),2.7,0,g);ramp.rotation.z=s*-.62});const t=signTex('육교',{bg:'#2a5aa0',fg:'#fff',fs:70});const sp=mesh(new THREE.PlaneGeometry(1.2,.6),new THREE.MeshStandardMaterial({map:t}),0,4.8,1.32,g);return g}
function extY90(W){W.bounds=[-46,-30,62,42];
  /* overpass + bus terminal side */
  overpass(W,38,-2,11,Math.PI/2);
  [[30,14,'전자오락실','#1a1a4a','#ffd040'],[30,24,'떡볶이 포장마차','#c02020','#fff']].forEach(([x,z,n,bg,fg])=>bld(W,x,z,8,7,6,-Math.PI/2,{fac:{wall:'#d8d0c8',style:'tile',lit:.3},shop:true,roof:'parapet',sign:{text:n,bg,fg,h:.8,y:3.4}}));
  tent(W,44,10,-Math.PI/2,0xe07020);[42,44,46].forEach(z=>{});
  {const loopE=[[22,6],[50,6],[50,36],[22,36]];for(let i=0;i<3;i++)npc(W,{x:0,z:0,top:i%2?0x2a3a5a:0xf4f4f4,pants:0x2a3a5a,bag:pick([0xc02020,0x2a6aa0]),scale:.82,path:loopE,speed:1+rnd()*.3})}
  bench(W,40,18,Math.PI/2,{n:2});bench(W,40,28,Math.PI/2,{n:2});ground(20,4,56,40,'paving',3,.011);}
/* 1단계: 동네의 하루 (사 먹기, 놀이, 추억 쪽지, 동네 사람들 대사, 장수 소리, 틀어 두기 시간대·날씨) */
const LIFE_Y90={tod:'day',weather:['clear','clear','rain'],
  lines:['야, 오락실 갈래?','삐삐 쳤는데 왜 연락이 없어?','떡볶이 오백 원어치만요!','내일 받아쓰기 시험이래.','문방구에 새 딱지 들어왔어!','공중전화 카드 남은 거 있어?','학원 늦겠다, 빨리 가자.'],
  peddlers:[{k:'egg',cap:'"계란이 왔어요, 계란~" 확성기 단 트럭이 천천히 지나가요.'},{k:'gomul',cap:'"고물 삽니다~ 고장 난 냉장고, 세탁기 삽니다~" 확성기 소리가 멀어져요.'},{k:'muk',cap:'"찹쌀떡~ 메밀묵~" 해 진 길에 밤 장수 목소리가 들려요.'}],
  snacks:[{x:-3.6,z:12,ry:1.5707963267948966,name:'컵떡볶이',price:'300원',k:'cup',stall:'table',cloth:0xf0c8b8,say:'떡볶이 한 컵이요!'},{x:3.8,z:22,ry:-1.5707963267948966,name:'핫도그',price:'500원',k:'hotdog',stall:'cart',col:0xd84a3a,awn:0xf4f0e8,say:'핫도그 하나요, 설탕 묻혀서!'}],
  memos:[{k:'pager',x:3.8,z:12.5,ry:-1.5707963267948966,t:'삐삐',d:'허리춤의 삐삐가 울리면 화면에 뜬 번호를 보고 공중전화로 달려갔어요. 8282는 빨리빨리, 1004는 천사라는 뜻이었지요.\n음성 사서함에 남긴 목소리를 몇 번이고 다시 들었대요.'},{k:'cassette',x:-3.8,z:33,ry:1.5707963267948966,t:'휴대용 카세트',d:'이어폰 한쪽씩 나눠 끼고 같은 노래를 들으며 하굣길을 걸었어요.\n건전지가 닳으면 노래가 점점 느려져서, 다들 그 소리를 기억한대요.'}],
  games:[{type:'ddakji',x:-10,z:-15},{type:'gonggi',x:-3,z:-20},{type:'band',x:6,z:-19,ry:0}]};
defineEra('y90',{build:buildY90,ext:extY90,life:LIFE_Y90});
