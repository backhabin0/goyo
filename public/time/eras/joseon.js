/* 고요 시간여행 · joseon 시대 맵. core.js가 이 시대에 들어갈 때만 불러와요. */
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
function buildJoseon(W){
  eraBase(W,{env:{bg:0xe8a878,fog:[60,190],hemi:[0xffc8a0,0x3a2a30,.65],sun:[0xffa860,1.15,[-30,14,-18]],fill:[0x6a7ab8,.3,[20,10,20]],exp:1.05},
    sky:{top:0x2a3a72,hor:0xf4a878,bot:0x6a4a50,fog:[60,190],sun:[-1,.14,-.55],sunCol:0xffc890,sunSize:600},clouds:[14,0xffc8a8,40,80,.8]});
  ridges([[230,-2,46,0x4a4468,31],[200,-2,30,0x5a4a6a,32],[175,-2,18,0x6a5070,33]]);
  ground(-80,-70,80,70,'dirt',9);ground(-6,-26,6,36,'sand',5,.012);ground(-40,-6,-17,22,'sand',5,.011);
  /* fortress wall + great gate */
  stoneWall(W,-80,-31,-9,-31,5.4,0,true);stoneWall(W,9,-31,80,-31,5.4,0,true);
  {const g=grp(0,-31,0);const st=rtex('gate',256,128,(c,w,h)=>{c.fillStyle='#6a645a';c.fillRect(0,0,w,h);for(let y=0;y<h;y+=16){let x=-(y/16%2)*16;while(x<w){c.fillStyle=`hsl(35,${6+rnd()*6}%,${50+rnd()*14}%)`;c.fillRect(x+1,y+1,30,14);x+=32}}},1,1);
    const sm=st.clone();sm.needsUpdate=true;sm.repeat.set(5,2);mesh(box(18,7,9),new THREE.MeshStandardMaterial({map:sm,roughness:.95}),0,3.5,0,g);
    const arch=new THREE.Shape();arch.moveTo(-2.2,0);arch.lineTo(-2.2,3.2);arch.absarc(0,3.2,2.2,Math.PI,0,true);arch.lineTo(2.2,0);const ag=new THREE.ShapeGeometry(arch,20);
    const ar=mesh(ag,mat(0x120c0a,1),0,0,4.52,g);const ad=mesh(ag,new THREE.MeshStandardMaterial({color:0x5a2a18,roughness:.8}),0,0,4.3,g);ad.scale.set(.96,.96,1);
    mesh(box(.12,5,.1),mat(0x2a1a10),0,2.6,4.33,g);
    const red=mat(0x8a2a1e,.7),grn=mat(0x3f7a6a,.7);mesh(box(15,.3,7),mat(0x8a8478),0,7.15,0,g);
    for(let i=0;i<6;i++)[-1,1].forEach(s=>mesh(cyl(.22,.25,3,10),red,-6.5+i*2.6,8.8,s*2.9,g));mesh(new THREE.BoxGeometry(12.5,2.4,5),[mat(0xece4d2),mat(0xece4d2),mat(0xece4d2),mat(0xece4d2),hanokWallMat(true),hanokWallMat(true)],0,8.7,0,g);
    mesh(box(15.4,.4,7.4),grn,0,10.4,0,g);mesh(roofGeo(15,7,2.6,1.7,'giwa'),giwaMat,0,10.5,0,g);mesh(box(9.4,.4,.5),mat(0x2a2c30),0,13.2,0,g);
    [-1,1].forEach(s=>{const e=mesh(box(.5,.8,.5),mat(0xd8d2c4),s*4.7,13.4,0,g);e.rotation.z=s*.3});
    const hp=sign('흥인문',0,9.9,3.75,0,.95,{bg:'#1e1410',fg:'#f2d68a',font:SERIF,border:'#c8a060',vert:false,fs:96,back:false});hp.parent.remove(hp);g.add(hp);hp.position.set(0,9.85,3.8);
    lantern(-3,-31+5.3,3.2);lantern(3,-31+5.3,3.2);halo(0,8.6,-26.4,5,0xffb070,.5);
    W.obs.push([-9,-36,9,-26.3])}
  {const fl=[];for(let i=0;i<70;i++){const x=(rnd()-.5)*160,z=-36-rnd()*34;fl.push([x,z,1.1+rnd()*1.1])}[[22,-8,1.3],[41,-7,1.5],[-24,-14,1.5],[-38,-18,1.7],[-44,26,1.4],[44,34,1.3]].forEach(q=>fl.push(q));pineForest(fl)}
  /* main street shops */
  const L=[['주막',22],['포목전',13],['약방',4],['책방',-5],['유기전',-14],['갓방',-22]],R=[['미곡전',22],['지물포',13],['떡집',4],['객주',-5],['비단전',-14],['어물전',-22]];
  L.forEach(([n,z],i)=>hanok(W,-13,z,7,4.6,Math.PI/2,{sign:{text:n},lit:1,maru:i%2===0,smoke:i===0}));
  R.forEach(([n,z],i)=>hanok(W,13,z,7,4.6,-Math.PI/2,{sign:{text:n},lit:1,maru:i%2===1}));
  for(let z=30;z>-26;z-=8){lantern(-6.8,z,2.6,0xd04030);lantern(6.8,z,2.6,0x3060a0)}
  [[-5,10],[5,-10],[-5,-18]].forEach(([x,z])=>{const l=new THREE.PointLight(0xffa060,1.1,16);l.position.set(x,3,z);P.add(l)});
  /* jumak: bench platforms + staff + big tree */
  staffAt(W,-8.4,22,-Math.PI/2,{top:0xe6d6c0,hair:0x1d1714,apron:0xc85a6a});
  pyeongsang(W,-8.2,26.8,Math.PI/2,{mat:0xd8c8a0,seats:[[-.55,-.55],[.55,-.55]]});pyeongsang(W,-8.2,17.2,Math.PI/2,{mat:0xd8c8a0});
  zelkova(-22,26,1.2);pyeongsang(W,-22,21.5,0,{w:3,lie:true,mat:0xc8b890});
  /* market square (west) */
  [[-24,14],[-30,14],[-36,14],[-24,6],[-30,6],[-36,6],[-27,-2],[-33,-2]].forEach(([x,z],i)=>stall(W,x,z,i%2?Math.PI:0,[pick([0xe0c060,0xc85a3a,0x6a8a3a,0xf2eee4]),0xa86a3a,pick([0x3a5a8a,0xc85a6a,0xe0d0a0]),0x8a6a4a],i%3===0?0xf2eee4:null));
  bench(W,-20,0,Math.PI/2,{n:2});
  /* thatched village (east) */
  [[24,26,0],[33,27,-.2],[42,24,.3],[22,15,.1],[31,15,-.1],[40,13,.2]].forEach(([x,z,r])=>{hanok(W,x,z,6,4,r,{roof:'choga',lit:1,smoke:true,wallH:2.1});});
  stoneWall(W,18,32,46,32,1.4);stoneWall(W,18,8,18,32,1.4);
  [[27,21],[36,21],[44,19]].forEach(([x,z])=>{for(let i=0;i<5;i++)jar(x+(i%3)*.7,z+Math.floor(i/3)*.7,.8+rnd()*.5)});
  grassField([[18,-28,46,-22],[18,-22,20,8],[44,-22,46,8],[-46,-28,-18,-8],[-46,28,-18,34],[20,32,46,36]],5000,[0x6a7a3a,0x7a8a40,0x8a7a3a,0x5a6a32],.35);
  /* lotus pond + pavilion (northeast) */
  pond(W,31,-16,20,11,{lotus:26,hor:0xf4a878,sky:0x8a90c0,sunCol:0xffb070});
  jeongja(W,31,-6.5,0,{s:5.2,seats:[[-1.6,-2.15],[0,-2.15],[1.6,-2.15]]});
  for(let i=0;i<8;i++)tree(20+rnd()*24,-26+rnd()*3,1+rnd()*.4,'leaf',[0x6a7a3a,0x8a6a30,0x9a7a3a]);
  /* west hill with pines + bench to watch the gate */
  bench(W,-4.2,-21,0,{n:2,back:false});bench(W,4.2,-21,0,{n:2,back:false});
  stepSeat(W,-17,-24,Math.PI/2,.5);
  /* people */
  const walkLoop=[[-3,32],[-3,-22],[3,-22],[3,32]];
  for(let i=0;i<5;i++)npc(W,{x:0,z:0,top:pick(HANBOK),hat:'gat',skirt:0xe8e2d2,long:true,path:walkLoop,speed:.9+rnd()*.3});
  for(let i=0;i<4;i++)npc(W,{x:0,z:0,top:pick(HANBOK_W),hat:'bun',skirt:pick(HANBOK_W),long:true,path:walkLoop.slice().reverse(),speed:.8+rnd()*.3});
  npc(W,{x:0,z:0,top:0xd8d0b8,jige:true,path:[[-20,20],[-38,20],[-38,-4],[-20,-4]],speed:.7});
  npc(W,{x:0,z:0,top:0xe6d6c0,hat:'bun',skirt:0x6a7ab8,long:true,path:[[-22,10],[-38,10],[-38,2],[-22,2]],speed:.6});
  for(let i=0;i<3;i++)npc(W,{x:0,z:0,top:pick(HANBOK_W),scale:.72,path:[[22,4],[34,4],[34,-1],[22,-1]],speed:1.4+rnd()*.4});
  [[-26,14.9,Math.PI],[-32,5.1,0],[-36,14.9,Math.PI]].forEach(([x,z,f])=>npc(W,{x,z,face:f,top:pick(HANBOK),hat:'towel',kind:'stand'}));
  mover(W,oxcart(),[[-4.6,33],[-4.6,-21],[4.6,-21],[4.6,33]],.55,{stops:[[0,-21,'성문 앞'],[0,33,'노을 마루 앞']],dwell:8,ride:{name:'소달구지',seat:[-.6,.66,0],r:3.4,camR:8,hello:'소달구지 짐칸에 올라탔어요. 정류장에 서면 E로 내려요'}});
  [[-12,30,-38],[8,34,-46],[24,28,-40],[-28,32,-44]].forEach(([x,y,z],i)=>kite(W,x,y,z,['#c83a3a','#3a5ab8','#e0b030','#3a8a5a'][i]));
  W.events={name:'연날리기',every:0};
}
function boat(col){const g=new THREE.Group();const wd=mat(col||0x6a4a30,.85);const hull=mesh(box(4,.5,1.3),wd,0,.25,0,g);[-1,1].forEach(s=>{const e=mesh(box(1,.5,1.3),wd,s*2.3,.35,0,g);e.rotation.z=-s*.35});mesh(box(3.6,.08,1.1),mat(0x8a6a48),0,.48,0,g);return g}
function boatman(g,top,hatKind){const av=makeAvatar(top,0x1d1714);scene.remove(av.g);g.add(av.g);av.g.position.set(-1.2,.5,0);av.g.rotation.y=-Math.PI/2;av.kind='stand';if(hatKind)hat(av,hatKind);av.cur=poseTarget(av,0);av.cur.aLx=1.2;av.cur.aRx=1.6;applyPose(av);
  const p=mesh(cyl(.03,.03,4,6),mat(0x6a4a30),-1.5,1.6,.3,g);p.rotation.z=.4;return av}
