/* 고요 시간여행 · y00d 시대 맵. core.js가 이 시대에 들어갈 때만 불러와요. */
'use strict';
function rubberTex(c1,c2){return rtex('rub'+c1+c2,256,256,(g,w,h)=>{g.fillStyle=c1;g.fillRect(0,0,w,h);speck(g,w,h,6000,[c2,'#ffffff','#222222'],1,2)},1,1)}
function comboPlay(W,x,z){const g=grp(x,z,0);const post=mat(0x2a6ad0,.5,.2),plat=mat(0xf0c020,.6),pink=mat(0xe8508a,.5),grn=mat(0x3ab86a,.5);
  [[-3,0,2.2],[2.6,0,1.6]].forEach(([px,pz,ph],i)=>{[-1,1].forEach(a=>[-1,1].forEach(b=>mesh(cyl(.08,.08,ph+2.4,10),post,px+a*.9,(ph+2.4)/2,pz+b*.9,g)));mesh(box(2,.15,2),plat,px,ph,pz,g);
    const rf=mesh(new THREE.ConeGeometry(1.6,1.3,4),i?grn:pink,px,ph+3,pz,g);rf.rotation.y=Math.PI/4;[-1,1].forEach(s=>mesh(box(2,.6,.06),i?pink:grn,px,ph+.45,pz+s*.98,g))});
  mesh(box(3.2,.12,1),mat(0x8a5a3a),-.2,1.9,0,g);[-1,1].forEach(s=>mesh(box(3.2,.5,.05),mat(0xe8508a),-.2,2.2,s*.5,g));
  const curve=new THREE.CatmullRomCurve3([new THREE.Vector3(-3,2.3,-.9),new THREE.Vector3(-3.6,1.8,-2.6),new THREE.Vector3(-2.2,1.1,-3.6),new THREE.Vector3(-1,.5,-3.2),new THREE.Vector3(-.4,.35,-2.4)]);
  mesh(new THREE.TubeGeometry(curve,30,.45,14,false),new THREE.MeshStandardMaterial({color:0xf08020,roughness:.4,side:THREE.DoubleSide}),0,0,0,g);
  const sl=mesh(box(1,.08,3.6),mat(0x3ab8d8,.4),3.9,.85,.9,g);sl.rotation.x=.32;sl.rotation.y=Math.PI/2;sl.position.set(4.4,.9,0);sl.rotation.set(0,0,-.4);
  for(let i=0;i<5;i++)mesh(box(.9,.08,.25),plat,-3,.4+i*.4,1.2+i*.05,g);
  W.obs.push([x-4.4,z-4.2,x+6,z+1.6])}
