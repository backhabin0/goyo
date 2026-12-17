/* 고요 시간여행 · 엔진과 공통 코드. 시대별 맵은 time/eras/*.js (docs/time-upgrade.md 참고) */
'use strict';
const APP='time';
const TIME_V='20261219';
const $=s=>document.querySelector(s);

/* ================= utils ================= */
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
let rnd=mulberry32(1);
const pick=a=>a[Math.floor(rnd()*a.length)];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const store={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
function fmtDur(sec){const m=Math.floor(sec/60),h=Math.floor(m/60);return h?`${h}시간 ${m%60}분`:`${m}분`}
const ADJ=['조용한','부지런한','졸린','단단한','맑은','느긋한','반짝이는','성실한','차분한','꾸준한','새벽의','따뜻한'];
const NOUN=['연필','형광펜','지우개','노트','책갈피','샤프','포스트잇','문제집','만년필','단어장','물결','고양이'];
const randName=()=>ADJ[Math.floor(Math.random()*ADJ.length)]+' '+NOUN[Math.floor(Math.random()*NOUN.length)];
const TOPS=[0xe0a64a,0x3f5670,0x55704f,0x8a4a45,0x6a4e72,0x3f7270,0xd8cfbd,0x2f3b52];
const HAIRS=[0x1d1714,0x2b1f18,0x3a2a1f,0x141414,0x4a3527,0x5b4030];
const hex=n=>'#'+n.toString(16).padStart(6,'0');
let me=store.get('goyo-me',null);
if(!me||typeof me.name!=='string'){me={name:store.get('goyo-name',null)||randName(),top:TOPS[0],hair:HAIRS[Math.floor(Math.random()*HAIRS.length)]};store.set('goyo-me',me)}

/* ================= three setup ================= */
const canvas=$('#stage');
const renderer=new THREE.WebGLRenderer({canvas,antialias:true});
renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
renderer.outputEncoding=THREE.sRGBEncoding;
renderer.toneMapping=THREE.ACESFilmicToneMapping;
const scene=new THREE.Scene();
scene.background=new THREE.Color(0x0d1217);
scene.fog=new THREE.Fog(0x0d1217,32,62);
const camera=new THREE.PerspectiveCamera(40,1,.1,700);
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const hemi=new THREE.HemisphereLight(0xffffff,0x333333,.6);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xffffff,.4);scene.add(sun);
const fill=new THREE.DirectionalLight(0xffffff,.3);scene.add(fill);
sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-20,right:20,top:20,bottom:-20,near:1,far:110});sun.shadow.bias=-.0005;sun.shadow.normalBias=.03;scene.add(sun.target);
const myLight=new THREE.PointLight(0xffc98a,0,4.2);scene.add(myLight);
/* ================= 성능: 정적 병합 · 아바타 인스턴싱 · 화질 자동 조절 =================
   보이는 모습은 그대로 두고 드로우콜만 줄여요.
   - 정적 병합: 맵(W.group)과 탈것(mover) 안에서 움직이지 않는 메시를 재질별로 한 덩어리로 합쳐요.
     텍스처 없는 재질은 색만 다르면 정점 색으로 구워서 한 재질로 합쳐요(셰이더 계산은 예전과 같아요).
   - 원래 메시는 "고스트"로 남아요. 렌더링 레이어만 31번으로 옮겨 그려지지 않을 뿐, 클릭(raycast)·좌석·
     상호작용 코드에서는 예전 그대로 보여요. 매 프레임 고스트를 살펴서 움직이거나, 보이기/숨기기가 바뀌거나,
     재질·지오메트리가 바뀌면 그 메시만 덩어리에서 빼고 원래대로 그려요. 그래서 시대 코드를 몰라도 안전해요.
   - 아바타 인스턴싱: 사람(플레이어·NPC·직원·다른 사람) 몸 부품을 모양·재질별로 InstancedMesh 하나에 모아 그려요.
     부품 메시는 고스트로 남고, 매 프레임 그 위치와 색을 인스턴스에 복사해요(애니메이션·옷 색 바꾸기 그대로 동작).
   - ?nomerge=1 로 열면 병합과 인스턴싱을 끄고 예전 방식으로 그려요(비교용). */
const GHOST_MASK=1<<31;
/* 밤 불빛(lights.js)이 시대를 지을 때 쓰는 설정: 밤에만 켜지는 창문·간판 색과 밝기 */
let LIGHT_BUILD=null;
const PERF={merge:!/[?&]nomerge=1\b/.test(location.search),
  mobile:matchMedia('(pointer:coarse)').matches||/Android|iPhone|iPad|Mobile/i.test(navigator.userAgent)};
PERF.inst=PERF.merge;
const _pm=new THREE.Matrix4(),_pinv=new THREE.Matrix4(),_pn=new THREE.Matrix3(),_pc=new THREE.Color();
function ghost(o){if(o.userData.ghostMask===undefined)o.userData.ghostMask=o.layers.mask;o.layers.mask=GHOST_MASK}
function unghost(o){if(o.userData.ghostMask!==undefined){o.layers.mask=o.userData.ghostMask;delete o.userData.ghostMask}}
const SIG_KEYS=['type','roughness','metalness','side','flatShading','transparent','opacity','alphaTest','depthTest','depthWrite','fog','toneMapped','wireframe',
  'polygonOffset','polygonOffsetFactor','polygonOffsetUnits','emissiveIntensity','blending','colorWrite','dithering','shininess','reflectivity','envMapIntensity','visible','vertexColors'];
const TEX_KEYS=['map','emissiveMap','normalMap','roughnessMap','metalnessMap','alphaMap','aoMap','lightMap','bumpMap','envMap','specularMap','displacementMap'];
/* 색(color)을 뺀 재질 성질. 같으면 정점 색이나 인스턴스 색으로 합칠 수 있어요. */
function matSig(m){let s='';for(const k of SIG_KEYS){const v=m[k];if(v!==undefined)s+=v+';'}
  if(m.emissive)s+='e'+m.emissive.r+','+m.emissive.g+','+m.emissive.b+';';if(m.specular)s+='s'+m.specular.getHex()+';';
  for(const k of TEX_KEYS)if(m[k])s+=k+m[k].uuid+';';if(m.userData.lc)s+='L'+m.userData.lc+(m.userData.nightI||0)+';';return s}
function matState(m){return m.color?m.color.r+','+m.color.g+','+m.color.b+'|'+matSig(m):matSig(m)}
const OBC=THREE.Material.prototype.onBeforeCompile,OBR=THREE.Object3D.prototype.onBeforeRender;
function plainMesh(o){
  if(!o.isMesh||o.isInstancedMesh||o.isSkinnedMesh||o.userData.batch||o.userData.dyn||o.onBeforeRender!==OBR)return false;
  const m=o.material;if(!m)return false;if(Array.isArray(m)){if(!o.geometry||!o.geometry.groups.length||!m.every(okMat))return false}else if(!okMat(m))return false;
  const g=o.geometry;if(!g||!g.isBufferGeometry||!g.attributes.position||g.morphAttributes.position||g.drawRange.start!==0||g.drawRange.count!==Infinity)return false;
  return true}
function okMat(m){return !!m&&!m.isShaderMaterial&&!m.transparent&&m.visible&&m.onBeforeCompile===OBC&&!m.aoMap&&!m.lightMap}
/* 색만 다른 재질은 정점 색으로 합쳐요. 텍스처가 있어도 같은 텍스처면 합칠 수 있어요(텍셀 × 재질 색 × 정점 색 = 예전과 같은 값) */
function combinable(m){return !Array.isArray(m)&&!!m.color&&(m.isMeshStandardMaterial||m.isMeshLambertMaterial||m.isMeshBasicMaterial||m.isMeshPhongMaterial)}
const hasTex=m=>TEX_KEYS.some(k=>m[k]);

/* ---- 정적 병합 ---- */
const liveMats=new WeakSet(); // 실행 중에 성질이 바뀐 재질: 정점 색으로 굽지 않고 재질을 같이 써요
function visibleTo(o,root){for(let x=o;x!==root;x=x.parent){if(!x||!x.visible)return false}return true}
function batchKey(it){const o=it.o,m=it.mat;const c=combinable(m)&&!liveMats.has(m);it.comb=c;
  return (c?'C'+matSig(m):'M'+m.uuid+(m.vertexColors&&it.geo.attributes.color?'v':''))+'|'+(o.castShadow?1:0)+(o.receiveShadow?1:0)+'|'+o.renderOrder+'|'+(it.cell||'')}
/* 맵 덩어리는 cell(m) 크기 칸으로 나눠서, 화면·그림자 밖의 칸은 통째로 건너뛰게 해요 */
const CHUNK=+(new URLSearchParams(location.search).get('chunk')||0);
function cellOf(it,size){if(!it.geo.boundingSphere)it.geo.computeBoundingSphere();const c=it.geo.boundingSphere.center,e=it.rel.elements;const x=e[0]*c.x+e[4]*c.y+e[8]*c.z+e[12],z=e[2]*c.x+e[6]*c.y+e[10]*c.z+e[14];return Math.floor(x/size)+','+Math.floor(z/size)}
function batchRoot(W,root,skip,cell){
  root.updateMatrixWorld(true);_pinv.copy(root.matrixWorld).invert();const R={root,map:new Map(),list:[],cell:cell||0};
  const walk=o=>{if(skip.has(o)||!o.visible)return;if(o!==root&&plainMesh(o)){
      const g=o.geometry,rel=new THREE.Matrix4().multiplyMatrices(_pinv,o.matrixWorld);
      /* 여러 재질 메시(건물 정면 등)는 지오메트리 그룹마다 따로 그 재질 덩어리에 넣어요 */
      const parts=Array.isArray(o.material)?g.groups.filter(q=>o.material[q.materialIndex]).map(q=>({mat:o.material[q.materialIndex],range:q})):[{mat:o.material,range:null}];
      if(parts.every(q=>!hasTex(q.mat)||g.attributes.uv))for(const q of parts){const it={o,mat:q.mat,matRef:o.material,range:q.range,geo:g,ver:g.attributes.position.version,rel};if(R.cell)it.cell=cellOf(it,R.cell);addItem(R,it)}}
    for(const c of o.children)walk(c)};
  walk(root);
  for(const b of R.list){if(b.items.length<2&&!b.comb)b.items.length=0}
  R.list=R.list.filter(b=>b.items.length);R.list.forEach(b=>{b.items.forEach(it=>ghost(it.o));buildBatch(b)});
  R.mats=new Map();R.list.forEach(b=>{if(b.comb)b.items.forEach(it=>{if(!R.mats.has(it.mat))R.mats.set(it.mat,matState(it.mat))})});
  W.batchRoots.push(R);return R}
function addItem(R,it){const k=batchKey(it);let b=R.map.get(k);
  if(!b){const o=it.o;b={key:k,comb:it.comb,items:[],mesh:null,cast:o.castShadow,recv:o.receiveShadow,ro:o.renderOrder,mat:it.comb?null:it.mat};R.map.set(k,b);R.list.push(b)}
  b.items.push(it);return b}
function buildBatch(b){PERF.rebuilds=(PERF.rebuilds||0)+1;
  let nv=0,ni=0;for(const it of b.items){const g=it.geo,c=g.attributes.position.count;nv+=c;ni+=it.range?Math.min(it.range.count,(g.index?g.index.count:c)-it.range.start):g.index?g.index.count:c}
  if(b.mesh){b.mesh.parent&&b.mesh.parent.remove(b.mesh);b.mesh.geometry.dispose()}
  if(!nv){b.mesh=null;return}
  const first=b.items[0].o;const m0=b.items[0].mat;const uvOn=hasTex(m0)&&!!first.geometry.attributes.uv,colOn=b.comb||(m0.vertexColors&&!!first.geometry.attributes.color);
  const pos=new Float32Array(nv*3),nor=new Float32Array(nv*3),uv=uvOn?new Float32Array(nv*2):null,col=colOn?new Float32Array(nv*3):null,idx=nv>65535?new Uint32Array(ni):new Uint16Array(ni);
  let vo=0,io=0;
  for(const it of b.items){const g=it.geo;if(!g.attributes.normal)g.computeVertexNormals();
    const P=g.attributes.position,N=g.attributes.normal,U=g.attributes.uv,C=g.attributes.color,n=P.count,e=it.rel.elements;_pn.getNormalMatrix(it.rel);const q=_pn.elements;
    const mc=it.mat.color,useC=colOn&&C&&it.mat.vertexColors;
    for(let i=0;i<n;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i),j=(vo+i)*3;
      pos[j]=e[0]*x+e[4]*y+e[8]*z+e[12];pos[j+1]=e[1]*x+e[5]*y+e[9]*z+e[13];pos[j+2]=e[2]*x+e[6]*y+e[10]*z+e[14];
      const a=N.getX(i),bb=N.getY(i),c=N.getZ(i);let nx=q[0]*a+q[3]*bb+q[6]*c,ny=q[1]*a+q[4]*bb+q[7]*c,nz=q[2]*a+q[5]*bb+q[8]*c;const l=Math.hypot(nx,ny,nz)||1;
      nor[j]=nx/l;nor[j+1]=ny/l;nor[j+2]=nz/l;
      if(uv){uv[(vo+i)*2]=U.getX(i);uv[(vo+i)*2+1]=U.getY(i)}
      if(col){if(b.comb){col[j]=mc.r;col[j+1]=mc.g;col[j+2]=mc.b;if(useC){col[j]*=C.getX(i);col[j+1]*=C.getY(i);col[j+2]*=C.getZ(i)}}else{col[j]=C.getX(i);col[j+1]=C.getY(i);col[j+2]=C.getZ(i)}}}
    const flip=it.rel.determinant()<0,I=g.index;
    const t0=it.range?it.range.start:0,t1=it.range?Math.min(t0+it.range.count,I?I.count:n):(I?I.count:n);
    if(I){for(let t=t0;t<t1;t+=3){const a=I.getX(t)+vo,bb=I.getX(t+1)+vo,c=I.getX(t+2)+vo;idx[io++]=a;if(flip){idx[io++]=c;idx[io++]=bb}else{idx[io++]=bb;idx[io++]=c}}}
    else{for(let t=t0;t<t1;t+=3){idx[io++]=vo+t;if(flip){idx[io++]=vo+t+2;idx[io++]=vo+t+1}else{idx[io++]=vo+t+1;idx[io++]=vo+t+2}}}
    vo+=n}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));geo.setAttribute('normal',new THREE.BufferAttribute(nor,3));
  if(uv)geo.setAttribute('uv',new THREE.BufferAttribute(uv,2));if(col)geo.setAttribute('color',new THREE.BufferAttribute(col,3));
  geo.setIndex(new THREE.BufferAttribute(idx,1));geo.computeBoundingSphere();geo.computeBoundingBox();
  if(b.comb&&!b.mat){b.mat=m0.clone();b.mat.color.setRGB(1,1,1);b.mat.vertexColors=true;b.ownMat=true}
  if(typeof lightBatch==='function')lightBatch(b,geo);
  const mesh=new THREE.Mesh(geo,b.mat);mesh.userData.batch=true;mesh.castShadow=b.cast;mesh.receiveShadow=b.recv;mesh.renderOrder=b.ro;mesh.matrixAutoUpdate=false;
  b.mesh=mesh}
function optimizeWorld(W){W.batchRoots=[];if(!PERF.merge)return;
  /* 시대 코드가 W에 직접 들고 있는 물체(사람, 탈것, 연, 좌석 고리 등)는 움직일 가능성이 높아서 맵 덩어리에서 빼요. 클릭용 W.hits는 빼지 않아요. */
  const skip=new Set(),seen=new Set();
  const scan=(v,d)=>{if(!v||typeof v!=='object'||seen.has(v)||d>5)return;seen.add(v);
    if(v.isObject3D){if(v!==W.group)skip.add(v);return}if(v.isMaterial||v.isTexture||v.isBufferGeometry||v.isVector3||v instanceof Element)return;
    if(Array.isArray(v)){for(const x of v)scan(x,d+1);return}for(const k in v){if(k==='hits'||k==='group'||k==='batchRoots')continue;scan(v[k],d+1)}};
  scan(W,0);
  W.group.traverse(o=>{if(POOL.roots.has(o))skip.add(o)});
  const movers=(W.movers||[]).map(m=>m.g);
  const doRoot=(root,sk,cell)=>{const R=batchRoot(W,root,sk,cell);R.list.forEach(b=>{if(b.mesh)root.add(b.mesh)});R.rootObj=root};
  doRoot(W.group,skip,CHUNK>0?CHUNK:(W.chunk||0));
  /* 시대가 따로 움직이는 무리(돛단배, 물레방아 등)를 W.dynRoots에 넣으면 무리마다 한 덩어리로 합쳐요 */
  (W.dynRoots||[]).forEach(g=>{const sk=new Set();W.group.traverse(o=>{if(POOL.roots.has(o))sk.add(o)});doRoot(g,sk)});
  (W.movers||[]).forEach(m=>{const sk=new Set(m.wheels);W.group.traverse(o=>{if(POOL.roots.has(o))sk.add(o)});doRoot(m.g,sk)});
}
function disposeBatches(W){if(!W||!W.batchRoots)return;W.batchRoots.forEach(R=>R.list.forEach(b=>{if(b.mesh){b.mesh.geometry.dispose();b.mesh.parent&&b.mesh.parent.remove(b.mesh)}if(b.ownMat)b.mat.dispose()}));W.batchRoots=[]}
function batchTick(){const W=world;if(!W||!W.batchRoots)return;
  for(const R of W.batchRoots){const root=R.rootObj;if(!root)continue;_pinv.copy(root.matrixWorld).invert();const dirty=new Set();const moved=[];
    /* 재질 성질이 바뀌었으면(밤에 창문 켜기 등) 그 재질은 정점 색으로 굽지 않고 재질을 같이 쓰는 덩어리로 옮겨요 */
    for(const [m,st] of R.mats){if(matState(m)!==st){R.mats.delete(m);liveMats.add(m);
      for(const b of R.list){if(!b.comb)continue;let hit=false;b.items=b.items.filter(it=>{if(it.mat===m){moved.push(it);hit=true;return false}return true});if(hit)dirty.add(b)}}}
    for(const b of R.list){let bad=false;for(const it of b.items){const o=it.o;let drop=o.material!==it.matRef||o.geometry!==it.geo||it.geo.attributes.position.version!==it.ver||!visibleTo(o,root);
        if(!drop){_pm.multiplyMatrices(_pinv,o.matrixWorld);const a=_pm.elements,c=it.rel.elements;for(let i=0;i<16;i++){if(Math.abs(a[i]-c[i])>1e-5){drop=true;break}}}
        if(drop){it.drop=true;bad=true}}
      if(bad){b.items=b.items.filter(it=>{if(!it.drop)return true;unghost(it.o);it.o.userData.dyn=true;return false});dirty.add(b)}}
    for(const it of moved)dirty.add(addItem(R,it));
    for(const b of dirty){buildBatch(b);if(b.mesh)root.add(b.mesh)}}
}

/* ---- 아바타 인스턴싱 ---- */
const POOL={roots:new Set(),entries:new Map(),n:0};
function poolEligible(o){return plainMesh(o)&&!o.userData.batch&&combinable(o.material)}
const POOL_LOD2=22*22;
function poolEntry(key,o,gg){let e=POOL.entries.get(key);if(e)return e;
  const m=o.material.clone();m.color.setRGB(1,1,1);const cap=32;
  e={key,mat:m,geo:gg||o.geometry,cap,n:0,idle:0,mesh:null,cast:o.castShadow,recv:o.receiveShadow};poolMesh(e,cap);POOL.entries.set(key,e);return e}
function poolMesh(e,cap){const old=e.mesh;const im=new THREE.InstancedMesh(e.geo,e.mat,cap);im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  im.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(cap*3),3);im.instanceColor.setUsage(THREE.DynamicDrawUsage);
  im.frustumCulled=false;im.castShadow=e.cast;im.receiveShadow=e.recv;im.userData.batch=true;im.matrixAutoUpdate=false;im.count=0;
  if(old){scene.remove(old);old.dispose()}scene.add(im);e.mesh=im;e.cap=cap}
function poolTick(){if(!PERF.inst)return;for(const e of POOL.entries.values())e.n=0;const sigs=new Map();
  for(const g of POOL.roots){let top=g,vis=true;while(top.parent){if(!top.visible)vis=false;top=top.parent}
    if(top!==scene){g.traverse(o=>{if(o.userData.pooled){unghost(o);o.userData.pooled=false}});POOL.roots.delete(g);continue}
    const stack=[[g,vis&&g.visible]];
    while(stack.length){const [o,v]=stack.pop();
      if(o.isMesh){const ok=poolEligible(o);
        if(ok&&!o.userData.pooled){ghost(o);o.userData.pooled=true}else if(!ok&&o.userData.pooled){unghost(o);o.userData.pooled=false}
        if(ok&&v){const m=o.material;let s=sigs.get(m);if(s===undefined){s=matSig(m);sigs.set(m,s)}
          /* 멀리 있는 사람의 머리·머리카락은 거친 구로 그려요(삼각형 절약) */
          let gg=o.geometry;if(o.userData.lo){const w=o.matrixWorld.elements,dx=w[12]-camera.position.x,dz=w[14]-camera.position.z;if(dx*dx+dz*dz>POOL_LOD2)gg=o.userData.lo}
          const e=poolEntry(gg.uuid+'|'+s+'|'+(o.castShadow?1:0)+(o.receiveShadow?1:0),o,gg);
          if(e.n>=e.cap)poolMesh(e,e.cap*2);e.mesh.setMatrixAt(e.n,o.matrixWorld);e.mesh.instanceColor.setXYZ(e.n,m.color.r,m.color.g,m.color.b);e.n++}}
      for(const c of o.children)stack.push([c,v&&c.visible])}}
  for(const [k,e] of POOL.entries){e.mesh.count=e.n;e.mesh.visible=e.n>0;if(e.n){e.idle=0;e.mesh.instanceMatrix.needsUpdate=true;e.mesh.instanceColor.needsUpdate=true}
    else if(++e.idle>600){scene.remove(e.mesh);e.mesh.dispose();e.mat.dispose();POOL.entries.delete(k)}}
}
function unpoolAvatar(av){POOL.roots.delete(av.g);av.g.traverse(o=>{if(o.userData.pooled){unghost(o);o.userData.pooled=false}})}

/* ---- 화질 자동 조절 ---- */
/* 휴대폰: 픽셀 비율 1.5 상한, 그림자 지도 1024, 블룸 6방향, MSAA 2. 어디서든 FPS가 계속 낮으면 픽셀 비율을 단계적으로 낮추고, 그래도 낮으면 블룸을 꺼요. */
const QUAL={pr:Math.min(window.devicePixelRatio||1,PERF.mobile?1.5:2),bloomTaps:PERF.mobile?6:12,samples:PERF.mobile?2:4,shadow:PERF.mobile?1024:2048,bloomOff:false,fixed:/[?&]fixedq=1\b/.test(location.search),acc:0,n:0,settle:0,steps:0};
function bloomLoop(n){if(n<=0)return '';const step=(6.2832/n).toFixed(4),per=Math.max(1,n/3|0);
  return `for(int i=0;i<${n};i++){float a=float(i)*${step};vec2 o=vec2(cos(a),sin(a))*px*(7.+float(i/${per})*6.);vec3 s=texture2D(tD,vU+o).rgb;b+=max(s-uThr,0.);}col+=b/${n}.*uBloom*2.2;`}
function qualityTick(now){if(QUAL.fixed)return;const dt=QUAL.last?Math.min(1,(now-QUAL.last)/1000):0;QUAL.last=now;if(document.hidden){QUAL.acc=0;QUAL.n=0;return}QUAL.settle+=dt;if(QUAL.settle<6)return;QUAL.acc+=dt;QUAL.n++;
  if(QUAL.acc<4)return;const fps=QUAL.n/QUAL.acc;QUAL.acc=0;QUAL.n=0;QUAL.fps=fps;
  if(fps<27){if(QUAL.pr>1){QUAL.pr=Math.max(1,QUAL.pr-.25);renderer.setPixelRatio(QUAL.pr);resize();QUAL.steps++;QUAL.settle=3}
    else if(!QUAL.bloomOff&&fxPost.mat){QUAL.bloomOff=true;fxPost.mat.fragmentShader=fxPost.mat.fragmentShader.replace(/for\(int i=0;.*?uBloom\*2\.2;/,'');fxPost.mat.needsUpdate=true;QUAL.steps++;QUAL.settle=3}}}
function perfTick(){scene.updateMatrixWorld();batchTick();poolTick()}
renderer.setPixelRatio(QUAL.pr);sun.shadow.mapSize.set(QUAL.shadow,QUAL.shadow);
function env(o){
  scene.background.set(o.bg);scene.fog.color.set(o.bg);scene.fog.near=o.fog[0];scene.fog.far=o.fog[1];
  hemi.color.set(o.hemi[0]);hemi.groundColor.set(o.hemi[1]);hemi.intensity=o.hemi[2];
  sun.color.set(o.sun[0]);sun.intensity=o.sun[1];sun.position.set(...o.sun[2]);
  fill.color.set(o.fill[0]);fill.intensity=o.fill[1];fill.position.set(...o.fill[2]);
  renderer.toneMappingExposure=o.exp;
}

/* ================= textures ================= */
const redraws=[];
function tex(w,h,draw,redraw){
  const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');
  draw(g,w,h);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=4;
  t.userData={g,w,h,draw};if(redraw)redraws.push(t);return t;
}
function redrawFonts(){redraws.forEach(t=>{const u=t.userData;u.g.clearRect(0,0,u.w,u.h);u.draw(u.g,u.w,u.h);t.needsUpdate=true})}
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(redrawFonts);
const SANS='"IBM Plex Sans KR","Apple SD Gothic Neo","Malgun Gothic",sans-serif',SERIF='"Gowun Batang","Nanum Myeongjo",serif';
function plank(h,s,l,rx,ry){
  const t=tex(1024,1024,(g,w,hh)=>{
    g.fillStyle=`hsl(${h},${s}%,${l-8}%)`;g.fillRect(0,0,w,hh);const rows=16,rh=hh/rows;
    for(let r=0;r<rows;r++){let x=-rnd()*220;while(x<w){const pw=200+rnd()*240;
      g.fillStyle=`hsl(${h-2+rnd()*6},${s-4+rnd()*8}%,${l-3+rnd()*6}%)`;g.fillRect(x+1.5,r*rh+1.5,pw-3,rh-3);
      g.strokeStyle='rgba(20,10,4,.16)';g.lineWidth=1;
      for(let k=0;k<3;k++){g.beginPath();const yy=r*rh+6+rnd()*(rh-12);g.moveTo(x+4,yy);g.bezierCurveTo(x+pw*.3,yy+rnd()*6-3,x+pw*.6,yy+rnd()*6-3,x+pw-4,yy);g.stroke()}
      x+=pw}}
  });t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx||2.2,ry||1.8);return t;
}
const poolTex=tex(256,256,(g,w,h)=>{const gr=g.createRadialGradient(w/2,h*.4,4,w/2,h*.45,w*.55);gr.addColorStop(0,'rgba(255,214,150,.95)');gr.addColorStop(.45,'rgba(255,190,110,.42)');gr.addColorStop(1,'rgba(255,170,90,0)');g.fillStyle=gr;g.fillRect(0,0,w,h)});
const roundPoolTex=tex(256,256,(g,w,h)=>{const gr=g.createRadialGradient(w/2,h/2,4,w/2,h/2,w/2);gr.addColorStop(0,'rgba(255,214,150,.9)');gr.addColorStop(.5,'rgba(255,190,110,.35)');gr.addColorStop(1,'rgba(255,170,90,0)');g.fillStyle=gr;g.fillRect(0,0,w,h)});
const glowTex=tex(64,128,(g,w,h)=>{const gr=g.createLinearGradient(0,h,0,0);gr.addColorStop(0,'rgba(255,205,140,.75)');gr.addColorStop(.6,'rgba(255,190,120,.18)');gr.addColorStop(1,'rgba(255,180,110,0)');g.fillStyle=gr;g.fillRect(0,0,w,h)});
function cityTex(){return tex(512,360,(g,w,h)=>{
  const sky=g.createLinearGradient(0,0,0,h);sky.addColorStop(0,'#081325');sky.addColorStop(1,'#1d3352');g.fillStyle=sky;g.fillRect(0,0,w,h);
  for(let i=0;i<40;i++){g.fillStyle=`rgba(255,255,255,${.2+rnd()*.5})`;g.fillRect(rnd()*w,rnd()*h*.45,1.5,1.5)}
  let x=0;while(x<w){const bw=40+rnd()*70,bh=90+rnd()*170;g.fillStyle='#0a1220';g.fillRect(x,h-bh,bw,bh);
    for(let yy=h-bh+10;yy<h-6;yy+=14)for(let xx=x+6;xx<x+bw-6;xx+=11){if(rnd()<.3){g.fillStyle=rnd()<.7?'rgba(255,206,120,.85)':'rgba(190,220,255,.7)';g.fillRect(xx,yy,5,6)}}x+=bw+4}
  g.strokeStyle='#2b2016';g.lineWidth=10;g.strokeRect(5,5,w-10,h-10);g.beginPath();g.moveTo(w/2,0);g.lineTo(w/2,h);g.moveTo(0,h*.42);g.lineTo(w,h*.42);g.lineWidth=7;g.stroke();
})}
const clockTex=tex(256,256,drawClock);
function drawClock(g,w,h){
  g.clearRect(0,0,w,h);g.fillStyle='#f2ede2';g.beginPath();g.arc(128,128,124,0,7);g.fill();g.strokeStyle='#28302c';g.lineCap='round';
  for(let i=0;i<60;i++){const a=i/60*Math.PI*2,l=i%5?8:18;g.lineWidth=i%5?2:5;g.beginPath();g.moveTo(128+Math.sin(a)*(112-l),128-Math.cos(a)*(112-l));g.lineTo(128+Math.sin(a)*112,128-Math.cos(a)*112);g.stroke()}
  const d=new Date(),m=d.getMinutes()+d.getSeconds()/60,hr=(d.getHours()%12)+m/60;
  const hand=(a,l,wd)=>{g.lineWidth=wd;g.beginPath();g.moveTo(128,128);g.lineTo(128+Math.sin(a)*l,128-Math.cos(a)*l);g.stroke()};
  hand(hr/12*Math.PI*2,62,9);hand(m/60*Math.PI*2,92,6);g.fillStyle='#b5523b';g.beginPath();g.arc(128,128,8,0,7);g.fill();
}
setInterval(()=>{const u=clockTex.userData;drawClock(u.g,u.w,u.h);clockTex.needsUpdate=true},20000);

