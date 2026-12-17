/* 고요 시간여행 · gaehwa 시대 맵. core.js가 이 시대에 들어갈 때만 불러와요. */
'use strict';
function tram(col){const g=new THREE.Group();const L=7.6,Wd=2.2;const b=mat(col||0x8a3a2a,.6),cream=mat(0xe8dcc0,.7),dark=mat(0x2a2420,.6);
  mesh(box(L,1.1,Wd),b,0,1.1,0,g);mesh(box(L,1.1,Wd),cream,0,2.2,0,g);const gl=new THREE.MeshStandardMaterial({color:0x2a3038,roughness:.2,metalness:.4,emissive:0xffd8a0,emissiveIntensity:.25});
  for(let i=-3;i<=3;i++)mesh(box(.75,.7,Wd+.02),gl,i*1,2.25,0,g);mesh(box(L+.4,.18,Wd+.3),dark,0,2.85,0,g);mesh(box(L*.7,.3,Wd*.6),dark,0,3.05,0,g);
  const pl=mesh(cyl(.03,.03,2.6,6),dark,-1,4.2,0,g);pl.rotation.z=-.6;mesh(box(L-.4,.3,Wd*.9),dark,0,.45,0,g);[-2.6,2.6].forEach(x=>[1,-1].forEach(s=>wheel(g,x,.35,s*.8,.35,.2)));return g}
function rickshaw(){const g=new THREE.Group();const red=mat(0x2a1a14,.6);wheel(g,0,.65,.55,.65,.06);wheel(g,0,.65,-.55,.65,.06);mesh(box(.7,.1,1),red,.1,.9,0,g);const bk=mesh(box(.1,.7,1),red,-.25,1.25,0,g);
  const hood=mesh(new THREE.CylinderGeometry(.6,.6,1.05,12,1,true,0,Math.PI),mat(0x1a1a1a,.8),-.05,1.35,0,g);hood.rotation.x=Math.PI/2;hood.rotation.z=Math.PI/2;[1,-1].forEach(s=>{const sh=mesh(box(1.8,.05,.05),mat(0x6a4a2a),1,.85,s*.5,g)});return g}
