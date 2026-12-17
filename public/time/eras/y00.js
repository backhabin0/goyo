/* 고요 시간여행 · y00 시대 맵. core.js가 이 시대에 들어갈 때만 불러와요. */
'use strict';
function crowd(W,x0,z0,x1,z1,n){const bg=geo('cbody',()=>new THREE.CylinderGeometry(.27,.32,1.1,10)),hg=geo('chead',()=>new THREE.SphereGeometry(.3,12,9));
  const body=new THREE.InstancedMesh(bg,new THREE.MeshStandardMaterial({color:0xd81c2a,roughness:.8,emissive:0x400008}),n),head=new THREE.InstancedMesh(hg,new THREE.MeshStandardMaterial({color:0x2a2018,roughness:.7}),n),arm=new THREE.InstancedMesh(geo('carm',()=>new THREE.BoxGeometry(.9,.12,.12)),new THREE.MeshStandardMaterial({color:0xd81c2a,roughness:.8}),n);
  const ppl=[];for(let i=0;i<n;i++)ppl.push({x:x0+rnd()*(x1-x0),z:z0+rnd()*(z1-z0),ph:rnd()*6,sc:.85+rnd()*.25});P.add(body);P.add(head);P.add(arm);[body,head,arm].forEach(m=>{m.frustumCulled=false;m.userData.noShadow=true});
  const o=new THREE.Object3D();const upd=t=>{ppl.forEach((p,i)=>{const j=Math.max(0,Math.sin(t*5.2+p.ph))*.3*(W.cheering?1:.2);o.position.set(p.x,.85*p.sc+j,p.z);o.rotation.set(0,0,0);o.scale.setScalar(p.sc);o.updateMatrix();body.setMatrixAt(i,o.matrix);
    o.position.y=1.7*p.sc+j;o.updateMatrix();head.setMatrixAt(i,o.matrix);o.position.y=1.95*p.sc+j;o.rotation.set(0,p.ph,Math.sin(t*5.2+p.ph)*.25);o.updateMatrix();arm.setMatrixAt(i,o.matrix)});body.instanceMatrix.needsUpdate=head.instanceMatrix.needsUpdate=arm.instanceMatrix.needsUpdate=true};upd(0);return upd}
function bigScreenTex(){return tex(512,280,()=>{})}
function drawScreen(t,tt,cheer){const u=t.userData,g=u.g,w=u.w,h=u.h;g.fillStyle='#1e6a2a';g.fillRect(0,0,w,h);for(let i=0;i<8;i++){g.fillStyle=i%2?'#227530':'#1e6a2a';g.fillRect(i*w/8,0,w/8,h)}
  g.strokeStyle='rgba(255,255,255,.8)';g.lineWidth=3;g.strokeRect(20,40,w-40,h-60);g.beginPath();g.moveTo(w/2,40);g.lineTo(w/2,h-20);g.stroke();g.beginPath();g.arc(w/2,(h+20)/2,36,0,7);g.stroke();
  const bx=w/2+Math.sin(tt*.7)*160,by=(h+20)/2+Math.sin(tt*1.1)*70;for(let i=0;i<10;i++){const a=i*1.7;g.fillStyle=i<5?'#e02030':'#f4f4f4';g.beginPath();g.arc(bx+Math.cos(a+tt*.5)*(60+i*12)*.8,by+Math.sin(a*1.3+tt*.4)*55,7,0,7);g.fill()}
  g.fillStyle='#fff';g.beginPath();g.arc(bx,by,5,0,7);g.fill();g.fillStyle='rgba(0,0,0,.7)';g.fillRect(0,0,w,34);g.fillStyle='#fff';g.font=`700 22px ${SANS}`;g.textAlign='left';g.textBaseline='middle';g.fillText('대한민국  1 : 0',14,18);g.textAlign='right';g.fillText(`후반 ${String(20+Math.floor(tt/10)%25).padStart(2,'0')}:${String(Math.floor(tt*3)%60).padStart(2,'0')}`,w-14,18);
  if(cheer&&Math.floor(tt*1.2)%4<2){g.fillStyle='rgba(200,20,40,.82)';g.fillRect(0,h-64,w,64);g.fillStyle='#fff';g.font=`800 44px ${SANS}`;g.textAlign='center';g.fillText('대~한민국!',w/2,h-32)}t.needsUpdate=true}