/* ================= geometry helpers ================= */
const G={};const geo=(k,f)=>G[k]||(G[k]=f());
const box=(w,h,d)=>geo(`b${w},${h},${d}`,()=>new THREE.BoxGeometry(w,h,d));
const cyl=(rt,rb,h,s=16)=>geo(`c${rt},${rb},${h},${s}`,()=>new THREE.CylinderGeometry(rt,rb,h,s));
const sph=(r,a=16,b=12)=>geo(`s${r},${a}`,()=>new THREE.SphereGeometry(r,a,b));
let P=scene;
function mesh(g,m,x,y,z,p){const o=new THREE.Mesh(g,m);o.position.set(x,y,z);(p||P).add(o);return o}
function grp(x,z,ry,p){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry||0;(p||P).add(g);return g}
const std=(c,r=.8,mt=0,em)=>{const m=new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:mt});if(em)m.emissive=new THREE.Color(em);return m};
const basic=c=>new THREE.MeshBasicMaterial({color:c});
const M={
  page:std(0xf4efe3,.9),pencil:std(0xe0b23c,.6),frame:std(0x1e2428,.5,.4),metal:std(0x9aa0a6,.35,.7),
  stripOn:basic(0xfff0d2),stripOff:std(0x4a4f53,.6),
  pool:new THREE.MeshBasicMaterial({map:poolTex,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),
  rpool:new THREE.MeshBasicMaterial({map:roundPoolTex,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,opacity:.8,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),
  glow:new THREE.MeshBasicMaterial({map:glowTex,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,opacity:.75,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),
  ring:new THREE.MeshBasicMaterial({color:0x86c9a4,transparent:true,opacity:.55,depthWrite:false,side:THREE.DoubleSide}),
  hit:new THREE.MeshBasicMaterial({visible:false}),
  skin:std(0xf2cfae,.8),eye:std(0x1b1b1d,.4),pants:std(0x2a2f38,.9),shoe:std(0x18191b,.7),
  laptop:std(0x8d939a,.35,.6),screen:basic(0xcfe0f2),
};
const BOOKS=[0x7a4b3a,0x3e5c6e,0xc9a24a,0x55704f,0x8a3f4b,0xe8e1d0,0x2f3b52,0x9b6a8f].map(c=>std(c,.85));
function wallPlane(w,h,m,x,y,z,ry){const p=mesh(new THREE.PlaneGeometry(w,h),m,x,y,z);p.rotation.y=ry;return p}
function buildRoom(o){
  const f=mesh(geo('floor',()=>new THREE.PlaneGeometry(26,22)),o.floor,0,0,0);f.rotation.x=-Math.PI/2;
  wallPlane(26,5,o.front||o.wall,0,2.5,-10,0);wallPlane(22,5,o.wall,-13,2.5,0,Math.PI/2);wallPlane(22,5,o.wall,13,2.5,0,-Math.PI/2);
  if(o.wain){const h=o.wainH||1.15;if(!o.noFrontWain)wallPlane(26,h,o.wain,0,h/2,-9.98,0);wallPlane(22,h,o.wain,-12.98,h/2,0,Math.PI/2);wallPlane(22,h,o.wain,12.98,h/2,0,-Math.PI/2)}
}
function plant(x,z,s,c){mesh(cyl(.42*s,.32*s,.7*s,20),std(0x8c5a3c,.8),x,.35*s,z);[[0,1.1,0,.6],[.25,1.45,.1,.45],[-.2,1.5,-.1,.42],[.05,1.8,0,.32]].forEach(([dx,y,dz,r])=>{const m=mesh(sph(r*s),std(c||0x4f7a52,.9),x+dx*s,y*s,z+dz*s);m.scale.y=1.15})}
function makeItems(kind){
  const g=new THREE.Group();if(kind==='none')return g;
  if(kind==='laptop'){
    mesh(box(.62,.025,.44),M.laptop,0,.012,0,g);
    const pv=new THREE.Group();pv.position.set(0,.025,-.21);pv.rotation.x=-.25;g.add(pv);
    mesh(box(.62,.42,.02),M.laptop,0,.21,0,pv);const s=mesh(geo('scr',()=>new THREE.PlaneGeometry(.56,.36)),M.screen,0,.21,.011,pv);
    mesh(cyl(.07,.06,.16,14),std(pick([0xe9e3d6,0x4c6b7a,0xb5523b,0x2c2c2c]),.6),.5,.08,.08,g);
  }else{
    const pL=mesh(box(.44,.025,.58),M.page,-.22,.012,0,g);pL.rotation.z=.07;
    const pR=mesh(box(.44,.025,.58),M.page,.22,.012,0,g);pR.rotation.z=-.07;
    mesh(box(.92,.012,.6),pick(BOOKS),0,-.002,0,g);
    const pen=mesh(cyl(.013,.013,.34,6),M.pencil,.62,.02,.05,g);pen.rotation.z=Math.PI/2;pen.rotation.y=.5;
    if(kind==='bookcup'||rnd()<.35)mesh(cyl(.08,.07,.18,14),std(pick([0xe9e3d6,0x4c6b7a,0xb5523b]),.6),-.66,.09,-.12,g);
  }
  return g;
}
function addSeat(W,o){
  const s={id:W.seats.length+1,x:o.x,z:o.z,face:o.face||0,hipsY:o.hipsY||.62,top:o.top||1.04,route:o.route,onSit:o.onSit,onLeave:o.onLeave,occ:null,lit:false};
  const fx=-Math.sin(s.face),fz=-Math.cos(s.face),reach=o.reach||.66;s.reach=reach;
  s.ring=mesh(geo('ring',()=>new THREE.RingGeometry(.58,.68,48)),M.ring.clone(),s.x,.015,s.z);s.ring.rotation.x=-Math.PI/2;
  s.hit=mesh(box(1.4,2.2,1.4),M.hit,s.x+fx*.45,1.1,s.z+fz*.45);s.hit.userData.seat=s;W.hits.push(s.hit);
  s.items=makeItems(o.items||'book');s.items.position.set(s.x+fx*reach,s.top,s.z+fz*reach);s.items.rotation.y=s.face;s.items.visible=false;P.add(s.items);
  W.seats.push(s);return s;
}

/* ================= scenery: sky, clouds, ridges, water, trees, rocks, grass ================= */
const waterMats=[];let skyDome=null;const sunDir=new THREE.Vector3(0,1,0);
function skyAndFog(W,o){
  scene.background.set(o.hor);scene.fog.color.set(o.fogCol||o.hor);scene.fog.near=o.fog[0];scene.fog.far=o.fog[1];
  sunDir.set(...o.sun).normalize();
  const m=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,
    uniforms:{uTop:{value:new THREE.Color(o.top)},uHor:{value:new THREE.Color(o.hor)},uBot:{value:new THREE.Color(o.bot||o.hor)},uSun:{value:sunDir.clone()},uSunCol:{value:new THREE.Color(o.sunCol||0xfff2d8)},uSize:{value:o.sunSize||900}},
    vertexShader:'varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
    fragmentShader:'uniform vec3 uTop;uniform vec3 uHor;uniform vec3 uBot;uniform vec3 uSun;uniform vec3 uSunCol;uniform float uSize;varying vec3 vP;'+
      'void main(){vec3 d=normalize(vP);float h=d.y;vec3 c=h>0.0?mix(uHor,uTop,pow(h,0.5)):mix(uHor,uBot,pow(-h,0.6));'+
      'float s=max(dot(d,uSun),0.0);c+=uSunCol*(pow(s,uSize)*1.4+pow(s,uSize*0.02)*0.22+pow(s,4.0)*0.06);gl_FragColor=vec4(c,1.0);}'});
  skyDome=new THREE.Mesh(new THREE.SphereGeometry(320,48,24),m);skyDome.renderOrder=-10;skyDome.frustumCulled=false;P.add(skyDome);
}
const cloudTex=tex(256,128,(g,w,h)=>{for(let i=0;i<34;i++){const x=40+rnd()*176,y=60+(rnd()-.5)*40,r=14+rnd()*30;const gr=g.createRadialGradient(x,y,1,x,y,r);gr.addColorStop(0,'rgba(255,255,255,.55)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.beginPath();g.arc(x,y,r,0,7);g.fill()}});
function clouds(W,n,tint,hMin,hMax,op){
  W.clouds=[];for(let i=0;i<n;i++){const a=rnd()*Math.PI*2,r=150+rnd()*110;
    const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:cloudTex,color:tint,transparent:true,opacity:op||.85,depthWrite:false,fog:false}));
    const s=40+rnd()*50;sp.scale.set(s,s*.42,1);sp.position.set(Math.cos(a)*r,(hMin||35)+rnd()*((hMax||80)-(hMin||35)),Math.sin(a)*r);sp.userData={a,r,sp:(rnd()*.5+.3)*.004};P.add(sp);W.clouds.push(sp)}
}
function ridges(layers){
  layers.forEach(([R,base,amp,col,seed,island])=>{
    const gm=new THREE.CylinderGeometry(R,R,1,360,1,true),pa=gm.attributes.position,r=mulberry32(seed),ph=[r()*6,r()*6,r()*6,r()*6,r()*6];
    for(let i=0;i<pa.count;i++){const x=pa.getX(i),z=pa.getZ(i),y=pa.getY(i),a=Math.atan2(z,x);
      let n=Math.sin(a*3+ph[0])*.45+Math.sin(a*7+ph[1])*.27+Math.sin(a*13+ph[2])*.15+Math.sin(a*29+ph[3])*.08+Math.sin(a*61+ph[4])*.04;
      const top=island?base+amp*Math.max(0,n-.35)*2.4:base+amp*(.55+.45*n);pa.setY(i,y>0?top:base-60)}
    P.add(new THREE.Mesh(gm,new THREE.MeshBasicMaterial({color:col,side:THREE.DoubleSide,fog:false})));
  });
}
function waterMat(o){
  const u={uTime:{value:0},uDeep:{value:new THREE.Color(o.deep)},uShallow:{value:new THREE.Color(o.shallow)},uSky:{value:new THREE.Color(o.sky)},uHor:{value:new THREE.Color(o.hor)},
    uSun:{value:sunDir.clone()},uSunCol:{value:new THREE.Color(o.sunCol||0xfff4e0)},uFog:{value:scene.fog.color.clone()},uFogN:{value:scene.fog.near},uFogF:{value:scene.fog.far},
    uWave:{value:o.wave?1:0},uRip:{value:o.rip||1},uFlow:{value:new THREE.Vector2(...(o.flow||[0,0]))},uSpec:{value:o.spec==null?1:o.spec}};
  const m=new THREE.ShaderMaterial({uniforms:u,
    vertexShader:'uniform float uTime;uniform float uWave;varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.0);'+
      'if(uWave>0.5){w.y=-1.05+sin(w.x*0.18+uTime*1.1)*0.18+sin(w.z*0.23+uTime*0.8)*0.14+sin((w.x+w.z)*0.41+uTime*1.7)*0.05;}vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader:'uniform float uTime;uniform vec3 uDeep;uniform vec3 uShallow;uniform vec3 uSky;uniform vec3 uHor;uniform vec3 uSun;uniform vec3 uSunCol;uniform vec3 uFog;'+
      'uniform float uFogN;uniform float uFogF;uniform float uWave;uniform float uRip;uniform vec2 uFlow;uniform float uSpec;varying vec3 vW;'+
      'float hh(vec2 p){float t=uTime;p-=uFlow*t;return sin(p.x*1.7+t*1.3)*0.5+sin(p.y*2.3-t*1.1)*0.4+sin((p.x+p.y)*3.1+t*1.9)*0.25+sin((p.x*0.7-p.y*1.3)*5.3-t*2.3)*0.13+sin((p.x*1.9+p.y*0.6)*8.1+t*3.1)*0.06;}'+
      'void main(){vec2 p=vW.xz*uRip;float e=0.04;float hx=(hh(p+vec2(e,0.0))-hh(p-vec2(e,0.0)))/(2.0*e);float hz=(hh(p+vec2(0.0,e))-hh(p-vec2(0.0,e)))/(2.0*e);'+
      'vec3 n=normalize(vec3(-hx*0.07,1.0,-hz*0.07));'+
      'if(uWave>0.5){float t=uTime;float dx=cos(vW.x*0.18+t*1.1)*0.0324+cos((vW.x+vW.z)*0.41+t*1.7)*0.0205;float dz=cos(vW.z*0.23+t*0.8)*0.0322+cos((vW.x+vW.z)*0.41+t*1.7)*0.0205;n=normalize(n+vec3(-dx,0.0,-dz)*2.0);}'+
      'vec3 v=normalize(cameraPosition-vW);float fr=0.03+0.97*pow(1.0-max(dot(n,v),0.0),4.0);vec3 r=reflect(-v,n);'+
      'vec3 sky=mix(uHor,uSky,clamp(r.y*1.4,0.0,1.0));vec3 base=mix(uDeep,uShallow,clamp(0.35+hh(p*0.35)*0.12,0.0,1.0));'+
      'vec3 col=mix(base,sky,clamp(fr*1.15,0.0,0.92));float sd=max(dot(r,uSun),0.0);col+=uSunCol*(pow(sd,260.0)*2.6+pow(sd,24.0)*0.14)*uSpec;'+
      'float d=length(cameraPosition-vW);col=mix(col,uFog,smoothstep(uFogN,uFogF,d));gl_FragColor=vec4(col,1.0);}'});
  waterMats.push(m);return m;
}
function waterShaderPlane(W,w,d,x,z,y,o,seg){
  const gm=new THREE.PlaneGeometry(w,d,seg||1,seg||1);gm.rotateX(-Math.PI/2);
  const m=mesh(gm,waterMat(o),x,y,z);m.userData.noShadow=true;W.water={mesh:m,y,waves:!!o.wave};return m;
}
const bark=std(0x4a3426,.95);
function pineGeo(i){return geo('pine'+i,()=>{const pts=[];for(let k=0;k<=8;k++){const t=k/8;pts.push(new THREE.Vector2(Math.max(.001,(1-t)*(1-t*.15)+Math.sin(t*14)*.03*(1-t)),t))}return new THREE.LatheGeometry(pts,20)})}
function niceTree(x,z,s,type,cols,snow){
  if(type==='pine'){mesh(cyl(.1*s,.16*s,1.4*s,10),bark,x,.7*s,z);const lm=std(pick(cols),.9);
    for(let i=0;i<4;i++){const c=mesh(pineGeo(i),lm,x,(.8+i*.62)*s,z);const rr=(1.15-i*.24)*s;c.scale.set(rr,(1.25-i*.12)*s,rr);c.rotation.y=rnd()*6}
    if(snow){const sm=std(0xf6f9fc,.7);for(let i=0;i<3;i++){const c=mesh(pineGeo(i),sm,x,(1.02+i*.62)*s,z);const rr=(.8-i*.18)*s;c.scale.set(rr,(.5-i*.06)*s,rr)}}}
  else{mesh(cyl(.13*s,.2*s,1.8*s,10),bark,x,.9*s,z);const n=5+Math.floor(rnd()*3);
    for(let i=0;i<n;i++){const a=i/n*Math.PI*2+rnd(),rr=(.55+rnd()*.35)*s;const b=mesh(geo('blob',()=>new THREE.IcosahedronGeometry(1,3)),std(pick(cols),.92),x+Math.cos(a)*.55*s,(2.1+rnd()*.7)*s,z+Math.sin(a)*.55*s);b.scale.set(rr,rr*.85,rr)}
    const t=mesh(geo('blob',()=>new THREE.IcosahedronGeometry(1,3)),std(pick(cols),.92),x,2.9*s,z);t.scale.setScalar(.75*s)}
}
function rockGeo(k){return geo('rock'+k,()=>{const g=new THREE.IcosahedronGeometry(1,2),pa=g.attributes.position,r=mulberry32(k*91+3);const seen={};
  for(let i=0;i<pa.count;i++){const x=pa.getX(i),y=pa.getY(i),z=pa.getZ(i),key=(x*100|0)+','+(y*100|0)+','+(z*100|0);const f=seen[key]||(seen[key]=.78+r()*.35);pa.setXYZ(i,x*f,y*f*.7,z*f)}g.computeVertexNormals();return g})}
function rock(x,z,s,col){const m=mesh(rockGeo(Math.floor(rnd()*4)),std(col||pick([0x8a8680,0x7a766e,0x9a958c]),.95),x,s*.15,z);m.scale.set(s,s,s*(.8+rnd()*.4));m.rotation.y=rnd()*6;return m}
function grassField(areas,n,cols,hgt){
  const bg=geo('blade',()=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-.025,0,0,.025,0,0,0,1,0]),3));g.computeVertexNormals();return g});
  const im=new THREE.InstancedMesh(bg,new THREE.MeshLambertMaterial({color:0xffffff,side:THREE.DoubleSide}),n),o=new THREE.Object3D(),c=new THREE.Color();
  for(let i=0;i<n;i++){const a=areas[Math.floor(rnd()*areas.length)],x=a[0]+rnd()*(a[2]-a[0]),z=a[1]+rnd()*(a[3]-a[1]);
    o.position.set(x,0,z);o.rotation.set((rnd()-.5)*.5,rnd()*Math.PI,(rnd()-.5)*.5);const sc=.7+rnd()*.9;o.scale.set(sc,(hgt||.3)*(.6+rnd()*.8),sc);o.updateMatrix();im.setMatrixAt(i,o.matrix);
    c.setHex(pick(cols));c.offsetHSL(0,0,(rnd()-.5)*.08);im.setColorAt(i,c)}
  im.userData.noShadow=true;P.add(im);return im;
}
function campChair(x,z,face,col){
  const g=grp(x,z,face),fab=std(col,.85),fr=std(0x2a2f33,.35,.6);
  mesh(box(.56,.05,.5),fab,0,.47,.02,g);const bk=mesh(box(.56,.62,.04),fab,0,.82,.3,g);bk.rotation.x=.2;
  [-.27,.27].forEach(sx=>[-1,1].forEach(d=>{const l=mesh(cyl(.014,.014,.66,6),fr,sx,.25,.02,g);l.rotation.x=d*.66}));
  [-.29,.29].forEach(sx=>{const p=mesh(cyl(.014,.014,.62,6),fr,sx,.82,.3,g);p.rotation.x=.2});
  [-.33,.33].forEach(sx=>{mesh(box(.07,.035,.5),fab,sx,.66,.02,g);mesh(cyl(.012,.012,.2,6),fr,sx,.56,-.2,g)});
  const ring=mesh(geo('cupring',()=>new THREE.TorusGeometry(.05,.009,6,16)),fr,.41,.66,-.16,g);ring.rotation.x=Math.PI/2;
  [-.22,.22].forEach(zz=>{const b=mesh(cyl(.012,.012,.56,6),fr,0,.02,zz,g);b.rotation.z=Math.PI/2});
  mesh(box(.32,.2,.22),std(0x3f7270,.6),-.62,.1,.05,g);mesh(box(.33,.03,.23),std(0x2f5a58,.5),-.62,.21,.05,g);
}
function sceneryTick(t){
  waterMats.forEach(m=>{m.uniforms.uTime.value=t});
  if(skyDome)skyDome.position.copy(camera.position);
  if(world&&world.clouds)world.clouds.forEach(c=>{const u=c.userData;u.a+=u.sp*.016;c.position.x=Math.cos(u.a)*u.r;c.position.z=Math.sin(u.a)*u.r});
  sun.target.position.copy(cam.t);sun.position.copy(cam.t).addScaledVector(sunDir,40);sun.target.updateMatrixWorld();
}