function ginkgo(x,z,s){niceTree(x,z,s,'leaf',[0xe8c040,0xf0d050,0xd8a830,0xf4d868])}
function fillArea(W,x0,z0,x1,z1,step,skip,fn){for(let x=x0;x<=x1;x+=step)for(let z=z0;z<=z1;z+=step){const jx=x+(rnd()-.5)*step*.25,jz=z+(rnd()-.5)*step*.25;if(skip&&skip.some(r=>jx>r[0]-step/2&&jx<r[2]+step/2&&jz>r[1]-step/2&&jz<r[3]+step/2))continue;fn(jx,jz)}}
function buildGaehwa(W){
  eraBase(W,{env:{bg:0xe6dcc8,fog:[70,200],hemi:[0xfff0d8,0x4a4038,.75],sun:[0xffe0b0,1.35,[25,30,-15]],fill:[0x8aa0c8,.3,[-20,10,20]],exp:1.02},
    sky:{top:0x5a8ad0,hor:0xf2e6cc,bot:0x8a7a6a,fog:[70,200],sun:[.5,.45,-.55],sunCol:0xfff0d0,sunSize:900},clouds:[18,0xffffff,45,90,.75]});
  ridges([[230,-2,40,0x7a88a0,41],[200,-2,26,0x8a96aa,42]]);
  ground(-80,-70,80,70,'dirt',9);ground(-7,-30,7,36,'oldasph',6,.012);ground(-11,-30,-7,36,'paving',3,.013);ground(7,-30,11,36,'paving',3,.013);ground(-30,-24,-12,-8,'paving',4,.012);
  /* tram rails + overhead wire */
  [-.55,.55].forEach(o=>{mesh(box(.08,.06,66),mat(0x8a8a88,.3,.8),1.2+o,.04,3)});for(let z=-30;z<36;z+=.9)mesh(box(1.6,.04,.22),mat(0x4a3a2a),1.2,.02,z);
  const pp=[];for(let z=32;z>-31;z-=10.5){pp.push([4.6,6.3,z]);mesh(cyl(.08,.1,6.6,8),mat(0x2a2a2a,.5,.5),4.6,3.3,z);mesh(box(3.6,.06,.06),mat(0x2a2a2a),2.9,6.2,z)}
  wires(pp.map(p=>[1.2,6.2,p[2]]),1,.25,0x222222);
  /* west side: brick buildings */
  const brick={wall:'#8a4a3a',style:'brick',frame:'#e8dcc0',glass:'#3a4a58',winH:.58};
  bld(W,-15,26,8,7,8.5,Math.PI/2,{fac:brick,shop:true,roof:'parapet',trim:0xe8dcc0,sign:{text:'양복점',bg:'#1e2a22',fg:'#e8d8a8',font:SERIF,h:.8}});
  bld(W,-15,16,8,7,7,Math.PI/2,{fac:Object.assign({},brick,{wall:'#9a5a44'}),shop:true,roof:'parapet',trim:0xe8dcc0,sign:{text:'사진관',bg:'#2a1e1a',fg:'#f2e2b0',font:SERIF,h:.8}});
  hanok(W,-15,6,7.5,5,Math.PI/2,{sign:{text:'포목점'}});
  bld(W,-15,-4,8,7,10,Math.PI/2,{fac:{wall:'#e8e0cc',style:'tile',frame:'#6a5a48',glass:'#3a4a58',winH:.6},shop:true,roof:'parapet',trim:0x8a7a68,sign:{text:'은행',bg:'#2a2a3a',fg:'#f2e6c0',font:SERIF,h:.9}});
  /* east side */
  bld(W,15,26,8,7,7,-Math.PI/2,{fac:Object.assign({},brick,{wall:'#7a4436'}),shop:true,roof:'parapet',trim:0xe8dcc0,sign:{text:'끽다점',bg:'#2a1a12',fg:'#f2d68a',font:SERIF,h:.8},awning:'#6a2a22'});
  bld(W,15,16,8,7,8,-Math.PI/2,{fac:{wall:'#d8ccb0',style:'tile',frame:'#5a4a38',glass:'#3a4a58'},shop:true,roof:'parapet',sign:{text:'우체사',bg:'#1a2a3a',fg:'#f2e6c0',font:SERIF,h:.8}});
  bld(W,15,6,8,7,7,-Math.PI/2,{fac:brick,shop:true,roof:'parapet',trim:0xe8dcc0,sign:{text:'서양 잡화',bg:'#1e2a22',fg:'#e8d8a8',font:SERIF,h:.8},awning:'#2a5a3a'});
  hanok(W,15,-4,7.5,5,-Math.PI/2,{sign:{text:'약방'}});
  bld(W,15,-14,8,7,9,-Math.PI/2,{fac:Object.assign({},brick,{wall:'#8a5040'}),shop:true,roof:'parapet',trim:0xe8dcc0,sign:{text:'신문사',bg:'#1a1a1a',fg:'#f2e6c0',font:SERIF,h:.8}});
  /* north: red-brick church with spire */
  {const g=grp(0,-30,0);const bm=bmat({w:14,h:9,wall:'#8a4a3a',style:'brick',frame:'#e8dcc0',glass:'#5a4a6a',winH:.7,cols:4,floors:1});
    mesh(new THREE.BoxGeometry(14,9,16),bm,0,4.5,0,g);gableRoof(g,14,16,9,0x3a3a40,.15,.7);mesh(box(5,16,5),bm,0,8,8.5,g);
    const sp=mesh(new THREE.ConeGeometry(3.4,7,4),mat(0x3a3a42,.6),0,19.5,8.5,g);sp.rotation.y=Math.PI/4;mesh(box(.15,1.6,.15),mat(0xd8c890,.4,.6),0,23.7,8.5,g);mesh(box(.8,.15,.15),mat(0xd8c890,.4,.6),0,23.9,8.5,g);
    const rose=mesh(new THREE.CircleGeometry(1.2,24),new THREE.MeshStandardMaterial({color:0x6a3a5a,emissive:0x8a5a3a,emissiveIntensity:.4}),0,12,11.02,g);
    const dr=new THREE.Shape();dr.moveTo(-1,0);dr.lineTo(-1,2.2);dr.absarc(0,2.2,1,Math.PI,0,true);dr.lineTo(1,0);mesh(new THREE.ShapeGeometry(dr,16),mat(0x3a2418),0,0,11.02,g);
    mesh(box(7,.5,2.4),mat(0x9a948a),0,.25,12.2,g);mesh(box(7,.25,1.2),mat(0x9a948a),0,.62,11.6,g);
    W.obs.push([-7.5,-39,7.5,-19.6])}
  stepSeat(W,-2.2,-16.6,Math.PI,.5);stepSeat(W,2.2,-16.6,Math.PI,.5);
  /* clock tower plaza (west) */
  {const g=grp(-21,-16,Math.PI/4);mesh(box(2.4,9,2.4),bmat({w:2.4,h:9,wall:'#e2d8c0',style:'tile',cols:1,floors:3,frame:'#6a5a48'}),0,4.5,0,g);mesh(new THREE.ConeGeometry(2,2.6,4),mat(0x3a5a4a,.6,.3),0,10.3,0,g).rotation.y=Math.PI/4;
    [0,1,2,3].forEach(k=>{const c=mesh(new THREE.CircleGeometry(.85,32),new THREE.MeshStandardMaterial({map:clockTex,roughness:.6}),Math.sin(k*Math.PI/2)*1.22,7.6,Math.cos(k*Math.PI/2)*1.22,g);c.rotation.y=k*Math.PI/2});W.obs.push([-22.6,-17.6,-19.4,-14.4])}
  bench(W,-25,-11,Math.PI*.75,{n:2,leg:0x1a1a1a});bench(W,-17,-20.5,-Math.PI*.25,{n:2,leg:0x1a1a1a});
  /* gas lamps, ginkgo, benches */
  for(let z=30;z>-24;z-=8){streetLamp(W,-8.2,z,'gas');streetLamp(W,8.2,z+4,'gas')}
  [[-9.4,21],[-9.4,1],[9.4,11],[9.4,-9],[-9.4,-12],[9.4,30]].forEach(([x,z])=>ginkgo(x,z,1.3));leafFall(W,0,6,14,260,0xf0c040);
  bench(W,-8.4,11,-Math.PI/2,{n:2,leg:0x1a1a1a});bench(W,8.4,1,Math.PI/2,{n:2,leg:0x1a1a1a});
  /* tram stop */
  {mesh(box(1.2,.25,7),mat(0x9a948a),4.1,.12,-3);[-1,1].forEach(s=>mesh(cyl(.05,.05,2.6,8),mat(0x2a2a2a),3.8,1.3,-3+s*2.8));mesh(box(1.4,.08,7),mat(0x2a4a3a,.6),4.1,2.6,-3);sign('전차 정류장',3.5,2.2,-3,Math.PI/2,.35,{bg:'#f2e6c8',fg:'#2a2a2a',font:SERIF});
    bench(W,4.2,-1.5,-Math.PI/2,{n:2,back:false,leg:0x1a1a1a,w:1.6});W.obs.push([3.4,-6.5,4.8,.5])}
  /* cafe terrace + staff */
  staffAt(W,10.6,26,Math.PI/2,{top:0xf2eee4,hair:0x1d1714,apron:0x2a1a12});
  [[9.2,20.5],[9.2,31]].forEach(([x,z])=>{mesh(cyl(.4,.4,.05,16),mat(0xe8e0d0),x,.75,z);mesh(cyl(.05,.05,.75,8),mat(0x2a2a2a),x,.37,z);W.obs.push([x-.4,z-.4,x+.4,z+.4]);
    [[0,-.75,0],[0,.75,Math.PI]].forEach(([dx,dz,f])=>{const s=addSeat(W,{x:x+dx,z:z+dz,face:f,hipsY:.55,top:.78,reach:.75,items:'none',route:[[x+1.2,z+dz*1.8],[x+dx,z+dz]]})})});
  /* hanok rooftops beyond (west/east) */
  fillArea(W,-44,-26,-25,32,9,[[-28,-22,-14,-6]],(x,z)=>{if(rnd()<.55)hanok(W,x,z,6.5,4.4,pick([0,Math.PI/2]),{});else if(rnd()<.6)bld(W,x,z,7,6,6+rnd()*3,pick([0,Math.PI/2]),{fac:{wall:pick(['#8a4a3a','#9a5a44','#d8ccb0']),style:pick(['brick','tile']),frame:'#e8dcc0'},roof:pick(['parapet','slate']),roofCol:0x3a3a40});else ginkgo(x,z,1.2)});
  fillArea(W,25,-26,36,32,9,[[24,-16,40,8]],(x,z)=>{if(rnd()<.55)hanok(W,x,z,6.5,4.4,pick([0,Math.PI/2]),{});else if(rnd()<.6)bld(W,x,z,7,6,6+rnd()*3,pick([0,Math.PI/2]),{fac:{wall:pick(['#8a4a3a','#9a5a44','#d8ccb0']),style:pick(['brick','tile']),frame:'#e8dcc0'},roof:pick(['parapet','slate']),roofCol:0x3a3a40});else ginkgo(x,z,1.2)});
  {const fl=[];for(let i=0;i<50;i++)fl.push([(rnd()-.5)*170,-40-rnd()*30,1+rnd()]);pineForest(fl)}
  /* people + tram + rickshaws */
  const loopW=[[-9.6,33],[-9.6,-18],[-8,-18],[-8,33]],loopE=[[9.6,-18],[9.6,33],[8,33],[8,-18]];
  for(let i=0;i<4;i++)npc(W,{x:0,z:0,top:pick([0x2a2a30,0x3a3228,0x4a4a50]),hat:'fedora',pants:0x2a2a30,path:i%2?loopW:loopE,speed:.9+rnd()*.3});
  for(let i=0;i<3;i++)npc(W,{x:0,z:0,top:pick(HANBOK_W),hat:'bun',skirt:pick(HANBOK_W),long:true,path:i%2?loopE:loopW,speed:.8+rnd()*.2});
  for(let i=0;i<3;i++)npc(W,{x:0,z:0,top:0x1a1c22,hat:'cap',pants:0x1a1c22,bag:0x6a4a2a,path:i%2?loopW:loopE,speed:1.1+rnd()*.2});
  npc(W,{x:0,z:0,top:pick(HANBOK),hat:'gat',skirt:0xe8e2d2,long:true,path:[[-26,-8],[-14,-8],[-14,-22],[-26,-22]],speed:.7});
  mover(W,tram(0x7a3a2a),[[1.2,31],[1.2,-24]],2.6,{ping:true,wait:7,bell:true,ride:{name:'전차',seat:[0,.65,-.5],eye:[0,2.15,-.5],pov:true,look:Math.PI/2,r:5.5,bell:true,ends:['음악당 앞','정거장 앞'],hello:'전차에 탔어요. 창밖을 드래그로 둘러보고, 정거장에 서면 E로 내려요'}});
  const rk={name:'인력거',seat:[-.05,.55,0],r:2.8,camR:7},rs=[[-3.9,-22,'정거장 앞'],[-3.9,33,'음악당 앞']];/* 두 대가 반 바퀴씩 떨어져 다녀서 어느 정거장이든 1분 안에 와요 */const rkLoop=[[-5.2,33],[-5.2,-22],[-2.6,-22],[-2.6,33]];mover(W,rickshaw(),rkLoop,1.6,{stops:rs,dwell:6,ride:rk});mover(W,rickshaw(),rkLoop,1.6,{off:67,stops:rs,dwell:6,ride:rk});
}
function station(W,x,z,ry){const g=bld(W,x,z,16,8,8,ry,{fac:{wall:'#8a4a3a',style:'brick',frame:'#e8dcc0',glass:'#3a4a58',floors:2},shop:true,roof:'slate',roofCol:0x3a4a5a,pitch:.6,sign:{text:'정거장',bg:'#1e2a22',fg:'#e8d8a8',font:SERIF,h:1,y:5.2}});
  const tw=mesh(box(3,4,3),mat(0x8a4a3a,.9),0,10,0,g);const ck=mesh(new THREE.CircleGeometry(1,28),new THREE.MeshStandardMaterial({map:clockTex}),0,10.4,1.52,g);mesh(new THREE.ConeGeometry(2.4,2.6,4),mat(0x3a4a5a,.6),0,13.3,0,g).rotation.y=Math.PI/4;return g}
