/* 고요 시간여행 · y60 시대 맵. core.js가 이 시대에 들어갈 때만 불러와요. */
'use strict';
function handcart(){const g=new THREE.Group();const wd=mat(0x7a5a38);mesh(box(1.6,.08,1),wd,0,.7,0,g);[1,-1].forEach(s=>mesh(box(1.6,.25,.05),wd,0,.85,s*.5,g));[1,-1].forEach(s=>wheel(g,0,.4,s*.6,.4,.06));[1,-1].forEach(s=>mesh(box(1.2,.05,.05),wd,1.3,.75,s*.4,g));return g}
function house60(W,x,z,ry,o){o=o||{};const w=o.w||5.5,d=o.d||5,h=o.h||2.9;
  bld(W,x,z,w,d,h,ry,{fac:{wall:o.wall||pick(['#d8d0bc','#c8d4c4','#e0c8bc','#d4ccb0','#c0c8cc']),style:'plain',floors:1,cols:2,frame:pick(['#4a6a8a','#6a4a3a','#3a5a4a']),glass:'#3a4650',lit:o.lit||0,winH:.42},roof:'slate',roofCol:o.roof||pick([0x8a3a2a,0x3a5a7a,0x4a6a4a,0x7a6a5a,0x5a5a6a]),pitch:.3});
  if(o.smoke)W.smokers.push({x:x-Math.sin(ry)*(d/2-1)+Math.cos(ry)*1.2,y:h+1.6,z:z-Math.cos(ry)*(d/2-1)-Math.sin(ry)*1.2,t:rnd()*3});
  if(o.chim!==false){const cx=x+Math.cos(ry)*1.2-Math.sin(ry)*(d/2-1),cz=z-Math.sin(ry)*1.2-Math.cos(ry)*(d/2-1);mesh(cyl(.12,.12,1.4,8),mat(0x4a4a4a,.6,.4),cx,h+.9,cz)}}
function yard(W,x,z,ry,len,col,gate){const g=grp(x,z,ry);const wm=mat(0xb8b0a0,.95);[-1,1].forEach(s=>{mesh(box(len/2-1,1.7,.25),wm,s*(len/4+.5),.85,0,g)});if(gate!==false){mesh(box(2,1.9,.08),mat(gate||pick([0x3a6a8a,0x8a3a3a,0x3a7a5a]),.5,.4),0,.95,0,g);mesh(box(2.4,.2,.3),wm,0,1.95,0,g)}
  W.obs.push(rectObs(x,z,len,.4,ry))}
function yeontan(x,z,n){const t=rtex('yt',64,64,(g,w,h)=>{g.fillStyle='#1e1e1e';g.fillRect(0,0,w,h);g.fillStyle='#000';for(let i=0;i<9;i++){const a=i/9*6.28;g.beginPath();g.arc(32+Math.cos(a)*16,32+Math.sin(a)*16,4,0,7);g.fill()}g.beginPath();g.arc(32,32,4,0,7);g.fill()},1,1);
  const top=new THREE.MeshStandardMaterial({map:t,roughness:.9}),side=mat(0x262626,.95);for(let i=0;i<n;i++){const k=i%6,l=Math.floor(i/6);mesh(new THREE.CylinderGeometry(.16,.16,.15,12),[side,top,top],x+(k%3)*.34,.08+l*.15+(k>2?0:0),z+(k>2?.34:0))}}
function ash(x,z){for(let i=0;i<5;i++)mesh(cyl(.16,.16,.15,10),mat(0x9a8a80,.95),x+(rnd()-.5)*.4,.08+i%2*.15,z+(rnd()-.5)*.4)}
function laundry(x0,z0,x1,z1,y){const n=5;const lm=new THREE.LineBasicMaterial({color:0x333333});P.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(x0,y,z0),new THREE.Vector3((x0+x1)/2,y-.2,(z0+z1)/2),new THREE.Vector3(x1,y,z1)]),lm));
  const out=[];for(let i=1;i<n;i++){const t=i/n;const c=mesh(new THREE.PlaneGeometry(.6+rnd()*.3,.7+rnd()*.4),new THREE.MeshStandardMaterial({color:pick([0xf4f0e8,0x8ab0d8,0xe0a0a0,0xf0e0a0,0xa0c8a0]),side:THREE.DoubleSide,roughness:.9}),x0+(x1-x0)*t,y-.5-Math.sin(t*Math.PI)*.2,z0+(z1-z0)*t);c.rotation.y=Math.atan2(-(z1-z0),x1-x0);out.push(c)}return out}