function fireworks(W){const N=900;const pos=new Float32Array(N*3),col=new Float32Array(N*3);const gm=new THREE.BufferGeometry();gm.setAttribute('position',new THREE.BufferAttribute(pos,3));gm.setAttribute('color',new THREE.BufferAttribute(col,3));
  const pts=new THREE.Points(gm,new THREE.PointsMaterial({size:.5,vertexColors:true,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,map:haloTex,fog:false}));pts.frustumCulled=false;P.add(pts);
  const bursts=[];const vel=new Float32Array(N*3),life=new Float32Array(N);let next=0;
  return{burst(x,y,z,c){const C=new THREE.Color(c);for(let k=0;k<150;k++){const i=next;next=(next+1)%N;const a=Math.random()*6.28,b=Math.acos(2*Math.random()-1),s=6+Math.random()*3;pos[i*3]=x;pos[i*3+1]=y;pos[i*3+2]=z;vel[i*3]=Math.sin(b)*Math.cos(a)*s;vel[i*3+1]=Math.cos(b)*s;vel[i*3+2]=Math.sin(b)*Math.sin(a)*s;life[i]=2.2;col[i*3]=C.r;col[i*3+1]=C.g;col[i*3+2]=C.b}},
    tick(dt){for(let i=0;i<N;i++){if(life[i]<=0){pos[i*3+1]=-999;continue}life[i]-=dt;vel[i*3+1]-=dt*4;for(let k=0;k<3;k++){vel[i*3+k]*=1-dt*.9;pos[i*3+k]+=vel[i*3+k]*dt}const f=Math.max(0,life[i]/2.2);col[i*3]*=.995;col[i*3+1]*=.995;col[i*3+2]*=.995;if(f<.02){col[i*3]=col[i*3+1]=col[i*3+2]=0}}gm.attributes.position.needsUpdate=gm.attributes.color.needsUpdate=true}}}