function extJoseon(W){W.bounds=[-62,-36,52,52];W.door=[0,30];
  /* Han river ferry (west) */
  bank(-62,-40,-46,60,0x6a5a42);river(W,-62,-40,-50,60,{hor:0xf4a878,sky:0x8a90c0,sunCol:0xffb070});
  for(let z=-30;z<56;z+=7)willow(-47.5+(rnd()-.5),z+rnd()*2,1.1);
  {mesh(box(2,.3,8),new THREE.MeshStandardMaterial({map:plank(28,35,38,1,3)}),-48.5,.3,18);W.obs.push([-50,14,-49.4,22])}
  const fb=boat();const bm=boatman(fb,0xe8e2d2,'gat');mover(W,fb,[[-56,-30],[-56,56]],1.1,{ping:true,wait:10,ride:{name:'나룻배',seat:[.7,.12,0],r:9,camR:10,ends:['윗나루','아랫나루'],hello:'나룻배에 올랐어요. 나루에 닿으면 E로 내려요'}});
  pyeongsang(W,-44,26,Math.PI/2,{mat:0xc8b890,lie:true});pyeongsang(W,-44,8,Math.PI/2,{mat:0xc8b890});
  /* village school (south) */
  hanok(W,26,44,9,5,Math.PI,{sign:{text:'서당'},lit:1,maru:true});for(let i=0;i<3;i++)npc(W,{x:23.5+i*2.2,z:40.6,face:Math.PI,top:pick([0x9ac0d8,0xe8c8a0,0xc8d8a0]),scale:.7,sit:true,sitY:.58});npc(W,{x:21,z:41,face:Math.PI*.5,top:0xf2eee4,hat:'gat',skirt:0xe8e2d2,long:true,kind:'stand'});
  {const fl=[];for(let i=0;i<20;i++)fl.push([10+rnd()*40,48+rnd()*10,1+rnd()*.6]);pineForest(fl)}
  ground(-6,36,6,52,'sand',5,.012);for(let z=38;z<52;z+=8){lantern(-6.8,z,2.6,0xd04030);lantern(6.8,z,2.6,0x3060a0)}
  hanok(W,-13,44,7,4.6,Math.PI/2,{sign:{text:'찻집'},lit:1,maru:true});hanok(W,13,44,7,4.6,-Math.PI/2,{sign:{text:'방앗간'},lit:1,smoke:true});}
