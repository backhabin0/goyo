/* 고요 시간여행 · y80 시대 맵. core.js가 이 시대에 들어갈 때만 불러와요. */
'use strict';
function slide(W,x,z,ry){const g=grp(x,z,ry);const c=mat(0xe0b030,.5);[-1,1].forEach(a=>[-1,1].forEach(b=>mesh(cyl(.06,.06,2.2,8),mat(0x3a6aa8,.5,.3),a*.5,1.1,b*.5-1,g)));mesh(box(1.2,.1,1.2),mat(0x3a6aa8),0,2.2,-1,g);
  const sl=mesh(box(.8,.08,3.6),c,0,1.15,1.35,g);sl.rotation.x=.58;[-1,1].forEach(s=>{const r=mesh(box(.06,.25,3.6),c,s*.4,1.25,1.35,g);r.rotation.x=.58});for(let i=0;i<6;i++)mesh(box(.8,.06,.12),mat(0x3a6aa8),0,.3+i*.32,-1.65-i*.1,g);W.obs.push(rectObs(x,z,1.6,5,ry))}
function merry(W,x,z){const g=grp(x,z,0);const top=new THREE.Group();g.add(top);mesh(cyl(1.5,1.5,.12,24),mat(0xd04030,.5),0,.4,0,top);for(let i=0;i<6;i++){const a=i/6*Math.PI*2;mesh(box(.06,.6,.06),mat(0xe0e0e0,.3,.6),Math.cos(a)*1.2,.75,Math.sin(a)*1.2,top);
  const r=mesh(box(1.3,.06,.06),mat(0xe0e0e0,.3,.6),Math.cos(a)*.65,1.05,Math.sin(a)*.65,top);r.rotation.y=-a}mesh(cyl(.08,.08,1.1,8),mat(0xe0e0e0),0,.6,0,top);W.obs.push([x-1.6,z-1.6,x+1.6,z+1.6]);return top}