function neonSign(x,y,z,ry,text,col,h,vert){return sign(text,x,y,z,ry,h||1,{bg:'#0a0a12',fg:col,glow:col,neon:true,vert,fs:vert?70:90,border:col})}
function buildY00(W){W_cur=W;
  eraBase(W,{env:{bg:0x0a0c1c,fog:[50,160],hemi:[0x4a5a98,0x1a1a2a,.34],sun:[0x8aa0d8,.25,[20,30,10]],fill:[0xff6a8a,.2,[-20,8,20]],exp:1.05},
    sky:{top:0x05060f,hor:0x1a1c3a,bot:0x0a0a14,fog:[50,160],sun:[.3,.6,-.4],sunCol:0x000000},noShadow:true,door:[0,34],cam:{t:[0,1.6,34]}});
  skylineRing(W,{col:'#0c1020',lit:.35,neon:true,min:40,max:150,r:170,h:90});
  {const st=new THREE.BufferGeometry(),n=300,p=new Float32Array(n*3);for(let i=0;i<n;i++){const a=rnd()*6.28,b=.25+rnd()*1.1;p[i*3]=Math.cos(a)*Math.cos(b)*280;p[i*3+1]=Math.sin(b)*280;p[i*3+2]=Math.sin(a)*Math.cos(b)*280}st.setAttribute('position',new THREE.BufferAttribute(p,3));const sp=new THREE.Points(st,new THREE.PointsMaterial({color:0xc8d0ff,size:1.2,sizeAttenuation:false,fog:false}));P.add(sp)}
  ground(-80,-70,80,70,'asphalt',6);ground(-24,-34,24,-6,'paving',4,.012);ground(-12,-6,-6,40,'paving',3,.011);ground(6,-6,12,40,'paving',3,.011);
  for(let z=-4;z<40;z+=4)mesh(box(.15,.02,2),mat(0xf0e0a0),0,.02,z);
  /* big screen building */
  {const g=bld(W,0,-40,34,10,26,0,{fac:{wall:'#2a3040',style:'tile',floors:7,cols:10,lit:.5,frame:'#5a6070',glass:'#1a2a3a'},roof:'parapet',topCol:0x1a1a1a});
   W.scr=bigScreenTex();mesh(box(21,12.4,.4),mat(0x111111),0,14,-34.8);const sc=mesh(new THREE.PlaneGeometry(20,11),new THREE.MeshBasicMaterial({map:W.scr,toneMapped:false}),0,14,-34.55);
   const l=new THREE.PointLight(0x7ab0ff,2.2,40);l.position.set(0,12,-30);P.add(l);halo(0,14,-34.4,34,0x6a9aff,.18)}
  W.crowd=crowd(W,-18,-30,18,-10,170);
  for(let i=0;i<6;i++)npc(W,{x:-10+i*4+rnd(),z:-8+rnd()*2,top:0xd81c2a,hat:'horns',cheer:true,face:0});
  /* towers with neon */
  const T=[[-15,30,'노래연습장','#ff4ad0',22],[-15,19,'PC방','#4af0ff',16],[-15,8,'호프','#ffd040',20],[-15,-2,'찜질방','#ff8a3a',14],[15,30,'24시 편의점','#7aff6a',12],[15,19,'휴대폰','#4a9aff',18],[15,8,'닭갈비','#ff5a5a',15],[15,-2,'DVD방','#c06aff',24],[-31,10,'만화카페','#ffd040',13],[31,12,'노래방','#ff4ad0',17]];
  T.forEach(([x,z,n,c,h],i)=>{const ry=x<0?Math.PI/2:-Math.PI/2;bld(W,x,z,8,8,h,ry,{fac:{wall:pick(['#3a3a4a','#4a4a5a','#2a3040','#4a4048']),style:'tile',frame:'#6a6a7a',glass:'#1a2030',lit:.6,winW:1.5},shop:true,shopCol:'#2a2a30',roof:'parapet',topCol:0x2a2a2a});
    const fx=x<0?x+4.05:x-4.05;neonSign(fx,4.2,z,ry,n,c,1.1);if(i%2===0){const v=neonSign(fx+(x<0?.5:-.5),h*.6,z+3.2,ry+Math.PI/2*(x<0?-1:1),n,c,Math.min(6,h*.4),true)}halo(fx+(x<0?1:-1),4.2,z,6,new THREE.Color(c).getHex(),.35)});
  [[-24,-20],[24,-20],[-24,22],[24,22],[-38,-10],[38,-10]].forEach(([x,z],i)=>bld(W,x,z,10,10,18+i*3,x<0?Math.PI/2:-Math.PI/2,{fac:{wall:'#2a3040',style:'tile',lit:.55,frame:'#5a6070',glass:'#1a2030'},roof:'parapet',topCol:0x1a1a1a}));
  /* convenience store terrace */
  staffAt(W,10.4,30,Math.PI/2,{top:0x3a8a4a,hair:0x2b1f18,apron:0xf4f4f4});
  [[8,24],[8,35.5],[7.6,20.5]].forEach(([x,z])=>{mesh(cyl(.45,.45,.05,16),mat(0xf4f4f4),x,.75,z);mesh(cyl(.05,.05,.75,8),mat(0xd0d0d0),x,.37,z);mesh(cyl(.04,.04,2.3,8),mat(0xd0d0d0),x,1.15,z);
    const um=mesh(new THREE.ConeGeometry(1.5,.6,8,1,true),new THREE.MeshStandardMaterial({color:0x3aa85a,side:THREE.DoubleSide,roughness:.7}),x,2.3,z);W.obs.push([x-.45,z-.45,x+.45,z+.45]);
    [-.8,.8].forEach(dz=>{mesh(box(.4,.45,.4),mat(0x2a6aa0,.5),x,.22,z+dz);addSeat(W,{x,z:z+dz,face:dz<0?Math.PI:0,hipsY:.55,top:.78,reach:.8,items:'none',route:[[x-1.4,z+dz],[x,z+dz]]})})});
  /* plaza steps facing the screen */
  for(let r=0;r<3;r++)mesh(box(16,.4*(r+1),1),mat(0x8a8680),0,.2*(r+1),-3+r);W.obs.push([-8,-3.5,8,-.5]);for(let r=0;r<3;r++)[-6,-2,2,6].forEach(x=>{const sx=x+(r===1?.0:0),sz=-3.2+r;addSeat(W,{x:sx,z:sz,face:0,hipsY:.4*(r+1)+.48,top:0,reach:0,items:'none',route:[[sx,-4.8],[sx,sz]]})});sign('응원 계단',9,2.1,-3.6,0,.42,{bg:'#0a0a12',fg:'#ff4a6a',glow:'#ff4a6a',neon:true,border:'#ff4a6a'});mesh(cyl(.06,.06,2.2,8),mat(0x5a5a6a),9,1.1,-3.55);for(let k=0;k<3;k++)npc(W,{x:-4+k*4,z:-2.2+k%2,face:0,top:0xd81c2a,hat:'horns',sit:true,sitY:.4*(k%2+1)+.48});
  for(let z=36;z>-6;z-=8){streetLamp(W,-6.4,z,'led',Math.PI/2);streetLamp(W,6.4,z-4,'led',-Math.PI/2)}
  [[-10,0],[10,0],[-10,16],[10,16]].forEach(([x,z])=>{const l=new THREE.PointLight(pick([0xff4ad0,0x4af0ff,0xffd040]),.8,14);l.position.set(x,4,z);P.add(l)});
  const loop=[[-2.5,46],[-2.5,2],[2.5,2],[2.5,46]];for(let i=0;i<4;i++)mover(W,carBox(pick([0xf0a020,0xd8d8d8,0x2a2a2a]),{lights:true,taxi:i%2?'개인택시':'TAXI'}),loop,3.5+rnd(),{off:i*25,stops:[[-2.5,8,'전광판 앞'],[2.5,38,'골목 입구']],dwell:6,ride:{name:'택시',seat:[-.3,.05,.35],eye:[-.2,1.15,.35],pov:true,look:Math.PI/2,r:3.6,hello:'택시에 탔어요. 정류장에 서면 E로 내려요'}});
  const side=[[-8.4,38],[-8.4,-4],[-7.4,-4],[-7.4,38]],side2=[[8.4,-4],[8.4,38],[7.4,38],[7.4,-4]];
  for(let i=0;i<5;i++)npc(W,{x:0,z:0,top:i%2?0xd81c2a:pick([0x2a2a3a,0xe8e8e8,0x5a7aa8]),hat:i%2?'horns':null,pants:pick([0x2a3a6a,0x1a1a1a]),path:i%2?side:side2,speed:1+rnd()*.3});
  const fw=fireworks(W);W.fx.push({fn:(dt)=>fw.tick(dt)});W.cheering=true;let lastB=0,tvT=0;
  W.tick=(dt,t,now)=>{W.crowd(t);tvT+=dt;if(tvT>.12){tvT=0;drawScreen(W.scr,t,true)}const ph=now%120;if(ph<25&&now-lastB>.55){lastB=now;const c=pick([0xff4a6a,0xffd040,0x6ad0ff,0xa0ff7a,0xff8a3a,0xffffff]);fw.burst((Math.random()-.5)*40,22+Math.random()*10,-40-Math.random()*20,c);if(Math.random()<.5)eraSfx('boom',new THREE.Vector3(0,20,-45))}};
  W.pill=now=>{const ph=now%120;return ph<25?'불꽃놀이 중!':'거리 응원 중 · 불꽃놀이까지 '+cd(120-ph)};W.pillOn=now=>now%120<25;
}
function extY00(W){W.bounds=[-46,-36,64,46];
  /* Han-river park view (east) */
  bank(46,-60,50,70,0x3a4a3a);river(W,50,-60,90,70,{deep:0x050a18,shallow:0x0a1830,sky:0x1a2040,hor:0x2a2a50,sunCol:0x000000,rip:.18,spec:.2});W.obs.pop();W.obs.push([50,-60,90,70]);
  {const g=grp(70,0,0);mesh(box(40,.8,6),mat(0x3a3e48),0,6,0,g);for(let i=-3;i<=3;i++){mesh(box(1.2,6,3),mat(0x3a3e48),i*8,3,0,g);const a=mesh(new THREE.TorusGeometry(3.6,.18,6,24,Math.PI),new THREE.MeshBasicMaterial({color:pick([0xff4ad0,0x4af0ff,0xffd040,0x7aff6a]),toneMapped:false}),i*8+4,6.4,3.1,g)}
   for(let i=-19;i<=19;i+=2)halo(70+i,7,3.4,1.2,pick([0xffd040,0x4af0ff,0xff7ad0]),.8)}
  for(let z=-30;z<40;z+=10){bench(W,45,z,-Math.PI/2,{n:2,leg:0x6a7078});streetLamp(W,44.5,z+5,'led',-Math.PI/2)}
  ground(36,-36,46,46,'paving',3,.011);for(let i=0;i<4;i++)npc(W,{x:0,z:0,top:i%2?0xd81c2a:0x2a2a3a,hat:i%2?'horns':null,path:[[47.5,-30],[47.5,40],[48.5,40],[48.5,-30]],speed:.9+rnd()*.3});
  [8,20,32].forEach(z=>tent(W,40.5,z,-Math.PI/2,pick([0xe07020,0xd0402a])));}