function locomotive(){const g=new THREE.Group();const blk=mat(0x1a1a1e,.5,.4),red=mat(0x8a2a1a,.6);const b=mesh(cyl(1,1,6,18),blk,1,2,0,g);b.rotation.z=Math.PI/2;mesh(box(2.6,3.2,2.6),blk,-3,2.3,0,g);mesh(box(3,.3,2.9),red,-3,4,0,g);
  mesh(cyl(.35,.45,1.4,12),blk,3,3.4,0,g);mesh(cyl(.55,.35,.4,12),blk,3,4.2,0,g);mesh(cyl(.45,.45,.5,12),mat(0xc8a040,.4,.6),1.4,3.1,0,g);mesh(box(.2,.4,2),red,4.1,1,0,g);
  [-2.6,-.6,1.4,3].forEach(x=>[1,-1].forEach(s=>{const w=wheel(g,x,.75,s*1.1,x<0?.75:.55,.15);w.material=red}));
  const cars=[];for(let i=1;i<=3;i++){const c=new THREE.Group();c.position.x=-5-i*9.4;g.add(c);mesh(box(8.8,2.6,2.6),mat(0x3a5a3a,.6),0,2.2,0,c);mesh(box(9,.3,2.8),mat(0x2a2a2a),0,3.6,0,c);const gl=new THREE.MeshStandardMaterial({color:0x223040,emissive:0xffe0a0,emissiveIntensity:.3});for(let k=-3;k<=3;k++)mesh(box(.7,.7,2.62),gl,k*1.15,2.6,0,c);[-3,3].forEach(x=>[1,-1].forEach(s=>wheel(c,x,.5,s*1,.45,.15)))}
  return g}