/* ================= era kit: materials, textures, buildings, props ================= */
const fx={emo:0,kite:false,cheer:false,waveUntil:0,cheerAt:null};
const MC={};
const mat=(c,r=.85,mt=0)=>MC[c+'|'+r+'|'+mt]||(MC[c+'|'+r+'|'+mt]=std(c,r,mt));
const TC={};
function rtex(key,w,h,draw,rx,ry){const k=key+'|'+rx+'|'+ry;if(TC[k])return TC[k];const t=tex(w,h,draw);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx||1,ry||1);return TC[k]=t}
function speck(g,w,h,n,cols,smin,smax){for(let i=0;i<n;i++){g.fillStyle=pick(cols);const s=smin+rnd()*(smax-smin);g.globalAlpha=.25+rnd()*.5;g.fillRect(rnd()*w,rnd()*h,s,s*(.6+rnd()*.8))}g.globalAlpha=1}
const GROUND={
  dirt:g=>{g.fillStyle='#8a7357';g.fillRect(0,0,512,512);for(let i=0;i<60;i++){const x=rnd()*512,y=rnd()*512,r=20+rnd()*60,gr=g.createRadialGradient(x,y,1,x,y,r);gr.addColorStop(0,rnd()<.5?'rgba(110,90,62,.35)':'rgba(160,140,108,.3)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(x-r,y-r,r*2,r*2)}speck(g,512,512,6000,['#6e5a42','#9c8566','#7d684e','#a8916f'],1,3)},
  stone:g=>{g.fillStyle='#6f6a62';g.fillRect(0,0,512,512);for(let y=0;y<512;y+=42){let x=-rnd()*40;while(x<512){const w=36+rnd()*40;g.fillStyle=`hsl(35,${6+rnd()*6}%,${46+rnd()*14}%)`;g.beginPath();g.roundRect?g.roundRect(x+2,y+2,w-4,38,9):g.rect(x+2,y+2,w-4,38);g.fill();x+=w}}speck(g,512,512,1500,['#3e3a35','#8d877d'],1,3)},
  asphalt:g=>{g.fillStyle='#3a3c3f';g.fillRect(0,0,512,512);speck(g,512,512,9000,['#2a2c2e','#4c4e52','#55575a','#303235'],1,3)},
  oldasph:g=>{g.fillStyle='#4a4842';g.fillRect(0,0,512,512);speck(g,512,512,8000,['#3a3832','#5c5a52','#6a675e'],1,3);for(let i=0;i<10;i++){g.strokeStyle='rgba(30,28,24,.5)';g.lineWidth=1.5;g.beginPath();let x=rnd()*512,y=rnd()*512;g.moveTo(x,y);for(let k=0;k<6;k++){x+=(rnd()-.5)*60;y+=(rnd()-.5)*60;g.lineTo(x,y)}g.stroke()}},
  grass:g=>{g.fillStyle='#5f7a3e';g.fillRect(0,0,512,512);speck(g,512,512,9000,['#4f6a32','#6f8a48','#7a9450','#56703a'],1,4)},
  paving:g=>{g.fillStyle='#8b857a';g.fillRect(0,0,512,512);for(let y=0;y<512;y+=32)for(let x=(y/32%2)*32;x<512;x+=64){g.fillStyle=`hsl(25,${10+rnd()*10}%,${50+rnd()*10}%)`;g.fillRect(x+1,y+1,62,30)}speck(g,512,512,1500,['#5a5248','#a49c90'],1,2)},
  concrete:g=>{g.fillStyle='#9a968e';g.fillRect(0,0,512,512);speck(g,512,512,5000,['#8a867e','#aaa69e','#7e7a72'],1,3);g.strokeStyle='rgba(60,58,54,.45)';g.lineWidth=2;for(let i=0;i<=512;i+=128){g.beginPath();g.moveTo(i,0);g.lineTo(i,512);g.moveTo(0,i);g.lineTo(512,i);g.stroke()}},
  sand:g=>{g.fillStyle='#c2ad84';g.fillRect(0,0,512,512);speck(g,512,512,7000,['#b09a70','#d4c098','#a8946a'],1,3)},
  field:g=>{g.fillStyle='#6d8a3a';g.fillRect(0,0,512,512);for(let y=0;y<512;y+=16)for(let x=0;x<512;x+=12){g.fillStyle=`hsl(${78+rnd()*14},${40+rnd()*15}%,${32+rnd()*14}%)`;g.fillRect(x+2,y+2+rnd()*3,6,10)}}
};
function groundTex(k,rep){return rtex('gr'+k,512,512,GROUND[k],rep,rep)}
function ground(x0,z0,x1,z1,k,rep,y){const w=x1-x0,d=z1-z0;const t=groundTex(k,1);const m=new THREE.MeshStandardMaterial({map:t,roughness:.95});const tt=t.clone();tt.needsUpdate=true;tt.repeat.set(w/(rep||8),d/(rep||8));m.map=tt;
  const p=mesh(new THREE.PlaneGeometry(w,d),m,(x0+x1)/2,y||0,(z0+z1)/2);p.rotation.x=-Math.PI/2;p.receiveShadow=true;return p}
/* glow sprites for lamps */
const haloTex=tex(128,128,(g,w,h)=>{const gr=g.createRadialGradient(64,64,2,64,64,64);gr.addColorStop(0,'rgba(255,240,210,1)');gr.addColorStop(.25,'rgba(255,210,150,.55)');gr.addColorStop(1,'rgba(255,190,120,0)');g.fillStyle=gr;g.fillRect(0,0,w,h)});
function halo(x,y,z,s,col,op){const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:haloTex,color:col||0xffd8a0,transparent:true,opacity:op||.8,blending:THREE.AdditiveBlending,depthWrite:false}));sp.scale.set(s,s,1);sp.position.set(x,y,z);P.add(sp);return sp}
function floorGlow(x,z,s,col,op){const m=mesh(geo('fglow',()=>new THREE.PlaneGeometry(1,1)),new THREE.MeshBasicMaterial({map:roundPoolTex,color:col||0xffffff,transparent:true,opacity:op||.6,blending:THREE.AdditiveBlending,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),x,.03,z);m.rotation.x=-Math.PI/2;m.scale.set(s,s,1);m.userData.noShadow=true;return m}
/* ---------- text signs ---------- */
function signTex(text,o){o=o||{};const vert=o.vert,fs=o.fs||88,ff=o.font||SANS,pad=o.pad||24;
  const cw=vert?Math.round(fs*1.5):Math.min(2048,Math.round(text.length*fs*1.08+pad*2)),ch=vert?Math.round(text.length*fs*1.12+pad*2):Math.round(fs*1.55);
  return tex(cw,ch,(g,w,h)=>{g.fillStyle=o.bg||'#f4efe2';g.fillRect(0,0,w,h);
    if(o.border){g.strokeStyle=o.border;g.lineWidth=Math.max(4,fs*.08);g.strokeRect(g.lineWidth/2+3,g.lineWidth/2+3,w-g.lineWidth-6,h-g.lineWidth-6)}
    g.fillStyle=o.fg||'#222';g.font=`${o.weight||700} ${fs}px ${ff}`;g.textAlign='center';g.textBaseline='middle';if(o.glow){g.shadowColor=o.glow;g.shadowBlur=fs*.35}
    if(vert){[...text].forEach((c,i)=>g.fillText(c,w/2,pad+fs*.56+i*fs*1.12))}else g.fillText(text,w/2,h/2+fs*.04)},true)}
function sign(text,x,y,z,ry,hgt,o){o=o||{};const t=signTex(text,o),a=t.image.width/t.image.height;const H=hgt,Wd=H*a;
  const m=o.neon?new THREE.MeshBasicMaterial({map:t,toneMapped:false}):new THREE.MeshStandardMaterial({map:t,roughness:.7,emissive:o.lit?0xffffff:0x000000,emissiveMap:o.lit?t:null,emissiveIntensity:o.lit||0});
  if(!o.neon&&!o.lit&&LIGHT_BUILD&&o.night!==false){m.emissive.set(LIGHT_BUILD.signCol||0xffffff);m.emissiveMap=t;m.userData.lc='w';m.userData.nightI=LIGHT_BUILD.signI}
  const p=mesh(new THREE.PlaneGeometry(Wd,H),m,x,y,z);p.rotation.y=ry||0;if(o.back!==false){const b=mesh(new THREE.PlaneGeometry(Wd,H),mat(0x2a2a2a),x,y,z);b.rotation.y=(ry||0)+Math.PI;b.position.x-=Math.sin(ry||0)*.01;b.position.z-=Math.cos(ry||0)*.01}
  p.userData.noShadow=true;return p}
/* ---------- facades ---------- */
function facadeTex(o){
  const key=JSON.stringify(o);if(TC[key])return TC[key];
  const ppm=26,cw=Math.min(1024,Math.round(o.w*ppm)),ch=Math.min(1024,Math.round(o.h*ppm)),sx=cw/o.w,sy=ch/o.h;
  const draw=(g,lit)=>{const wr=mulberry32(o.seed||(cw*31+ch*7));
    g.fillStyle=lit?'#000':o.wall;g.fillRect(0,0,cw,ch);
    if(!lit){if(o.style==='brick'){for(let y=0;y<ch;y+=8){const off=(y/8%2)*9;for(let x=-off;x<cw;x+=18){g.fillStyle=`hsl(${12+rnd()*8},${38+rnd()*14}%,${32+rnd()*10}%)`;g.fillRect(x+1,y+1,16,6)}}}
      else if(o.style==='tile'){g.strokeStyle='rgba(0,0,0,.08)';for(let y=0;y<ch;y+=10){g.beginPath();g.moveTo(0,y);g.lineTo(cw,y);g.stroke()}for(let x=0;x<cw;x+=10){g.beginPath();g.moveTo(x,0);g.lineTo(x,ch);g.stroke()}}
      else if(o.style==='wood'){for(let x=0;x<cw;x+=14){g.fillStyle=`hsl(26,${30+rnd()*10}%,${24+rnd()*10}%)`;g.fillRect(x,0,13,ch)}}
      else if(o.style==='tin'){for(let x=0;x<cw;x+=8){g.fillStyle=x%16?'rgba(255,255,255,.06)':'rgba(0,0,0,.1)';g.fillRect(x,0,4,ch)}}
      speck(g,cw,ch,Math.round(cw*ch/300),['rgba(0,0,0,.25)','rgba(255,255,255,.2)'],1,3);
      const gr=g.createLinearGradient(0,0,0,ch);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(0,0,0,.25)');g.fillStyle=gr;g.fillRect(0,0,cw,ch)}
    const fl=o.floors||Math.max(1,Math.round(o.h/3)),fh=ch/fl;
    for(let f=0;f<fl;f++){const isShop=o.shop&&f===0,y0=ch-(f+1)*fh;
      if(isShop){const sh=fh*.82;g.fillStyle=lit?(o.lit?(o.litPal?o.litPal[0]:'rgba(255,214,150,.95)'):'#000'):(o.shopCol||'#3a4048');g.fillRect(sx*.3,y0+fh-sh,cw-sx*.6,sh);
        /* 밤에만 켜지는 가게 유리문: 위는 어둡고 아래로 밝게, 창살은 어둡게 */
        if(lit&&o.emiOnly){const gr=g.createLinearGradient(0,y0+fh-sh,0,y0+fh);gr.addColorStop(0,'rgba(0,0,0,.6)');gr.addColorStop(1,'rgba(0,0,0,.05)');g.fillStyle=gr;g.fillRect(sx*.3,y0+fh-sh,cw-sx*.6,sh);g.fillStyle='#000';g.fillRect(sx*.3,y0+fh-sh,cw-sx*.6,8);for(let x=sx*.5;x<cw-sx*.5;x+=sx*1.2)g.fillRect(x-2,y0+fh-sh,5,sh);for(let x=sx*.9;x<cw-sx;x+=sx*3.1)if(wr()<.35)g.fillRect(x,y0+fh-sh,sx*1.6,sh)}
        if(!lit){g.fillStyle='rgba(180,210,230,.35)';g.fillRect(sx*.5,y0+fh-sh+6,cw-sx,sh-12);g.strokeStyle='#2a2a2a';g.lineWidth=3;for(let x=sx*.5;x<cw-sx*.5;x+=sx*1.2){g.beginPath();g.moveTo(x,y0+fh-sh+6);g.lineTo(x,y0+fh);g.stroke()}}
        continue}
      const n=o.cols||Math.max(1,Math.floor(o.w/2.2)),ww=(o.winW||1.1)*sx,wh=fh*(o.winH||.5),gap=cw/n;
      for(let i=0;i<n;i++){const x=gap*i+(gap-ww)/2,y=y0+fh*.28;const on=o.lit&&wr()<o.lit;
        if(lit){if(on){g.fillStyle=pick(o.litPal||['rgba(255,214,150,.95)','rgba(255,232,190,.9)','rgba(210,230,255,.8)','rgba(255,200,130,.9)']);g.fillRect(x,y,ww,wh)}continue}
        g.fillStyle=o.frame||'#d8d2c4';g.fillRect(x-3,y-3,ww+6,wh+6);g.fillStyle=on?'#e8c890':(o.glass||'#4a5a68');g.fillRect(x,y,ww,wh);
        g.fillStyle='rgba(255,255,255,.14)';g.fillRect(x,y,ww*.45,wh);g.fillStyle=o.frame||'#d8d2c4';g.fillRect(x+ww/2-1.5,y,3,wh);
        if(o.sill!==false){g.fillStyle='rgba(0,0,0,.25)';g.fillRect(x-4,y+wh+3,ww+8,3)}}}
  };
  const map=o.emiOnly?null:tex(cw,ch,g=>draw(g,false));const emi=o.lit?tex(cw,ch,g=>draw(g,true)):null;
  return TC[key]={map,emi};
}
function bmat(o){const f=facadeTex(o);const m=new THREE.MeshStandardMaterial({map:f.map,roughness:.9});if(f.emi){m.emissive=new THREE.Color(0xffffff);m.emissiveMap=f.emi;m.emissiveIntensity=o.glowI||1}
  /* 불 꺼진 건물도 밤에는 창문이 하나둘 켜져요(낮에는 emissiveIntensity 0이라 예전과 같아요) */
  else if(LIGHT_BUILD&&o.night!==false){const LB=LIGHT_BUILD;m.emissive=new THREE.Color(0xffffff);m.emissiveMap=facadeTex(Object.assign({},o,{lit:LB.winRate,litPal:LB.pal,emiOnly:true})).emi;m.emissiveIntensity=0;m.userData.lc='w';m.userData.nightI=LB.winI}return m}
/* box building; front faces +z after rotation ry */
function bld(W,x,z,w,d,h,ry,o){o=o||{};const g=grp(x,z,ry);
  const fo=Object.assign({w,h,wall:o.wall||'#c8c0b0',style:o.style||'plain'},o.fac||{});const front=bmat(Object.assign({},fo,{shop:o.shop,shopCol:o.shopCol}));
  const side=bmat(Object.assign({},fo,{w:d,shop:false,cols:Math.max(1,Math.floor(d/3))}));const top=mat(o.topCol||0x6a6660,.95);
  const b=mesh(new THREE.BoxGeometry(w,h,d),[side,side,top,top,front,o.backFront?front:side],0,h/2,0,g);
  if(o.roof==='parapet'){mesh(box(w+.1,.35,.2),mat(o.trim||0x8a857c),0,h+.17,d/2-.1,g);mesh(box(w+.1,.35,.2),mat(o.trim||0x8a857c),0,h+.17,-d/2+.1,g);mesh(box(.2,.35,d),mat(o.trim||0x8a857c),w/2-.1,h+.17,0,g);mesh(box(.2,.35,d),mat(o.trim||0x8a857c),-w/2+.1,h+.17,0,g)}
  if(o.roof==='tin'||o.roof==='slate')gableRoof(g,w,d,h,o.roofCol||0x5a6a7a,o.roof==='tin'?.08:.18,o.pitch||.35);
  if(o.tank){mesh(cyl(.6,.6,1.1,16),mat(0x3f8a5a,.6),w*.3,h+.75,-d*.2,g);mesh(box(1.3,.2,1.3),mat(0x777777),w*.3,h+.1,-d*.2,g)}
  if(o.awning){const a=mesh(box(w*.92,.06,1.1),awnMat(o.awning),0,(h/(o.fac&&o.fac.floors||Math.max(1,Math.round(h/3))))*.92,d/2+.5,g);a.rotation.x=.22}
  if(o.sign){const s=o.sign;const fl=(o.fac&&o.fac.floors)||Math.max(1,Math.round(h/3));const sy=s.y!=null?s.y:Math.min(h-.4,h/fl+.25);const sp=sign(s.text,0,sy,d/2+.04,0,s.h||.7,Object.assign({back:false},s));sp.parent.remove(sp);g.add(sp);sp.position.set(0,sy,d/2+.04);sp.rotation.y=0;}
  if(o.vsign){const s=o.vsign;const p=sign(s.text,w/2-.3,s.y||h*.55,d/2+.6,Math.PI/2,s.h||2.4,Object.assign({vert:true,fs:70},s));p.parent.remove(p);g.add(p);p.position.set(w/2-.25,s.y||h*.6,d/2+.45);p.rotation.y=Math.PI/2}
  W.obs.push(rectObs(x,z,w,d,ry));return g}
function rectObs(x,z,w,d,ry){const c=Math.abs(Math.cos(ry||0)),s=Math.abs(Math.sin(ry||0)),hw=(w*c+d*s)/2,hd=(w*s+d*c)/2;return[x-hw,z-hd,x+hw,z+hd]}
const AWN={};function awnMat(c){if(AWN[c])return AWN[c];const t=tex(256,64,(g,w,h)=>{for(let x=0;x<w;x+=32){g.fillStyle=(x/32)%2?'#f4efe2':c;g.fillRect(x,0,32,h)}g.fillStyle='rgba(0,0,0,.15)';g.fillRect(0,h-8,w,8)});return AWN[c]=new THREE.MeshStandardMaterial({map:t,roughness:.8})}
function gableRoof(g,w,d,h,col,th,pitch){const rh=d/2*pitch,len=Math.hypot(d/2+.3,rh),a=Math.atan2(rh,d/2+.3);const m=corrMat(col);
  [-1,1].forEach(s=>{const r=mesh(new THREE.BoxGeometry(w+.5,th,len),m,0,h+rh/2,s*(d/4+.075),g);r.rotation.x=s*a});
  const tri=new THREE.Shape();tri.moveTo(-d/2,0);tri.lineTo(d/2,0);tri.lineTo(0,rh);const tg=new THREE.ShapeGeometry(tri);[-1,1].forEach(s=>{const m2=mesh(tg,mat(0xb8b0a0),s*w/2,h,0,g);m2.rotation.y=Math.PI/2*s})}
const CORR={};function corrMat(c){if(CORR[c])return CORR[c];const col=new THREE.Color(c);const t=tex(128,128,(g,w,h)=>{for(let y=0;y<h;y+=8){g.fillStyle=`#${col.clone().offsetHSL(0,0,(y/8%2?.04:-.04)+(rnd()-.5)*.03).getHexString()}`;g.fillRect(0,y,w,8)}speck(g,w,h,300,['rgba(80,50,30,.3)','rgba(0,0,0,.2)'],1,3)});t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(3,3);return CORR[c]=new THREE.MeshStandardMaterial({map:t,roughness:.6,metalness:.2})}
/* ---------- hanok ---------- */
function hanokWallTex(lit){return rtex('hw'+lit,512,256,(g,w,h)=>{
  g.fillStyle=lit?'#000':'#ece4d2';g.fillRect(0,0,w,h);if(!lit)speck(g,w,h,1800,['rgba(120,100,70,.12)','rgba(255,255,255,.3)'],1,3);
  const post=lit?'#000':'#5a3a22';g.fillStyle=post;[0,w/3,2*w/3,w-14].forEach(x=>g.fillRect(x,0,14,h));g.fillRect(0,0,w,16);g.fillRect(0,h*.78,w,10);
  if(!lit){for(let y=h*.8+10;y<h;y+=12)for(let x=(y%24?0:20);x<w;x+=40){g.fillStyle=`hsl(30,${8+rnd()*8}%,${52+rnd()*14}%)`;g.fillRect(x,y,38,10)}}
  [[w/6,0],[w/2,1],[5*w/6,0]].forEach(([cx,door])=>{const ww=door?120:90,wh=door?h*.6:h*.38,x=cx-ww/2,y=door?h*.16:h*.26;
    g.fillStyle=lit?'rgba(255,196,110,.95)':'#f2e6c8';g.fillRect(x,y,ww,wh);if(lit)return;
    g.strokeStyle='#6a4a2c';g.lineWidth=3;g.strokeRect(x,y,ww,wh);g.lineWidth=1.6;for(let k=x+12;k<x+ww;k+=12){g.beginPath();g.moveTo(k,y);g.lineTo(k,y+wh);g.stroke()}for(let k=y+12;k<y+wh;k+=12){g.beginPath();g.moveTo(x,k);g.lineTo(x+ww,k);g.stroke()}
    if(door){g.lineWidth=3;g.beginPath();g.moveTo(cx,y);g.lineTo(cx,y+wh);g.stroke()}})})}
const hwMats={};function hanokWallMat(lit){const LB=!lit&&LIGHT_BUILD;const k=lit?1:LB?'n'+LB.emi+LB.winI:0;if(hwMats[k])return hwMats[k];const m=new THREE.MeshStandardMaterial({map:hanokWallTex(0),roughness:.9});if(lit){m.emissive=new THREE.Color(0xffffff);m.emissiveMap=hanokWallTex(1);m.emissiveIntensity=1}
  else if(LB){m.emissive=new THREE.Color(LB.emi||0xffc070);m.emissiveMap=hanokWallTex(1);m.emissiveIntensity=0;m.userData.lc='w';m.userData.nightI=LB.winI*.8}return hwMats[k]=m}
function roofGeo(W,D,H,o,kind){return geo(`roof${kind}${W},${D},${H},${o}`,()=>{const Wh=W/2+o,Dh=D/2+o,seg=[Math.ceil(Wh*6),Math.ceil(Dh*6)];
  const gm=new THREE.PlaneGeometry(Wh*2,Dh*2,seg[0],seg[1]);gm.rotateX(-Math.PI/2);const pa=gm.attributes.position,uv=gm.attributes.uv;
  for(let i=0;i<pa.count;i++){const x=pa.getX(i),z=pa.getZ(i),ax=Math.abs(x),az=Math.abs(z);const s=Math.min(1,Math.max(az/Dh,Math.max(0,ax-(Wh-Dh))/Dh));
    let y;if(kind==='giwa'){y=H*Math.pow(1-s,1.6)+H*.34*s*s*Math.max(Math.pow(ax/Wh,5),Math.pow(az/Dh,5)*.7)}else{y=H*(1-Math.pow(s,2.2))*.95+H*.05}
    pa.setY(i,y);uv.setXY(i,(x/Wh*.5+.5)*W/1.2,(s)*(Dh)/0.5)}
  gm.computeVertexNormals();return gm})}
const giwaMat=(()=>{const t=tex(128,256,(g,w,h)=>{g.fillStyle='#3a3d42';g.fillRect(0,0,w,h);for(let x=0;x<w;x+=16){const gr=g.createLinearGradient(x,0,x+16,0);gr.addColorStop(0,'#2a2d31');gr.addColorStop(.5,'#5a5e64');gr.addColorStop(1,'#2a2d31');g.fillStyle=gr;g.fillRect(x,0,16,h)}
  for(let y=0;y<h;y+=32){g.fillStyle='rgba(0,0,0,.25)';g.fillRect(0,y,w,3)}});t.wrapS=t.wrapT=THREE.RepeatWrapping;return new THREE.MeshStandardMaterial({map:t,roughness:.75,side:THREE.DoubleSide})})();
const chogaMat=(()=>{const t=tex(256,256,(g,w,h)=>{g.fillStyle='#a88a52';g.fillRect(0,0,w,h);for(let i=0;i<2600;i++){g.strokeStyle=pick(['#8a6e3e','#c4a568','#9c7e48','#b89a5e','#6e5630']);g.lineWidth=1+rnd();const x=rnd()*w,y=rnd()*h;g.beginPath();g.moveTo(x,y);g.lineTo(x+(rnd()-.5)*4,y+8+rnd()*14);g.stroke()}});t.wrapS=t.wrapT=THREE.RepeatWrapping;return new THREE.MeshStandardMaterial({map:t,roughness:1,side:THREE.DoubleSide})})();
function hanok(W,x,z,w,d,ry,o){o=o||{};const g=grp(x,z,ry);const kind=o.roof||'giwa',wh=o.wallH||2.4,base=o.base==null?(kind==='giwa'?.55:.3):o.base;
  mesh(box(w+.6,base,d+.6),mat(kind==='giwa'?0x8c857a:0x7e6c58,.95),0,base/2,0,g);
  const wm=hanokWallMat(!!o.lit);const side=mat(0xe2d8c2,.9);mesh(new THREE.BoxGeometry(w,wh,d),[side,side,side,side,wm,o.backLit?wm:side],0,base+wh/2,0,g);
  [-1,1].forEach(sx=>[-1,1].forEach(sz=>mesh(cyl(.13,.15,wh,10),mat(0x5a3a22),sx*(w/2+.02),base+wh/2,sz*(d/2+.02),g)));
  if(o.maru){const mr=mesh(new THREE.BoxGeometry(w-.2,.12,1.1),new THREE.MeshStandardMaterial({map:plank(28,40,40,3,1),roughness:.8}),0,base+.3,d/2+.6,g);[-1,0,1].forEach(k=>mesh(cyl(.07,.07,base+.3,8),mat(0x4a3020),k*(w/2-.3),(base+.3)/2,d/2+1.05,g))}
  const H=kind==='giwa'?(o.roofH||1.9):(o.roofH||1.4),ov=kind==='giwa'?1.05:.6;
  const r=mesh(roofGeo(w,d,H,ov,kind),kind==='giwa'?giwaMat:chogaMat,0,base+wh-.05,0,g);
  if(kind==='giwa'){const rl=Math.max(.5,w+2*ov-(d+2*ov));mesh(box(rl,.32,.34),mat(0x2a2c30,.7),0,base+wh+H+.08,0,g);[-1,1].forEach(s=>{const e=mesh(box(.3,.5,.3),mat(0xd8d2c4,.8),s*rl/2,base+wh+H+.2,0,g);e.rotation.z=s*.3})
    mesh(box(w+.2,.18,d+.2),mat(0x6e4a2a),0,base+wh+.02,0,g);
    const dc=mesh(box(w+.25,.08,d+.25),mat(0x3f7a6a,.7),0,base+wh+.12,0,g)}
  else{mesh(new THREE.CylinderGeometry(.18,.18,Math.max(.5,w+2*ov-(d+2*ov)),10),mat(0x7a6038),0,base+wh+H*.98,0,g).rotation.z=Math.PI/2}
  if(o.sign){const s=o.sign;const p=sign(s.text,0,base+wh+.05-.42,d/2+.16,0,s.h||.55,Object.assign({bg:'#3a2a1a',fg:'#f2e2b0',font:SERIF,border:'#c8a060',back:false},s));p.parent.remove(p);g.add(p);p.position.set(0,base+wh-.35,d/2+.18)}
  if(o.smoke)(W.smokers=W.smokers||[]).push({x:x+Math.cos(ry)*(w/2-.6)+Math.sin(ry)*(-d/2),y:base+wh+H*.6,z:z-Math.sin(ry)*(w/2-.6)+Math.cos(ry)*(-d/2),t:rnd()*3});
  W.obs.push(rectObs(x,z,w+.7,d+.7+(o.maru?1.2:0),ry));return g}
function stoneWall(W,x0,z0,x1,z1,h,col,cap){const len=Math.hypot(x1-x0,z1-z0),a=Math.atan2(-(z1-z0),x1-x0);const t=rtex('sw'+col,256,128,(g,w,hh)=>{g.fillStyle='#5a544c';g.fillRect(0,0,w,hh);for(let y=0;y<hh;y+=22){let x=-rnd()*30;while(x<w){const sw=26+rnd()*30;g.fillStyle=`hsl(${30+rnd()*10},${6+rnd()*8}%,${44+rnd()*18}%)`;g.beginPath();g.ellipse(x+sw/2,y+11,sw/2-1,10,0,0,7);g.fill();x+=sw}}},1,1);
  const tt=t.clone();tt.needsUpdate=true;tt.repeat.set(len/2.5,h/1.25);const m=mesh(new THREE.BoxGeometry(len,h,.5),new THREE.MeshStandardMaterial({map:tt,roughness:.95}),(x0+x1)/2,h/2,(z0+z1)/2);m.rotation.y=a;
  if(cap){const c=mesh(new THREE.BoxGeometry(len+.2,.22,.8),giwaMat,(x0+x1)/2,h+.1,(z0+z1)/2);c.rotation.y=a}
  W.obs.push([Math.min(x0,x1)-.3,Math.min(z0,z1)-.3,Math.max(x0,x1)+.3,Math.max(z0,z1)+.3]);return m}
/* ---------- props ---------- */
function streetLamp(W,x,z,kind,face){const pc=kind==='gas'?0x1e2420:kind==='led'?0x6a7078:0x50565c;
  if(kind==='gas'){mesh(cyl(.07,.12,3.2,10),mat(pc,.5,.4),x,1.6,z);const hd=mesh(cyl(.22,.12,.45,6),new THREE.MeshStandardMaterial({color:0xffe0a0,emissive:0xffc070,emissiveIntensity:1.3,transparent:true,opacity:.9}),x,3.4,z);hd.material.userData.lc='l';mesh(cyl(.06,.28,.2,6),mat(pc),x,3.72,z);floorGlow(x,z,6,0xffc880,.45);return halo(x,3.4,z,2.6,0xffc070,.9)}
  const h=kind==='led'?6:5.2;mesh(cyl(.08,.12,h,10),mat(pc,.5,.4),x,h/2,z);const ax=-Math.sin(face||0)*1.1,az=-Math.cos(face||0)*1.1;const arm=mesh(box(.08,.08,1.3),mat(pc),x+ax/2,h-.05,z+az/2);arm.rotation.y=face||0;
  mesh(box(.5,.14,.3),new THREE.MeshStandardMaterial({color:0xffffff,emissive:kind==='led'?0xdde8ff:0xffb060,emissiveIntensity:1.4,userData:{lc:'l'}}),x+ax,h-.15,z+az);floorGlow(x+ax,z+az,9,kind==='led'?0xc8d8ff:0xffb070,.5);return halo(x+ax,h-.3,z+az,3.4,kind==='led'?0xdde8ff:0xffb060,.8)}
function pole(x,z,h){mesh(cyl(.11,.15,h||7.5,8),mat(0x6a6258,.9),x,(h||7.5)/2,z);mesh(box(1.6,.1,.1),mat(0x4a4038),x,(h||7.5)-.5,z);[-.6,.6].forEach(o=>mesh(cyl(.04,.05,.12,6),mat(0xe8e8e0,.4),x+o,(h||7.5)-.38,z));return[x,(h||7.5)-.35,z]}
function wires(pts,n,sag,col){n=n||2;const lm=new THREE.LineBasicMaterial({color:col||0x1a1a1a});for(let k=0;k<n;k++){const off=(k-(n-1)/2)*1.2;const arr=[];for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1];for(let j=0;j<=12;j++){const t=j/12;arr.push(new THREE.Vector3(a[0]+(b[0]-a[0])*t+off,a[1]+(b[1]-a[1])*t-Math.sin(t*Math.PI)*(sag||.6),a[2]+(b[2]-a[2])*t))}}
  const l=new THREE.Line(new THREE.BufferGeometry().setFromPoints(arr),lm);P.add(l)}}
function bench(W,x,z,face,o){o=o||{};const g=grp(x,z,face);const w=o.w||1.8;const wood=new THREE.MeshStandardMaterial({map:plank(28,35,o.light||42,1,1),roughness:.8});
  mesh(box(w,.08,.5),wood,0,.45,0,g);if(o.back!==false){const b=mesh(box(w,.42,.06),wood,0,.75,.24,g);b.rotation.x=.12}[-1,1].forEach(s=>mesh(box(.08,.45,.45),mat(o.leg||0x3a3a3a,.6,.3),s*(w/2-.15),.22,0,g));
  const n=o.n||2,seats=[];for(let i=0;i<n;i++){const off=(i-(n-1)/2)*(w/n);const lx=Math.cos(face)*off,lz=-Math.sin(face)*off;const fx=-Math.sin(face),fz=-Math.cos(face);
    seats.push(addSeat(W,{x:x+lx,z:z+lz,face,hipsY:.55,top:0,reach:0,items:'none',route:[[x+lx+fx*1.1,z+lz+fz*1.1],[x+lx,z+lz]]}))}
  W.obs.push(rectObs(x,z,w,.6,face));return seats}
function pyeongsang(W,x,z,face,o){o=o||{};const g=grp(x,z,face);const w=o.w||2.4,d=o.d||1.8,h=.5;const wood=new THREE.MeshStandardMaterial({map:plank(30,38,46,2,1.4),roughness:.8});
  mesh(box(w,.1,d),wood,0,h,0,g);[-1,1].forEach(sx=>[-1,1].forEach(sz=>mesh(box(.12,h,.12),mat(0x4a3220),sx*(w/2-.1),h/2,sz*(d/2-.1),g)));
  if(o.mat){mesh(box(w*.8,.02,d*.7),mat(o.mat,.95),0,h+.06,0,g)}
  const seats=[];const fx=-Math.sin(face),fz=-Math.cos(face);const pos=o.seats||[[-.55,-(d/2-.35)],[.55,-(d/2-.35)]];
  pos.forEach(([ox,oz],i)=>{const lx=Math.cos(face)*ox+Math.sin(face)*oz,lz=-Math.sin(face)*ox+Math.cos(face)*oz;const sx=x+lx,sz=z+lz;
    const s=addSeat(W,{x:sx,z:sz,face,hipsY:h+.12,top:0,reach:0,items:'none',route:[[sx+fx*1.25,sz+fz*1.25],[sx,sz]]});if(o.lie&&i===0)s.lie=true;seats.push(s)});
  W.obs.push(rectObs(x,z,w,d,face));return seats}
function stepSeat(W,x,z,face,hips){const fx=-Math.sin(face),fz=-Math.cos(face);return addSeat(W,{x,z,face,hipsY:hips||.5,top:0,reach:0,items:'none',route:[[x+fx*1.1,z+fz*1.1],[x,z]]})}
/* instanced pine forest: two draw calls for any number of trees */
function pineForest(list,cols,lo){const n=list.length;const tg=geo('ptr',()=>new THREE.CylinderGeometry(.6,1,1,7));const pg=lo?geo('ppadL',()=>new THREE.SphereGeometry(1,9,6)):geo('ppad',()=>new THREE.SphereGeometry(1,14,9));
  const tr=new THREE.InstancedMesh(tg,mat(0x5a3e2c,.95),n),pads=new THREE.InstancedMesh(pg,new THREE.MeshStandardMaterial({color:0xffffff,roughness:.95}),n*6),o=new THREE.Object3D(),c=new THREE.Color();let k=0;
  list.forEach(([x,z,s],i)=>{const lean=(rnd()-.5)*.25,h=5.2*s;o.position.set(x+Math.sin(lean)*h/2,h/2,z);o.rotation.set(0,0,-lean);o.scale.set(.16*s,h,.16*s);o.updateMatrix();tr.setMatrixAt(i,o.matrix);
    for(let j=0;j<6;j++){const t=.62+j/6*.42,r=(1.15-j/6*.5)*1.25*s,a=rnd()*6.28,off=(j<4?1.3:.4)*s;o.position.set(x+Math.sin(lean)*h*t+Math.cos(a)*off,h*t+.5*s,z+Math.sin(a)*off);o.rotation.set(0,rnd()*6,0);o.scale.set(r*(1+rnd()*.4),.42*s,r*(.8+rnd()*.4));o.updateMatrix();pads.setMatrixAt(k,o.matrix);c.setHex(pick(cols||[0x2e4a2a,0x34522e,0x284426,0x3a5a32]));pads.setColorAt(k,c);k++}});
  tr.castShadow=pads.castShadow=true;P.add(tr);P.add(pads);return pads}
function pine(x,z,s){return pineForest([[x,z,s]])}
function tree(x,z,s,type,cols){niceTree(x,z,s,type,cols||[0x4a6a34,0x5a7a3a,0x3f5e2e])}
function pine_old(x,z,s){const g=grp(x,z,rnd()*6);const tm=mat(0x6a4a34,.95);let px=0,py=0;const pts=[];for(let i=0;i<5;i++){const nx=px+(rnd()-.5)*.8*s,ny=py+1.1*s;const l=Math.hypot(nx-px,1.1*s);const c=mesh(cyl(.12*s*(1-i*.12),.16*s*(1-i*.1),l,8),tm,(px+nx)/2,(py+ny)/2,0,g);c.rotation.z=-Math.atan2(nx-px,1.1*s);pts.push([nx,ny]);px=nx;py=ny}
  const lm=mat(0x2e4a2a,.95);pts.slice(2).forEach(([px2,py2],i)=>{for(let k=0;k<3;k++){const b=mesh(geo('pblob',()=>new THREE.SphereGeometry(1,12,8)),lm,px2+(rnd()-.5)*1.6*s,py2+.2*s,(rnd()-.5)*1.6*s,g);b.scale.set((1+rnd()*.6)*s,.32*s,(1+rnd()*.6)*s)}});return g}
/* ---------- vehicles (face +x) ---------- */
function wheel(p,x,y,z,r,w){const m=mesh(cyl(r,r,w||.2,14),mat(0x1a1a1a,.8),x,y,z,p);m.rotation.x=Math.PI/2;return m}
function carBox(col,o){o=o||{};const g=new THREE.Group();const b=mat(col,.4,.3);const L=o.L||4.2,Wd=o.W||1.7;mesh(box(L,.6,Wd),b,0,.6,0,g);const cab=mesh(box(L*.52,.55,Wd*.92),b,-L*.05,1.17,0,g);
  const gl=new THREE.MeshStandardMaterial({color:0x2a3a4a,roughness:.15,metalness:.5});mesh(box(L*.5,.42,Wd*.94),gl,-L*.05,1.17,0,g);mesh(box(L*.48,.08,Wd*.93),b,-L*.05,1.43,0,g);
  [[L*.32,1],[L*.32,-1],[-L*.32,1],[-L*.32,-1]].forEach(([x,s])=>wheel(g,x,.32,s*Wd/2,.32,.22));mesh(box(.06,.14,Wd*.7),new THREE.MeshStandardMaterial({color:0xfff6d8,emissive:0xfff0c0,emissiveIntensity:o.lights?1.2:.1}),L/2,.7,0,g);
  mesh(box(.06,.12,Wd*.8),new THREE.MeshStandardMaterial({color:0xaa2020,emissive:0xaa1010,emissiveIntensity:o.lights?.8:.1}),-L/2,.7,0,g);
  if(o.taxi){const s=sign(o.taxi,0,1.6,0,0,.3,{bg:'#f4d040',fg:'#222',fs:60});s.parent.remove(s);g.add(s);s.position.set(0,1.6,0);s.rotation.y=Math.PI/2;mesh(box(.5,.3,.2),mat(0xf4d040),0,1.6,0,g)}
  return g}
function busBox(col,o){o=o||{};const g=new THREE.Group();const L=o.L||9,H=2.6,Wd=2.3;const b=mat(col,.5,.2),t2=mat(o.stripe||0xf2eee2,.6);
  mesh(box(L,H,Wd),b,0,.4+H/2,0,g);mesh(box(L+.02,.35,Wd+.02),t2,0,1.15,0,g);
  const gl=new THREE.MeshStandardMaterial({color:0x223040,roughness:.15,metalness:.4,emissive:o.lights?0xffe0a0:0x000000,emissiveIntensity:o.lights?.35:0});mesh(box(L*.86,.85,Wd+.02),gl,-.2,2.1,0,g);mesh(box(.04,1.2,Wd*.9),gl,L/2+.01,1.9,0,g);
  if(o.bonnet){mesh(box(1.4,1.1,Wd*.9),b,L/2+.7,.95,0,g);mesh(box(.05,.5,1.2),mat(0x9a9a9a,.3,.8),L/2+1.4,1,0,g)}
  [[L*.33],[-L*.33]].forEach(([x])=>[1,-1].forEach(s=>wheel(g,x,.48,s*Wd/2,.48,.3)));if(o.bonnet)[1,-1].forEach(s=>wheel(g,L/2+.6,.48,s*Wd/2,.48,.3));
  if(o.label){const s=sign(o.label,0,0,0,0,.45,{bg:'#1a1a1a',fg:'#ffd070',fs:64,lit:1});s.parent.remove(s);g.add(s);s.position.set(L/2+(o.bonnet?.02:.03),2.75,0);s.rotation.y=Math.PI/2}
  return g}
/* ---------- people ---------- */
function hat(av,kind){const hp=av.headPivot;
  if(kind==='gat'){const bm=mat(0x1c1a18,.5);/* 갓: 불투명 공용 재질이라 여럿이어도 한 번에 그려요 */mesh(cyl(.62,.62,.02,24),bm,0,.8,0,hp);mesh(cyl(.21,.23,.32,16),bm,0,.97,0,hp);mesh(cyl(.43,.43,.04,20),mat(0x111111),0,.81,0,hp)}
  else if(kind==='bun'){mesh(sph(.15,10,8),av.hairMat,0,.36,.42,hp)}
  else if(kind==='cap'){mesh(cyl(.38,.42,.18,16),mat(0x1a1c22),0,.8,0,hp);const v=mesh(box(.5,.04,.3),mat(0x1a1c22),0,.72,-.4,hp);v.rotation.x=-.15;mesh(cyl(.06,.06,.03,8),mat(0xd8b040,.4,.6),0,.82,-.38,hp)}
  else if(kind==='fedora'){mesh(cyl(.55,.55,.03,20),mat(0x3a3228),0,.78,0,hp);mesh(cyl(.3,.33,.26,16),mat(0x3a3228),0,.92,0,hp);mesh(cyl(.335,.335,.06,16),mat(0x1a1410),0,.82,0,hp)}
  else if(kind==='horns'){mesh(cyl(.44,.44,.06,16),mat(0xd02020),0,.72,0,hp);[-1,1].forEach(s=>{const h=mesh(new THREE.ConeGeometry(.08,.25,10),new THREE.MeshStandardMaterial({color:0xff2020,emissive:0xff1010,emissiveIntensity:.8}),s*.22,.95,0,hp);h.rotation.z=-s*.3})}
  else if(kind==='band'){mesh(cyl(.44,.44,.08,16),mat(0xf0f0f0),0,.62,0,hp)}
  else if(kind==='towel'){mesh(cyl(.44,.46,.14,16),mat(0xf2ede0),0,.66,0,hp)}}
function skirt(av,col,long){const s=mesh(new THREE.CylinderGeometry(.27,long?.5:.42,long?.9:.6,16,1,true),mat(col,.85),0,long?-.12:.0,0,av.hips);s.material.side=THREE.DoubleSide}
function npc(W,o){const av=makeAvatar(o.top,o.hair||pick(HAIRS));scene.remove(av.g);W.group.add(av.g);if(o.hat)hat(av,o.hat);if(o.skirt)skirt(av,o.skirt,o.long);
  if(o.pants)av.legL.children[0].material=av.legR.children[0].material=mat(o.pants,.9);if(o.bag)mesh(box(.42,.48,.2),mat(o.bag,.7),0,.35,.36,av.torso);
  if(o.jige){const j=mat(0x7a5a38);[-.18,.18].forEach(x=>mesh(box(.06,1.4,.06),j,x,.3,.42,av.torso));mesh(sph(.35,10,8),mat(0xa88a52),0,.9,.55,av.torso)}
  if(o.scale)av.g.scale.setScalar(o.scale);
  av.g.position.set(o.x,o.y||0,o.z);av.face=o.face||0;av.g.rotation.y=av.face;av.kind=o.kind||'stand';if(o.sit){av.sitY=o.sitY||.55;av.kind=o.kind||'gaze';av.sitting=true}
  const n={av,path:o.path,speed:o.speed||1.1,d:rnd()*100,kind:o.kind,cheer:o.cheer,swing:o.swing};(W.npcs=W.npcs||[]).push(n);return n}
const HANBOK=[0xf2eee4,0xe8e2d2,0xd8d8d0,0xc8d0d8,0xe6d6c0,0xf0e6d6],HANBOK_W=[0xc85a6a,0x6a7ab8,0xe0c860,0x5a8a6a,0xd88a5a,0x9a5a8a];