function pump(x,z){mesh(box(.6,.2,.6),mat(0x9a948a),x,.1,z);mesh(cyl(.09,.09,1.1,8),mat(0x3a6a4a,.5,.5),x,.7,z);const h=mesh(box(.7,.06,.06),mat(0x3a6a4a,.5,.5),x+.3,1.2,z);h.rotation.z=.3;mesh(cyl(.04,.04,.3,6),mat(0x3a6a4a),x-.15,1.05,z).rotation.z=Math.PI/2;mesh(cyl(.3,.25,.35,12),mat(0x8a6a4a),x-.4,.18,z)}
function tvTex(){const t=tex(96,72,(g,w,h)=>{g.fillStyle='#222';g.fillRect(0,0,w,h)});t.encoding=THREE.sRGBEncoding;return t}
function drawTV(t,mode,tt){const u=t.userData,g=u.g,w=u.w,h=u.h;if(mode==='static'){const id=g.createImageData(w,h);for(let i=0;i<id.data.length;i+=4){const v=Math.random()*200+30;id.data[i]=id.data[i+1]=id.data[i+2]=v;id.data[i+3]=255}g.putImageData(id,0,0)}
  else if(mode==='bars'){const cs=['#c0c0c0','#c0c000','#00c0c0','#00c000','#c000c0','#c00000','#0000c0'];cs.forEach((c,i)=>{g.fillStyle=c;g.fillRect(i*w/7,0,w/7+1,h*.72)});g.fillStyle='#111';g.fillRect(0,h*.72,w,h);g.fillStyle='#ddd';g.fillRect(w*.1,h*.8,w*.3,h*.12)}
  else{g.fillStyle='#1a1a1a';g.fillRect(0,0,w,h);g.fillStyle=`rgb(${120+Math.sin(tt)*40|0},${120+Math.sin(tt)*40|0},${130})`;g.beginPath();g.arc(w/2+Math.sin(tt*.7)*20,h/2,14,0,7);g.fill();g.fillStyle='#888';g.fillRect(0,h-10,w*((tt*.1)%1),4)}
  t.needsUpdate=true}
function crt(x,y,z,ry,s,col){const g=grp(x,z,ry);g.position.y=y;const t=tvTex();mesh(box(.9*s,.7*s,.6*s),mat(col||0x6a4a30,.6),0,0,0,g);const sc=mesh(new THREE.PlaneGeometry(.62*s,.46*s),new THREE.MeshBasicMaterial({map:t,toneMapped:false}),-.05*s,0,.301*s,g);
  [-1,1].forEach(k=>mesh(cyl(.04*s,.04*s,.04*s,10),mat(0xc8c0b0),.34*s,k*.12*s,.31*s,g).rotation.x=Math.PI/2);[-1,1].forEach(k=>{const l=mesh(cyl(.01,.01,.4*s,4),mat(0x888888,.3,.8),k*.12*s,.5*s,0,g);l.rotation.z=k*.4});return t}