function jungle(W,x,z){const g=grp(x,z,0);const c=mat(0x3aa86a,.5,.3);for(let i=0;i<4;i++)for(let j=0;j<4;j++)mesh(cyl(.04,.04,2.4,6),c,-1.2+i*.8,1.2,-1.2+j*.8,g);for(let k=1;k<4;k++)for(let i=0;i<4;i++){mesh(cyl(.035,.035,2.4,6),c,-1.2+i*.8,k*.8,0,g).rotation.x=Math.PI/2;mesh(cyl(.035,.035,2.4,6),c,0,k*.8,-1.2+i*.8,g).rotation.z=Math.PI/2}W.obs.push([x-1.4,z-1.4,x+1.4,z+1.4])}
function stool(W,x,z,face){mesh(cyl(.2,.2,.45,10),mat(0x3a6aa8,.5),x,.22,z);const fx=-Math.sin(face),fz=-Math.cos(face);return addSeat(W,{x,z,face,hipsY:.5,top:0,reach:0,items:'none',route:[[x-fx*1,z-fz*1],[x,z]]})}
function buildY80(W){W_cur=W;
  eraBase(W,{env:{bg:0xb08aa8,fog:[60,170],hemi:[0xffb8b0,0x2a2a4a,.62],sun:[0xff9a7a,.95,[-25,10,-20]],fill:[0x6a6ab8,.35,[20,10,20]],exp:1.1},
    sky:{top:0x2a2a6a,hor:0xf8a080,bot:0x4a3a5a,fog:[60,170],sun:[-1,.1,-.6],sunCol:0xffb090,sunSize:500},clouds:[16,0xffb0b8,40,80,.85]});
  skylineRing(W,{col:'#3a3050',lit:.25,min:30,max:110,r:175});
  ground(-80,-70,80,70,'oldasph',7);ground(-11,-12,11,12,'sand',4,.012);ground(-14,-15,14,15,'paving',4,.011);
  apt(W,-17,-27,0,{no:'101동',seed:3});apt(W,17,-27,0,{no:'102동',seed:5});apt(W,-33,0,Math.PI/2,{no:'103동',seed:7,w:24});apt(W,33,0,-Math.PI/2,{no:'104동',seed:9,w:24});
  apt(W,-34,30,Math.PI/2,{no:'105동',w:16,seed:11});
  /* playground */
  swingSet(W,0,-8,4,[1,3]);slide(W,-7.5,-2,Math.PI/2);const mr=merry(W,0,3);const ss=seesaw(W,7.5,4);jungle(W,7,-4);
  bench(W,-12,6,-Math.PI/2,{n:2});bench(W,12,-4,Math.PI/2,{n:2});bench(W,-12,-6,-Math.PI/2,{n:2});
  [[-13,-13],[13,-13],[-13,13],[13,13],[-6,-13],[6,-13]].forEach(([x,z])=>tree(x,z,1.1,'leaf',[0x3a5a3a,0x4a6a3a,0x5a6a4a]));
  for(let x=-12;x<=12;x+=6)[-14.6,14.6].forEach(z=>{if(Math.abs(x)<2&&z>0)return;mesh(box(.8,.5,.8),mat(0x8a8a80),x,.25,z)});
  /* shopping arcade + pojangmacha */
  [['슈퍼마켓','#f4f0e8','#c02020',16],['전자오락실','#1a1a4a','#ffd040',24],['비디오 대여','#c02040','#fff',32]].forEach(([n,bg,fg,x])=>bld(W,x,22,8,7,7,Math.PI,{fac:{wall:'#d8ccb8',style:'tile',floors:2,lit:.6,frame:'#e8e0d0'},shop:true,shopCol:'#3a3a3a',roof:'parapet',sign:{text:n,bg,fg,h:.8,y:3.4,lit:.8}}));
  [['피아노 학원','#f4f0e8','#3a3a8a',-16],['태권도','#1a3a8a','#fff',-24]].forEach(([n,bg,fg,x])=>bld(W,x,22,8,7,7,Math.PI,{fac:{wall:'#c8d0d8',style:'tile',floors:2,lit:.7,frame:'#e8e0d0'},shop:true,shopCol:'#3a3a3a',roof:'parapet',sign:{text:n,bg,fg,h:.8,y:3.4,lit:.8}}));
  tent(W,-2,21,Math.PI,0xe07020);staffAt(W,-2,22.2,0,{top:0xf4f0e8,hair:0x1d1714,apron:0x3a6aa8});[-3.4,-2,-.6].forEach(x=>stool(W,x,19.2,Math.PI));
  phoneBooth(10,18,0,0xe0a020);
  for(let x=-24;x<=24;x+=12)streetLamp(W,x,16,'sodium',0);[-24,24].forEach(x=>[-14,6].forEach(z=>streetLamp(W,x,z,'sodium',x>0?-Math.PI/2:Math.PI/2)));
  [[-12,-1],[12,-1]].forEach(([x,z])=>{const l=new THREE.PointLight(0xffb070,.9,18);l.position.set(x,5,z);P.add(l)});
  /* parked + moving cars */
  [[-20,-16,0x8a2a2a],[-14,-16,0xd8d0c0],[14,-16,0x2a3a6a],[20,-16,0x5a5a5a]].forEach(([x,z,c])=>{const cb=carBox(c,{L:4,W:1.7});cb.position.set(x,0,z);cb.rotation.y=Math.PI/2;P.add(cb);W.obs.push([x-1,z-2.2,x+1,z+2.2])});
  const ring=[[-26,17],[26,17],[26,-18],[-26,-18]];mover(W,carBox(0xd8c890,{lights:true,taxi:'TAXI'}),ring,4.5,{stops:[[0,17,'놀이터 앞'],[0,-18,'아파트 정문']],dwell:7,ride:{name:'택시',seat:[-.3,.05,.35],eye:[-.2,1.15,.35],pov:true,look:Math.PI/2,r:3.6,hello:'택시에 탔어요. 아저씨가 라디오를 켜 두셨네요. 정류장에 서면 E로 내려요'}});mover(W,carBox(0x3a5a3a,{lights:true}),ring,3.8,{off:40});
  /* people */
  W.kidSwings.forEach(k=>{k.npc=npc(W,{x:k.x,z:k.z,top:pick([0xe05a5a,0x5a8ad8,0xe8c040]),scale:.72,sit:true,face:0,sitY:.5})});
  for(let i=0;i<4;i++)npc(W,{x:0,z:0,top:pick([0xe05a5a,0x5a8ad8,0xe8c040,0x5ab87a]),scale:.72,path:[[-9,10],[9,10],[9,-10],[-9,-10]].map(([a,b])=>[a*(1-i*.05),b*(1-i*.05)]),speed:1.7});
  for(let i=0;i<3;i++)npc(W,{x:0,z:0,top:pick([0x8a6a9a,0x6a8aa0,0xd8a070]),pants:pick([0x2a3a6a,0x4a4a4a]),path:[[-16,-15],[16,-15],[16,15],[-16,15]],speed:.9});
  npc(W,{x:-3.4,z:19.2,top:0x4a5a6a,sit:true,face:Math.PI});
  W.tick=(dt,t)=>{mr.rotation.y=t*.6;ss.rotation.z=Math.sin(t*1.2)*.22;
    W.swings.forEach((s,i)=>{const busy=s.occ||(player.seat===s);const a=busy?Math.sin(t*1.7+i*1.3)*.42:Math.sin(t*.8+i)*.04;s.swing.rotation.x=a;
      if(player.seat===s){player.g.position.z=s.z+Math.sin(a)*2.25;player.g.position.y=2.25*(1-Math.cos(a))}});
    if(!(player.seat&&player.seat.swing)&&player.g.position.y!==0)player.g.position.y=0;
    W.kidSwings.forEach(k=>{const a=Math.sin(t*1.7+k.i*1.9)*.5;k.pv.rotation.x=a;k.npc.av.g.position.z=k.z+Math.sin(a)*2.25;k.npc.av.g.position.y=2.25*(1-Math.cos(a))})};
}
function marketTent(W,x,z,ry,col){stall(W,x,z,ry,[pick([0xe0c060,0xc85a3a,0x6a8a3a]),0xa86a3a,pick([0x3a5a8a,0xc85a6a]),0x8a6a4a],col)}
function extY80(W){W.bounds=[-46,-36,46,58];
  /* traditional market alley (south) */
  ground(-8,28,8,58,'oldasph',5,.012);const cols=[0x3a6aa0,0xc84a3a,0x2a8a5a,0xe0a020,0x8a4a8a];
  for(let z=32;z<56;z+=4.5){marketTent(W,-5.4,z,-Math.PI/2,pick(cols));marketTent(W,5.4,z+2,Math.PI/2,pick(cols))}
  sign('동네 시장',0,4.2,30,0,1,{bg:'#2a5aa0',fg:'#fff',h:1});[-7.4,7.4].forEach(x=>mesh(cyl(.12,.12,4.6,8),mat(0x5a6a7a),x,2.3,30));mesh(box(15,.3,.3),mat(0x5a6a7a),0,4.6,30);
  for(let z=34;z<56;z+=7){const l=halo(0,3.2,z,3,0xffc070,.5)}[[-2,40],[2,48]].forEach(([x,z])=>{const l=new THREE.PointLight(0xffb070,.7,12);l.position.set(x,3,z);P.add(l)});
  for(let i=0;i<5;i++)npc(W,{x:0,z:0,top:pick([0x8a6a9a,0x6a8aa0,0xd8a070,0xe0c0a0]),hat:i%2?'bun':null,skirt:i%2?0x5a4a6a:null,path:[[-1.6,58],[-1.6,30],[1.6,30],[1.6,58]],speed:.8+rnd()*.3});
  bench(W,-3,52,Math.PI/2,{n:2,w:1.6,back:false});}