/* ================= eras: shared helpers ================= */
function eraBase(W,o){
  env(o.env);skyAndFog(W,o.sky);sun.castShadow=!o.noShadow;
  Object.assign(W,{bounds:o.bounds||[-46,-36,46,36],movers:[],npcs:[],kites:[],smokers:[],fx:[],door:o.door||[0,30],cam:Object.assign({t:[0,1.6,30],r:11,po:1.2,fov:70,follow:1},o.cam||{})});
  if(o.clouds)clouds(W,o.clouds[0],o.clouds[1],o.clouds[2],o.clouds[3],o.clouds[4]);
}
function staffAt(W,x,z,face,o){const fx=-Math.sin(face),fz=-Math.cos(face);addStaff(W,Object.assign({x,z,face,ip:[x+fx*1.7,z+fz*1.7]},o));W.obs.push([x-.4,z-.4,x+.4,z+.4])}
function mover(W,g,path,speed,o){o=o||{};W.group.add(g);let L=0;const seg=[];const open=o.ping||o.period;for(let i=0;i<path.length-(open?1:0);i++){const a=path[i],b=path[(i+1)%path.length];const l=Math.hypot(b[0]-a[0],b[1]-a[1]);seg.push({a,b,l,s:L});L+=l}
  const m={g,seg,L,speed,ping:!!o.ping,off:o.off||0,y:o.y||0,wait:o.wait||0,period:o.period||0,dur:o.dur||0,bell:!!o.bell,wheels:[],ride:o.ride||null,stops:o.stops||null,dwell:o.dwell||0,atStop:-1};if(m.stops&&!m.ping){m.stops=m.stops.slice().sort((a,b)=>segS(seg,a[0],a[1])-segS(seg,b[0],b[1]));m.stopS=m.stops.map(p=>segS(seg,p[0],p[1]))}g.traverse(c=>{if(c.isMesh&&c.geometry.type==='CylinderGeometry'&&Math.abs(c.rotation.x-Math.PI/2)<.01)m.wheels.push(c)});W.movers.push(m);return m}
/* 정류장 좌표를 경로 위 거리로 바꿔요 */
function segS(seg,x,z){let best=0,bd=1e9;for(const q of seg){const dx=q.b[0]-q.a[0],dz=q.b[1]-q.a[1];const u=clamp(((x-q.a[0])*dx+(z-q.a[1])*dz)/(q.l*q.l||1),0,1);const d=Math.hypot(q.a[0]+dx*u-x,q.a[1]+dz*u-z);if(d<bd){bd=d;best=q.s+u*q.l}}return best}
/* 정류장마다 dwell초 서는 순환 탈것: 모두의 시계가 같아서 다 같이 같은 자리에 서요. 출발·도착은 부드럽게 가감속해요. */
function dwellS(m,now){const st=m.stopS,n=st.length,run=m.L/m.speed,T=run+n*m.dwell;let u=((now+m.off/m.speed)%T+T)%T;
  for(let i=0;i<n;i++){const a=st[i],b=i+1<n?st[i+1]:st[0]+m.L,D=b-a,Tr=D/m.speed;if(u<m.dwell){m.atStop=i;m.next=i;return m.curS=a}u-=m.dwell;
    if(u<Tr){m.atStop=-1;m.next=(i+1)%n;const ta=Math.min(2.2,Tr/3),v=D/(Tr-ta);const s=u<ta?.5*v*u*u/ta:u<Tr-ta?.5*v*ta+v*(u-ta):D-.5*v*(Tr-u)*(Tr-u)/ta;return m.curS=a+s}u-=Tr}
  m.atStop=-1;return st[0]}
function skylineRing(W,o){const t=tex(2048,256,(g,w,h)=>{g.clearRect(0,0,w,h);let x=0;while(x<w){const bw=30+rnd()*70,bh=(o.min||40)+rnd()*(o.max||150);g.fillStyle=o.col||'#1a2232';g.fillRect(x,h-bh,bw,bh);
    if(o.lit)for(let yy=h-bh+6;yy<h-4;yy+=9)for(let xx=x+4;xx<x+bw-4;xx+=7){if(rnd()<o.lit){g.fillStyle=pick(['rgba(255,214,150,.9)','rgba(220,235,255,.8)','rgba(255,190,120,.85)']);g.fillRect(xx,yy,3,4)}}
    if(o.neon&&rnd()<.3){g.fillStyle=pick(['#ff4a8a','#4af0ff','#ffd040','#7aff6a']);g.fillRect(x+4,h-bh+8,bw-8,6)}x+=bw+2}});t.wrapS=THREE.RepeatWrapping;t.repeat.set(3,1);
  const m=new THREE.Mesh(new THREE.CylinderGeometry(o.r||170,o.r||170,o.h||70,64,1,true),new THREE.MeshBasicMaterial({map:t,transparent:true,side:THREE.BackSide,fog:false,depthWrite:false}));m.position.y=(o.h||70)/2-2;m.renderOrder=-5;P.add(m);return m}
function jeongja(W,x,z,face,o){o=o||{};const g=grp(x,z,face);const s=o.s||5,fh=.95;const wood=new THREE.MeshStandardMaterial({map:plank(28,40,40,3,3),roughness:.8});
  mesh(box(s+.6,.5,s+.6),mat(0x8a8478,.95),0,.25,0,g);mesh(box(s,.15,s),wood,0,fh,0,g);
  const red=mat(0x8a2a1e,.7);for(let i=0;i<4;i++)for(let j=0;j<4;j++){if(i>0&&i<3&&j>0&&j<3)continue;mesh(cyl(.13,.15,3,10),red,-s/2+.2+i*(s-.4)/3,fh+1.5,-s/2+.2+j*(s-.4)/3,g)}
  [-1,1].forEach(sd=>{mesh(box(s,.08,.08),red,0,fh+.55,sd*(s/2-.05),g);mesh(box(.08,.08,s),red,sd*(s/2-.05),fh+.55,0,g)});
  mesh(box(s+.2,.3,s+.2),mat(0x3f7a6a,.7),0,fh+3.1,0,g);mesh(roofGeo(s,s,2.1,1.3,'giwa'),giwaMat,0,fh+3.2,0,g);mesh(box(.6,.5,.6),mat(0x2a2c30),0,fh+5.4,0,g);
  mesh(box(1.4,.25,.9),mat(0x8a8478),0,.12,-(s/2+.7),g);
  const seats=[];const pts=o.seats||[[-1.2,-(s/2-.45)],[1.2,-(s/2-.45)]];const fx=-Math.sin(face),fz=-Math.cos(face);
  pts.forEach(([ox,oz])=>{const lx=Math.cos(face)*ox+Math.sin(face)*oz,lz=-Math.sin(face)*ox+Math.cos(face)*oz;const sx=x+lx,sz=z+lz;
    seats.push(addSeat(W,{x:sx,z:sz,face,hipsY:fh+.62,top:0,reach:0,items:'none',route:[[x-fx*(s/2+1.2),z-fz*(s/2+1.2)],[x-fx*.5,z-fz*.5],[sx,sz]]}))});
  W.obs.push(rectObs(x,z,s+.6,s+.6,face));return seats}
function stall(W,x,z,face,goods,canopy){const g=grp(x,z,face);const wd=mat(0x6a4a30);mesh(box(2.2,.1,1.1),wd,0,.6,0,g);[-1,1].forEach(a=>[-1,1].forEach(b=>mesh(box(.08,.6,.08),wd,a*1,.3,b*.48,g)));
  goods.forEach((c,i)=>{const k=i%4;if(k===0)for(let j=0;j<5;j++)mesh(sph(.12,8,6),mat(c),-.8+j*.12,.72,-.2+(j%2)*.15,g);else if(k===1){const b=mesh(cyl(.32,.24,.22,12),mat(0x9a7a48),-.1+i*.2,.76,.1,g);for(let j=0;j<4;j++)mesh(sph(.09,8,6),mat(c),-.1+i*.2+(rnd()-.5)*.3,.9,.1+(rnd()-.5)*.3,g)}else if(k===2)mesh(box(.5,.2,.6),mat(c),.6,.75,0,g);else{const r=mesh(cyl(.12,.12,.6,10),mat(c),.6,.8,.3,g);r.rotation.z=Math.PI/2}});
  if(canopy){[-1,1].forEach(a=>[-1,1].forEach(b=>mesh(cyl(.04,.04,2.4,6),wd,a*1.3,1.2,b*1.1,g)));const c=mesh(box(2.9,.04,2.5),mat(canopy,.9),0,2.42,0,g);c.rotation.x=.08}
  W.obs.push(rectObs(x,z,2.4,1.3,face))}
function zelkova(x,z,s){mesh(cyl(.5*s,.8*s,3.2*s,12),mat(0x4a3a2c,.95),x,1.6*s,z);[[1,3.2],[-1,3.4],[.3,3.8]].forEach(([d,y])=>{const b=mesh(cyl(.18*s,.3*s,2.4*s,8),mat(0x4a3a2c),x+d*.8*s,y*s,z,null);b.rotation.z=-d*.7});
  for(let i=0;i<16;i++){const a=rnd()*Math.PI*2,r=rnd()*3.4*s;const b=mesh(geo('blob',()=>new THREE.IcosahedronGeometry(1,3)),mat(pick([0x4a6a30,0x56783a,0x3e5c2a,0x60803e]),.92),x+Math.cos(a)*r,(4.6+rnd()*2.2)*s,z+Math.sin(a)*r);b.scale.set((1.4+rnd())*s,(1+rnd()*.5)*s,(1.4+rnd())*s)}}
const leafTex=tex(32,32,(g,w,h)=>{g.fillStyle='#fff';g.beginPath();g.ellipse(16,16,13,8,.6,0,7);g.fill()});
function leafFall(W,cx,cz,r,n,col){const pos=new Float32Array(n*3);for(let i=0;i<n;i++){pos[i*3]=cx+(rnd()-.5)*r*2;pos[i*3+1]=rnd()*8;pos[i*3+2]=cz+(rnd()-.5)*r*2}const gm=new THREE.BufferGeometry();gm.setAttribute('position',new THREE.BufferAttribute(pos,3));
  const p=new THREE.Points(gm,new THREE.PointsMaterial({color:col,size:.22,sizeAttenuation:true,map:leafTex,transparent:true,alphaTest:.3,depthWrite:false}));p.frustumCulled=false;P.add(p);W.fx.push({type:'leaves',p,cx,cz,r})}

/* ================= 조선 · 한양 저잣거리 (해질녘) ================= */

/* ================= 개화기 · 1900년대 전차 거리 (가을 오후) ================= */

/* ================= shared 60s-90s props ================= */
function barberPole(x,y,z){const t=tex(32,128,(g,w,h)=>{for(let i=-4;i<12;i++){g.fillStyle=['#d02020','#f4f4f4','#2040b0','#f4f4f4'][((i%4)+4)%4];g.beginPath();g.moveTo(0,i*16);g.lineTo(w,i*16-16);g.lineTo(w,i*16);g.lineTo(0,i*16+16);g.fill()}});t.wrapS=t.wrapT=THREE.RepeatWrapping;
  mesh(cyl(.16,.16,1,16),new THREE.MeshStandardMaterial({map:t,emissive:0xffffff,emissiveMap:t,emissiveIntensity:.35,roughness:.3}),x,y,z);mesh(sph(.18,12,8),mat(0xd8d8d8,.3,.6),x,y+.56,z);mesh(sph(.18,12,8),mat(0xd8d8d8,.3,.6),x,y-.56,z);return t}
function phoneBooth(x,z,ry,col){const g=grp(x,z,ry);const c=mat(col||0x2a5aa0,.5);mesh(box(1,.1,1),c,0,2.3,0,g);[-1,1].forEach(a=>[-1,1].forEach(b=>mesh(box(.08,2.3,.08),c,a*.46,1.15,b*.46,g)));mesh(box(.9,2.1,.04),new THREE.MeshStandardMaterial({color:0xcfe0ea,transparent:true,opacity:.35,roughness:.1}),0,1.15,-.46,g);
  mesh(box(.3,.45,.15),mat(col===0xe0a020?0xd04020:0x3a7a3a,.5),0,1.4,.38,g);const s=sign('공중전화',0,2.5,0,0,.25,{bg:'#f4f4f0',fg:'#2a4a8a',fs:60});s.parent.remove(s);g.add(s);s.position.set(0,2.5,-.52);s.rotation.y=Math.PI;W_obs_push(x,z,1.1,1.1)}
let W_cur=null;function W_obs_push(x,z,w,d){if(W_cur)W_cur.obs.push([x-w/2,z-d/2,x+w/2,z+d/2])}

/* ================= 1960년대 · 달동네 골목 (늦은 오후) ================= */

/* ================= 1970년대 · 시골 읍내 (여름 한낮) ================= */

/* ================= 1980년대 · 아파트 놀이터 (노을) ================= */
function apt(W,x,z,ry,o){o=o||{};const w=o.w||28,d=o.d||10,h=o.h||14.5;
  const g=bld(W,x,z,w,d,h,ry,{fac:{wall:o.wall||'#e8e0cc',style:'tile',floors:o.floors||5,cols:Math.round(w/2.8),frame:'#c8c0b0',glass:'#4a5868',lit:o.lit==null?.55:o.lit,winW:1.6,winH:.46,seed:o.seed||(x*13+z)|0},roof:'parapet',trim:0xb8b0a0,backFront:true,topCol:0x7a7468});
  const FL=o.floors||5;for(let f=1;f<FL;f++)mesh(box(w,.12,.5),mat(0xd8d0c0),0,f*h/FL,d/2+.2,g);
  const t=signTex(o.no||'101동',{bg:'rgba(0,0,0,0)',fg:'#5a6a8a',fs:120,font:SANS});const sm=mesh(new THREE.PlaneGeometry(4.6,1.6),new THREE.MeshStandardMaterial({map:t,transparent:true}),w/2+.02,h-2.2,0,g);sm.rotation.y=Math.PI/2;
  const sm2=sm.clone();sm2.position.x=-w/2-.02;sm2.rotation.y=-Math.PI/2;g.add(sm2);
  for(let i=-1;i<=1;i+=2){mesh(box(2.6,2.6,1.6),mat(0xd8d0c0),i*w/4,1.3,d/2+.8,g);mesh(box(1.6,2.2,.06),new THREE.MeshStandardMaterial({color:0xffe0a0,emissive:0xffd090,emissiveIntensity:.8}),i*w/4,1.1,d/2+1.61,g)}
  mesh(cyl(.9,.9,1.8,16),mat(0x3f7a5a,.5),w*.3,h+1.1,0,g);
  W.obs[W.obs.length-1]=rectObs(x,z,w+.4,d+3.4,ry);return g}
function swingSet(W,x,z,n,kids){kids=kids||[];const g=grp(x,z,0);const fm=mat(0xc83a2a,.5,.3);const w=n*1.4+.6;[-1,1].forEach(s=>{[-1,1].forEach(k=>{const l=mesh(cyl(.06,.06,2.9,8),fm,s*w/2,1.4,k*.6,g);l.rotation.x=k*.22})});mesh(cyl(.07,.07,w,8),fm,0,2.75,0,g).rotation.z=Math.PI/2;
  const seats=[];for(let i=0;i<n;i++){const sx=-w/2+.9+i*1.4;const pv=new THREE.Group();pv.position.set(sx,2.75,0);g.add(pv);const cm=mat(0x9a9a9a,.3,.8);[-.22,.22].forEach(o=>mesh(cyl(.012,.012,2.25,4),cm,o,-1.12,0,pv));mesh(box(.55,.05,.22),mat(0x2a4a8a,.6),0,-2.25,0,pv);
    if(kids.includes(i)){(W.kidSwings=W.kidSwings||[]).push({pv,x:x+sx,z,i});continue}
    const s=addSeat(W,{x:x+sx,z,face:0,hipsY:.5,top:0,reach:0,items:'none',route:[[x+sx,z+1.4],[x+sx,z]]});s.swing=pv;seats.push(s)}
  W.obs.push([x-w/2-.2,z-.9,x+w/2+.2,z-.4],[x-w/2-.2,z+.4,x+w/2+.2,z+.9]);(W.swings=W.swings||[]).push(...seats);return seats}
function seesaw(W,x,z){const g=grp(x,z,0);mesh(box(.4,.6,.4),mat(0x3a6aa8),0,.3,0,g);const pv=new THREE.Group();pv.position.y=.6;g.add(pv);mesh(box(3.6,.1,.3),mat(0xe0b030),0,0,0,pv);[-1,1].forEach(s=>mesh(box(.06,.4,.3),mat(0x3a3a3a),s*1.5,.2,0,pv));W.obs.push([x-1.9,z-.3,x+1.9,z+.3]);return pv}
function tent(W,x,z,ry,col){const g=grp(x,z,ry);const m=new THREE.MeshStandardMaterial({color:col||0xe07020,roughness:.8,transparent:true,opacity:.92,side:THREE.DoubleSide,emissive:col||0xe07020,emissiveIntensity:.35});
  mesh(box(4,2.2,3),m,0,1.1,0,g);const r=mesh(new THREE.CylinderGeometry(2.1,2.1,4.2,16,1,true,0,Math.PI),m,0,2.2,0,g);r.rotation.z=Math.PI/2;r.rotation.y=0;
  mesh(box(3,.1,.7),mat(0x8a6a4a),0,.95,1.2,g);mesh(box(1.2,.3,.5),mat(0x9a9a9a,.3,.7),-.8,1.1,1.2,g);for(let i=0;i<4;i++){const sk=mesh(cyl(.01,.01,.4,4),mat(0xd8c49a),-1.1+i*.1,1.35,1.2,g)}
  const l=new THREE.PointLight(0xffa050,.9,9);l.position.set(0,2,1.6);g.add(l);halo(x,1.8,z,4,0xff9a40,.6);W.obs.push(rectObs(x,z,4.2,3.2,ry))}

/* ================= 1990년대 · 학교 앞 문방구 거리 (하굣길) ================= */
function arcade(x,z,ry,col){const g=grp(x,z,ry);mesh(box(.7,1.5,.7),mat(col||0x2a2a6a,.5),0,.75,0,g);const sc=mesh(new THREE.PlaneGeometry(.5,.4),new THREE.MeshBasicMaterial({color:0x2a8aff}),0,1.15,.36,g);sc.rotation.x=-.25;
  mesh(box(.6,.06,.3),mat(0x1a1a1a),0,.85,.42,g);mesh(cyl(.02,.02,.12,6),mat(0xd02020),-.1,.94,.45,g);mesh(sph(.03,6,4),mat(0xd02020),-.1,1.01,.45,g);mesh(cyl(.03,.03,.02,8),mat(0xe0c020),.1,.89,.45,g);return sc}

/* ================= 2000년대 · 거리 응원의 밤 ================= */

/* ================= extra props for the bigger eras ================= */
function willow(x,z,s){mesh(cyl(.18*s,.3*s,3*s,10),mat(0x4a3a2c),x,1.5*s,z);const lm=mat(pick([0x8ab04a,0x9ac05a,0x7aa040]),.9);
  for(let i=0;i<14;i++){const a=i/14*Math.PI*2+rnd()*.3,r=(1+rnd()*1.2)*s;const b=mesh(geo('wstrand',()=>new THREE.SphereGeometry(1,8,10)),lm,x+Math.cos(a)*r,(3.4+rnd()*.6)*s,z+Math.sin(a)*r);b.scale.set(.35*s,(1.4+rnd()*.6)*s,.35*s)}
  const c=mesh(geo('blob',()=>new THREE.IcosahedronGeometry(1,3)),lm,x,4.6*s,z);c.scale.set(1.8*s,.9*s,1.8*s)}
function river(W,x0,z0,x1,z1,o){waterShaderPlane(W,x1-x0,z1-z0,(x0+x1)/2,(z0+z1)/2,.05,Object.assign({deep:0x1a3a48,shallow:0x3a6a70,sky:0x9ab8d8,hor:0xf0d0a0,rip:.22,spec:.6,flow:[0,.3]},o||{}));W.obs.push([x0,z0,x1,z1])}
function bank(x0,z0,x1,z1,col){const m=mesh(new THREE.PlaneGeometry(x1-x0,z1-z0),mat(col||0x7a6a4a,1),(x0+x1)/2,.03,(z0+z1)/2);m.rotation.x=-Math.PI/2}
function creek(W,x,z0,z1,w){river(W,x-w/2,z0,x+w/2,z1,{deep:0x2a4a4a,shallow:0x5a8a7a,rip:.4,flow:[0,.6]});for(let z=z0;z<z1;z+=1.4){rock(x-w/2-.2+(rnd()-.5)*.4,z,.5+rnd()*.3,0x8a8478);rock(x+w/2+.2+(rnd()-.5)*.4,z,.5+rnd()*.3,0x8a8478)}}

/* ================= 2000년대 낮 · 단지 앞 문방구와 놀이터 ================= */

/* ================= bigger eras: extra zones ================= */

/* ================= shared viewing decks: everyone sits together facing the view (north) ================= */
function viewDeck(W,x,z,o){const rows=o.rows||3,per=o.per||4,w=o.w||10,dep=o.dep||1.1,rise=o.rise||.38;const wood=o.mat||new THREE.MeshStandardMaterial({map:plank(28,38,40,3,1),roughness:.85});const side=mat(o.side||0x5a4030,.9);
  const z0=z-rows*dep/2;
  for(let r=0;r<rows;r++){const h=(r+1)*rise,zc=z0+dep*(r+.5);mesh(box(w,h,dep),side,x,h/2,zc);mesh(box(w,.06,dep),wood,x,h+.03,zc);
    for(let i=0;i<per;i++){const sx=x-w/2+w/per*(i+.5),sz=zc-dep*.18;addSeat(W,{x:sx,z:sz,face:0,hipsY:h+.48,top:0,reach:0,items:'none',route:o.fromSide?[[x-w/2-1.2,sz],[sx,sz]]:[[sx,z0-1.3],[sx,sz]]})}
    if(o.npcs)for(let k=0;k<(o.npcs[r]||0);k++){const i=Math.floor(rnd()*(per-1));const nx=x-w/2+w/per*(i+1),n=npc(W,{x:nx,z:zc-dep*.18,face:0,top:pick(o.tops||[0xd8c8b0,0x6a7a8a,0x9a6a5a,0xe0b8a0]),hat:o.hats?pick(o.hats):null,skirt:o.skirt||null,long:!!o.skirt,sit:true,sitY:h+.48});if(rnd()<.35)n.av.kind='relax'}}
  if(o.cushion)for(let r=0;r<rows;r++)for(let i=0;i<per;i++){const h=(r+1)*rise,zc=z0+dep*(r+.5);mesh(box(.6,.06,.5),mat(pick(o.cushion),.9),x-w/2+w/per*(i+.5),h+.09,zc-dep*.18)}
  if(o.sign){const sx=x+w/2+.8;mesh(cyl(.06,.06,2.2,8),mat(0x4a3a2a),sx,1.1,z0-.4);const s=sign(o.sign,sx,2.1,z0-.42,0,.42,Object.assign({bg:'#f2e8d0',fg:'#3a2a1a',font:SERIF,border:'#8a6a48'},o.signStyle||{}));}
  W.obs.push([x-w/2-.1,z0-.05,x+w/2+.1,z0+rows*dep+.1]);}
function addDeck(W){const id=W.id;
  if(id==='joseon')viewDeck(W,0,50,{w:11,rows:3,per:4,sign:'노을 마루',cushion:[0xc85a6a,0x6a7ab8,0xe0c860],npcs:[1,1,1],tops:HANBOK,hats:['gat','bun']});
  if(id==='gaehwa')viewDeck(W,0,49.4,{w:10,rows:3,per:4,sign:'음악당 객석',npcs:[1,1,0],tops:[0x2a2a30,0x3a3228,0xc85a6a],hats:['fedora','bun']});
  if(id==='y60')viewDeck(W,0,49.2,{w:8,rows:2,per:4,dep:1.3,rise:.42,sign:'평상 마당',cushion:[0xd04a3a,0x3a6aa0,0xe8c040],npcs:[1,1]});
  if(id==='y70')viewDeck(W,13,-17.8,{fromSide:true,w:14,rows:2,per:6,dep:1.2,rise:.4,sign:'기찻길 마루',npcs:[1,1],tops:[0xf4f0e8,0xc8d8e8,0x1a1c22],hats:['towel','cap']});
  if(id==='y80')viewDeck(W,0,13.8,{w:8,rows:2,per:4,dep:1,mat:mat(0x9a948a,.9),side:0x8a847a,sign:'놀이터 계단',signStyle:{font:SANS},npcs:[1,0]});
  if(id==='y90')viewDeck(W,14,-8.6,{w:12,rows:3,per:4,dep:.9,mat:mat(0xa89c88,.95),side:0x988c78,sign:'운동장 스탠드',signStyle:{font:SANS},npcs:[1,1,1],tops:[0x2a3a5a,0xf4f4f4]});
  if(id==='y00d')viewDeck(W,1,-8.6,{w:10,rows:3,per:4,dep:.9,mat:mat(0xb8b4ac,.9),side:0xa8a49c,sign:'벚꽃 계단',signStyle:{font:SANS},npcs:[1,1,0],tops:[0xff6a8a,0x5ab0ff,0xffd040]});
}

const ALL_MAPS={
  joseon:{name:'조선',cap:'조선 · 한양 저잣거리',desc:'해 질 녘 성곽길과 시전 거리, 탈춤 마당과 씨름판, 한강 나루와 반가 골목, 빨래터 개울 건너 단오 그네',sw:'linear-gradient(135deg,#2a3a72 10%,#f4a878 65%,#6a4a50)'},
  gaehwa:{name:'개화기',cap:'1900년대 · 전차 거리',desc:'전차가 오가는 거리, 붉은 벽돌 양관과 가스등, 노란 은행나무',sw:'linear-gradient(135deg,#5a8ad0 10%,#f2e6cc 60%,#8a4a3a)'},
  y60:{name:'1960년대',cap:'1960년대 · 달동네 골목',desc:'연탄 굴뚝 연기, 구멍가게와 만화방, 언덕 위 달동네 불빛',sw:'linear-gradient(135deg,#6a7aa0 10%,#f4c080 60%,#7a5a40)'},
  y70:{name:'1970년대',cap:'1970년대 · 시골 읍내',desc:'매미 우는 여름 한낮, 다방과 이발소, 논 너머로 지나가는 기차',sw:'linear-gradient(135deg,#3a7ad8 10%,#cfe4f4 55%,#6d8a3a)'},
  y80:{name:'1980년대',cap:'1980년대 · 아파트 놀이터',desc:'노을 지는 놀이터 그네, 불 켜지는 5층 아파트, 포장마차',sw:'linear-gradient(135deg,#4a3a7a 10%,#f08a8a 55%,#f4c890)'},
  y90:{name:'1990년대',cap:'1990년대 · 학교 앞 문방구 거리',desc:'하굣길 문방구 오락기와 분식집, 공중전화, 운동장 스탠드',sw:'linear-gradient(135deg,#6a9ad8 10%,#f8d8a0 60%,#c86a4a)'},
  y00d:{name:'2000년대 낮',cap:'2000년대 · 단지 앞 문방구와 놀이터',desc:'벚꽃 핀 단지 놀이터와 조합놀이대, 뽑기와 슬러시가 있는 문방구, 노란 학원 차',sw:'linear-gradient(135deg,#3a80e0 10%,#d8ecfa 55%,#f4b8c8)'},
  y00:{name:'2000년대 밤',cap:'2000년대 · 거리 응원의 밤',desc:'붉은 물결 거리 응원과 대형 전광판, 네온 간판, 편의점 파라솔',sw:'linear-gradient(135deg,#0a0c24 10%,#c8203a 60%,#ffd040)'},
};
/* 시대별 맵 코드는 time/eras/<id>.js에 있고, 그 시대에 처음 들어갈 때 불러와요(ensureEra).
   각 파일은 defineEra(id,{build,ext})로 자기를 등록해요. core.js의 함수와 상수는 전역이라 시대 파일에서 그대로 써요. */
const ERAS={},eraLoads={};
/* 1단계부터 life.js·radio.js가 끼어드는 자리예요. build: 맵 지을 때(병합 전), map: 맵을 다 지은 뒤, tick: 매 프레임, pub: 내 상태 보내기 직전 */
const HOOKS={build:[],map:[],tick:[],pub:[]};
function defineEra(id,o){ERAS[id]=o}
function ensureEra(id){if(ERAS[id])return Promise.resolve();if(eraLoads[id])return eraLoads[id];
  eraLoads[id]=new Promise((res,rej)=>{const sc=document.createElement('script');sc.src='time/eras/'+id+'.js?v='+TIME_V;sc.async=true;
    sc.onload=()=>ERAS[id]?res():rej(new Error('era '+id+' not registered'));sc.onerror=()=>{sc.remove();rej(new Error('era '+id+' load failed'))};document.head.appendChild(sc)})
    .catch(e=>{delete eraLoads[id];throw e});
  return eraLoads[id]}
const MAPS={};Object.keys(ALL_MAPS).forEach(k=>{MAPS[k]=Object.assign({},ALL_MAPS[k],{build:W=>{const e=ERAS[k];e.build(W);if(e.ext)e.ext(W)}})});
const MAP_IDS=Object.keys(MAPS);