function buildY60(W){W_cur=W;
  eraBase(W,{env:{bg:0xe8c8a0,fog:[60,170],hemi:[0xffe0c0,0x4a3a30,.7],sun:[0xffb878,1.3,[-30,16,-10]],fill:[0x7a8ac0,.3,[20,10,20]],exp:1.05},
    sky:{top:0x4a5a8a,hor:0xf8c890,bot:0x7a5a4a,fog:[60,170],sun:[-1,.2,-.35],sunCol:0xffd0a0,sunSize:700},clouds:[16,0xffe0c8,40,80,.8]});
  W.smokeCol=0xb8b0a8;
  ground(-80,-70,80,70,'dirt',8);ground(-4,-24,4,36,'concrete',4,.012);ground(-24,6,4,10,'concrete',4,.011);ground(-4,-4,24,0,'concrete',4,.011);
  /* hillside moon-village backdrop */
  for(let r=0;r<6;r++){const y=r*2.4,z=-26-r*3.2;mesh(box(120,y+.01||.01,3.4),mat(0x8a8070,.95),0,y/2,z-1.7+3.4/2);mesh(box(120,.4,.3),mat(0x9a948a),0,y+.2,z+1.7);
    for(let x=-58+(r%2)*3;x<58;x+=5.6+rnd()*1.5){if(rnd()<.12)continue;const w=3.4+rnd()*1.2,h=2.4+rnd()*.6;const lit=rnd()<.45;
      const b=mesh(new THREE.BoxGeometry(w,h,2.6),bmat({w:3.6,h:2.6,wall:pick(['#d8d0bc','#c8d4c4','#e0c8bc','#d4ccb0']),floors:1,cols:1,lit:lit?1:0,frame:'#5a4a3a',winH:.4,seed:(x*7+r)|0}),x,y+h/2,z);
      const rf=mesh(box(w+.4,.12,3),corrMat(pick([0x8a3a2a,0x3a5a7a,0x4a6a4a,0x6a6a6a])),x,y+h+.15,z);rf.rotation.x=.12;if(rnd()<.3)W.smokers.push({x:x+w*.3,y:y+h+.8,z,t:rnd()*4});
      if(rnd()<.25){mesh(cyl(.02,.02,1.4,4),mat(0x555555),x-w*.3,y+h+.9,z);mesh(box(.9,.03,.03),mat(0x555555),x-w*.3,y+h+1.5,z)}}
    if(r%2===0)for(let k=-1;k<=1;k+=2){mesh(box(1.6,.2,3.4),mat(0x9a948a),k*8+r,y+.1,z)}}
  W.obs.push([-46,-36,46,-24.4]);
  {const fl=[];for(let i=0;i<30;i++)fl.push([(rnd()-.5)*140,-48-rnd()*15,1+rnd()*.8]);pineForest(fl)}
  ridges([[220,8,30,0x6a6a8a,51],[190,8,18,0x7a7090,52]]);
  /* stairs up from the alley */
  for(let i=0;i<6;i++)mesh(box(4,.2*(i+1),.5),mat(0x9a948a),0,.1*(i+1),-21.8-i*.5);
  stepSeat(W,-1.2,-21.3,Math.PI,.3);stepSeat(W,1.2,-21.3,Math.PI,.3);
  /* alley houses */
  const lft=[[-9,26],[-9,19],[-9,-6],[-9,-13],[-9,-19]],rgt=[[9,26],[9,19],[9,12],[9,-12],[9,-19]];
  lft.forEach(([x,z],i)=>{house60(W,x-1.5,z,Math.PI/2,{smoke:i%2===0,lit:.4});yard(W,x+2.2,z,Math.PI/2,6,null,i%2?null:false)});
  rgt.forEach(([x,z],i)=>{house60(W,x+1.5,z,-Math.PI/2,{smoke:i%2===1,lit:.4});yard(W,x-2.2,z,-Math.PI/2,6,null,i%2?false:null)});
  /* shops */
  bld(W,-9.5,12.5,6,6,3.2,Math.PI/2,{fac:{wall:'#d8ccb0',floors:1,cols:2,frame:'#4a3a2a'},shop:true,shopCol:'#5a4a3a',roof:'slate',roofCol:0x3a5a7a,sign:{text:'행복상회',bg:'#f2e8d0',fg:'#a02020',h:.6}});
  bld(W,-9.5,4,6,6,3.2,Math.PI/2,{fac:{wall:'#c8d4c4',floors:1,cols:2,frame:'#4a3a2a'},shop:true,roof:'slate',roofCol:0x8a3a2a,sign:{text:'만화방',bg:'#2a4a8a',fg:'#fff',h:.6}});
  bld(W,9.5,4,6,6,3.2,-Math.PI/2,{fac:{wall:'#e0d8c4',floors:1,cols:2},shop:true,shopCol:'#2a2a2a',roof:'slate',roofCol:0x4a6a4a,sign:{text:'희망 전파사',bg:'#f4f0e8',fg:'#1a3a8a',h:.6}});
  bld(W,9.5,-4.5,6,6,3.2,-Math.PI/2,{fac:{wall:'#e0c8bc',floors:1,cols:2},shop:true,roof:'slate',roofCol:0x6a6a6a,sign:{text:'이발관',bg:'#f4f0e8',fg:'#2a2a2a',h:.6}});
  bld(W,-9.5,-.5,6,3,3.2,Math.PI/2,{fac:{wall:'#b8b0a0',floors:1,cols:1},shop:true,shopCol:'#1a1a1a',roof:'slate',roofCol:0x5a5a5a,sign:{text:'연탄',bg:'#1a1a1a',fg:'#f4f0e8',h:.6}});
  W.barber=barberPole(6.6,1.6,-2.4);
  const tvs=[crt(6.5,1.2,3,-Math.PI/2,1,0x6a4a30),crt(6.5,1.2,5,-Math.PI/2,1.2,0x5a3a28)];yeontan(-6.6,-1.4,18);yeontan(-6.6,1.2,12);ash(5,-10);ash(-5,8);
  /* shop front: staff + bench platform + crates */
  staffAt(W,-6.3,12.5,-Math.PI/2,{top:0xd8c8b0,hair:0x9a9a9a,apron:0x8a4a3a});
  pyeongsang(W,-5.4,16.6,-Math.PI/2,{mat:0xc8a878});
  for(let i=0;i<3;i++){mesh(box(.6,.35,.45),mat(0x7a5a38),-6.2,.18+i*.36,9.6);for(let k=0;k<6;k++)mesh(cyl(.03,.03,.25,6),mat(0x3a8a5a,.2),-6.4+(k%3)*.2,.48+i*.36,9.5+Math.floor(k/3)*.18)}
  /* poles, wires, laundry, pump, cart */
  const pl=[];for(let z=32;z>-22;z-=9)pl.push(pole(-4.6,z,7));const pr=[];for(let z=28;z>-22;z-=9)pr.push(pole(4.6,z,7));wires(pl,3,.7);wires(pr,3,.7);
  for(let i=0;i<pl.length&&i<pr.length;i+=2){const a=pl[i],b=pr[i];P.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(...a),new THREE.Vector3(0,a[1]-.8,(a[2]+b[2])/2),new THREE.Vector3(...b)]),new THREE.LineBasicMaterial({color:0x1a1a1a})))}
  W.laundry=[...laundry(-14,22,-14,15,2.6),...laundry(14,23,14,16,2.6),...laundry(-14,-8,-14,-15,2.6)];
  pump(3,8);bench(W,-3.2,-14,Math.PI/2,{n:2,w:1.6,back:false,light:50});bench(W,3.2,-6,-Math.PI/2,{n:2,w:1.6,back:false,light:50});
  {const s=pyeongsang(W,14,8,Math.PI,{w:2.6,d:1.8,lie:true,mat:0xd0b080})}
  tree(16,2,1.1);tree(-16,-2,1.2);tree(18,-6,1);
  /* people */
  const al=[[-2.4,32],[-2.4,-18],[2.4,-18],[2.4,32]];
  for(let i=0;i<4;i++)npc(W,{x:0,z:0,top:pick([0xd8d0c0,0x6a7a8a,0x8a7a6a,0x5a6a5a]),pants:0x3a3a40,path:i%2?al:al.slice().reverse(),speed:.9+rnd()*.3});
  for(let i=0;i<3;i++)npc(W,{x:0,z:0,top:pick([0xe0b8a0,0xa0b0c8,0xe8d8a0]),hat:'bun',skirt:pick([0x4a4a6a,0x6a4a4a]),long:false,path:i%2?al.slice().reverse():al,speed:.8});
  const kidLoop=[[-1.8,6],[1.8,6],[1.8,-2],[-1.8,-2]];for(let i=0;i<3;i++){const n=npc(W,{x:0,z:0,top:pick([0xe8e0d0,0xc85a4a,0x4a6a9a]),scale:.7,path:kidLoop,speed:1.6});const hp=mesh(geo('hoop',()=>new THREE.TorusGeometry(.42,.03,6,24)),mat(0x8a8a8a,.4,.7),.5,.42,-.4,n.av.g);hp.rotation.y=Math.PI/2;n.hoop=hp}
  [[12,10.5],[13.4,10.5]].forEach(([x,z])=>npc(W,{x,z,top:pick([0xf0d0d8,0xe8e0a0]),hat:'bun',skirt:0x3a4a6a,scale:.72,kind:'cheer',face:Math.PI}));
  {/* 리어카 두 대가 반 바퀴씩 떨어져 다녀요 */const hcLoop=[[2.2,34],[2.2,-16],[-2.2,-16],[-2.2,34]],hcStops=[[0,-16,'골목 꼭대기'],[0,34,'골목 어귀']],hcRide={name:'리어카',seat:[0,.34,0],r:2.8,camR:7,hello:'리어카 짐칸에 살짝 올라탔어요. 골목 끝에 서면 E로 내려요'};
   mover(W,handcart(),hcLoop,1.2,{off:20,stops:hcStops,dwell:8,ride:hcRide});mover(W,handcart(),hcLoop,1.2,{off:20+64,stops:hcStops,dwell:8,ride:hcRide})}
  W.tvs=tvs;W.tick=(dt,t)=>{W.barber.offset.y-=dt*.4;if(Math.floor(t*10)!==W._tv){W._tv=Math.floor(t*10);drawTV(tvs[0],'static',t);drawTV(tvs[1],W._tvMode!==undefined?tvModes[W._tvMode]:(Math.floor(t/12)%2?'bars':'show'),t)}W.laundry.forEach((c,i)=>{c.rotation.x=Math.sin(t*1.3+i)*.12})};
}
function theater(W,x,z,ry){const g=bld(W,x,z,12,10,8,ry,{fac:{wall:'#d8ccb4',style:'tile',floors:2,cols:3},shop:true,shopCol:'#3a2a2a',roof:'parapet',sign:{text:'동네 극장',bg:'#c02020',fg:'#fff',h:.9,y:2.9}});
  const t=tex(640,320,(c,w,h)=>{const gr=c.createLinearGradient(0,0,w,h);gr.addColorStop(0,'#f0c080');gr.addColorStop(1,'#c06048');c.fillStyle=gr;c.fillRect(0,0,w,h);
    [[200,170,'#e8b890'],[430,150,'#d8a880']].forEach(([fx,fy,sk])=>{c.fillStyle=sk;c.beginPath();c.ellipse(fx,fy,78,96,0,0,7);c.fill();c.fillStyle='#2a1a14';c.beginPath();c.ellipse(fx,fy-60,84,50,0,Math.PI,0);c.fill();c.fillStyle='#2a1a14';c.fillRect(fx-36,fy-10,22,8);c.fillRect(fx+14,fy-10,22,8);c.fillStyle='#b04040';c.fillRect(fx-16,fy+40,32,8)});
    c.fillStyle='#fff8e0';c.font=`900 64px ${SERIF}`;c.textAlign='center';c.shadowColor='#5a1a10';c.shadowBlur=10;c.fillText('그리운 얼굴',w/2,h-36);c.font=`700 26px ${SANS}`;c.fillText('절찬 상영 중',w/2,48)});
  const bb=mesh(new THREE.PlaneGeometry(10,5),new THREE.MeshStandardMaterial({map:t,roughness:.8}),0,5.6,5.06,g);return g}