/* 1단계: 동네의 하루 (사 먹기, 놀이, 추억 쪽지, 동네 사람들 대사, 장수 소리, 틀어 두기 시간대·날씨) */
const LIFE_Y80={tod:'dusk',weather:['clear','clear','rain','fog'],
  lines:['저녁 먹을 시간이다, 들어와!','숙제는 다 했니?','포장마차 어묵 국물 끝내준다.','오늘 밤에 연속극 하는 날이지?','5층까지 계단으로 오르려면 숨차.','그네 한 번만 더 타고 갈래.','컬러 텔레비전 들여놓은 집 봤어?'],
  peddlers:[{k:'tofu',cap:'딸랑딸랑, 두부 장수 종소리가 아파트 단지를 돌아요.'},{k:'muk',cap:'"찹쌀떡~ 메밀묵~" 해 진 단지에 밤 장수 목소리가 울려요.'}],
  snacks:[{x:3.4,z:40,ry:-1.5707963267948966,name:'붕어빵',price:'3개 100원',k:'bung',stall:'cart',col:0x8a3a2a,awn:0xf0c040,say:'붕어빵 세 개 주세요!'},{x:-3.4,z:46,ry:1.5707963267948966,name:'떡꼬치',price:'100원',k:'tteokkochi',stall:'table',cloth:0xf0d8b0,say:'떡꼬치 하나요, 양념 듬뿍!'}],
  memos:[{k:'cassette',x:11.8,z:12,ry:-1.5707963267948966,t:'카세트 라디오',d:'좋아하는 노래가 라디오에 나오길 기다렸다가 녹음 버튼을 같이 눌렀어요. 디제이 목소리가 섞여도 소중한 테이프였지요.\n늘어진 테이프는 연필에 끼워 돌려서 감았대요.'},{k:'colortv',x:-11.5,z:12,ry:1.5707963267948966,t:'컬러 텔레비전',d:'흑백이던 화면에 색이 들어오던 해, 동네 아이들은 만화 주인공 옷 색깔을 처음 알았어요.\n채널을 돌리려면 텔레비전 앞까지 걸어가 다이얼을 딸깍딸깍 돌려야 했대요.'}],
  games:[{type:'band',x:-6,z:9,ry:0},{type:'gonggi',x:7.5,z:10},{type:'ddakji',x:-8,z:-10}]};
defineEra('y80',{build:buildY80,ext:extY80,life:LIFE_Y80});