/* ================= avatars ================= */
function makeAvatar(top,hair){
  const g=new THREE.Group();scene.add(g);const hips=new THREE.Group();g.add(hips);
  const topMat=std(top,.9),hairMat=std(hair,.75);const torso=new THREE.Group();hips.add(torso);
  mesh(cyl(.27,.33,.62,20),topMat,0,.31,0,torso);const sh=mesh(sph(.27,20),topMat,0,.62,0,torso);sh.scale.y=.55;
  const headPivot=new THREE.Group();headPivot.position.y=.66;torso.add(headPivot);
  const head=mesh(sph(.4,28,20),M.skin,0,.38,0,headPivot);const hairM=mesh(sph(.42,28,20),hairMat,0,.43,.06,headPivot);head.userData.lo=sph(.4,12,9);hairM.userData.lo=sph(.42,12,9);
  mesh(sph(.035,8,6),M.eye,-.13,.34,-.375,headPivot);mesh(sph(.035,8,6),M.eye,.13,.34,-.375,headPivot);
  const arm=s=>{const p=new THREE.Group();p.position.set(s*.34,.55,0);torso.add(p);mesh(cyl(.085,.08,.42,10),topMat,0,-.21,0,p);mesh(sph(.09,12,8),M.skin,0,-.44,0,p);return p};
  const leg=s=>{const p=new THREE.Group();p.position.set(s*.14,0,0);hips.add(p);mesh(cyl(.1,.095,.5,10),M.pants,0,-.25,0,p);const f=mesh(sph(.11,12,8),M.shoe,0,-.52,-.04,p);f.scale.set(1,.7,1.4);return p};
  const av={g,hips,torso,headPivot,head,topMat,hairMat,armL:arm(-1),armR:arm(1),legL:leg(-1),legR:leg(1),kind:'stand',phase:Math.random()*10,sitY:.62,cur:null,face:0,gift:null,giftKind:null};
  g.traverse(o=>{if(o.isMesh)o.castShadow=true});av.cur=poseTarget(av,0);applyPose(av);POOL.roots.add(g);return av;
}
function disposeAvatar(av){unpoolAvatar(av);scene.remove(av.g);av.topMat.dispose();av.hairMat.dispose()}
function poseTarget(av,t){
  const p=av.phase,T={hipsY:av.sitY,legs:Math.PI/2,swing:0,torso:-.04,head:.04,aLx:.62,aRx:.62,aLz:.22,aRz:-.22,bob:0};
  switch(av.kind){
    case 'stand':Object.assign(T,{hipsY:.55,legs:0,torso:0,head:0,aLx:.05,aRx:av.gift?.55:.05,aLz:.12,aRz:-.12});break;
    case 'walk':{const s=Math.sin(t*10+p)*.55;Object.assign(T,{hipsY:.55,legs:0,swing:s,torso:.06,head:0,aLx:-s*.8,aRx:av.gift?.55:s*.8,aLz:.15,aRz:-.15,bob:Math.abs(Math.sin(t*10+p))*.06});break}
    case 'wave':Object.assign(T,{hipsY:.55,legs:0,torso:0,head:-.08,aLx:.05,aRx:Math.PI-.3,aLz:.12,aRz:-.35+Math.sin(t*9)*.28});break;
    case 'study':Object.assign(T,{torso:.18,head:.36+Math.sin(t*.7+p)*.05,aLx:1.32,aRx:1.4+Math.sin(t*9+p)*.05,aLz:.18,aRz:-.12+Math.sin(t*4.5+p)*.07});break;
    case 'stretch':Object.assign(T,{torso:-.12,head:-.28,aLx:Math.PI-.12,aRx:Math.PI-.12,aLz:.28,aRz:-.28});break;
    case 'rod':Object.assign(T,{torso:.06,head:.22+Math.sin(t*.5+p)*.04,aLx:.95,aRx:1.0,aLz:.18,aRz:-.04});break;
    case 'cast':Object.assign(T,{torso:-.12,head:0,aLx:.9,aRx:2.6,aLz:.18,aRz:-.04});break;
    case 'reel':Object.assign(T,{torso:-.16,head:.12,aLx:1.15,aRx:.95+Math.sin(t*15)*.08,aLz:.1,aRz:-.04});break;
    case 'hold':Object.assign(T,{torso:-.06,head:-.08,aLx:1.75,aRx:1.75,aLz:.12,aRz:-.12});break;
    case 'gaze':Object.assign(T,{torso:-.16,head:-.04+Math.sin(t*.4+p)*.05,aLx:.55,aRx:.55,aLz:.3,aRz:-.3,bob:Math.sin(t*.9+p)*.008});break;
    case 'roast':Object.assign(T,{torso:.12,head:.32,aLx:.6,aRx:1.45+Math.sin(t*1.3+p)*.04,aLz:.22,aRz:-.05});break;
    case 'eat':Object.assign(T,{torso:0,head:-.15,aLx:.6,aRx:2.5,aLz:.22,aRz:.55});break;
    case 'toss':Object.assign(T,av.sitting?{aLx:.6,aRx:2.4,aRz:-.1}:{hipsY:.55,legs:0,torso:.1,head:0,aLx:.05,aRx:2.4,aLz:.12,aRz:-.1});break;
    case 'sip':Object.assign(T,{torso:0,head:-.2,aLx:1.05,aRx:2.35,aLz:.08,aRz:.5});break;
    case 'sipStand':Object.assign(T,{hipsY:.55,legs:0,torso:0,head:-.2,aLx:.05,aRx:2.35,aLz:.12,aRz:.5});break;
    case 'cheer':{const j=Math.max(0,Math.sin(t*5.2+p));Object.assign(T,{hipsY:.55,legs:0,torso:0,head:-.25,aLx:Math.PI-.25+Math.sin(t*5.2+p)*.2,aRx:Math.PI-.25+Math.sin(t*5.2+p)*.2,aLz:.35,aRz:-.35,bob:j*.18});break}
    case 'relax':Object.assign(T,{torso:-.06,head:-.05+Math.sin(t*.5+p)*.06,aLx:.45,aRx:av.gift?1.2:.45,aLz:.28,aRz:-.28});break;
  }
  if(av.lying&&(av.kind==='idle'||av.kind==='gaze'||av.kind==='relax'||av.kind==='stretch'))Object.assign(T,{hipsY:av.sitY,legs:Math.PI/2,swing:0,torso:-1.42,head:-.1+Math.sin(t*.3+p)*.05,aLx:.12,aRx:.12,aLz:.14,aRz:-.14,bob:Math.sin(t*.8+p)*.006});
  return T;
}
function applyPose(av){const c=av.cur;av.hips.position.y=c.hipsY+c.bob;av.torso.rotation.x=-c.torso;av.headPivot.rotation.x=-c.head;av.armL.rotation.x=c.aLx;av.armR.rotation.x=c.aRx;av.armL.rotation.z=-c.aLz;av.armR.rotation.z=-c.aRz;av.legL.rotation.x=c.legs+c.swing;av.legR.rotation.x=c.legs-c.swing}
function animate(av,dt,t){
  const T=poseTarget(av,t),k=1-Math.exp(-dt*9),c=av.cur;
  for(const key in T)c[key]+=(T[key]-c[key])*(key==='swing'||key==='bob'||(key==='aRz'&&av.kind==='wave')?1:k);applyPose(av);
  let d=av.face-av.g.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));av.g.rotation.y+=d*k;
}

/* ================= gifts (drinks you get for supporting) ================= */
const GIFTS={slush:'파란 슬러시',makgeolli:'막걸리 한 사발',gabae:'가배차',cider:'병 사이다',ssanghwa:'쌍화차',tteok:'컵떡볶이',ade:'블루 레모네이드',odeng:'어묵 국물',yuja:'유자차',choco:'핫초코',can:'캔커피',tea:'율무차',milk:'바나나우유',aa:'아이스 아메리카노'};
function giftMesh(kind){
  const g=new THREE.Group(),n=new THREE.Group();g.add(n);n.scale.setScalar(1.75);let liq=null;
  if(kind==='slush'){mesh(cyl(.06,.045,.17,16),new THREE.MeshStandardMaterial({color:0xf4f8ff,transparent:true,opacity:.4,roughness:.1}),0,.085,0,n);liq=mesh(cyl(.056,.043,.15,16),new THREE.MeshStandardMaterial({color:0x2a8aff,emissive:0x0a2a6a,roughness:.5}),0,.078,0,n);const dm=mesh(sph(.058,14,8),new THREE.MeshStandardMaterial({color:0x4aa0ff,roughness:.6}),0,.16,0,liq);dm.scale.y=.6;dm.position.set(0,.08,0);const st=mesh(cyl(.006,.006,.24,6),std(0xff4a6a,.5),.015,.2,0,n);st.rotation.z=-.15}
  else if(kind==='makgeolli'){mesh(cyl(.09,.05,.075,18),std(0xf2ede2,.45),0,.04,0,n);liq=mesh(cyl(.082,.082,.004,18),std(0xf0eadc,.7),0,.07,0,n)}
  else if(kind==='gabae'){mesh(cyl(.09,.09,.01,18),std(0xf4f0e8,.35),0,.005,0,n);mesh(cyl(.05,.038,.08,16),std(0xf4f0e8,.35),0,.05,0,n);const hd=mesh(geo('mugh2',()=>new THREE.TorusGeometry(.025,.007,6,12)),std(0xf4f0e8,.35),.055,.05,0,n);hd.rotation.y=Math.PI/2;liq=mesh(cyl(.046,.046,.004,16),std(0x3a2214,.4),0,.085,0,n)}
  else if(kind==='cider'){mesh(cyl(.045,.045,.16,14),new THREE.MeshStandardMaterial({color:0x3a8a5a,transparent:true,opacity:.75,roughness:.1}),0,.08,0,n);mesh(cyl(.016,.04,.08,12),new THREE.MeshStandardMaterial({color:0x3a8a5a,transparent:true,opacity:.75,roughness:.1}),0,.2,0,n);mesh(cyl(.02,.02,.012,10),std(0xd8c040,.4,.6),0,.245,0,n);mesh(box(.07,.06,.004),std(0xf4efe2,.6),0,.08,-.046,n)}
  else if(kind==='ssanghwa'){mesh(cyl(.06,.045,.09,16),std(0xf4f0e8,.35),0,.045,0,n);mesh(cyl(.08,.08,.008,16),std(0xf4f0e8,.35),0,.004,0,n);liq=mesh(cyl(.056,.056,.004,16),std(0x5a2a14,.5),0,.085,0,n);const y=mesh(sph(.018,10,8),std(0xf4b020,.4),0,.09,0,n);y.scale.y=.5;liq.add(y);y.position.set(0,.004,0)}
  else if(kind==='tteok'){mesh(cyl(.06,.045,.12,14),std(0xf4f0e8,.6),0,.06,0,n);for(let i=0;i<5;i++){const t=mesh(cyl(.012,.012,.06,8),std(0xd8402a,.5),(Math.random()-.5)*.06,.12,(Math.random()-.5)*.06,n);t.rotation.z=Math.PI/2;t.rotation.y=Math.random()*3}const pk=mesh(cyl(.003,.003,.16,4),std(0xd8c49a),.02,.17,0,n);pk.rotation.z=.25}
  else if(kind==='odeng'){mesh(cyl(.058,.045,.13,16),std(0xf1e6cf,.8),0,.065,0,n);liq=mesh(cyl(.054,.054,.006,16),std(0x9a6a3a,.8),0,.125,0,n);const sk=mesh(cyl(.005,.005,.3,4),std(0xd9c49a,.8),.02,.17,0,n);sk.rotation.z=.2}
  else if(kind==='yuja'){mesh(cyl(.068,.06,.12,16),std(0x3f5670,.45),0,.06,0,n);mesh(cyl(.07,.07,.008,16),std(0xf3ecdc,.5),0,.12,0,n);const hd=mesh(geo('mugh',()=>new THREE.TorusGeometry(.035,.01,6,12)),std(0x3f5670,.45),.075,.065,0,n);hd.rotation.y=Math.PI/2;
    liq=mesh(cyl(.062,.062,.006,16),std(0xe8a632,.5),0,.112,0,n);for(let i=0;i<4;i++)mesh(box(.02,.004,.006),std(0xf3d36a,.6),-.03+i*.02,.117,(i%2)*.02-.01,n)}
  else if(kind==='choco'){mesh(cyl(.068,.06,.12,16),std(0xb5523b,.45),0,.06,0,n);mesh(cyl(.07,.07,.008,16),std(0xf3ecdc,.5),0,.12,0,n);const hd=mesh(geo('mugh',()=>new THREE.TorusGeometry(.035,.01,6,12)),std(0xb5523b,.45),.075,.065,0,n);hd.rotation.y=Math.PI/2;
    liq=mesh(cyl(.062,.062,.006,16),std(0x4a2a18,.6),0,.112,0,n);for(let i=0;i<3;i++)mesh(box(.018,.018,.018),std(0xfdfaf2,.7),-.02+i*.02,.118,(i%2)*.02-.01,n)}
  else if(kind==='can'){mesh(cyl(.05,.05,.15,16),std(0x34507a,.35,.5),0,.075,0,n);mesh(cyl(.048,.048,.012,16),M.metal,0,.156,0,n);mesh(box(.05,.06,.004),std(0xf3ecdc,.6),0,.08,-.05,n)}
  else if(kind==='tea'){mesh(cyl(.058,.045,.13,16),std(0xf1e6cf,.8),0,.065,0,n);mesh(box(.04,.03,.003),std(0xb5523b,.6),0,.07,-.052,n);liq=mesh(cyl(.054,.054,.006,16),std(0xb89668,.8),0,.125,0,n)}
  else if(kind==='milk'){const b=mesh(sph(.065,16,12),std(0xf3d36a,.5),0,.08,0,n);b.scale.y=1.25;mesh(cyl(.03,.035,.05,12),std(0xf3d36a,.5),0,.17,0,n);mesh(cyl(.034,.034,.025,12),std(0x2f7a4a,.5),0,.205,0,n)}
  else if(kind==='ade'){mesh(cyl(.062,.048,.2,18),new THREE.MeshStandardMaterial({color:0xe8f6ff,transparent:true,opacity:.3,roughness:.08}),0,.1,0,n);
    liq=mesh(cyl(.056,.045,.16,18),new THREE.MeshStandardMaterial({color:0x2a9ae8,emissive:0x0a3a6a,roughness:.25,transparent:true,opacity:.92}),0,.088,0,n);
    const lm=mesh(cyl(.045,.045,.008,16),std(0xf2e04a,.5),.035,.19,0,n);lm.rotation.z=Math.PI/2;lm.rotation.y=.4;
    for(let i=0;i<3;i++)mesh(box(.03,.03,.03),new THREE.MeshStandardMaterial({color:0xffffff,transparent:true,opacity:.55}),-.015+i*.015,.15+i*.01,(i%2)*.02-.01,n);
    const st=mesh(cyl(.007,.007,.28,6),std(0xf2f4f6,.5),-.015,.2,0,n);st.rotation.z=-.18}
  else if(kind==='aa'){mesh(cyl(.062,.05,.18,16),new THREE.MeshStandardMaterial({color:0xe8f0f2,transparent:true,opacity:.35,roughness:.1}),0,.09,0,n);
    liq=mesh(cyl(.054,.046,.14,16),std(0x2b1a10,.4),0,.08,0,n);mesh(box(.035,.035,.035),new THREE.MeshStandardMaterial({color:0xffffff,transparent:true,opacity:.6}),.015,.14,.01,n);
    const st=mesh(cyl(.007,.007,.26,6),std(0x2f7a4a,.5),.015,.17,0,n);st.rotation.z=.15}
  g.userData.liq=liq;return g;
}
function setLevel(av,l){const q=av.gift&&av.gift.userData.liq;if(!q)return;l=clamp(l,0,1);
  if(av.giftKind==='aa'||av.giftKind==='ade'||av.giftKind==='slush'){const k=Math.max(.06,l);q.scale.y=k;q.position.y=.01+.07*k}else if(av.giftKind==='makgeolli'){q.position.y=.025+.045*l;q.visible=l>.02}else if(av.giftKind==='gabae'||av.giftKind==='ssanghwa'){q.position.y=.02+.065*l;q.visible=l>.02}else if(av.giftKind==='tea'||av.giftKind==='odeng'){q.position.y=.02+.105*l;q.visible=l>.02}else if(av.giftKind==='choco'||av.giftKind==='yuja'){q.position.y=.015+.097*l;q.visible=l>.02}}
function setGift(av,kind){
  kind=GIFTS[kind]?kind:null;if(av.giftKind===kind)return;
  if(av.gift&&av.gift.parent)av.gift.parent.remove(av.gift);av.gift=null;av.giftKind=kind;
  if(kind){av.gift=giftMesh(kind);av.armR.add(av.gift);av.gift.position.set(0,-.62,-.1)}
}
/* a seated avatar keeps its drink on the desk; it is in hand while standing or sipping */
function placeGift(av,seat){
  const g=av.gift;if(!g)return;
  if(seat&&av.kind!=='sip'){if(g.parent!==av.g)av.g.add(g);g.position.set(.48,seat.top+.004,-(seat.reach+.12))}
  else{if(g.parent!==av.armR)av.armR.add(g);g.position.set(0,-.62,-.1)}
}

/* ================= staff (one per map; supporting gets you a drink) ================= */
const STAFF={
  joseon:{role:'주막 주모',title:'주막 주모',gift:'makgeolli',say:'어서 오시오, 길손! 해 지는 저잣거리 구경엔 막걸리 한 사발이 제격이지요. 이 주막 등잔 기름값을 조금 보태 주시면 시원하게 한 사발 떠 드리리다.',
    menu:[['막걸리 한 사발','닷 푼'],['막걸리 + 파전','한 냥'],['등잔 기름값','마음대로']],thanks:'주모: 자, 막걸리 한 사발 나왔소. 정자에 앉아 노을 보며 드시구려!',later:'주모: 그럼 천천히 구경하다 가시오.'},
  gaehwa:{role:'끽다점 주인',title:'끽다점 주인',gift:'gabae',say:'어서 오십시오. 요즘 장안에서 제일 신식인 가배차가 있습니다. 전차 구경하며 한 잔 하시지요. 가스등 기름값을 조금 보태 주시면 바로 내려 드리겠습니다.',
    menu:[['가배차','십 전'],['가배차 + 양과자','이십 전'],['가스등 기름값','마음대로']],thanks:'주인: 따끈한 가배차 나왔습니다. 정류장 벤치가 전차 구경 명당이지요.',later:'주인: 예, 천천히 둘러보십시오.'},
  y60:{role:'구멍가게 할머니',title:'행복상회 할머니',gift:'cider',say:'아이고 왔나. 골목 끝까지 걸어오느라 목마르제? 할매 가게 연탄값 쪼매 보태 주면 시원한 병 사이다 하나 따 주께.',
    menu:[['병 사이다','20원'],['사이다 + 눈깔사탕','30원'],['연탄 한 장 값','마음대로']],thanks:'할머니: 옛다, 사이다. 평상에 앉아서 천천히 마시래이.',later:'할머니: 그래, 놀다 가라.'},
  y70:{role:'다방 마담',title:'읍내 다방 마담',gift:'ssanghwa',say:'어머, 손님 오셨네. 버스 기다리는 동안 우리 다방 쌍화차 한 잔 어때요? 노른자 동동 띄워서. 선풍기 전기세 조금만 보태 주시면 바로 타 드릴게요.',
    menu:[['쌍화차 (노른자 동동)','150원'],['쌍화차 + 커피','250원'],['선풍기 전기세','마음대로']],thanks:'마담: 쌍화차 나왔어요. 느티나무 평상에 누우면 하늘이 예뻐요.',later:'마담: 그래요, 쉬었다 가요.'},
  y80:{role:'포장마차 사장님',title:'포장마차 사장님',gift:'odeng',say:'어서 와요! 놀이터 불 켜질 때 어묵 국물 한 컵이 최고지. 카바이드 등불값 조금만 보태 주면 뜨끈하게 한 컵 떠 줄게요.',
    menu:[['어묵 국물','200원'],['어묵 두 꼬치 + 국물','500원'],['등불값','마음대로']],thanks:'사장님: 뜨거우니까 호호 불어 마셔요. 그네 타면서 먹어도 되고!',later:'사장님: 그래요, 또 와요.'},
  y90:{role:'분식집 이모',title:'학교 앞 분식집 이모',gift:'tteok',say:'얘, 학원 가기 전에 떡볶이 한 컵 먹고 가! 오락기 전기세 조금만 보태 주면 이모가 컵떡볶이 꾹꾹 눌러 담아 줄게.',
    menu:[['컵떡볶이','500원'],['떡볶이 + 튀김 세 개','1,000원'],['오락기 전기세','마음대로']],thanks:'이모: 자, 떡볶이! 운동장 스탠드에서 먹으면 꿀맛이야.',later:'이모: 그래, 숙제하고 또 와~'},
  y00d:{role:'문방구 사장님',title:'학교 앞 문방구 사장님',gift:'slush',say:'어이 친구, 뽑기 한 판 하고 갈래? 오늘같이 더운 날엔 파란 슬러시지! 뽑기 기계 전기세 조금만 보태 주면 슬러시 꾹꾹 눌러 담아 줄게.',
    menu:[['슬러시 (파랑)','500원'],['슬러시 + 쫀드기','800원'],['뽑기 기계 전기세','마음대로']],thanks:'사장님: 여기 슬러시! 머리 띵하니까 천천히 먹어. 정자에 앉아서 먹으면 시원해.',later:'사장님: 그래, 학원 늦지 말고!'},
  y00:{role:'편의점 알바생',title:'24시 편의점 알바생',gift:'milk',say:'어서오세요~ 응원하느라 목 쉬셨죠? 파라솔에서 바나나우유 하나 드시고 가요. 전광판 전기세 조금만 보태 주시면 바로 꺼내 드릴게요.',
    menu:[['바나나우유','700원'],['바나나우유 + 삼각김밥','1,400원'],['전광판 전기세','마음대로']],thanks:'알바생: 감사합니다~ 대~한민국! 파라솔 자리 비어 있어요.',later:'알바생: 네~ 안녕히 가세요!'},
};
function addStaff(W,o){
  const av=makeAvatar(o.top,o.hair);W.group.add(av.g);av.g.position.set(o.x,0,o.z);av.face=o.face;av.g.rotation.y=o.face;av.kind='stand';
  if(o.apron)mesh(box(.46,.52,.05),std(o.apron,.8),0,.3,-.315,av.torso);
  const hit=mesh(box(1.3,2.2,1.3),M.hit,o.x,1.1,o.z);hit.userData.staff=true;W.hits.push(hit);
  const tag=document.createElement('div');tag.className='tag staff';{const d=STAFF[W.id];tag.append(Object.assign(document.createElement('span'),{textContent:d.role+'에게 후원하기'}),Object.assign(document.createElement('small'),{textContent:GIFTS[d.gift]+' 드려요',style:'font-weight:500;opacity:.8'}))}labelsEl.appendChild(tag);
  const beacon=mesh(geo('beacon',()=>new THREE.RingGeometry(.7,.85,48)),new THREE.MeshBasicMaterial({color:0xf2b65e,transparent:true,opacity:.7,depthWrite:false,side:THREE.DoubleSide}),o.ip[0],.02,o.ip[1]);beacon.rotation.x=-Math.PI/2;
  const bdisc=mesh(geo('bdisc',()=>new THREE.CircleGeometry(.7,48)),new THREE.MeshBasicMaterial({color:0xf2b65e,transparent:true,opacity:.12,depthWrite:false}),o.ip[0],.018,o.ip[1]);bdisc.rotation.x=-Math.PI/2;
  W.staff={beacon,av,ip:o.ip,x:o.x,z:o.z,face:o.face,tag,def:STAFF[W.id],near:false,waveT:0};
}
function staffTick(dt,t){
  const s=world&&world.staff;if(!s)return;{const k=1+.12*Math.sin(t*2.6);s.beacon.scale.set(k,k,1);s.beacon.material.opacity=.45+.3*(Math.sin(t*2.6)*.5+.5)}const p=player.g.position;
  const d=Math.hypot(p.x-s.x,p.z-s.z),near=d<3.2&&!!curMap;
  if(near&&!s.near)s.waveT=1.8;s.near=near;s.waveT-=dt;
  s.av.kind=s.waveT>0?'wave':'stand';
  s.av.face=near?Math.atan2(-(p.x-s.x),-(p.z-s.z)):s.face;
  animate(s.av,dt,t);place(s.tag,s.av.head,.62);if(d>18)s.tag.hidden=true;
}

/* ================= walk grid + A* ================= */
let CS=.25;let GX0=-13,GZ0=-10,GW=104,GH=84,BX=[-12.6,-9.6,12.6,10.6],blocked=new Uint8Array(GW*GH);
/* cs: 맵마다 격자 간격을 바꿀 수 있어요(기본 .25). 넓은 맵은 W.cs로 키워서 길찾기를 가볍게 해요. */
function setGrid(b,cs){CS=cs||.25;BX=[b[0]+.4,b[1]+.4,b[2]-.4,b[3]-.4];GX0=b[0];GZ0=b[1];GW=Math.ceil((b[2]-b[0])/CS);GH=Math.ceil((b[3]-b[1])/CS);blocked=new Uint8Array(GW*GH)}
function clampX(x){return clamp(x,BX[0],BX[2])}function clampZ(z){return clamp(z,BX[1],BX[3])}
const cellX=x=>Math.floor((x-GX0)/CS),cellZ=z=>Math.floor((z-GZ0)/CS);
/* 장애물마다 덮는 칸 범위만 칠해요(칸 수 × 장애물 수를 다 돌지 않아 넓은 맵에서도 빨라요). 칸 판정식은 예전과 똑같아요. */
function buildGrid(obs){
  const R=.32;
  for(let j=0;j<GH;j++)for(let i=0;i<GW;i++){const x=GX0+(i+.5)*CS,z=GZ0+(j+.5)*CS;blocked[j*GW+i]=x<BX[0]||x>BX[2]||z<BX[1]||z>BX[3]?1:0}
  for(const o of obs){
    const i0=Math.max(0,Math.floor((o[0]-R-GX0)/CS-.5)),i1=Math.min(GW-1,Math.ceil((o[2]+R-GX0)/CS-.5));
    const j0=Math.max(0,Math.floor((o[1]-R-GZ0)/CS-.5)),j1=Math.min(GH-1,Math.ceil((o[3]+R-GZ0)/CS-.5));
    for(let j=j0;j<=j1;j++){const z=GZ0+(j+.5)*CS;if(!(z>o[1]-R&&z<o[3]+R))continue;
      for(let i=i0;i<=i1;i++){const x=GX0+(i+.5)*CS;if(x>o[0]-R&&x<o[2]+R)blocked[j*GW+i]=1}}}
}
function isBlocked(x,z){const i=cellX(x),j=cellZ(z);if(i<0||j<0||i>=GW||j>=GH)return true;return blocked[j*GW+i]===1}
function nearestFree(i,j){i=clamp(i,0,GW-1);j=clamp(j,0,GH-1);if(!blocked[j*GW+i])return j*GW+i;
  for(let r=1;r<16;r++)for(let dj=-r;dj<=r;dj++)for(let di=-r;di<=r;di++){if(Math.max(Math.abs(di),Math.abs(dj))!==r)continue;const a=i+di,b=j+dj;if(a>=0&&b>=0&&a<GW&&b<GH&&!blocked[b*GW+a])return b*GW+a}return -1}
const NB=[[1,0,1],[-1,0,1],[0,1,1],[0,-1,1],[1,1,1.414],[1,-1,1.414],[-1,1,1.414],[-1,-1,1.414]];
/* 길찾기 버퍼는 격자 크기마다 한 번만 만들고, 검색 번호(gen)로 지난 검색 값을 무시해요. */
let astarBuf=null;
function astar(sx,sz,tx,tz){
  const si=nearestFree(cellX(sx),cellZ(sz)),ti=nearestFree(cellX(tx),cellZ(tz));if(si<0||ti<0)return null;
  const N=GW*GH;if(!astarBuf||astarBuf.N!==N)astarBuf={N,g:new Float32Array(N),f:new Int32Array(N),seen:new Uint32Array(N),shut:new Uint32Array(N),gen:0};
  const B=astarBuf;if(++B.gen>4e9){B.seen.fill(0);B.shut.fill(0);B.gen=1}
  const gen=B.gen,gv=B.g,fv=B.f,seen=B.seen,shut=B.shut,gOf=n=>seen[n]===gen?gv[n]:Infinity,fromOf=n=>seen[n]===gen?fv[n]:-1;
  const tI=ti%GW,tJ=(ti/GW)|0,h=n=>{const dx=Math.abs(n%GW-tI),dz=Math.abs(((n/GW)|0)-tJ);return Math.max(dx,dz)+.414*Math.min(dx,dz)};
  const hp=[],hf=[];
  const push=(n,f)=>{hp.push(n);hf.push(f);let i=hp.length-1;while(i>0){const q=(i-1)>>1;if(hf[q]<=hf[i])break;[hp[q],hp[i]]=[hp[i],hp[q]];[hf[q],hf[i]]=[hf[i],hf[q]];i=q}};
  const pop=()=>{const top=hp[0],ln=hp.pop(),lf=hf.pop();if(hp.length){hp[0]=ln;hf[0]=lf;let i=0;for(;;){const l=2*i+1,r=l+1;let m=i;if(l<hp.length&&hf[l]<hf[m])m=l;if(r<hp.length&&hf[r]<hf[m])m=r;if(m===i)break;[hp[m],hp[i]]=[hp[i],hp[m]];[hf[m],hf[i]]=[hf[i],hf[m]];i=m}}return top};
  gv[si]=0;fv[si]=-1;seen[si]=gen;push(si,h(si));
  while(hp.length){const cur=pop();if(cur===ti)break;if(shut[cur]===gen)continue;shut[cur]=gen;const ci=cur%GW,cj=(cur/GW)|0;
    for(const [di,dj,c] of NB){const a=ci+di,b=cj+dj;if(a<0||b<0||a>=GW||b>=GH)continue;const n=b*GW+a;if(blocked[n]||shut[n]===gen)continue;
      if(di&&dj&&(blocked[cj*GW+a]||blocked[b*GW+ci]))continue;const ng=gv[cur]+c;if(ng<gOf(n)){gv[n]=ng;fv[n]=cur;seen[n]=gen;push(n,ng+h(n))}}}
  if(ti!==si&&fromOf(ti)===-1)return null;
  const cells=[];for(let c=ti;c!==-1;c=fromOf(c))cells.push(c);cells.reverse();
  const pts=cells.map(c=>[GX0+((c%GW)+.5)*CS,GZ0+(((c/GW)|0)+.5)*CS]);
  if(!isBlocked(tx,tz))pts.push([tx,tz]);
  return smooth(sx,sz,pts);
}
function los(ax,az,bx,bz){const d=Math.hypot(bx-ax,bz-az),n=Math.ceil(d/.1);for(let k=1;k<n;k++){const u=k/n;if(isBlocked(ax+(bx-ax)*u,az+(bz-az)*u))return false}return true}
function smooth(sx,sz,pts){const out=[];let cx=sx,cz=sz,i=0;while(i<pts.length){let j=pts.length-1;while(j>i&&!los(cx,cz,pts[j][0],pts[j][1]))j--;out.push(pts[j]);cx=pts[j][0];cz=pts[j][1];i=j+1}return out}
function freeMove(dx,dz){const p=player.g.position,stuck=isBlocked(p.x,p.z);if(stuck||!isBlocked(p.x+dx,p.z))p.x+=dx;if(stuck||!isBlocked(p.x,p.z+dz))p.z+=dz}

/* ================= world state ================= */
let world=null,curMap=null;
const labelsEl=$('#labels');
const player=makeAvatar(me.top,me.hair);
player.seat=null;player.target=null;player.full=[];player.idx=0;player.onArrive=null;player.stretchIn=8;player.free=false;
let mySeatAt=0,myPeer='~';
const meTag=document.createElement('div');meTag.className='tag me';meTag.innerHTML='<span>나</span><em style="font-style:normal"></em>';labelsEl.appendChild(meTag);
const meTagName=meTag.querySelector('em');
const infoTag=document.createElement('div');infoTag.className='tag info';infoTag.hidden=true;labelsEl.appendChild(infoTag);
function refreshMe(){if(me.gift&&!GIFTS[me.gift])me.gift=null;meTagName.textContent=me.name;player.topMat.color.setHex(me.top);setGift(player,me.gift);setLevel(player,sipLevel())}
function sipLevel(){return clamp((Number.isFinite(me.sips)?me.sips:5)/5,0,1)}
refreshMe();
const FOCUS_LOCK='낚멍 타이머가 도는 중에는 일어날 수 없어요. 타이머를 멈춰 주세요.';

function loadMap(id){
  waterMats.length=0;skyDome=null;
  eraReset();
  if(world){disposeBatches(world);scene.remove(world.group);if(world.staff)world.staff.tag.remove()}
  rnd=mulberry32(id.length*977+13);
  const g=new THREE.Group();scene.add(g);P=g;
  const W={id,group:g,seats:[],hits:[],obs:[],staff:null};LIGHT_BUILD=typeof lightBuildFor==='function'?lightBuildFor(id):null;MAPS[id].build(W);addInts(W);HOOKS.build.forEach(f=>f(W));P=scene;world=W;
  W.seats.forEach(s=>{s.ap=s.route[s.route.length-2]});
  setGrid(W.bounds||[-13,-10,13,11],W.cs);buildGrid(W.obs);camera.fov=W.cam.fov||40;camera.updateProjectionMatrix();
  g.traverse(o=>{if(!o.isMesh||o.userData.noShadow)return;const mt=o.material;if(!(mt&&(mt.isMeshStandardMaterial||mt.isMeshLambertMaterial)))return;o.receiveShadow=true;
    if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere();const sc=Math.max(o.scale.x,o.scale.y,o.scale.z);o.castShadow=o.geometry.boundingSphere.radius*sc<5});
  optimizeWorld(W);
  player.seat=null;player.target=null;player.full=[];player.idx=0;player.onArrive=null;player.kind='stand';player.sitY=.62;
  player.g.position.set(W.door[0],0,W.door[1]);store.set('goyo-time-map',id);player.g.rotation.y=0;player.face=0;myLight.intensity=0;
  hovered=null;infoTag.hidden=true;
  setOverview(true);if(sndOn)startSound();
  HOOKS.map.forEach(f=>f(W));
}