function extGaehwa(W){W.bounds=[-46,-36,62,52];
  /* railway station + steam train (east) */
  station(W,32,-4,-Math.PI/2);ground(38,-40,44,60,'dirt',4,.013);[-.7,.7].forEach(o=>mesh(box(.08,.06,110),mat(0x8a8a88,.3,.8),48+o,.04,10));for(let z=-44;z<66;z+=.9)mesh(box(1.8,.04,.22),mat(0x4a3a2a),48,.02,z);
  mesh(box(4,.24,40),mat(0x9a948a),43.5,.12,0);mesh(box(4.4,.15,22),mat(0x3a4a3a,.6),43.5,3.6,0);for(let z=-10;z<=10;z+=5)mesh(cyl(.08,.08,3.2,8),mat(0x2a2a2a),42.2,1.9,z);
  W.obs.push([45.8,-50,50.2,70]);[-6,4].forEach(z=>bench(W,44,z,-Math.PI/2,{n:2,w:1.8,leg:0x1a1a1a}));bench(W,42.6,12,-Math.PI/2,{n:2,w:1.8,leg:0x1a1a1a});
  const lc=locomotive();const lm=mover(W,lc,[[48,-90],[48,0],[48,100]],0,{period:150,dur:50});lm.y=0;
  W.smokers.push({follow:lc,ox:3,oy:4.6,t:0});W.smokeCol=0xe0dcd8;
  for(let z=-30;z<40;z+=10)ginkgo(38.5,z,1.2);
  W.pill=now=>{const ph=now%150;return ph<50?'증기기관차가 들어오는 중':'다음 기차까지 '+cd(150-ph)};W.pillOn=now=>now%150<50;
  /* bandstand park (south) */
  ground(-10,34,10,52,'paving',3,.013);{const g=grp(0,41,0);mesh(cyl(3.2,3.4,.6,16),mat(0x9a948a),0,.3,0,g);for(let i=0;i<8;i++){const a=i/8*Math.PI*2;mesh(cyl(.08,.08,3,8),mat(0xe8e0d0),Math.cos(a)*2.8,1.9,Math.sin(a)*2.8,g)}mesh(new THREE.ConeGeometry(3.6,1.6,8),mat(0x3a6a5a,.6,.3),0,4.2,0,g);W.obs.push([-3.4,37.6,3.4,44.4])}
  bench(W,-6,38,Math.PI/2,{n:2,leg:0x1a1a1a});bench(W,6,44,-Math.PI/2,{n:2,leg:0x1a1a1a});for(let i=0;i<3;i++)npc(W,{x:-1+i,z:40.5,top:0x2a2a40,hat:'fedora',pants:0x2a2a40,kind:'stand',face:Math.PI});}