/* 1단계: 동네의 하루 (사 먹기, 놀이, 추억 쪽지, 동네 사람들 대사, 장수 소리, 틀어 두기 시간대·날씨) */
const LIFE_JOSEON={tod:'dusk',weather:['clear','clear','rain','fog'],
  lines:['해 지기 전에 장 보고 들어가야지.','오늘 장터에 비단이 새로 들어왔다 하오.','연이 저리 높이 뜨는 걸 보니 내일은 맑겠구려.','이보시오, 성문 닫히기 전에 서두르시오.','주막 국밥 냄새가 여기까지 나는구려.','저 연못 연꽃이 참 곱소.','우리 집 누렁이 못 보셨소?','어허, 걸음이 가볍구먼. 좋은 일 있으시오?'],
  peddlers:[{k:'water',cap:'"물 사려, 물~" 물장수가 물지게를 지고 골목을 지나가요.'},{k:'yeot',cap:'철컥철컥, 엿장수 가위 소리가 장터를 한 바퀴 돌아요.'}],
  snacks:[{x:-25,z:9,ry:0,name:'엿',price:'엽전 한 닢',k:'yeot',stall:'table',cloth:0xd8c8a0,serif:true,say:'엿 한 가락 주시오!'},{x:6.6,z:12,ry:-1.5707963267948966,name:'군밤',price:'엽전 두 닢',k:'bam',stall:'brazier',serif:true,say:'군밤 한 봉지 주시오!'}],
  memos:[{k:'dadeum',x:31,z:22.2,ry:0,t:'다듬잇돌',d:'해 질 녘이면 집집마다 또닥또닥 다듬이 소리가 났어요. 빨래한 옷감을 방망이로 두드려 구김을 펴던 소리예요.\n둘이 마주 앉아 박자를 맞추면 장단처럼 들렸대요.'},{k:'lamp',x:36,z:-5,ry:1.5707963267948966,t:'호롱불',d:'전깃불이 없던 시절, 밤에는 작은 호롱불 하나로 책을 읽고 바느질을 했어요.\n기름을 아끼느라 심지를 낮추면 방 안이 콩알만큼 밝았대요.'}],
  games:[{type:'jegi',x:-28,z:11.5},{type:'gonggi',x:-38,z:20}]};
defineEra('joseon',{build:buildJoseon,ext:extJoseon,life:LIFE_JOSEON});