/* ================= remote peers ================= */
let room=null,connected=false;
const remotes=new Map();
const STATES=new Set(['stand','walk','idle','gaze','relax','stretch','sip','sipStand','rod','cast','reel','hold','ride','toss','eat','kick','hop','crouch','hoop','slam']);
/* 서서 하는 동작은 남들 화면에도 그대로 보여요(놀이, 군것질) */
const STAND_ST=new Set(['sipStand','toss','kick','hop','crouch','hoop','slam']);
function cleanName(s){return typeof s==='string'?s.replace(/[\u0000-\u001f​-‏‪-‮]/g,'').slice(0,12)||'이름 없음':'이름 없음'}
function validColor(n,list){return Number.isInteger(n)&&n>=0&&n<=0xffffff?n:list[0]}
function syncRemotes(peers){
  const seen=new Set();
  for(const p of peers){
    if(p.sameTab){myPeer=p.peer;continue}
    if(p.kind!=='viewer')continue;
    const pr=p.presence||{};if(!curMap||pr.map!==curMap||pr.app!==APP)continue;
    seen.add(p.peer);let r=remotes.get(p.peer);
    if(!r){
      const av=makeAvatar(validColor(pr.top,TOPS),validColor(pr.hair,HAIRS));
      const tag=document.createElement('div');tag.className='tag peer';tag.innerHTML='<i></i><span></span>';labelsEl.appendChild(tag);
      const x=Number.isFinite(pr.x)?pr.x:world.door[0],z=Number.isFinite(pr.z)?pr.z:world.door[1];
      av.g.position.set(clampX(x),0,clampZ(z));
      r={peer:p.peer,av,tag,pres:pr};remotes.set(p.peer,r);
    }
    r.pres=pr;r.isMe=p.isMe;
    r.av.topMat.color.setHex(validColor(pr.top,TOPS));setGift(r.av,pr.gift);
    r.tag.querySelector('span').textContent=cleanName(pr.name)+(p.isMe?' (내 다른 탭)':'');
    const st=STATES.has(pr.st)?pr.st:'stand';r.tag.querySelector('i').className=st==='gaze'?'study':st==='relax'||st==='stretch'?'relax':'';
  }
  remotes.forEach((r,k)=>{if(!seen.has(k)){disposeAvatar(r.av);r.tag.remove();remotes.delete(k)}});
  recompute();
}
function clearRemotes(){remotes.forEach(r=>{disposeAvatar(r.av);r.tag.remove()});remotes.clear()}
function seatOf(id){return world&&Number.isInteger(id)&&id>=1&&id<=world.seats.length?world.seats[id-1]:null}
function remoteTick(r,dt){
  const pr=r.pres,s=seatOf(pr.seat),av=r.av,pos=av.g.position;
  let tx,tz,sitting=false;
  if(s&&!pr.walk&&s.occ===r){tx=s.x;tz=s.z;sitting=true}
  else{const rr=pr.st==='ride';tx=Number.isFinite(pr.x)?(rr?clamp(pr.x,GX0-30,GX0+GW*CS+30):clampX(pr.x)):pos.x;tz=Number.isFinite(pr.z)?(rr?clamp(pr.z,GZ0-30,GZ0+GH*CS+30):clampZ(pr.z)):pos.z}
  const dx=tx-pos.x,dz=tz-pos.z,dist=Math.hypot(dx,dz);
  if(dist>8){pos.x=tx;pos.z=tz}else{const k=1-Math.exp(-dt*(pr.st==='ride'?14:7));pos.x+=dx*k;pos.z+=dz*k}
  if(pr.st==='ride'){pos.y=Number.isFinite(pr.ry)?clamp(pr.ry,0,3):0;av.kind='idle';av.sitY=.55;av.sitting=true;av.lying=false;if(Number.isFinite(pr.rf))av.face=pr.rf;av.g.visible=!pr.rh;placeGift(av,null);setLevel(av,Number.isFinite(pr.lvl)?pr.lvl:1);remoteFx(r);return}
  if(pos.y||!av.g.visible){pos.y=0;av.g.visible=true}
  if(sitting&&dist<.15){av.sitY=s.hipsY;av.face=s.face;av.kind=STATES.has(pr.st)&&pr.st!=='walk'&&pr.st!=='stand'?pr.st:'idle'}
  else if(dist>.04){av.kind='walk';av.face=Math.atan2(-dx,-dz)}
  else av.kind=STAND_ST.has(pr.st)?pr.st:'stand';
  av.sitting=sitting&&dist<.15;av.lying=false;
  placeGift(av,sitting&&dist<.15?s:null);setLevel(av,Number.isFinite(pr.lvl)?pr.lvl:1);remoteFx(r);
}

/* seat ownership: earliest claim wins, ties by peer label */
function recompute(){
  if(!world)return;
  const claims=new Map();
  const add=(id,c)=>{if(!seatOf(id))return;if(!claims.has(id))claims.set(id,[]);claims.get(id).push(c)};
  const myId=player.seat?player.seat.id:player.target?player.target.id:null;
  add(myId,{who:'me',at:mySeatAt,peer:myPeer,seated:!!player.seat});
  remotes.forEach(r=>{const id=r.pres.seat;add(id,{who:r,at:Number.isFinite(r.pres.at)?r.pres.at:0,peer:r.peer,seated:!r.pres.walk})});
  world.seats.forEach(s=>{
    const list=claims.get(s.id)||[];list.sort((a,b)=>a.at-b.at||(a.peer<b.peer?-1:a.peer>b.peer?1:0));
    const w=list[0]||null;s.occ=w?w.who:null;s.seatedNow=w?w.seated:false;
    s.ring.visible=!s.occ;if(s.ring.visible)s.ring.material.color.set(0x86c9a4);
    const show=!!s.occ&&s.seatedNow;s.items.visible=show;
    if(show&&!s.lit){s.lit=true;s.onSit&&s.onSit()}else if(!show&&s.lit){s.lit=false;s.onLeave&&s.onLeave()}
  });
  if(player.target&&player.target.occ==='me'){player.target.ring.visible=true;player.target.ring.material.color.set(0xf2b65e)}
  if(myId&&seatOf(myId).occ!=='me')bumped();
  updateCounts();
}
function bumped(){
  
  toast('다른 분이 조금 먼저 앉은 자리예요. 다른 자리를 골라 주세요.');
  if(player.seat)standUp();else cancelPath();
}

/* ================= player movement ================= */
function cancelPath(){
  player.full=[];player.idx=0;player.onArrive=null;
  if(player.target){player.target=null;recompute();syncUI()}
  if(!player.seat)player.kind='stand';pub();
}
function standUp(){
  const s=player.seat;if(!s)return;player.seat=null;player.roast=null;player.eatT=0;
  player.g.position.set(s.ap[0],0,s.ap[1]);player.kind='stand';myLight.intensity=0;if(viewMode==='watch')setOverview();

  recompute();syncUI();pub();
}
function setPath(tx,tz,extra,onArrive){
  const p=player.g.position,pts=astar(p.x,p.z,tx,tz);if(!pts)return false;
  player.full=pts.concat(extra||[]);player.idx=0;player.onArrive=onArrive||null;player.kind='walk';return true;
}
function goTo(seat){
  if(player.seat)standUp();
  if(player.target){player.target=null}
  if(!setPath(seat.ap[0],seat.ap[1],[[seat.x,seat.z]],arrive)){toast('그 자리로 가는 길을 찾지 못했어요');recompute();return}
  player.target=seat;mySeatAt=Date.now();hint.hidden=true;pub();recompute();syncUI();
}
function walkTo(x,z,cb){
  if(player.seat){if(running&&mode==='focus'){toast(FOCUS_LOCK);return}standUp()}
  if(player.target){player.target=null;recompute();syncUI()}
  if(setPath(x,z,null,cb)){hint.hidden=true;pub()}
}
function arrive(){
  const s=player.target;if(!s)return;
  player.seat=s;player.target=null;player.face=s.face;player.sitY=s.hipsY;
  myLight.intensity=0;sitSince=Date.now();
  syncPlayerPose();recompute();syncUI();pub();
  toast(s.theater?'오션 시어터 관람석이에요. 고래상어가 지나가요.':`${s.id}번 자리에 앉았어요. 천천히 구경하세요.`);
}
let pubT=0;
function walkTick(dt,now){
  if(player.idx>=player.full.length)return;
  const p=player.g.position,[tx,tz]=player.full[player.idx];const dx=tx-p.x,dz=tz-p.z,dist=Math.hypot(dx,dz),step=3*dt;
  if(dist<=step){p.x=tx;p.z=tz;player.idx++;
    if(player.idx>=player.full.length){player.full=[];player.idx=0;player.kind='stand';const cb=player.onArrive;player.onArrive=null;if(cb)cb();else pub();return}}
  else{p.x+=dx/dist*step;p.z+=dz/dist*step;player.face=Math.atan2(-dx,-dz)}
  if(now-pubT>120){pubT=now;pub()}
}
function syncPlayerPose(){
  if(!player.seat||player.roast||player.eatT>0||player.tossT>0)return;
  player.kind='gaze';
}

/* ================= keyboard (WASD) ================= */
const keys=new Set();
const MOVE_KEYS=new Set(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight']);
function modalOpen(){return !picker.hidden||!staffSheet.hidden||!helpSheet.hidden||!document.getElementById('photoSheet').hidden}
addEventListener('keydown',e=>{
  const tg=e.target;if(tg&&tg.closest&&tg.closest('input,textarea,select'))return;
  if(modalOpen()||!curMap)return;
  if(MOVE_KEYS.has(e.code)){keys.add(e.code);e.preventDefault()}
  else if((e.code==='KeyE'||e.code==='KeyQ'||e.code==='KeyR'||e.code==='KeyF')&&!e.repeat){const a=promptActs.find(x=>'Key'+x.k===e.code);e.preventDefault();if(a)a.fn();else if(e.code==='KeyQ')sip()}
  else if(e.code==='KeyH'&&!e.repeat){openHelp()}
});
addEventListener('keyup',e=>keys.delete(e.code));
addEventListener('blur',()=>keys.clear());
let lockToastT=0;
function inputTick(dt,now){
  if(!curMap||modalOpen()){keys.clear();return}
  if(player.sipT>0||player.eatT>0||player.tossT>0)return;
  let f=0,r=0;
  if(keys.has('KeyW')||keys.has('ArrowUp'))f++;if(keys.has('KeyS')||keys.has('ArrowDown'))f--;
  if(keys.has('KeyD')||keys.has('ArrowRight'))r++;if(keys.has('KeyA')||keys.has('ArrowLeft'))r--;
  if(!f&&!r){if(player.free){player.free=false;if(!player.seat&&!player.full.length){player.kind='stand';pub()}}return}
  if(player.seat){if(running&&mode==='focus'){if(now-lockToastT>3000){lockToastT=now;toast(FOCUS_LOCK)}return}standUp()}
  if(player.full.length||player.target)cancelPath();
  const len=Math.hypot(f,r);f/=len;r/=len;
  const fx=-Math.sin(cam.az),fz=-Math.cos(cam.az),rx=Math.cos(cam.az),rz=-Math.sin(cam.az),sp=3.2*dt;
  const vx=(fx*f+rx*r)*sp,vz=(fz*f+rz*r)*sp;
  freeMove(vx,vz);player.face=Math.atan2(-vx,-vz);player.kind='walk';player.free=true;hint.hidden=true;
  if(now-pubT>120){pubT=now;pub()}
}

/* ================= interaction prompt ================= */
const promptEl=$('#prompt');let promptActs=[],promptSig='';
function promptTick(){
  const acts=[];let hintTxt='';
  if(curMap&&!modalOpen()&&world){
    const p=player.g.position,st=world.staff;
    if(player.sipT>0)hintTxt='꿀꺽꿀꺽…';
    else if(player.seat){
      acts.push({k:'E',label:'일어나기',fn:()=>{standUp()}});
      if(me.gift)acts.push({k:'Q',label:`${GIFTS[me.gift]} 한 모금`,fn:sip});
    }else if(!player.full.length){
      if(st&&Math.hypot(p.x-st.ip[0],p.z-st.ip[1])<2)acts.push({k:'E',label:`${st.def.role}에게 말 걸기`,fn:openStaff});
      else{let best=null,bd=1.5;world.seats.forEach(s=>{if(s.occ)return;const d=Math.min(Math.hypot(p.x-s.ap[0],p.z-s.ap[1]),Math.hypot(p.x-s.x,p.z-s.z));if(d<bd){bd=d;best=s}});
        if(best)acts.push({k:'E',label:`${best.id}번 자리에 앉아 구경하기`,fn:()=>goTo(best)})}
      if(me.gift)acts.push({k:'Q',label:`${GIFTS[me.gift]} 한 모금`,fn:sip});
    }
    if(player.sipT<=0)extraActs(acts);
  }
  promptActs=acts;
  const sig=acts.map(a=>a.k+a.label).join('|')+'#'+hintTxt;if(sig===promptSig)return;promptSig=sig;
  if(!acts.length&&!hintTxt){promptEl.hidden=true;promptEl.replaceChildren();return}
  promptEl.hidden=false;
  if(hintTxt){promptEl.replaceChildren(Object.assign(document.createElement('span'),{className:'phint',textContent:hintTxt}));return}
  promptEl.replaceChildren(...acts.map(a=>{const b=document.createElement('button');b.type='button';if(a.hot)b.className='hot';const k=document.createElement('kbd');k.textContent=a.k;b.append(k,a.label);b.addEventListener('click',()=>a.fn());return b}));
}

/* ================= drinking ================= */
player.sipT=0;
function sip(){
  if(!me.gift||player.sipT>0||player.full.length||!curMap||player.roast||player.eatT>0)return;
  player.sipT=1.9;player.kind=player.seat?'sip':'sipStand';pub();
}
function sipTick(dt){
  if(!(player.sipT>0))return;player.sipT-=dt;if(player.sipT>0)return;
  const name=GIFTS[me.gift];me.sips=(Number.isFinite(me.sips)?me.sips:5)-1;
  if(me.sips<=0){me.gift=null;me.sips=0;store.set('goyo-me',me);setGift(player,null);const d=STAFF[curMap];toast(`${name}를 다 마셨어요. ${d?d.role+'에게 한 잔 더 받아 볼까요?':''}`)}
  else{store.set('goyo-me',me);setLevel(player,sipLevel());toast(`꿀꺽. ${name} ${me.sips}/5 남았어요`)}
  if(player.seat)syncPlayerPose();else player.kind='stand';pub();
}

/* ================= presence ================= */
let focusSince=null,lastPub='';
function pub(){
  if(!room)return;
  const pr={v:1,app:APP,name:me.name,emo:fx.emo||null,kite:fx.kite||null,ch:fx.cheer||null,top:me.top,hair:me.hair,map:curMap,seat:player.seat?player.seat.id:player.target?player.target.id:null,
    walk:!player.seat,x:+player.g.position.x.toFixed(2),z:+player.g.position.z.toFixed(2),st:player.kind,since:player.seat?sitSince:null,at:mySeatAt,gift:me.gift||null,lvl:me.gift?+sipLevel().toFixed(2):null};HOOKS.pub.forEach(f=>f(pr));
  const s=JSON.stringify(pr);if(s===lastPub)return;lastPub=s;
  room.presence(pr).catch(()=>{});
}
async function connectRoom(){
  let r=null;try{r=window.claude&&window.claude.use?await window.claude.use('room'):null}catch(e){r=null}
  if(!r){room=null;renderPicker();updateCounts();return}
  room=r;
  room.onConnection(c=>{connected=c;updateCounts();if(c){lastPub='';pub()}},()=>{connected=false;updateCounts()});
  room.onPeers(ch=>{syncRemotes(ch.peers);renderPicker()},()=>{room=null;clearRemotes();recompute();renderPicker()});
  pub();renderPicker();
}

/* ================= camera ================= */
const cam={az:0,po:.98,r:18,base:0,t:new THREE.Vector3(0,.8,-.6)},goal={az:0,po:.98,r:18,base:0,t:new THREE.Vector3(0,.8,-.6)};
let viewMode='all',sitSince=null;
function overviewR(){const a=innerWidth/Math.max(1,innerHeight),base=world?world.cam.r:18;return a<1?base+(1-a)*(world&&world.cam.follow?7:20):base}
function setOverview(snap){if(viewMode==='sky'){camera.fov=40;camera.updateProjectionMatrix()}if(viewMode==='watch'&&world){camera.fov=world.cam.fov||55;camera.updateProjectionMatrix()}viewMode='all';const c=world?world.cam:{t:[0,.8,-.6],po:.98};goal.az=0;goal.base=0;goal.po=c.po;goal.r=overviewR();goal.t.set(...c.t);if(snap){cam.az=goal.az;cam.po=goal.po;cam.r=goal.r;cam.t.copy(goal.t)}el.viewLbl.textContent='내 자리'}
function setMine(){if(!player.seat)return;const s=player.seat;viewMode='mine';goal.t.set(s.x-Math.sin(s.face)*.3,1.2,s.z-Math.cos(s.face)*.3);goal.r=6.4;goal.po=.92;
  let a=s.face+.35;while(a-cam.az>Math.PI)a-=Math.PI*2;while(a-cam.az<-Math.PI)a+=Math.PI*2;goal.az=a;goal.base=a-.35;el.viewLbl.textContent='전체 보기'}
function camTick(dt){
  if(viewMode==='all'&&world&&curMap){const c=world.cam.t,p=player.g.position;const k=world.cam.follow||.45;goal.t.x=c[0]+(p.x-c[0])*k;goal.t.z=c[2]+(p.z-c[2])*k;goal.t.y=player.seat&&player.seat.theater?3:c[1]}
  const k=1-Math.exp(-dt*6);cam.az+=(goal.az-cam.az)*k;cam.po+=(goal.po-cam.po)*k;cam.r+=(goal.r-cam.r)*k;cam.t.lerp(goal.t,k);
  const lim=world&&world.camLimit?world.camLimit(cam.t,cam.po,cam.az,cam.r):cam.r;cam.re=cam.re===undefined?lim:cam.re+(lim-cam.re)*(1-Math.exp(-dt*4));const re=Math.min(cam.re,cam.r);if(world&&viewMode==='all'){const fv=(world.cam.fov||55)+(re<cam.r-.5?Math.min(8,(cam.r-re)*1.6):0);if(Math.abs(camera.fov-fv)>.05){camera.fov+=(fv-camera.fov)*k;camera.updateProjectionMatrix()}}
  camera.position.set(cam.t.x+re*Math.sin(cam.po)*Math.sin(cam.az),cam.t.y+re*Math.cos(cam.po),cam.t.z+re*Math.sin(cam.po)*Math.cos(cam.az));camera.lookAt(cam.t);
  if(curMap==='sea'){const tt=performance.now()/1000;camera.rotation.z+=Math.sin(tt*.7)*.012;camera.position.y+=Math.sin(tt*.9)*.08}
}
let vw=1,vh=1;
function resize(){vw=innerWidth;vh=innerHeight;renderer.setSize(vw,vh,false);camera.aspect=vw/vh;camera.updateProjectionMatrix();if(viewMode==='all')goal.r=overviewR()}

/* ================= DOM refs ================= */
const el={time:$('#time'),start:$('#startBtn'),reset:$('#resetBtn'),chip:$('#modeChip'),seat:$('#seatInfo'),bar:$('#bar'),fill:$('#barFill'),today:$('#today'),count:$('#count'),dots:[...document.querySelectorAll('#dots i')],
  occ:$('#occ'),cap:$('#cap'),liveTxt:$('#liveTxt'),dot:$('#connDot'),view:$('#viewBtn'),viewLbl:$('#viewLbl'),mapName:$('#mapName'),
  custom:$('#customRow'),fMin:$('#focusMin'),bMin:$('#breakMin'),auto:$('#autoNext')};
const hint=$('#hint');
const picker=$('#picker'),staffSheet=$('#staffSheet'),helpSheet=$('#helpSheet');

/* ================= pointer input ================= */
const ray=new THREE.Raycaster();ray.layers.enableAll();/* 병합된 원본(고스트, 31번 레이어)도 클릭돼야 해요 */
const ndc=new THREE.Vector2(),floorPlane=new THREE.Plane(new THREE.Vector3(0,1,0),0),fp=new THREE.Vector3();
const pointers=new Map();let drag=null,pinch=null,hovered=null;
function aim(x,y){ndc.set(x/vw*2-1,-(y/vh)*2+1);ray.setFromCamera(ndc,camera)}
function hitAt(x,y){if(!world)return null;aim(x,y);const h=ray.intersectObjects(world.hits,false)[0];return h?h.object:null}
canvas.addEventListener('pointerdown',e=>{
  ensureAudio();canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(pointers.size===1)drag={moved:0};else if(pointers.size===2){const [a,b]=[...pointers.values()];pinch={d:Math.hypot(a.x-b.x,a.y-b.y),r:goal.r};drag=null}
});
canvas.addEventListener('pointermove',e=>{
  if(pointers.has(e.pointerId)){
    const prev=pointers.get(e.pointerId),dx=e.clientX-prev.x,dy=e.clientY-prev.y;pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(pinch&&pointers.size===2){const [a,b]=[...pointers.values()];if(viewMode==='sky'){camera.fov=clamp(72*pinch.d/Math.max(Math.hypot(a.x-b.x,a.y-b.y),1),30,80);camera.updateProjectionMatrix();return}goal.r=clamp(pinch.r*pinch.d/Math.max(Math.hypot(a.x-b.x,a.y-b.y),1),5,36);return}
    if(drag){drag.moved+=Math.abs(dx)+Math.abs(dy);if(drag.moved>6&&viewMode==='sky'){canvas.classList.add('dragging');skyLook.az+=dx*.004;skyLook.el=clamp(skyLook.el+dy*.004,.05,1.52);return}if(drag.moved>6){canvas.classList.add('dragging');goal.az=clamp(goal.az-dx*.005,goal.base-1.2,goal.base+1.2);goal.po=clamp(goal.po-dy*.004,.42,1.45)}}
    return;
  }
  if(e.pointerType==='mouse'){const h=hitAt(e.clientX,e.clientY);setHover(h&&h.userData.seat||null);canvas.classList.toggle('pointing',!!h&&(!h.userData.seat||!h.userData.seat.occ))}
});
canvas.addEventListener('pointerup',e=>{
  const d=drag;pointers.delete(e.pointerId);if(pointers.size<2)pinch=null;
  if(d&&pointers.size===0){canvas.classList.remove('dragging');if(d.moved<=6&&curMap)tapAt(e.clientX,e.clientY,e.pointerType);drag=null}
});
function tapAt(x,y,type){
  const h=hitAt(x,y);
  if(h&&(h.userData.staff||h===world.tipObj)){talkToStaff();return}
  if(h&&h.userData.seat){clickSeat(h.userData.seat);return}
  if(type!=='mouse')setHover(null);
  aim(x,y);if(ray.ray.intersectPlane(floorPlane,fp)){if(fp.x>BX[0]&&fp.x<BX[2]&&fp.z>BX[1]&&fp.z<BX[3])walkTo(fp.x,fp.z)}
}
canvas.addEventListener('pointercancel',e=>{pointers.delete(e.pointerId);drag=null;pinch=null;canvas.classList.remove('dragging')});
canvas.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'&&!pointers.size)setHover(null)});
canvas.addEventListener('wheel',e=>{e.preventDefault();if(viewMode==='sky'){camera.fov=clamp(camera.fov*(1+e.deltaY*.001),30,80);camera.updateProjectionMatrix();return}goal.r=clamp(goal.r*(1+e.deltaY*.0012),5,36)},{passive:false});
function setHover(s){
  if(hovered===s)return;
  if(hovered&&hovered.ring.visible&&!(player.target===hovered))hovered.ring.material.opacity=.55;
  hovered=s;if(s&&s.ring.visible)s.ring.material.opacity=.95;infoTag.hidden=!s;if(s)fillInfo(s);
}
function statusText(st,since){
  if(st==='gaze')return Number.isFinite(since)?`풍경 구경 ${fmtDur(Math.max(0,(Date.now()-since)/1000))}째`:'풍경 구경 중';
  if(st==='rod')return '찌를 지켜보는 중';if(st==='reel')return '고기랑 씨름 중!';if(st==='hold')return '방금 한 마리 낚음';if(st==='cast')return '낚싯대 던지는 중';if(st==='eat')return '마시멜로 먹는 중';
  return st==='relax'||st==='stretch'?'쉬는 중':st==='walk'?'이동 중':'자리에 앉아 있어요';
}
function fillInfo(s){
  const o=s.occ,B=t=>Object.assign(document.createElement('b'),{textContent:t}),S=t=>Object.assign(document.createElement('span'),{textContent:t});
  if(o==='me'){infoTag.className='tag info';infoTag.replaceChildren(B(`${s.id}번 · 내 자리`),S(player.seat?statusText(player.kind,focusSince):'가는 중'))}
  else if(o){infoTag.className='tag info';infoTag.replaceChildren(B(cleanName(o.pres.name)),S(`${s.id}번 · ${o.pres.walk?'자리로 가는 중':statusText(o.pres.st,o.pres.since)}`+(GIFTS[o.pres.gift]?` · ${GIFTS[o.pres.gift]} 들고 있음`:'')))}
  else{infoTag.className='tag info free';infoTag.replaceChildren(B(`${s.id}번 빈 자리`),S('눌러서 앉기'))}
}
function clickSeat(s){
  setHover(s);
  if(s.occ==='me'){toast(player.seat?'이미 앉아 있는 자리예요':'그 자리로 가는 중이에요');return}
  if(s.occ){toast(`${cleanName(s.occ.pres.name)} 님이 사용 중인 자리예요`);return}
  goTo(s);
}

/* ================= labels ================= */
const v3=new THREE.Vector3(),anchor=new THREE.Object3D();scene.add(anchor);
function place(tagEl,obj,yOff){obj.getWorldPosition(v3);v3.y+=yOff;v3.project(camera);
  if(v3.z>1||Math.abs(v3.x)>1.1||Math.abs(v3.y)>1.1){tagEl.hidden=true;return}tagEl.hidden=false;
  tagEl.style.transform=`translate(${(v3.x*.5+.5)*vw}px,${(-v3.y*.5+.5)*vh}px) translate(-50%,-100%)`}

/* ================= timer ================= */
let cfg=store.get('goyo-time-timer',{p:'25',f:90,b:15,auto:false});
function durs(){return cfg.p==='25'?{f:15,b:5}:cfg.p==='50'?{f:30,b:10}:{f:clamp(Math.round(cfg.f)||25,1,240),b:clamp(Math.round(cfg.b)||5,1,60)}}
let mode='focus',running=false,remaining=durs().f*60,lastTick=0;
const todayKey=()=>new Date().toLocaleDateString('sv-SE');
let stats=store.get('goyo-time-stats',{date:todayKey(),sec:0,count:0});if(stats.date!==todayKey())stats={date:todayKey(),sec:0,count:0};
let lastSave=0;
const total=()=>(mode==='focus'?durs().f:durs().b)*60;
function mmss(s){s=Math.max(0,Math.ceil(s));const h=Math.floor(s/3600),m=Math.floor(s%3600/60),ss=String(s%60).padStart(2,'0');return h?`${h}:${String(m).padStart(2,'0')}:${ss}`:`${String(m).padStart(2,'0')}:${ss}`}
function syncUI(){
  el.time.textContent=mmss(remaining);const seated=!!player.seat;
  el.start.disabled=!seated;el.start.classList.toggle('pause',running);
  el.start.textContent=!seated?(player.target?'자리로 가는 중…':'자리를 먼저 고르세요'):running?'일시정지':(remaining<total()?'계속하기':mode==='focus'?'낚멍 시작':'휴식 시작');
  el.chip.textContent=mode==='focus'?'낚멍':'휴식';el.chip.classList.toggle('rest',mode!=='focus');el.bar.classList.toggle('rest',mode!=='focus');
  el.seat.textContent=seated?`${player.seat.id}번 자리`:player.target?`${player.target.id}번으로 이동 중`:'자리 미선택';
  el.fill.style.width=(100*(1-remaining/total()))+'%';
  el.today.textContent=fmtDur(stats.sec);el.count.textContent=stats.count;
  el.dots.forEach((d,i)=>d.classList.toggle('on',i<stats.count%4||(stats.count>0&&stats.count%4===0)));
  document.querySelectorAll('.seg button').forEach(b=>{b.setAttribute('aria-pressed',String(b.dataset.p===cfg.p));b.disabled=running});
  el.custom.hidden=cfg.p!=='custom';el.fMin.disabled=el.bMin.disabled=running;
  el.view.disabled=!seated;
  document.title=running?`${mmss(remaining)} ${mode==='focus'?'낚멍':'휴식'} · 고요`:'고요 시간여행';
}
function updateCounts(){
  if(!world)return;
  const occ=world.seats.filter(s=>s.occ).length;el.occ.textContent=occ;el.cap.textContent=world.seats.length;
  const n=remotes.size,studying=[...remotes.values()].filter(r=>r.pres.st==='gaze').length+(player.seat?1:0);
  el.dot.classList.toggle('on',!!room&&connected);
  el.liveTxt.replaceChildren();
  if(!room)el.liveTxt.textContent='혼자 모드';
  else if(!n)el.liveTxt.textContent='지금은 나 혼자';
  else el.liveTxt.append('함께 ',Object.assign(document.createElement('b'),{textContent:n+1}),'명 · 구경 ',Object.assign(document.createElement('b'),{textContent:studying}),'명');
}
function timerTick(now){
  if(!running)return;const d=Math.min((now-lastTick)/1000,remaining+1);lastTick=now;
  if(mode==='focus'){stats.sec+=Math.min(d,Math.max(remaining,0));if(now-lastSave>5000){store.set('goyo-time-stats',stats);lastSave=now}}
  remaining-=d;if(remaining<=0)complete();
}
function complete(){
  chime();const D=durs();
  if(mode==='focus'){stats.count++;store.set('goyo-time-stats',stats);mode='break';remaining=D.b*60;running=true;lastTick=performance.now();focusSince=null;
    toast(`낚멍 ${D.f}분 끝! ${D.b}분 동안 기지개 켜고 쉬어 가세요.`);setTimeout(showNudge,3200)}
  else{mode='focus';remaining=D.f*60;
    if(cfg.p==='custom'&&cfg.auto){running=true;lastTick=performance.now();focusSince=Date.now();toast('휴식 끝. 다음 낚멍을 바로 시작할게요.')}
    else{running=false;keepAwake(false);toast('휴식 끝. 다시 찌를 지켜볼까요?')}}
  syncPlayerPose();syncUI();updateCounts();pub();
}
el.start.addEventListener('click',()=>{
  ensureAudio();if(!player.seat)return;running=!running;lastTick=performance.now();keepAwake(running);
  if(running&&mode==='focus'&&!focusSince)focusSince=Date.now();
  if(!running){store.set('goyo-time-stats',stats);focusSince=null}
  syncPlayerPose();syncUI();updateCounts();pub();
});
function resetTimer(){running=false;mode='focus';remaining=durs().f*60;focusSince=null;keepAwake(false);store.set('goyo-time-stats',stats);syncPlayerPose();syncUI();updateCounts();pub()}
el.reset.addEventListener('click',resetTimer);
document.querySelectorAll('.seg button').forEach(b=>b.addEventListener('click',()=>{if(running)return;cfg.p=b.dataset.p;store.set('goyo-time-timer',cfg);resetTimer();if(cfg.p==='custom')el.fMin.focus()}));
el.fMin.value=cfg.f;el.bMin.value=cfg.b;el.auto.checked=!!cfg.auto;
function readCustom(){cfg.f=clamp(Math.round(+el.fMin.value)||25,1,240);cfg.b=clamp(Math.round(+el.bMin.value)||5,1,60);cfg.auto=el.auto.checked;store.set('goyo-time-timer',cfg);if(!running){mode='focus';remaining=durs().f*60;syncUI()}}
el.fMin.addEventListener('change',()=>{readCustom();el.fMin.value=cfg.f});el.bMin.addEventListener('change',()=>{readCustom();el.bMin.value=cfg.b});el.auto.addEventListener('change',readCustom);
el.view.addEventListener('click',()=>{viewMode==='mine'?setOverview():setMine()});
let wakeLock=null;
async function keepAwake(on){try{if(on&&'wakeLock' in navigator&&!wakeLock){wakeLock=await navigator.wakeLock.request('screen');wakeLock.addEventListener('release',()=>{wakeLock=null})}else if(!on&&wakeLock){await wakeLock.release();wakeLock=null}}catch(e){}}

/* ================= ambient sound ================= */
let actx=null;
function ensureAudio(){if(!actx){try{actx=new (window.AudioContext||window.webkitAudioContext)()}catch(e){return null}}if(actx.state==='suspended')actx.resume();return actx}
const SOUNDS={off:'소리 끄기',amb:'풍경 소리',music:'시대 음악',both:'풍경 + 음악'};
let snd=store.get('goyo-time-sound',{kind:'both',vol:60,mvol:60});if(!SOUNDS[snd.kind]||snd.kind==='off')snd.kind='both';if(!Number.isFinite(snd.mvol))snd.mvol=snd.vol;
let sndOn=false,sndNodes=null,master=null,brownBuf=null;
function noiseBuf(c){if(brownBuf)return brownBuf;const len=c.sampleRate*4,buf=c.createBuffer(2,len,c.sampleRate);for(let ch=0;ch<2;ch++){const d=buf.getChannelData(ch);let last=0;for(let i=0;i<len;i++){const w=Math.random()*2-1;last=(last+.03*w)/1.03;d[i]=last*3}}return brownBuf=buf}
function stopSound(){if(!sndNodes)return;const n=sndNodes,c=actx;n.out.gain.setTargetAtTime(0,c.currentTime,.25);if(typeof radioStop==='function')radioStop();n.ivs.forEach(clearInterval);setTimeout(()=>{n.srcs.forEach(x=>{try{x.stop()}catch(e){}})},900);sndNodes=null}
const soundBtn=$('#soundBtn'),soundPop=$('#soundPop'),soundLbl=$('#soundLbl'),volIn=$('#vol'),mvolIn=$('#mvol');
function renderSound(){
  soundBtn.setAttribute('aria-pressed',String(sndOn));soundLbl.textContent=sndOn?SOUNDS[snd.kind]:'소리 꺼짐';
  soundPop.querySelectorAll('[data-s]').forEach(b=>b.setAttribute('aria-pressed',String(sndOn?b.dataset.s===snd.kind:b.dataset.s==='off')));
  volIn.value=snd.vol;mvolIn.value=snd.mvol;
}
soundBtn.addEventListener('click',e=>{e.stopPropagation();soundPop.hidden=!soundPop.hidden;soundBtn.setAttribute('aria-expanded',String(!soundPop.hidden))});
soundPop.querySelectorAll('[data-s]').forEach(b=>b.addEventListener('click',()=>{
  const k=b.dataset.s;sfxOK=k!=='off';store.set('goyo-time-sfx',sfxOK);if(k==='off'){sndOn=false;stopSound()}else{snd.kind=k;sndOn=true;startSound()}store.set('goyo-time-sound',snd);renderSound()}));
volIn.addEventListener('input',()=>{snd.vol=+volIn.value;store.set('goyo-time-sound',snd);if(sndNodes&&actx)sndNodes.g.gain.setTargetAtTime(snd.vol/100,actx.currentTime,.05)});
mvolIn.addEventListener('input',()=>{snd.mvol=+mvolIn.value;store.set('goyo-time-sound',snd);if(sndNodes&&actx)sndNodes.mg.gain.setTargetAtTime(snd.mvol/100,actx.currentTime,.05)});
document.addEventListener('click',e=>{if(!soundPop.hidden&&!soundPop.contains(e.target)&&e.target!==soundBtn){soundPop.hidden=true;soundBtn.setAttribute('aria-expanded','false')}});
renderSound();
function chime(){const c=actx;if(!c)return;[659.25,987.77,1318.5].forEach((f,i)=>{const o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.value=f;const t0=c.currentTime+i*.2;g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(.16,t0+.02);g.gain.exponentialRampToValueAtTime(.0001,t0+1.8);o.connect(g).connect(c.destination);o.start(t0);o.stop(t0+1.9)})}

/* ================= toast ================= */
const toastEl=$('#toast');let toastT=0;
function toast(msg){toastEl.textContent=msg;toastEl.classList.add('show');hint.hidden=true;clearTimeout(toastT);toastT=setTimeout(()=>{toastEl.classList.remove('show')},3000)}

/* ================= map picker ================= */
const mapsEl=$('#maps'),nick=$('#nickInput'),swEl=$('#swatches'),note=$('#roomNote');
nick.value=me.name;
nick.addEventListener('input',()=>{me.name=cleanName(nick.value.trim()||randName());store.set('goyo-me',me);refreshMe();pub()});
$('#rollBtn').addEventListener('click',()=>{me.name=randName();nick.value=me.name;store.set('goyo-me',me);refreshMe();pub()});
TOPS.forEach(c=>{const b=document.createElement('button');b.type='button';b.style.background=hex(c);b.setAttribute('aria-label','옷 색깔');b.addEventListener('click',()=>{me.top=c;store.set('goyo-me',me);refreshMe();renderSwatches();pub()});swEl.appendChild(b)});
function renderSwatches(){[...swEl.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(TOPS[i]===me.top)))}
renderSwatches();
const cards={};
MAP_IDS.forEach(id=>{const m=MAPS[id],b=document.createElement('button');b.type='button';b.className='mapcard';
  b.innerHTML=`<i class="sw" style="background:${m.sw}"></i><b></b><span></span><span class="cnt"><i class="dot"></i><em style="font-style:normal"></em></span>`;
  b.querySelector('b').textContent=m.name;b.querySelector('span').textContent=m.desc;
  b.addEventListener('click',()=>enterMap(id));mapsEl.appendChild(b);cards[id]=b});