function springRider(x,z,col){mesh(cyl(.08,.08,.5,8),mat(0x888888,.3,.8),x,.25,z);const b=mesh(sph(.4,14,10),mat(col,.4),x,.75,z);b.scale.set(1.3,.7,.6);mesh(sph(.22,12,8),mat(col,.4),x+.55,1.05,z);mesh(box(.5,.06,.06),mat(0x222222),x+.3,1.05,z)}
function slushMachine(x,z,ry){const g=grp(x,z,ry);mesh(box(.9,.9,.6),mat(0xe8e8e8,.4),0,.45,0,g);[-1,1].forEach((s,i)=>{const c=mesh(cyl(.2,.2,.55,14),new THREE.MeshStandardMaterial({color:i?0x2a8aff:0xff3a5a,transparent:true,opacity:.8,emissive:i?0x0a2a6a:0x6a0a1a,roughness:.2}),s*.22,1.18,0,g)});return g}
function gacha(x,z,ry,col){const g=grp(x,z,ry);mesh(box(.5,.9,.45),mat(col,.4),0,.45,0,g);mesh(sph(.24,14,10),new THREE.MeshStandardMaterial({color:0xe0f0ff,transparent:true,opacity:.45,roughness:.1}),0,1.12,0,g);for(let i=0;i<6;i++)mesh(sph(.06,8,6),mat(pick([0xff4040,0x40a0ff,0xffd040,0x40d070])),(rnd()-.5)*.2,1.02+rnd()*.15,(rnd()-.5)*.2,g)}
function vanYellow(){const g=carBox(0xf4c820,{L:4.8,W:1.9});const s=sign('햇살 피아노',0,0,0,0,.32,{bg:'#f4c820',fg:'#2a2a6a',fs:60});s.parent.remove(s);g.add(s);s.position.set(0,.75,.96);return g}
function buildY00d(W){W_cur=W;
  eraBase(W,{env:{bg:0xd8ecf8,fog:[80,230],hemi:[0xf0f8ff,0x5a6a4a,.82],sun:[0xfff6e8,1.5,[18,36,10]],fill:[0xa0c0e8,.35,[-20,10,20]],exp:1.0},
    sky:{top:0x3a80e0,hor:0xd8ecfa,bot:0x8a9a8a,fog:[80,230],sun:[.4,.9,-.3],sunCol:0xfffae8,sunSize:1300},clouds:[22,0xffffff,35,80,.92],bounds:[-58,-48,58,46]});
  skylineRing(W,{col:'#a8b4c8',min:40,max:130,r:180});
  ground(-90,-80,90,80,'asphalt',6);ground(-14,4,14,42,'paving',3,.012);ground(-58,-48,58,-6,'grass',8,.011);
  /* tall apartment towers */
  [[-36,-38,0,'101동'],[-12,-40,0,'102동'],[12,-40,0,'103동'],[36,-38,0,'104동']].forEach(([x,z,r,no],i)=>apt(W,x,z,r,{w:20,d:11,h:33,floors:15,no,lit:.05,wall:pick(['#f0ece2','#e8ecf0','#f4ece0']),seed:20+i}));
  /* playground: rubber floor, combo set, swings, springs */
  {const m=mesh(new THREE.PlaneGeometry(28,18),new THREE.MeshStandardMaterial({map:(()=>{const t=rubberTex('#c84a3a','#a83a2a').clone();t.needsUpdate=true;t.repeat.set(7,4.5);return t})(),roughness:.95}),-2,.014,-17);m.rotation.x=-Math.PI/2;
   const m2=mesh(new THREE.PlaneGeometry(10,18),new THREE.MeshStandardMaterial({map:(()=>{const t=rubberTex('#3a9a5a','#2a7a4a').clone();t.needsUpdate=true;t.repeat.set(2.5,4.5);return t})(),roughness:.95}),17,.015,-17);m2.rotation.x=-Math.PI/2}
  comboPlay(W,-6,-16);swingSet(W,14,-22,4,[2]);[[8,-11,0xff6a8a],[10.5,-11,0x5ab0ff],[13,-11,0xffd040]].forEach(([x,z,c])=>springRider(x,z,c));seesaw(W,19,-12);
  bench(W,-18,-10,Math.PI/2+Math.PI,{n:2});bench(W,-18,-20,Math.PI/2+Math.PI,{n:2});
  jeongja(W,-34,-16,Math.PI/2,{s:5,seats:[[-1.4,-2],[0,-2],[1.4,-2]]});
  [[-24,-8],[24,-8],[-24,-26],[26,-26],[-44,-8],[44,-10],[-44,-26],[44,-26]].forEach(([x,z])=>niceTree(x,z,1.2,'leaf',[0xf4b8c8,0xf8c8d4,0xf0a8bc,0xfad8e0]));
  /* shops street */
  const S=[[-19,34,'문방구','#ffd040','#d02020','#f0ece0'],[-19,25,'분식','#e83030','#fff','#f4ece0'],[-19,16,'피아노 학원','#f4f0e8','#3a3a9a','#e8e4f0'],
    [19,34,'24시 편의점','#2aa85a','#fff','#f0f0f0'],[19,25,'PC방','#1a1a4a','#5af0ff','#d8d8e0'],[19,16,'태권도','#1a3a9a','#fff','#e8ecf4'],[19,7,'미용실','#f4f0e8','#d0508a','#f4e8ec']];
  S.forEach(([x,z,n,bg,fg,wc],i)=>bld(W,x,z,8,7,i%2?10:7,x<0?Math.PI/2:-Math.PI/2,{fac:{wall:wc,style:'tile',frame:'#c8ccd4',glass:'#4a6070',winW:1.6},shop:true,shopCol:'#4a4a50',roof:'parapet',awning:i%2?null:pick(['#d02020','#2a6aa0','#2a9a5a']),sign:{text:n,bg,fg,h:.85,y:3.4}}));
  /* stationery store front: the iconic stuff */
  const sx=-14.6;gacha(sx,30.6,-Math.PI/2,0xe83030);gacha(sx,31.4,-Math.PI/2,0x2a7ad8);gacha(sx,32.2,-Math.PI/2,0xf0a020);slushMachine(sx,33.4,-Math.PI/2);const scr=[arcade(sx,35.2,-Math.PI/2,0x2a2a6a),arcade(sx,36.2,-Math.PI/2,0x6a1a6a)];
  for(let i=0;i<4;i++)mesh(box(.3,.6,1.6),mat(0xe8e0d0),sx-.3,1.6+i*.0,30.8+i*.0).visible=false;
  {const rack=grp(sx+.1,28.6,-Math.PI/2);mesh(box(1.8,1.4,.4),mat(0xe8e0d0),0,.7,0,rack);for(let r=0;r<3;r++)for(let k=0;k<6;k++)mesh(box(.22,.3,.08),mat(pick([0xff5a5a,0x5ab0ff,0xffd040,0x6ad07a,0xff9a3a,0xc86aff])),-.7+k*.28,.3+r*.4,.22,rack)}
  W.obs.push([sx-.6,28,sx+.6,36.8]);
  staffAt(W,-14.4,27.2,-Math.PI/2,{top:0x5a7aa8,hair:0x2b1f18,apron:0xf0c020});bench(W,-12.4,24,-Math.PI/2,{n:2,w:1.6,back:false,leg:0x2a6aa0});
  phoneBooth(12.6,4,-Math.PI/2,0x2a5aa0);
  for(let z=12;z<=40;z+=7){[-6,6].forEach(x=>{mesh(box(1.6,.5,1.6),mat(0xb8b4ac),x,.25,z);niceTree(x,z,.9,'leaf',[0xf4b8c8,0xf8c8d4,0xf0a8bc,0xfad8e0]);W.obs.push([x-.8,z-.8,x+.8,z+.8])})}
  bench(W,-6,15.5,-Math.PI/2,{n:2,w:1.6});bench(W,6,29.5,Math.PI/2,{n:2,w:1.6});leafFall(W,0,26,10,160,0xf8c8d8);
  [[-12.4,10],[12.4,40],[-12.4,40],[12.4,20]].forEach(([x,z])=>niceTree(x,z,1,'leaf',[0xf4b8c8,0xf8c8d4,0xf0a8bc]));
  for(let z=40;z>6;z-=10){streetLamp(W,-13,z,'led',Math.PI/2);streetLamp(W,13,z-5,'led',-Math.PI/2)}
  /* road in front of the complex */
  ground(-58,-6,58,4,'asphalt',5,.016);for(let x=-56;x<56;x+=4)mesh(box(2,.02,.2),mat(0xf0f0f0),x,.03,-1);for(let i=-4;i<=4;i++)mesh(box(.6,.02,3.6),mat(0xf0f0f0),i*1.1,.031,2.4);
  stoneWall(W,-58,-6.5,-6,-6.5,.9,0,false);stoneWall(W,6,-6.5,58,-6.5,.9,0,false);
  mover(W,vanYellow(),[[-90,1.6],[90,1.6]],0,{period:45,dur:16});mover(W,busBox(0x3aa85a,{label:'마을버스 3',stripe:0xf4f0e8}),[[90,-2.4],[-90,-2.4]],0,{period:60,dur:20,off:20});
  mover(W,carBox(0xd8d8dc),[[-90,1.6],[90,1.6]],0,{period:38,dur:11,off:17});
  /* kids, parents */
  for(let i=0;i<6;i++)npc(W,{x:0,z:0,top:pick([0xff6a8a,0x5ab0ff,0xffd040,0x6ad07a,0xffffff]),pants:pick([0x2a3a6a,0x8a5a3a]),bag:pick([0xff4040,0x4080ff,0xffd040]),scale:.68,path:[[-16,-9],[20,-9],[20,-25],[-16,-25]].map(([a,b])=>[a+(rnd()-.5)*3,b+(rnd()-.5)*2]),speed:1.6+rnd()*.6});
  for(let i=0;i<4;i++)npc(W,{x:0,z:0,top:pick([0xff6a8a,0x5ab0ff,0xffd040,0xf0f0f0]),bag:pick([0xff4040,0x4080ff]),scale:.7,path:i%2?[[-2,42],[-2,-3],[2,-3],[2,42]]:[[2,-3],[2,42],[-2,42],[-2,-3]],speed:1.2+rnd()*.3});
  W.kidSwings.forEach(k=>{k.npc=npc(W,{x:k.x,z:k.z,top:0xffd040,scale:.68,sit:true,face:0,sitY:.5})});
  for(let i=0;i<3;i++)npc(W,{x:0,z:0,top:pick([0xe8d8c8,0x9ab0c8,0xc8a8b8]),hat:i%2?'bun':null,skirt:i%2?0x5a6a8a:null,path:[[-12,44],[-12,6],[12,6],[12,44]].map(([a,b])=>[a*(.9),b]),speed:.9});
  [[-15.6,35.7,-Math.PI/2],[-15.6,36.7,-Math.PI/2]].forEach(([x,z,f])=>npc(W,{x,z,face:f+Math.PI,top:pick([0xff6a8a,0x5ab0ff]),bag:0xff4040,scale:.68,kind:'stand'}));
  W.tick=(dt,t)=>{scr.forEach((s,i)=>s.material.color.setHSL(((t*.25+i*.4)%1),.8,.55));
    W.swings.forEach((s,i)=>{const busy=s.occ||(player.seat===s);const a=busy?Math.sin(t*1.7+i*1.3)*.42:Math.sin(t*.8+i)*.04;s.swing.rotation.x=a;if(player.seat===s){player.g.position.z=s.z+Math.sin(a)*2.25;player.g.position.y=2.25*(1-Math.cos(a))}});
    if(!(player.seat&&player.seat.swing)&&player.g.position.y!==0)player.g.position.y=0;
    W.kidSwings.forEach(k=>{const a=Math.sin(t*1.8+k.i)*.5;k.pv.rotation.x=a;k.npc.av.g.position.z=k.z+Math.sin(a)*2.25;k.npc.av.g.position.y=2.25*(1-Math.cos(a))})};
}
/* 1단계: 동네의 하루 (사 먹기, 놀이, 추억 쪽지, 동네 사람들 대사, 장수 소리, 틀어 두기 시간대·날씨) */
const LIFE_Y00D={tod:'day',weather:['clear','clear','rain'],
  lines:['학원 차 왔다!','문자 보냈는데 답장이 없네.','MP3에 노래 새로 넣었어.','디카로 벚꽃 찍자!','슬러시 파란 맛 먹을래?','놀이터에서 얼음땡 하자!','숙제 끝나면 PC방 가자.'],
  peddlers:[{k:'egg',cap:'"계란이 왔어요~" 확성기 트럭이 단지 앞을 천천히 지나가요.'}],
  snacks:[{x:2.5,z:40,ry:0,name:'솜사탕',price:'1,000원',k:'cotton',stall:'cart',col:0xf0a8c8,awn:0xf4f4f4,say:'솜사탕 하나요, 분홍색으로!'},{x:-11.2,z:17.5,ry:1.5707963267948966,name:'떡꼬치',price:'500원',k:'tteokkochi',stall:'table',cloth:0xf4e0c8,say:'떡꼬치 하나 주세요!'}],
  memos:[{k:'flip',x:9.5,z:31,ry:-1.5707963267948966,t:'폴더폰',d:'딸깍 열고 딸깍 닫는 소리가 좋았어요. 문자는 한 통에 글자 수가 정해져 있어서 줄임말을 열심히 만들었지요.\n배경 화면과 벨 소리를 고르는 데 한참 걸렸대요.'},{k:'mp3',x:-9.5,z:9.5,ry:1.5707963267948966,t:'MP3 플레이어',d:'용량이 작아서 노래를 고르고 또 골라 넣었어요. 친구 것과 바꿔 들으며 서로의 취향을 알게 됐지요.\n목걸이 줄에 매달고 다니는 게 유행이었대요.'}],
  games:[{type:'gonggi',x:0,z:14},{type:'ddakji',x:0,z:22},{type:'band',x:17,z:-14,ry:0}]};
defineEra('y00d',{build:buildY00d,life:LIFE_Y00D});