function stoneBridge(W,x,z,len,wd){const g=grp(x,z,0);const st=mat(0x9a948a,.95);mesh(box(len,.4,wd),st,0,.9,0,g);[-1,1].forEach(s=>{mesh(box(len,.5,.25),st,0,1.35,s*(wd/2-.12),g)});const a=mesh(new THREE.CylinderGeometry(1.4,1.4,wd,20,1,false,0,Math.PI),st,0,-.4,0,g);a.rotation.x=Math.PI/2;a.rotation.z=Math.PI/2;return g}
function extY60(W){W.bounds=[-46,-24,52,52];
  /* creek with laundry stones (east) */
  bank(30,-24,40,60,0x6a6050);creek(W,35,-24,60,5);stoneBridge(W,35,10,7,3);W.obs.splice(W.obs.findIndex(o=>o[0]===32.5&&o[2]===37.5),1);W.obs.push([32.5,-24,37.5,8.4],[32.5,11.6,37.5,60]);
  for(let i=0;i<3;i++){mesh(box(1,.25,.8),mat(0x8a8478),31.6,.12,20+i*3);npc(W,{x:31.2,z:20+i*3,face:-Math.PI/2,top:pick([0xe0b8a0,0xa0b0c8,0xf0e0c0]),hat:'bun',skirt:0x4a4a6a,sit:true,sitY:.35})}
  bench(W,28,30,-Math.PI/2,{n:2,back:false,w:1.6,light:50});for(let z=-16;z<50;z+=12)willow(42,z,1);
  /* movie theater + south alley */
  theater(W,-20,32,Math.PI/2);ground(-4,36,4,52,'concrete',4,.012);house60(W,-10,44,Math.PI/2,{smoke:true,lit:.5});house60(W,10,44,-Math.PI/2,{lit:.5});house60(W,20,26,-Math.PI/2,{smoke:true});
  for(let i=0;i<2;i++)npc(W,{x:-14+i,z:30+i*1.5,face:Math.PI/2,top:pick([0xd8d0c0,0x6a7a8a]),kind:'stand'});stepSeat(W,-13.6,35.4,-Math.PI/2,.45);}