/* 1단계: 동네의 하루 (사 먹기, 놀이, 추억 쪽지, 동네 사람들 대사, 장수 소리, 틀어 두기 시간대·날씨) */
const LIFE_GAEHWA={tod:'day',weather:['clear','clear','rain','fog'],
  lines:['전차 타 보셨소? 참으로 빠르더이다.','저 시계탑 종이 울리면 정각이라오.','양복이 아직 어색하구려.','사진관에서 박은 사진, 혼이 빠져나간다던데 정말이오?','가배차 한 잔 하러 가는 길이오.','은행잎이 참 노랗소.','유성기 소리가 저 가게에서 흘러나오는구려.'],
  peddlers:[{k:'news',cap:'"신문이오, 신문!" 신문팔이 소년이 거리를 뛰어가요.'},{k:'water',cap:'"물 사려~" 물장수 소리가 양관 골목에 울려요.'}],
  snacks:[{x:-7.5,z:38,ry:0,name:'호떡',price:'2전',k:'hotteok',stall:'cart',col:0x5a3a2a,awn:0xe8dcc0,serif:true,say:'호떡 하나 주시오!'},{x:6.5,z:37,ry:-1.5707963267948966,name:'군고구마',price:'5전',k:'goguma',stall:'brazier',serif:true,say:'군고구마 하나 주시구려.'}],
  memos:[{k:'gramo',x:9.3,z:-11,ry:-1.5707963267948966,t:'유성기',d:'태엽을 감고 바늘을 올리면 나팔에서 노래가 흘러나왔어요. 처음 들은 사람들은 상자 안에 사람이 들었나 들여다봤대요.\n음반 한 장이 쌀 몇 말 값이던 시절이에요.'},{k:'watch',x:-13.5,z:-24,ry:0,t:'회중시계',d:'조끼 주머니에서 줄 달린 시계를 꺼내 시간을 보는 게 멋쟁이의 상징이었어요.\n시계탑 종소리에 맞춰 바늘을 맞추던 사람들이 있었대요.'}],
  games:[{type:'hoop',x:-15,z:-13},{type:'jegi',x:-27,z:-20}]};
defineEra('gaehwa',{build:buildGaehwa,ext:extGaehwa,life:LIFE_GAEHWA});