function renderPicker(){
  const counts={};if(room)room.peers().forEach(p=>{if(p.sameTab||p.kind!=='viewer')return;const m=p.presence&&p.presence.map;if(MAPS[m])counts[m]=(counts[m]||0)+1});
  MAP_IDS.forEach(id=>{const c=cards[id],n=counts[id]||0;c.setAttribute('aria-current',String(id===curMap));
    c.querySelector('.cnt em').textContent=room?(n?`${n}명 구경 중`:'아직 아무도 없어요'):'혼자 모드';c.querySelector('.cnt .dot').classList.toggle('on',n>0)});
  note.textContent=room?'이 페이지를 공유받은 사람끼리 같은 채널에서 서로 보여요. 공개 링크로 들어온 방문자는 혼자 모드로 열려요.':'지금은 혼자 모드예요. claude.ai에서 이 페이지를 공유받은 사람끼리만 실시간으로 함께할 수 있어요.';
}
function openPicker(){renderPicker();picker.hidden=false;hint.hidden=true;setTimeout(()=>{const c=cards[curMap||'joseon'];c&&c.focus()},0)}
let enterTok=0;
/* 시대 파일이 이미 있으면 예전처럼 바로 들어가고, 없으면 불러온 뒤 들어가요(그때는 Promise를 돌려줘요). */
function enterMap(id){
  picker.hidden=true;const tok=++enterTok;
  if(!ERAS[id])return ensureEra(id).then(()=>{if(tok===enterTok)enterMapNow(id)},()=>{if(tok===enterTok)toast('이 시대를 불러오지 못했어요. 잠시 뒤 다시 눌러 주세요.')});
  enterMapNow(id);
}
function enterMapNow(id){
  picker.hidden=true;
  if(id!==curMap){clearRemotes();curMap=id;loadMap(id);el.mapName.textContent=MAPS[id].name;
    if(running)resetTimer();syncRemotes(room?room.peers():[])}
  syncUI();updateCounts();pub();
  if(!player.seat&&!player.target)hint.hidden=false;
}
$('#mapBtn').addEventListener('click',openPicker);
function closePicker(){if(!curMap)return;picker.hidden=true;if(!player.seat&&!player.target)hint.hidden=false}
picker.addEventListener('keydown',e=>{if(e.key==='Escape')closePicker()});
picker.addEventListener('click',e=>{if(e.target===picker)closePicker()});

/* ================= staff dialog (support) ================= */
function talkToStaff(){
  if(player.seat)standUp();
  const st=world&&world.staff;if(!st)return;const p=player.g.position;
  if(Math.hypot(p.x-st.ip[0],p.z-st.ip[1])<2.2){openStaff();return}
  if(player.seat&&running&&mode==='focus'){openStaff();return}
  walkTo(st.ip[0],st.ip[1],()=>{player.face=Math.atan2(-(st.x-player.g.position.x),-(st.z-player.g.position.z));pub();openStaff()});
}
function openStaff(){
  const d=STAFF[curMap];if(!d)return;
  $('#sRole').textContent=d.role;$('#sTitle').textContent=d.title;$('#sSay').textContent=d.say;
  $('#sMenu').replaceChildren(...d.menu.map(([a,b])=>{const r=document.createElement('div');r.append(Object.assign(document.createElement('span'),{textContent:a}),Object.assign(document.createElement('span'),{textContent:b}));return r}));
  $('#sentBtn').textContent=`보냈어요, ${GIFTS[d.gift]} 주세요`;
  $('#sHave').textContent=me.gift?`지금 손에 든 것: ${GIFTS[me.gift]}`:'';
  staffSheet.hidden=false;keys.clear();setTimeout(()=>$('#copyBtn').focus(),0);
}
$('#tipBtn').addEventListener('click',()=>{if(!curMap){toast('먼저 맵을 골라 주세요');return}openStaff()});
$('#tipClose').addEventListener('click',()=>{staffSheet.hidden=true;const d=STAFF[curMap];if(d)toast(d.later)});
$('#sentBtn').addEventListener('click',()=>{const d=STAFF[curMap];if(!d)return;me.gift=d.gift;me.sips=5;store.set('goyo-me',me);setGift(player,me.gift);setLevel(player,1);staffSheet.hidden=true;pub();toast(d.thanks)});
staffSheet.addEventListener('click',e=>{if(e.target===staffSheet)staffSheet.hidden=true});
staffSheet.addEventListener('keydown',e=>{if(e.key==='Escape')staffSheet.hidden=true});
$('#copyBtn').addEventListener('click',()=>{
  const num='3333140838038';const done=()=>toast('계좌번호를 복사했어요. 개발자가 벌써 신났어요.');
  const sel=()=>{const r=document.createRange();r.selectNodeContents($('#acctNum'));const s=getSelection();s.removeAllRanges();s.addRange(r);toast('계좌번호를 선택해 두었어요. 길게 눌러 복사해 주세요.')};
  try{navigator.clipboard.writeText(num).then(done,sel)}catch(e){sel()}
});

const nudgeEl=$('#nudge');let nudged=false;
function showNudge(){if(nudged||!curMap||me.gift===STAFF[curMap].gift)return;nudged=true;const d=STAFF[curMap];
  $('#nudgeTxt').replaceChildren('쉬는 김에 ',Object.assign(document.createElement('b'),{textContent:d.role}),`에게 들러 볼까요? 후원하면 ${GIFTS[d.gift]}를 줘요.`);nudgeEl.hidden=false;setTimeout(()=>{nudgeEl.hidden=true},15000)}
$('#nudgeGo').addEventListener('click',()=>{nudgeEl.hidden=true;openStaff()});
$('#nudgeX').addEventListener('click',()=>{nudgeEl.hidden=true});
$('#pickTip').addEventListener('click',()=>{const r=curMap?null:enterMap(firstMap);if(r)r.then(()=>{if(curMap)openStaff()});else openStaff()});

/* ================= era life: movers, people, kites, smoke, leaves ================= */
const puffTex=tex(64,64,(g,w,h)=>{const gr=g.createRadialGradient(32,32,2,32,32,32);gr.addColorStop(0,'rgba(235,230,225,.7)');gr.addColorStop(1,'rgba(235,230,225,0)');g.fillStyle=gr;g.fillRect(0,0,w,h)});
const puffs=[];let bellReady={};
function pathPos(seg,L,s,out){s=((s%L)+L)%L;for(const q of seg){if(s<=q.s+q.l){const u=(s-q.s)/q.l;out.x=q.a[0]+(q.b[0]-q.a[0])*u;out.z=q.a[1]+(q.b[1]-q.a[1])*u;out.dx=q.b[0]-q.a[0];out.dz=q.b[1]-q.a[1];return out}}const q=seg[seg.length-1];out.x=q.b[0];out.z=q.b[1];out.dx=q.b[0]-q.a[0];out.dz=q.b[1]-q.a[1];return out}
function buildSeg(path){const seg=[];let L=0;for(let i=0;i<path.length;i++){const a=path[i],b=path[(i+1)%path.length];const l=Math.hypot(b[0]-a[0],b[1]-a[1]);seg.push({a,b,l,s:L});L+=l}return{seg,L}}
const PP={x:0,z:0,dx:1,dz:0},SMV=new THREE.Vector3();
function eraTick(dt,t){
  if(!world||!world.movers)return;const W=world,now=Date.now()/1000;sceneryTick(t);
  W.movers.forEach(m=>{if(m.period){const ph=(now+m.off)%m.period;if(ph>m.dur){m.g.visible=false;return}m.g.visible=true;pathPos(m.seg,m.L,ph/m.dur*m.L,PP)}
    else if(m.ping){const T=m.L/m.speed,cyc=2*(T+m.wait),u=(now+m.off)%cyc;let s,dir=1;if(u<m.wait)s=0;else if(u<m.wait+T)s=(u-m.wait)*m.speed;else if(u<2*m.wait+T){s=m.L;dir=-1}else{s=m.L-(u-2*m.wait-T)*m.speed;dir=-1}
      const q=m.seg[0];PP.x=q.a[0]+(q.b[0]-q.a[0])*s/m.L;PP.z=q.a[1]+(q.b[1]-q.a[1])*s/m.L;PP.dx=(q.b[0]-q.a[0])*dir;PP.dz=(q.b[1]-q.a[1])*dir;
      const moving=(u>m.wait&&u<m.wait+T)||(u>2*m.wait+T);m.atStop=u<m.wait?0:(u>m.wait+T&&u<2*m.wait+T)?1:-1;m.dir=dir;if(moving&&!m.wasMoving&&m.bell)eraSfx('bell',m.g.position);m.wasMoving=moving}
    else if(m.stopS)pathPos(m.seg,m.L,dwellS(m,now),PP);
    else pathPos(m.seg,m.L,now*m.speed+m.off,PP);
    m.g.position.set(PP.x,m.y,PP.z);m.g.rotation.y=Math.atan2(-PP.dz,PP.dx)});
  const cp=camera.position;
  W.npcs.forEach(n=>{const av=n.av;if(n.path){if(!n.sg){const b=buildSeg(n.path);n.sg=b.seg;n.L=b.L;n.d=rnd()*n.L}n.d+=n.speed*dt;pathPos(n.sg,n.L,n.d,PP);av.g.position.x=PP.x;av.g.position.z=PP.z;av.face=Math.atan2(-PP.dx,-PP.dz);av.kind='walk'}
    if(n.cheer){av.kind=W.cheering?'cheer':'stand'}
    if(n.swing){av.g.position.z=n.swing.z+Math.sin(t*1.6+n.swing.ph)*.5;av.g.position.y=Math.cos(t*1.6+n.swing.ph)*.12+.12}
    const dx=av.g.position.x-cp.x,dz=av.g.position.z-cp.z;if(dx*dx+dz*dz<4200)animate(av,dt,t)});
  W.kites.forEach(k=>{k.g.position.y=k.y+Math.sin(t*.5+k.ph)*.9;k.g.lookAt(cp);k.g.rotateZ(Math.sin(t*1.2+k.ph)*.35)});
  if(W.smokers.length){W.smokers.forEach(s=>{s.t-=dt;if(s.follow){if(!s.follow.visible)return;SMV.set(s.ox,s.oy,0);s.follow.localToWorld(SMV);s.x=SMV.x;s.y=SMV.y;s.z=SMV.z}if(s.t<0&&puffs.length<(s.follow?110:70)){s.t=s.follow?.18:.9+Math.random()*.8;const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:puffTex,transparent:true,opacity:0,depthWrite:false,color:W.smokeCol||0xd8d0c8}));sp.position.set(s.x,s.y,s.z);sp.scale.setScalar(.6);W.group.add(sp);puffs.push({sp,life:0})}})}
  for(let i=puffs.length-1;i>=0;i--){const p=puffs[i];p.life+=dt;p.sp.position.y+=dt*.55;p.sp.position.x+=dt*.25;const k=.6+p.life*.45;p.sp.scale.setScalar(k);p.sp.material.opacity=Math.min(.45,p.life*.6)*(1-p.life/7);if(p.life>7){p.sp.parent&&p.sp.parent.remove(p.sp);p.sp.material.dispose();puffs.splice(i,1)}}
  W.fx.forEach(f=>{if(f.type==='leaves'){const pa=f.p.geometry.attributes.position;for(let i=0;i<pa.count;i++){let y=pa.getY(i)-dt*(.35+(i%5)*.06);pa.setX(i,pa.getX(i)+Math.sin(t*1.3+i)*dt*.3);if(y<0){y=6+Math.random()*3;pa.setX(i,f.cx+(Math.random()-.5)*f.r*2);pa.setZ(i,f.cz+(Math.random()-.5)*f.r*2)}pa.setY(i,y)}pa.needsUpdate=true}
    else if(f.fn)f.fn(dt,t,now)});
  if(W.tick)W.tick(dt,t,now);
  pillTick(now);
}
function eraReset(){puffs.splice(0).forEach(p=>{p.sp.parent&&p.sp.parent.remove(p.sp)})}
/* ================= era caption / timed-event pill ================= */
const spill=$('#spill');let spillSig='';
function pillTick(now){if(!world)return;const f=world.pill;let txt=f?f(now):null,cap=MAPS[curMap||world.id].cap;const s=txt?cap+' · '+txt:cap;if(s===spillSig)return;spillSig=s;
  spill.replaceChildren(Object.assign(document.createElement('b'),{textContent:cap}),txt?' · '+txt:'');spill.classList.toggle('on',!!(world.pillOn&&world.pillOn(now)))}
function cd(sec){sec=Math.max(0,Math.ceil(sec));return `${Math.floor(sec/60)}:${String(sec%60).padStart(2,'0')}`}

/* ================= era sounds ================= */
const ERA_SND={
  joseon:{bed:['wind',.32],ev:['birds'],mus:'gayageum',amb:'바람과 새소리',musN:'가야금 가락'},
  gaehwa:{bed:['wind',.22],ev:['birds','crackle'],mus:'musicbox',amb:'바람과 전차 종소리',musN:'축음기 왈츠'},
  y60:{bed:['wind',.2],ev:['crickets'],mus:'trot',amb:'골목 저녁 소리',musN:'라디오 가요'},
  y70:{bed:['wind',.18],ev:['cicadas','birds'],mus:'trot',amb:'매미 소리',musN:'라디오 가요'},
  y80:{bed:['city',.25],ev:['crickets'],mus:'citypop',amb:'저녁 동네 소리',musN:'시티팝'},
  y90:{bed:['city',.3],ev:['birds'],mus:'ep',amb:'하굣길 소리',musN:'전자피아노 발라드'},
  y00d:{bed:['city',.2],ev:['birds'],amb:'봄날 단지 소리'},
  y00:{bed:['city',.38],ev:['cheer'],mus:'ballad',amb:'거리 응원 소리',musN:'밤거리 피아노'}
};
function eraSfx(kind,pos){const c=actx;if(!c||!sndOn||!sndNodes||(snd.kind==='music'))return;const d=pos?pos.distanceTo(player.g.position):0;const v=Math.max(.15,1-d/45);const t0=c.currentTime;
  if(kind==='bell'){[1318.5,1318.5].forEach((f,i)=>{const o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.value=f;const o2=c.createOscillator();o2.type='sine';o2.frequency.value=f*2.76;const g2=c.createGain();g2.gain.value=.3;o2.connect(g2).connect(g);
    const tt=t0+i*.32;g.gain.setValueAtTime(.0001,tt);g.gain.linearRampToValueAtTime(.12*v,tt+.005);g.gain.exponentialRampToValueAtTime(.0001,tt+1.4);o.connect(g).connect(sndNodes.g);o.start(tt);o.stop(tt+1.5);o2.start(tt);o2.stop(tt+1.5)})}
  else if(kind==='crossing'){for(let i=0;i<14;i++){const o=c.createOscillator(),g=c.createGain();o.type='square';o.frequency.value=i%2?740:880;const tt=t0+i*.42;g.gain.setValueAtTime(.0001,tt);g.gain.linearRampToValueAtTime(.025*v,tt+.01);g.gain.exponentialRampToValueAtTime(.0001,tt+.35);o.connect(g).connect(sndNodes.g);o.start(tt);o.stop(tt+.4)}}
  else if(kind==='train'){const src=c.createBufferSource();src.buffer=noiseBuf(c);src.loop=true;const f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=380;const g=c.createGain();g.gain.setValueAtTime(.0001,t0);g.gain.linearRampToValueAtTime(.7*v,t0+4);g.gain.linearRampToValueAtTime(.7*v,t0+14);g.gain.linearRampToValueAtTime(.0001,t0+22);
    const lfo=c.createOscillator(),lg=c.createGain();lfo.frequency.value=3.2;lg.gain.value=.25;lfo.connect(lg).connect(g.gain);src.connect(f).connect(g).connect(sndNodes.g);src.start(t0);src.stop(t0+22);lfo.start(t0);lfo.stop(t0+22);
    [0,.5].forEach(k=>{const o=c.createOscillator(),og=c.createGain();o.type='sawtooth';o.frequency.value=330+k*60;const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=900;og.gain.setValueAtTime(.0001,t0+2);og.gain.linearRampToValueAtTime(.05*v,t0+2.1);og.gain.linearRampToValueAtTime(.0001,t0+3.6);o.connect(lp).connect(og).connect(sndNodes.g);o.start(t0+2);o.stop(t0+3.7)})}
  else if(kind==='boom'){const src=c.createBufferSource();src.buffer=noiseBuf(c);const f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=160;const g=c.createGain();g.gain.setValueAtTime(.9*v,t0);g.gain.exponentialRampToValueAtTime(.0001,t0+1.6);src.connect(f).connect(g).connect(sndNodes.g);src.start(t0);src.stop(t0+1.7)}
}
function noiseSrc(c){const s=c.createBufferSource();s.buffer=noiseBuf(c);s.loop=true;s.loopStart=Math.random()*3;return s}
const whiteBufs={};function whiteBuf(c){if(whiteBufs.w)return whiteBufs.w;const len=c.sampleRate*2,b=c.createBuffer(1,len,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<len;i++)d[i]=Math.random()*2-1;return whiteBufs.w=b}
function startSound(){
  const c=ensureAudio();if(!c)return;stopSound();const prof=ERA_SND[curMap]||ERA_SND.joseon;
  if(!master){master=c.createGain();master.connect(c.destination)}master.gain.setTargetAtTime(.7,c.currentTime,.1);
  const out=c.createGain();out.gain.value=0;out.connect(master);
  const g=c.createGain();g.gain.value=snd.vol/100;g.connect(out);const mg=c.createGain();mg.gain.value=snd.mvol/100;mg.connect(out);const srcs=[],ivs=[];const amb=snd.kind==='amb'||snd.kind==='both',mus=snd.kind==='music'||snd.kind==='both';
  if(amb){
    const [bt,bv]=prof.bed;const src=noiseSrc(c);const f=c.createBiquadFilter(),sg=c.createGain(),lfo=c.createOscillator(),lg=c.createGain();lfo.connect(lg).connect(sg.gain);
    if(bt==='wind'){f.type='bandpass';f.frequency.value=420;f.Q.value=.6;lfo.frequency.value=.07;lg.gain.value=bv*.6}else{f.type='lowpass';f.frequency.value=260;lfo.frequency.value=.03;lg.gain.value=bv*.2}
    sg.gain.value=bv;src.connect(f).connect(sg).connect(g);src.start();lfo.start();srcs.push(src,lfo);
    prof.ev.forEach(ev=>{
      if(ev==='birds')ivs.push(setInterval(()=>{if(Math.random()>.45)return;const t0=c.currentTime,n=2+Math.floor(Math.random()*4),base=2200+Math.random()*1800;for(let k=0;k<n;k++){const o=c.createOscillator(),og=c.createGain(),tt=t0+k*.13;o.type='sine';o.frequency.setValueAtTime(base,tt);o.frequency.exponentialRampToValueAtTime(base*(1.2+Math.random()*.4),tt+.07);og.gain.setValueAtTime(.0001,tt);og.gain.linearRampToValueAtTime(.022,tt+.01);og.gain.exponentialRampToValueAtTime(.0001,tt+.1);o.connect(og).connect(g);o.start(tt);o.stop(tt+.12)}},1300));
      if(ev==='crickets')ivs.push(setInterval(()=>{const t0=c.currentTime;for(let k=0;k<3;k++){const o=c.createOscillator(),og=c.createGain(),tt=t0+k*.09+Math.random()*.02;o.type='sine';o.frequency.value=4300+Math.random()*300;og.gain.setValueAtTime(.0001,tt);og.gain.linearRampToValueAtTime(.008,tt+.01);og.gain.exponentialRampToValueAtTime(.0001,tt+.06);o.connect(og).connect(g);o.start(tt);o.stop(tt+.07)}},620));
      if(ev==='cicadas'){const s2=c.createBufferSource();s2.buffer=whiteBuf(c);s2.loop=true;const bp=c.createBiquadFilter();bp.type='bandpass';bp.frequency.value=5200;bp.Q.value=3;const am=c.createGain();am.gain.value=0;const o=c.createOscillator();o.frequency.value=28;const og=c.createGain();og.gain.value=.03;o.connect(og).connect(am.gain);
        const sw=c.createGain();sw.gain.value=.6;const sl=c.createOscillator();sl.frequency.value=.09;const sg2=c.createGain();sg2.gain.value=.5;sl.connect(sg2).connect(sw.gain);s2.connect(bp).connect(am).connect(sw).connect(g);s2.start();o.start();sl.start();srcs.push(s2,o,sl)}
      if(ev==='crackle')ivs.push(setInterval(()=>{const t0=c.currentTime;for(let k=0;k<6;k++){if(Math.random()<.5)continue;const s3=c.createBufferSource();s3.buffer=whiteBuf(c);const hg=c.createGain(),tt=t0+Math.random()*.9;hg.gain.setValueAtTime(.025,tt);hg.gain.exponentialRampToValueAtTime(.0001,tt+.012);s3.connect(hg).connect(g);s3.start(tt,Math.random());s3.stop(tt+.02)}},900));
      if(ev==='cheer'){const cr=noiseSrc(c),bp=c.createBiquadFilter();bp.type='bandpass';bp.frequency.value=900;bp.Q.value=.5;const cg=c.createGain();cg.gain.value=.12;cr.connect(bp).connect(cg).connect(g);cr.start();srcs.push(cr);
        const clap=(tt,v)=>{const s3=c.createBufferSource();s3.buffer=whiteBuf(c);const f3=c.createBiquadFilter();f3.type='bandpass';f3.frequency.value=1500;const hg=c.createGain();hg.gain.setValueAtTime(.18*v,tt);hg.gain.exponentialRampToValueAtTime(.0001,tt+.12);s3.connect(f3).connect(hg).connect(g);s3.start(tt,Math.random());s3.stop(tt+.15)};
        const chant=(tt)=>{[[0,.9],[.42,.5],[.62,.5],[.82,.5],[1.02,.6]].forEach(([d,len],i)=>{const o=c.createOscillator(),og=c.createGain(),lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=1100;o.type='sawtooth';o.frequency.value=[392,330,330,349,392][i];
          og.gain.setValueAtTime(.0001,tt+d);og.gain.linearRampToValueAtTime(.025,tt+d+.03);og.gain.linearRampToValueAtTime(.0001,tt+d+len*.7);o.connect(lp).connect(og).connect(g);o.start(tt+d);o.stop(tt+d+len)});[1.5,1.75,2.1,2.3,2.5].forEach(d=>clap(tt+d,1))};
        ivs.push(setInterval(()=>{if(world&&world.cheering)chant(c.currentTime+.05)},3200))}
    });
  }
  /* 음악은 radio.js가 맡아요(시대 라디오/전축). 풍경 소리와 따로 크기를 조절해요. */
  if(mus&&typeof radioStart==='function')radioStart(c,mg,ivs);
  out.gain.setTargetAtTime(.85,c.currentTime,.4);sndNodes={g,mg,out,srcs,ivs};
}