/* 1단계: 동네의 하루 (사 먹기, 놀이, 추억 쪽지, 동네 사람들 대사, 장수 소리, 틀어 두기 시간대·날씨) */
const LIFE_Y60={tod:'dusk',weather:['clear','clear','snow','fog'],
  lines:['얘야, 해 떨어지기 전에 들어와라.','연탄 갈 시간이네.','만화방에 새 책 들어왔대.','전파사 텔레비전 앞에 사람이 바글바글하더라.','우리 집도 언젠가 텔레비전 들여놔야지.','펌프 물이 참 시원해.','밥 먹고 가라! 숟가락 하나 더 놓으면 돼.','골목 끝 구멍가게 할머니 눈깔사탕이 제일이야.'],
  peddlers:[{k:'yeot',cap:'철컥철컥, 엿장수 가위 소리가 골목을 돌아요. 빈 병이나 고물 가져오면 엿으로 바꿔 줘요.'},{k:'tofu',cap:'딸랑딸랑, 두부 장수 종소리가 골목을 내려가요.'},{k:'muk',cap:'"찹쌀떡~ 메밀묵~" 어둑해진 골목에 밤 장수 목소리가 들려요.'}],
  snacks:[{x:-3.2,z:1.5,ry:1.5707963267948966,name:'아이스께끼',price:'5원',k:'icebar',stall:'box',col:0x3a7ac8,say:'아이스께끼 하나요!'},{x:3.4,z:30,ry:-1.5707963267948966,name:'번데기',price:'10원',k:'beondegi',stall:'cart',col:0x6a7a4a,awn:0xf0e8d0,say:'번데기 한 컵 주세요!'}],
  memos:[{k:'tv',x:-3.4,z:26,ry:1.5707963267948966,t:'흑백 텔레비전',d:'동네에 텔레비전이 있는 집은 몇 집 안 됐어요. 저녁이면 그 집 마루에 아이들이 빼곡히 앉았어요.\n화면이 지직거리면 누군가 안테나를 붙잡고 서 있어야 했대요.'},{k:'yeontan',x:3.4,z:-12,ry:-1.5707963267948966,t:'연탄',d:'구멍 뚫린 까만 연탄 한 장이 하룻밤 방을 데웠어요. 꺼지지 않게 시간 맞춰 갈아 주는 게 큰일이었어요.\n다 탄 하얀 연탄재는 눈 온 날 언덕길에 깨뜨려 뿌렸대요.'}],
  games:[{type:'ddakji',x:14,z:-2},{type:'marble',x:-15,z:8},{type:'jegi',x:.5,z:24}]};
defineEra('y60',{build:buildY60,ext:extY60,life:LIFE_Y60});