/* 1단계: 동네의 하루 (사 먹기, 놀이, 추억 쪽지, 동네 사람들 대사, 장수 소리, 틀어 두기 시간대·날씨) */
const LIFE_Y00={tod:'night',tods:['night','dusk'],weather:['clear','clear','rain'],
  lines:['오늘 밤은 다 같이 소리 높여 보자!','편의점에서 컵라면 먹고 가자.','택시 잡기 힘들겠는데.','막차 끊기기 전에 가야 해.','폴더폰 배터리 한 칸 남았어.','불꽃놀이 언제 해요?','내일 출근인데… 그래도 오늘은 즐기자.'],
  peddlers:[],
  snacks:[{x:-7.6,z:16.5,ry:1.5707963267948966,name:'어묵꼬치',price:'1,000원',k:'eomuk',stall:'cart',col:0xc83a2a,awn:0xf0c040,say:'어묵 하나요, 국물도 주세요!'},{x:7.6,z:12.5,ry:-1.5707963267948966,name:'닭꼬치',price:'1,500원',k:'dakkochi',stall:'table',cloth:0x2a2a2a,signBg:'#1a1a1a',signFg:'#ffd070',say:'닭꼬치 하나요, 매운맛으로!'}],
  memos:[{k:'flip',x:-7.6,z:25,ry:1.5707963267948966,t:'폴더폰',d:'응원하다 찍은 사진은 화질이 거칠었지만, 그날 밤을 담기엔 충분했어요.\n문자 한 통 보내고 답장을 기다리며 몇 번이고 폴더를 열어 봤대요.'},{k:'dcam',x:39.5,z:12,ry:1.5707963267948966,t:'디지털카메라',d:'필름 걱정 없이 마음껏 찍을 수 있다는 게 신기했어요. 찍자마자 작은 화면으로 확인하고 다시 찍었지요.\n집에 와서 컴퓨터로 옮기는 시간이 제일 설렜대요.'}],
  games:[]};
defineEra('y00',{build:buildY00,ext:extY00,life:LIFE_Y00});