/* ================= film look: per-era post processing ================= */
const FILM={
  joseon:{sat:.84,sep:.13,tint:[1.06,.98,.88],lift:.035,grain:.055,vig:.44,ca:0,bloom:.58,thr:.7},
  gaehwa:{sat:.6,sep:.42,tint:[1.04,.99,.9],lift:.05,grain:.07,vig:.5,ca:0,bloom:.35,thr:.8},
  y60:{sat:.72,sep:.22,tint:[1.05,.99,.9],lift:.06,grain:.065,vig:.45,ca:0,bloom:.4,thr:.78},
  y70:{sat:.86,sep:.06,tint:[1.03,1,.92],lift:.05,grain:.055,vig:.32,ca:0,bloom:.3,thr:.82},
  y80:{sat:1,sep:0,tint:[1.03,.97,1.03],lift:.035,grain:.045,vig:.36,ca:.0016,bloom:.6,thr:.7},
  y90:{sat:.95,sep:0,tint:[1.03,1,.95],lift:.03,grain:.04,vig:.3,ca:.0011,bloom:.4,thr:.78},
  y00d:{sat:1.06,sep:0,tint:[1,1,1.02],lift:.01,grain:.018,vig:.16,ca:0,bloom:.25,thr:.88},
  y00:{sat:1.1,sep:0,tint:[1,.98,1.04],lift:.02,grain:.03,vig:.34,ca:.001,bloom:.9,thr:.62}
};
const fxPost={on:store.get('goyo-time-film',true),rt:null,scene:null,cam:null,mat:null};
function postInit(){
  const Ctor=renderer.capabilities.isWebGL2&&THREE.WebGLMultisampleRenderTarget?THREE.WebGLMultisampleRenderTarget:THREE.WebGLRenderTarget;
  fxPost.rt=new Ctor(4,4,{format:THREE.RGBAFormat});fxPost.rt.texture.encoding=THREE.sRGBEncoding;if(fxPost.rt.samples!==undefined)fxPost.rt.samples=QUAL.samples;
  fxPost.mat=new THREE.ShaderMaterial({depthTest:false,depthWrite:false,toneMapped:false,
    uniforms:{tD:{value:fxPost.rt.texture},uT:{value:0},uRes:{value:new THREE.Vector2(1,1)},uSat:{value:1},uSep:{value:0},uTint:{value:new THREE.Vector3(1,1,1)},uLift:{value:0},uGrain:{value:0},uVig:{value:0},uCA:{value:0},uBloom:{value:0},uThr:{value:.8}},
    vertexShader:'varying vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:`uniform sampler2D tD;uniform float uT,uSat,uSep,uLift,uGrain,uVig,uCA,uBloom,uThr;uniform vec2 uRes;uniform vec3 uTint;varying vec2 vU;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){vec2 c=vU-.5;vec3 col;
 if(uCA>0.){col.r=texture2D(tD,vU+c*uCA*2.).r;col.g=texture2D(tD,vU).g;col.b=texture2D(tD,vU-c*uCA*2.).b;}else col=texture2D(tD,vU).rgb;
 vec3 b=vec3(0.);vec2 px=1./uRes;${bloomLoop(QUAL.bloomTaps)}
 float l=dot(col,vec3(.299,.587,.114));col=mix(vec3(l),col,uSat);vec3 sp=vec3(l*1.07+.03,l*.95+.01,l*.78);col=mix(col,sp,uSep);col*=uTint;col=col*(1.-uLift)+uLift*vec3(.92,.88,.82);
 col*=1.-uVig*smoothstep(.28,.85,length(c*vec2(1.1,1.)));col+=(h(vU*uRes+fract(uT)*91.)-.5)*uGrain;
 gl_FragColor=vec4(clamp(col,0.,1.),1.);}`});
  fxPost.scene=new THREE.Scene();fxPost.cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);const q=new THREE.Mesh(new THREE.PlaneGeometry(2,2),fxPost.mat);q.frustumCulled=false;fxPost.scene.add(q);
}
function postApply(id){const f=FILM[id]||FILM.y90,u=fxPost.mat.uniforms;u.uSat.value=f.sat;u.uSep.value=f.sep;u.uTint.value.set(...f.tint);u.uLift.value=f.lift;u.uGrain.value=f.grain;u.uVig.value=f.vig;u.uCA.value=f.ca;u.uBloom.value=f.bloom;u.uThr.value=f.thr}
function renderFinal(t){
  perfTick();
  if(!fxPost.on){renderer.render(scene,camera);return}
  if(!fxPost.rt)postInit();const sz=renderer.getDrawingBufferSize(new THREE.Vector2());if(fxPost.rt.width!==sz.x||fxPost.rt.height!==sz.y){fxPost.rt.setSize(sz.x,sz.y);fxPost.mat.uniforms.uRes.value.copy(sz)}
  if(fxPost.cur!==curMap){fxPost.cur=curMap;postApply(curMap||world&&world.id)}fxPost.mat.uniforms.uT.value=t;
  renderer.setRenderTarget(fxPost.rt);renderer.render(scene,camera);renderer.setRenderTarget(null);renderer.render(fxPost.scene,fxPost.cam);
}

/* ================= little sound effects ================= */
let sfxOK=store.get('goyo-time-sfx',true),sfxG=null;
function sfxOut(){const c=ensureAudio();if(!c||!sfxOK)return null;if(!sfxG){sfxG=c.createGain();sfxG.connect(c.destination)}sfxG.gain.value=Math.max(.15,snd.vol/100)*.8;return c}
function beep(c,f,t0,dur,type,vol,f2){const o=c.createOscillator(),g=c.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f,t0);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t0+dur);g.gain.setValueAtTime(.0001,t0);g.gain.linearRampToValueAtTime(vol,t0+.01);g.gain.exponentialRampToValueAtTime(.0001,t0+dur);o.connect(g).connect(sfxG);o.start(t0);o.stop(t0+dur+.02)}
function noiseHit(c,t0,dur,vol,freq,q){const s=c.createBufferSource();s.buffer=whiteBuf(c);const f=c.createBiquadFilter();f.type='bandpass';f.frequency.value=freq||2000;f.Q.value=q||1;const g=c.createGain();g.gain.setValueAtTime(vol,t0);g.gain.exponentialRampToValueAtTime(.0001,t0+dur);s.connect(f).connect(g).connect(sfxG);s.start(t0,Math.random());s.stop(t0+dur+.02)}
function sfx(k){const c=sfxOut();if(!c)return;const t=c.currentTime+.02;
  if(k==='phone'){beep(c,440,t,1.6,'sine',.06);beep(c,350,t,1.6,'sine',.06);for(let i=0;i<2;i++){beep(c,440,t+2+i*1.4,.9,'sine',.05);beep(c,480,t+2+i*1.4,.9,'sine',.05)}}
  else if(k==='arcade'){[523,659,784,1047,784,1047,1319].forEach((f,i)=>beep(c,f,t+i*.09,.12,'square',.035))}
  else if(k==='gacha'){for(let i=0;i<10;i++)noiseHit(c,t+i*.07,.04,.12,3200,3);beep(c,1568,t+.85,.5,'sine',.08);beep(c,2093,t+1,.6,'sine',.06)}
  else if(k==='plop'){beep(c,520,t,.18,'sine',.12,160);noiseHit(c,t+.02,.25,.05,900,.8)}
  else if(k==='tv'){noiseHit(c,t,.04,.25,4000,.5);noiseHit(c,t+.05,.5,.05,3000,.3)}
  else if(k==='pump'){beep(c,300,t,.25,'sawtooth',.03,420);noiseHit(c,t+.25,.6,.1,1200,.6)}
  else if(k==='shutter'){noiseHit(c,t,.05,.4,5000,.7);noiseHit(c,t+.06,.05,.3,3500,.7);if(curMap!=='y00'&&curMap!=='y00d')for(let i=0;i<6;i++)noiseHit(c,t+.25+i*.06,.03,.08,1500,4)}
  else if(k==='hello'){beep(c,660,t,.12,'sine',.05);beep(c,880,t+.12,.18,'sine',.05)}
  else if(k==='kite'){noiseHit(c,t,.8,.06,600,.4)}}

/* ================= shared emotes: wave, cheer, kite ================= */
const kiteMeshes=new Map();
function makeOwnKite(col){const g=new THREE.Group();const t=tex(64,64,(c,w,h)=>{c.fillStyle=col;c.fillRect(0,0,w,h);c.fillStyle='#f4efe2';c.beginPath();c.arc(w/2,h/2,12,0,7);c.fill();c.strokeStyle='#222';c.lineWidth=2;c.beginPath();c.moveTo(0,0);c.lineTo(w,h);c.moveTo(w,0);c.lineTo(0,h);c.stroke()});
  const k=new THREE.Mesh(new THREE.PlaneGeometry(1.2,1.55),new THREE.MeshBasicMaterial({map:t,side:THREE.DoubleSide}));g.add(k);const tail=new THREE.Mesh(new THREE.PlaneGeometry(.18,2.4),new THREE.MeshBasicMaterial({color:col,side:THREE.DoubleSide}));tail.position.y=-1.9;g.add(tail);
  const line=new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(),new THREE.Vector3()]),new THREE.LineBasicMaterial({color:0xf4ead0,transparent:true,opacity:.8}));line.frustumCulled=false;scene.add(line);g.userData.line=line;scene.add(g);return g}
function dropKite(g){if(!g)return;scene.remove(g);scene.remove(g.userData.line)}
const KITE_ERAS=new Set(['joseon','y60','y70']);
function kiteFollow(g,av,t,ph){const p=av.g.position;g.position.set(p.x+Math.sin(t*.4+ph)*2.5,p.y+10+Math.sin(t*.7+ph)*1.2,p.z-6+Math.cos(t*.3+ph)*1.5);g.lookAt(camera.position);g.rotateZ(Math.sin(t*1.3+ph)*.3);
  const pa=g.userData.line.geometry.attributes.position;pa.setXYZ(0,p.x+.3,p.y+1.2,p.z-.2);pa.setXYZ(1,g.position.x,g.position.y-.7,g.position.z);pa.needsUpdate=true}
function remoteFx(r){const pr=r.pres,now=Date.now(),av=r.av;
  if(Number.isFinite(pr.emo)&&pr.emo!==r.lastEmo){if(r.lastEmo!==undefined&&now-pr.emo<5000)r.waveUntil=performance.now()+2200;r.lastEmo=pr.emo}
  if(!av.sitting&&av.kind!=='walk'){if(r.waveUntil>performance.now())av.kind='wave';else if(pr.ch)av.kind='cheer'}
  const want=!!pr.kite&&KITE_ERAS.has(curMap);let k=kiteMeshes.get(r.peer);if(want&&!k){k=makeOwnKite(pick(['#c83a3a','#3a5ab8','#e0b030','#3a8a5a']));kiteMeshes.set(r.peer,k)}else if(!want&&k){dropKite(k);kiteMeshes.delete(r.peer)}}
let myKite=null;
function emoteWave(){fx.emo=Date.now();fx.waveUntil=performance.now()+2200;if(!player.seat&&!player.full.length)player.kind='wave';sfx('hello');pub()}
function toggleKite(){fx.kite=!fx.kite;if(fx.kite){myKite=makeOwnKite('#c83a3a');sfx('kite');toast('연을 띄웠어요. 바람 따라 하늘 높이 날아요. 다시 누르면 연을 거둬요.')}else{dropKite(myKite);myKite=null}pub()}
function toggleCheer(){fx.cheer=!fx.cheer;if(fx.cheer){fx.cheerAt=player.g.position.clone();player.kind='cheer';toast('같이 응원해요! 대~한민국!')}else player.kind='stand';pub()}

/* ================= era interactions ================= */
const PRIZES=['탱탱볼','반지 사탕','야광 팔찌','캐릭터 스티커','미니 자동차','고무 딱지','비눗방울 통','요요','물풍선','공기 다섯 알','지우개 따먹기용 지우개','팽이','딱풀 반지','슬라임'];
let toyBox=store.get('goyo-time-box',[]);if(!Array.isArray(toyBox))toyBox=[];
function gachaPlay(){sfx('gacha');setTimeout(()=>{const p=PRIZES[Math.floor(Math.random()*PRIZES.length)];const isNew=!toyBox.includes(p);if(isNew){toyBox.push(p);store.set('goyo-time-box',toyBox)}toast(`캡슐이 데구르르… ${p}${isNew?' 나왔다! 추억 상자에 넣었어요':' 또 나왔네요'} (${toyBox.length}/${PRIZES.length})`)},900)}
function phoneCall(){sfx('phone');const lines=['뚜— 뚜— "여보세요? 나야, 내일 학교 앞에서 만나!"','동전이 짤랑 떨어지고, 수화기 너머로 친구 목소리가 들려요.','"삐— 소리가 나면 메시지를 남겨 주세요." 음성사서함이에요.','8282! 급하게 연락 달라는 삐삐 메시지가 와 있었대요.'];toast(lines[Math.floor(Math.random()*lines.length)])}
function arcadePlay(sc){sfx('arcade');let n=0;const iv=setInterval(()=>{if(sc)sc.material.color.setHSL(Math.random(),1,.6);if(++n>14)clearInterval(iv)},90);const s=Math.floor(Math.random()*90000+10000);toast(`동전 하나 넣고 한 판! 오늘 점수 ${s.toLocaleString()}점 · 이름 세 글자 입력하던 그 시절`)}
const tvModes=['static','bars','show'];
function tvTurn(){sfx('tv');world._tvMode=((world._tvMode||0)+1)%3;toast(['지지직… 안테나를 이리저리 돌려 봐요','방송 시작 전 화면 조정 시간이에요','드라마가 나와요. 온 동네가 전파사 앞에 모였대요'][world._tvMode])}
function pumpWater(x,z){sfx('pump');splash(x-.4,.4,z,24,0xbfe0ff);toast('끼익 끼익, 마중물 붓고 펌프질하면 시원한 물이 콸콸')}
function skipStone(x,z){sfx('plop');ripple(x,z);setTimeout(()=>{sfx('plop');ripple(x+1.6,z-1.2)},380);setTimeout(()=>{sfx('plop');ripple(x+2.8,z-2.4)},700);toast('퐁, 퐁, 퐁! 물수제비 세 번 떴어요')}
const ripples=[],drops=[];
function ripple(x,z){const m=mesh(geo('rip',()=>new THREE.RingGeometry(.3,.38,32)),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.7,depthWrite:false}),x,.1,z,scene);m.rotation.x=-Math.PI/2;ripples.push({m,life:0})}
function splash(x,y,z,n,col){for(let i=0;i<n;i++){const m=mesh(geo('drop',()=>new THREE.SphereGeometry(.05,6,4)),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.8}),x,y,z,scene);drops.push({m,v:new THREE.Vector3((Math.random()-.5)*1.5,Math.random()*1.5,(Math.random()-.5)*1.5),life:0})}}
function addInts(W){addDeck(W);const I=W.ints=[];const id=W.id;
  if(id==='joseon'){I.push({x:31,z:-9.2,r:3.6,k:'R',label:'연못에 물수제비 뜨기',fn:()=>skipStone(31+(Math.random()-.5)*4,-13)})}
  if(id==='gaehwa'){I.push({x:-11,z:16,r:2.6,k:'R',label:'사진관에서 기념사진 찍기',fn:()=>takePhoto('사진관')})}
  if(id==='y60'){I.push({x:5.4,z:4,r:2.2,k:'R',label:'전파사 TV 채널 돌리기',fn:tvTurn},{x:3.6,z:8.8,r:1.8,k:'R',label:'펌프질하기',fn:()=>pumpWater(3,8)})}
  if(id==='y70'){I.push({x:7,z:27,r:2,k:'R',label:'이발소 들여다보기',fn:()=>toast('바리깡 소리와 스킨 냄새. 빨간 의자에 앉으면 판자를 깔아 주던 이발소예요')})}
  if(id==='y80'){I.push({x:10,z:19.4,r:1.8,k:'R',label:'공중전화 걸기',fn:phoneCall})}
  if(id==='y90'){I.push({x:4.4,z:6.6,r:1.8,k:'R',label:'공중전화 걸기',fn:phoneCall},{x:-5.9,z:25.4,r:1.8,k:'R',label:'오락기 한 판',fn:()=>arcadePlay(W._scr&&W._scr[0])},{x:-5.9,z:28.8,r:1.6,k:'R',label:'뽑기 돌리기',fn:gachaPlay})}
  if(id==='y00d'){I.push({x:-13.4,z:31.4,r:1.8,k:'R',label:'뽑기 돌리기',fn:gachaPlay},{x:-13.4,z:35.7,r:1.6,k:'R',label:'오락기 한 판',fn:()=>arcadePlay(null)},{x:11.4,z:4,r:1.8,k:'R',label:'공중전화 걸기',fn:phoneCall})}
  if(id==='y00'){I.push({x:0,z:-8,r:12,k:'R',label:'같이 응원하기',fn:toggleCheer,toggle:()=>fx.cheer?'응원 멈추기':null})}
  /* ambient life */
  if(id==='joseon')fireflies(W,[[22,-24,42,-6],[18,8,46,32],[56,28,92,64],[-40,60,40,66],[-60,78,40,102],[-72,-20,-60,90]],200);
  if(id==='y60')fireflies(W,[[-14,-22,14,-14]],40,0xfff0a0);
  if(id==='y70')dragonflies(W,10);
  if(id==='y80')bubbles2(W,0,0,26);
  if(id==='y00d')bubbles2(W,-6,-16,18);
}
function fireflies(W,areas,n,col){const pos=new Float32Array(n*3),base=[];for(let i=0;i<n;i++){const a=areas[i%areas.length],x=a[0]+Math.random()*(a[2]-a[0]),z=a[1]+Math.random()*(a[3]-a[1]),y=.6+Math.random()*2.2;base.push([x,y,z,Math.random()*6]);pos[i*3]=x;pos[i*3+1]=y;pos[i*3+2]=z}
  const gm=new THREE.BufferGeometry();gm.setAttribute('position',new THREE.BufferAttribute(pos,3));const m=new THREE.PointsMaterial({color:col||0xd8ff7a,size:.28,map:haloTex,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false});const p=new THREE.Points(gm,m);p.frustumCulled=false;W.group.add(p);
  W.fx.push({fn:(dt,t)=>{for(let i=0;i<n;i++){const b=base[i];pos[i*3]=b[0]+Math.sin(t*.4+b[3])*1.2;pos[i*3+1]=b[1]+Math.sin(t*.9+b[3]*2)*.4;pos[i*3+2]=b[2]+Math.cos(t*.35+b[3])*1.2}gm.attributes.position.needsUpdate=true;m.opacity=.55+.45*Math.sin(t*2.3)}})}
function dragonflies(W,n){const fl=[];for(let i=0;i<n;i++){const g=new THREE.Group();const bm=mat(0xc04020,.5);const b=mesh(cyl(.02,.015,.5,6),bm,0,0,0,g);b.rotation.z=Math.PI/2;const wm=new THREE.MeshBasicMaterial({color:0xe8f4ff,transparent:true,opacity:.5,side:THREE.DoubleSide});
  const w=[];[[.08,1],[.08,-1],[-.04,1],[-.04,-1]].forEach(([x,s])=>{const p=mesh(geo('dfw',()=>new THREE.PlaneGeometry(.1,.4)),wm,x,0,s*.2,g);p.rotation.x=Math.PI/2;w.push(p)});W.group.add(g);fl.push({g,w,cx:-40+Math.random()*80,cz:-20+Math.random()*50,r:2+Math.random()*4,ph:Math.random()*6,sp:.3+Math.random()*.4})}
  W.fx.push({fn:(dt,t)=>fl.forEach(f=>{const a=t*f.sp+f.ph,j=Math.floor(t*1.3+f.ph)%3===0?0:1;f.g.position.set(f.cx+Math.cos(a)*f.r,1.4+Math.sin(a*2.3)*.4,f.cz+Math.sin(a)*f.r);f.g.rotation.y=-a;f.w.forEach((p,i)=>p.rotation.y=Math.sin(t*40+i)*.4*j)})})}
function bubbles2(W,cx,cz,n){const bs=[];const m=new THREE.MeshStandardMaterial({color:0xf0f4ff,transparent:true,opacity:.28,roughness:.05,metalness:.3,emissive:0x6a7aa0,emissiveIntensity:.25});
  for(let i=0;i<n;i++){const s=mesh(geo('bub',()=>new THREE.SphereGeometry(.14,12,8)),m,0,-5,0,W.group);s.userData.noShadow=true;bs.push({s,life:Math.random()*8,ox:0,oz:0})}
  W.fx.push({fn:(dt,t)=>bs.forEach(b=>{b.life+=dt;if(b.life>8){b.life=0;b.ox=cx+(Math.random()-.5)*16;b.oz=cz+(Math.random()-.5)*12}const k=b.life;b.s.position.set(b.ox+Math.sin(k*1.3)*.6,.8+k*.45,b.oz+Math.cos(k)*.4);b.s.scale.setScalar(.6+Math.sin(k*.8)*.3)})})}
function extraActs(acts){const p=player.g.position;if(!world)return;
  if(!player.seat){let best=null,bd=1e9;(world.ints||[]).forEach(it=>{const d=Math.hypot(p.x-it.x,p.z-it.z);if(d<it.r&&d<bd){bd=d;best=it}});
    if(best){const lab=best.toggle&&best.toggle()||best.label;acts.push({k:'R',label:lab,fn:best.fn,hot:true})}
    else if(KITE_ERAS.has(curMap))acts.push({k:'R',label:fx.kite?'연 거두기':'연 날리기',fn:toggleKite})}
  acts.push({k:'F',label:'손 흔들기',fn:emoteWave});
}
function extrasTick(dt,t){
  if(fx.waveUntil&&performance.now()>fx.waveUntil){fx.waveUntil=0;if(player.kind==='wave')player.kind=player.seat?'gaze':'stand'}
  if(fx.cheer){if(player.seat||(fx.cheerAt&&player.g.position.distanceTo(fx.cheerAt)>1.2)||curMap!=='y00'){fx.cheer=false;if(player.kind==='cheer')player.kind='stand';pub()}else if(!player.full.length&&player.kind!=='walk')player.kind='cheer'}
  if(myKite){if(!KITE_ERAS.has(curMap)){fx.kite=false;dropKite(myKite);myKite=null;pub()}else kiteFollow(myKite,player,t,0)}
  kiteMeshes.forEach((k,peer)=>{const r=remotes.get(peer);if(!r||!KITE_ERAS.has(curMap)){dropKite(k);kiteMeshes.delete(peer);return}kiteFollow(k,r.av,t,peer.length)});
  for(let i=ripples.length-1;i>=0;i--){const r=ripples[i];r.life+=dt;const s=1+r.life*3.2;r.m.scale.set(s,s,1);r.m.material.opacity=.7*(1-r.life/1.6);if(r.life>1.6){scene.remove(r.m);r.m.material.dispose();ripples.splice(i,1)}}
  for(let i=drops.length-1;i>=0;i--){const d=drops[i];d.life+=dt;d.v.y-=dt*6;d.m.position.addScaledVector(d.v,dt);if(d.life>1||d.m.position.y<0){scene.remove(d.m);d.m.material.dispose();drops.splice(i,1)}}
}

/* ================= era camera: take a photo ================= */
const ERA_PHOTO={joseon:{y:'을사년',style:'hanji'},gaehwa:{y:'1906',style:'sepia'},y60:{y:'1966',style:'bw'},y70:{y:'1977',style:'faded'},y80:{y:'88',style:'stamp'},y90:{y:'97',style:'stamp'},y00d:{y:'2004',style:'digi'},y00:{y:'2002',style:'digi'}};
let album=store.get('goyo-time-album',[]);if(!Array.isArray(album))album=[];
const photoSheet=$('#photoSheet');
function takePhoto(where){
  if(!curMap)return;const prev=fxPost.on;sfx('shutter');
  renderFinal(performance.now()/1000);const src=canvas;const W0=src.width,H0=src.height;const w=1200,h=Math.round(w*H0/W0);
  const c=document.createElement('canvas'),st=(ERA_PHOTO[curMap]||ERA_PHOTO.y90).style,pad=st==='digi'?0:Math.round(w*.045),bottom=st==='digi'?0:Math.round(w*(st==='hanji'?.12:.1));
  c.width=w+pad*2;c.height=h+pad+ (st==='digi'?0:bottom);const g=c.getContext('2d');
  g.fillStyle=st==='hanji'?'#efe6d2':st==='sepia'?'#e8dcc4':st==='bw'?'#f4f2ec':'#fbf9f4';g.fillRect(0,0,c.width,c.height);
  if(st==='digi'){const tmp=document.createElement('canvas');tmp.width=Math.round(w*.42);tmp.height=Math.round(h*.42);tmp.getContext('2d').drawImage(src,0,0,tmp.width,tmp.height);g.imageSmoothingEnabled=true;g.drawImage(tmp,0,0,w,h)}
  else{g.filter=st==='bw'?'grayscale(1) contrast(1.1)':st==='sepia'?'sepia(.85) contrast(1.05)':st==='hanji'?'sepia(.35) saturate(.8)':st==='faded'?'saturate(.8) sepia(.18) brightness(1.04)':'saturate(1.05)';g.drawImage(src,pad,pad,w,h);g.filter='none'}
  const d=new Date(),mm=d.getMonth()+1,dd=d.getDate(),info=ERA_PHOTO[curMap]||ERA_PHOTO.y90;
  g.textBaseline='alphabetic';
  if(st==='stamp'){g.font=`600 ${Math.round(w*.032)}px "IBM Plex Mono",monospace`;g.fillStyle='#ff8a2a';g.shadowColor='rgba(255,120,30,.8)';g.shadowBlur=8;g.textAlign='right';g.fillText(`'${info.y}  ${mm} ${dd}`,pad+w-w*.03,pad+h-h*.05);g.shadowBlur=0}
  if(st==='digi'){g.font=`500 ${Math.round(w*.026)}px "IBM Plex Mono",monospace`;g.fillStyle='#fff';g.shadowColor='#000';g.shadowBlur=4;g.textAlign='right';g.fillText(`${info.y}/${String(mm).padStart(2,'0')}/${String(dd).padStart(2,'0')} ${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`,w-w*.025,h-h*.04);g.shadowBlur=0}
  if(st!=='digi'){g.fillStyle=st==='hanji'?'#3a2a1a':'#4a4038';g.textAlign='left';g.font=`700 ${Math.round(w*.03)}px "Gowun Batang",serif`;
    const fy=info.y.length===2?'19'+info.y:info.y;const cap=where==='사진관'?`${fy}년 가을, 사진관에서`:st==='hanji'?`${fy} ${mm}월, 한양 저잣거리에서`:`${fy}. ${mm}. ${dd}. ${MAPS[curMap].cap.split(' · ')[1]}에서`;g.fillText(cap,pad,c.height-bottom*.38);
    if(st==='hanji'){g.fillStyle='#b8302a';const s=Math.round(w*.06);g.fillRect(c.width-pad-s,c.height-bottom*.38-s*.75,s,s);g.fillStyle='#f4e8d0';g.font=`700 ${Math.round(s*.42)}px "Gowun Batang",serif`;g.textAlign='center';g.fillText('고요',c.width-pad-s/2,c.height-bottom*.38-s*.18)}}
  const url=c.toDataURL('image/jpeg',.86);
  const th=document.createElement('canvas');th.width=360;th.height=Math.round(360*c.height/c.width);th.getContext('2d').drawImage(c,0,0,th.width,th.height);
  album.unshift({u:th.toDataURL('image/jpeg',.7),era:curMap,at:Date.now()});album=album.slice(0,12);store.set('goyo-time-album',album);
  showPhoto(url);
}
function showPhoto(url){$('#photoImg').src=url;renderAlbum();photoSheet.hidden=false;keys.clear();setTimeout(()=>$('#pClose').focus(),0)}
function renderAlbum(){const a=$('#album');a.replaceChildren(...album.map(p=>{const b=document.createElement('button');b.type='button';b.className='thumb';const im=document.createElement('img');im.src=p.u;im.alt=(MAPS[p.era]?MAPS[p.era].name:'')+' 사진';b.append(im);b.addEventListener('click',()=>{$('#photoImg').src=p.u});return b}));
  $('#boxList').textContent=toyBox.length?toyBox.join(' · '):'아직 비어 있어요. 문방구 뽑기를 돌려 보세요.';$('#boxCnt').textContent=`${toyBox.length}/${PRIZES.length}`}
$('#camBtn').addEventListener('click',()=>{if(!curMap){toast('먼저 시대를 골라 주세요');return}takePhoto()});
$('#pClose').addEventListener('click',()=>{photoSheet.hidden=true});photoSheet.addEventListener('click',e=>{if(e.target===photoSheet)photoSheet.hidden=true});photoSheet.addEventListener('keydown',e=>{if(e.key==='Escape')photoSheet.hidden=true});
$('#albumBtn').addEventListener('click',()=>{$('#photoImg').src=album[0]?album[0].u:'';renderAlbum();photoSheet.hidden=false});
document.addEventListener('keydown',e=>{if(e.target&&(e.target.tagName==='INPUT'||e.target.tagName==='TEXTAREA'))return;if(modalOpen())return;
  if(e.code==='KeyP'&&!e.repeat&&curMap){e.preventDefault();takePhoto()}});
{const fb=$('#filmChk');fb.checked=fxPost.on;fb.addEventListener('change',()=>{fxPost.on=fb.checked;store.set('goyo-time-film',fxPost.on)})}

/* ================= help ================= */
let helpFrom=null;
function openHelp(){helpFrom=picker.hidden?null:picker;if(helpFrom)picker.hidden=true;helpSheet.hidden=false;keys.clear();setTimeout(()=>$('#hClose').focus(),0)}
function closeHelp(){helpSheet.hidden=true;if(helpFrom){helpFrom.hidden=false;helpFrom=null}}
$('#helpBtn').addEventListener('click',openHelp);$('#pickHelp').addEventListener('click',openHelp);$('#hClose').addEventListener('click',closeHelp);
helpSheet.addEventListener('click',e=>{if(e.target===helpSheet)closeHelp()});
helpSheet.addEventListener('keydown',e=>{if(e.key==='Escape')closeHelp()});
helpSheet.querySelectorAll('.htoc a').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();const t=helpSheet.querySelector(a.getAttribute('href'));if(t)t.scrollIntoView({block:'start'})}));

/* ================= loop ================= */
let last=performance.now(),uiAcc=0,ringT=0,promptAcc=0;
/* ?debug=1일 때만 왼쪽 아래에 FPS·드로우콜을 보여요. 후처리까지 한 프레임 전체를 세려고 info를 직접 초기화해요. */
const DEBUG=/[?&]debug=1\b/.test(location.search);
const dbg=DEBUG?{el:Object.assign(document.createElement('pre'),{id:'dbg'}),n:0,acc:0,calls:0,tris:0}:null;
if(dbg){dbg.el.style.cssText='position:fixed;left:8px;bottom:8px;z-index:50;margin:0;padding:6px 8px;border-radius:8px;background:rgba(0,0,0,.6);color:#9fe0b0;font:11px/1.4 ui-monospace,monospace;pointer-events:none;white-space:pre';
  document.body.appendChild(dbg.el);renderer.info.autoReset=false;window.__timeDebug=dbg}
function debugTick(now){if(!dbg)return;const dt=dbg.last?(now-dbg.last)/1000:0;dbg.last=now;const r=renderer.info.render;dbg.calls=r.calls;dbg.tris=r.triangles;dbg.n++;dbg.acc+=dt;
  if(dbg.acc>=.5){const m=renderer.info.memory;dbg.fps=dbg.n/dbg.acc;dbg.el.textContent='FPS '+dbg.fps.toFixed(0)+'\ncalls '+dbg.calls+'\ntris '+(dbg.tris/1000).toFixed(0)+'k\ngeo '+m.geometries+' tex '+m.textures+'\nmap '+(curMap||'-')+' grid '+GW+'x'+GH+'\nbatch '+(world&&world.batchRoots?world.batchRoots.reduce((a,R)=>a+R.list.filter(b=>b.mesh).length,0):0)+' inst '+[...POOL.entries.values()].reduce((a,e)=>a+e.n,0)+'/'+POOL.entries.size+'\npr '+QUAL.pr+(QUAL.bloomOff?' bloom off':'')+(PERF.merge?'':' nomerge');dbg.n=0;dbg.acc=0}
  renderer.info.reset()}
function frame(now){
  const dt=Math.min(.05,(now-last)/1000);last=now;const t=now/1000;
  timerTick(now);inputTick(dt,now);walkTick(dt,now);
  if(player.seat&&player.kind==='relax'){player.stretchIn-=dt;if(player.stretchIn<0){player.kind='stretch';player.stretchIn=2.6;pub()}}
  else if(player.seat&&player.kind==='stretch'){player.stretchIn-=dt;if(player.stretchIn<0){player.stretchIn=7+Math.random()*6;syncPlayerPose();pub()}}
  sipTick(dt);player.sitting=!!player.seat;player.lying=!!(player.seat&&player.seat.lie);animate(player,dt,t);placeGift(player,player.seat);
  remotes.forEach(r=>{remoteTick(r,dt);animate(r.av,dt,t)});
  if(world){ringT+=dt;const pulse=.4+Math.sin(ringT*2.4)*.15;const cp=camera.position,near=cp.y<20;world.seats.forEach(s=>{if(s.ring.visible&&s!==hovered&&player.target!==s)s.ring.material.opacity=pulse;
    /* 땅 높이 카메라에서는 60m 넘게 먼 좌석 고리를 그리지 않아요(고리 하나가 드로우콜 하나) */
    s.ring.material.visible=!near||s===hovered||player.target===s||(s.x-cp.x)**2+(s.z-cp.z)**2<3600})}
  camTick(dt);
  staffTick(dt,t);eraTick(dt,t);extrasTick(dt,t);for(const f of HOOKS.tick)f(dt,t,now);
  remotes.forEach(r=>place(r.tag,r.av.head,.6));
  if(curMap)place(meTag,player.head,.62);else meTag.hidden=true;
  if(hovered){anchor.position.set(hovered.x,2.3,hovered.z);place(infoTag,anchor,0)}
  promptAcc+=dt;if(promptAcc>.12){promptAcc=0;promptTick()}
  uiAcc+=dt;if(uiAcc>.5){uiAcc=0;if(hovered)fillInfo(hovered);if(running)syncUI();updateCounts()}
  renderFinal(t);debugTick(now);qualityTick(now);requestAnimationFrame(frame);
}
addEventListener('resize',resize);
document.addEventListener('visibilitychange',()=>{if(document.hidden)store.set('goyo-time-stats',stats)});
const firstMap=MAPS[store.get('goyo-time-map','joseon')]?store.get('goyo-time-map','joseon'):MAP_IDS[0];
{const hm=location.hash.slice(1);if(MAPS[hm]&&hm!==firstMap)ensureEra(hm).catch(()=>{})}
function boot(){
  loadMap(firstMap);el.mapName.textContent=MAPS[firstMap].name;
  resize();setOverview(true);syncUI();updateCounts();renderPicker();
  requestAnimationFrame(frame);
  connectRoom();
  {const hm=location.hash.slice(1);if(MAPS[hm])enterMap(hm)}
  addEventListener('hashchange',()=>{const hm=location.hash.slice(1);if(MAPS[hm])enterMap(hm)});
}
ensureEra(firstMap).then(boot,()=>{toast('시간여행을 불러오지 못했어요. 새로고침해 주세요.')});
