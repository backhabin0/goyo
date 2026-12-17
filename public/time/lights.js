/* 고요 시간여행 · 밤 불빛 (core.js 다음에 불러와요)
   밤이 되면 창문·간판·가로등·초롱·네온·전광판이 하나둘 켜져요.
   - uLight: 낮 0, 노을 .5, 밤 1. 원래 밤·노을인 시대는 들어갈 때 0에서 천천히 올라가서 동네가 깨어나요.
     틀어 두기에서는 낮→노을→밤을 따라 오르내려요.
   - 병합된 덩어리 안에서도 물체마다 켜지는 때가 달라요. 덩어리 정점에 물체마다 다른 값(aThr)을 넣고
     셰이더가 uLight와 비교해서 켜요. 그래서 드로우콜은 늘지 않아요.
   - 불빛 종류(lc): l 가로등·초롱·후광 / o 원래 켜져 있던 것 / n 네온·화면 / w 밤에만 켜지는 창문·간판 */
'use strict';
/* 시대 불빛 색: 초롱의 주황, 가스등·백열등의 노랑, 형광등의 흰빛 */
const LIGHT_ERA={
  joseon:{pal:['rgba(255,168,88,.95)','rgba(255,148,70,.9)','rgba(255,188,110,.92)'],emi:0xffa050,signCol:0xffb070,winI:.95,signI:.28,winRate:.45,flick:0},
  gaehwa:{pal:['rgba(255,204,128,.95)','rgba(255,216,150,.9)','rgba(255,186,108,.9)'],emi:0xffc070,signCol:0xffd8a0,winI:.8,signI:.32,winRate:.4,flick:0},
  y60:{pal:['rgba(255,214,150,.95)','rgba(255,226,172,.9)','rgba(255,200,130,.9)','rgba(232,240,255,.78)'],emi:0xffd090,signCol:0xffe8c0,winI:.75,signI:.38,winRate:.4,flick:.4},
  y70:{pal:['rgba(255,216,150,.92)','rgba(236,244,255,.82)','rgba(226,238,255,.8)','rgba(255,204,140,.9)'],emi:0xffd8a0,signCol:0xf0f4ff,winI:.75,signI:.42,winRate:.4,flick:1},
  y80:{pal:['rgba(236,244,255,.88)','rgba(220,234,255,.85)','rgba(255,216,160,.9)','rgba(244,248,255,.85)'],emi:0xe8f0ff,signCol:0xf4f8ff,winI:.75,signI:.5,winRate:.45,flick:1},
  y90:{pal:['rgba(236,244,255,.88)','rgba(224,236,255,.85)','rgba(255,220,170,.88)','rgba(200,224,255,.8)'],emi:0xe8f0ff,signCol:0xf4f8ff,winI:.75,signI:.55,winRate:.45,flick:1},
  y00d:{pal:['rgba(240,246,255,.9)','rgba(226,238,255,.86)','rgba(255,222,176,.88)','rgba(210,228,255,.82)'],emi:0xeef4ff,signCol:0xffffff,winI:.75,signI:.55,winRate:.5,flick:1},
  y00:{pal:['rgba(240,246,255,.9)','rgba(226,238,255,.86)','rgba(255,222,176,.88)','rgba(210,228,255,.82)'],emi:0xeef4ff,signCol:0xffffff,winI:.75,signI:.55,winRate:.5,flick:1}};
const LT={u:{value:0},t:{value:0},level:0,base:0,day:true,objs:[],flick:0};
const LT_LV={day:0,dusk:.5,night:1};
/* 후광·바닥 불빛은 멀면(75m) 그리지 않아요. 하나하나가 드로우콜이라서요 */
const LT_FAR2=75*75;
const LCLS={l:[.03,.3],o:[.05,.35],n:[.22,.3],w:[.12,.82]};
function lightBuildFor(id){const e=LIGHT_ERA[id]||LIGHT_ERA.y80;const tod=((ERAS[id]&&ERAS[id].life)||{}).tod||'day';LT.day=tod==='day';LT.base=LT_LV[tod]||0;LT.flick=e.flick||0;return Object.assign({id,tod},e)}
function lightClass(m){if(!m||Array.isArray(m)||!m.userData)return null;if(m.userData.lc)return m.userData.lc;
  if(m.emissive&&(m.emissive.r+m.emissive.g+m.emissive.b)>.05&&m.emissiveIntensity>0)return 'o';
  if(m.isMeshBasicMaterial&&m.toneMapped===false&&m.map)return 'n';return null}
function ltDayK(lc){return lc==='l'||lc==='w'?0:LT.day?1:0}
/* 자리마다 같은 값: 누구 화면에서나 같은 집에 먼저 불이 켜져요 */
function ltHash(x,z){const s=Math.sin(x*12.9898+z*78.233)*43758.5453;return s-Math.floor(s)}
const LT_VS_HEAD=`
uniform float uLight,uLT,uLo,uSpan,uDayK,uFlick,uH;
varying float vLit;
#ifdef LT_ATTR
attribute float aThr;
#define LT_HV aThr
#else
#define LT_HV uH
#endif
`;
const LT_VS_MAIN=`
{float ltTh=uLo+uSpan*LT_HV;float ltOn=smoothstep(ltTh,ltTh+.05,uLight);
float ltF=uFlick*step(.03,ltOn)*step(ltOn,.97)*step(.45,fract(sin(floor(uLT*14.)+LT_HV*97.)*4375.85));
vLit=mix(uDayK,1.,ltOn*(1.-.85*ltF));}
`;
function LT_OBC(sh){const u=this.userData.ltU;sh.uniforms.uLight=LT.u;sh.uniforms.uLT=LT.t;for(const k in u)sh.uniforms[k]=u[k];
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>'+LT_VS_HEAD).replace('#include <begin_vertex>','#include <begin_vertex>'+LT_VS_MAIN);
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying float vLit;');
  if(this.isMeshBasicMaterial)sh.fragmentShader=sh.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\ndiffuseColor.rgb*=mix(.16,1.,vLit);');
  else sh.fragmentShader=sh.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance*=vLit;')}
function setupLightMat(m,lc,m0,attr,h){if(m.userData.ltU)return;const r=LCLS[lc];
  m.userData.ltU={uLo:{value:r[0]},uSpan:{value:r[1]},uDayK:{value:ltDayK(lc)},uFlick:{value:lc==='w'||lc==='l'?LT.flick:0},uH:{value:h||0}};
  if(m0.userData.nightI!=null&&!m.emissiveIntensity)m.emissiveIntensity=m0.userData.nightI;
  if(attr)m.defines=Object.assign({},m.defines,{LT_ATTR:''});m.onBeforeCompile=LT_OBC;m.needsUpdate=true}
/* core.js buildBatch가 덩어리를 만들 때마다 불러요 */
function lightBatch(b,geo){if(!LIGHT_BUILD||!b.ownMat)return;const m0=b.items[0].mat;const lc=lightClass(m0);if(!lc)return;
  const a=new Float32Array(geo.attributes.position.count);let vo=0;
  for(const it of b.items){const c=it.geo.attributes.position.count,e=it.o.matrixWorld.elements;a.fill(ltHash(e[12],e[14]),vo,vo+c);vo+=c}
  geo.setAttribute('aThr',new THREE.BufferAttribute(a,1));setupLightMat(b.mat,lc,m0,true)}
/* 합쳐지지 않은 불빛(투명한 등갓, 따로 움직이는 물체, 후광, 바닥 불빛, 점광원)을 모아요 */
function lightCollect(W){LT.objs=[];if(!LIGHT_BUILD)return;const st=[W.group];
  while(st.length){const o=st.pop();if(POOL.roots.has(o))continue;
    if(o.isSprite&&o.material&&o.material.map===haloTex){{const p=o.getWorldPosition(new THREE.Vector3());LT.objs.push({o,k:'op',b:o.material.opacity,last:-1,h:ltHash(o.position.x+.3,o.position.z),lc:'l',x:p.x,z:p.z})}}
    else if(o.isMesh&&o.material&&o.material.map===roundPoolTex){const p=o.getWorldPosition(new THREE.Vector3());LT.objs.push({o,k:'op',b:o.material.opacity,last:-1,h:ltHash(p.x,p.z),lc:'l',x:p.x,z:p.z})}
    else if(o.isMesh&&!o.userData.batch&&o.layers.mask!==GHOST_MASK){const lc=lightClass(o.material);
      if(lc){const p=o.getWorldPosition(new THREE.Vector3());const m=o.material.clone();setupLightMat(m,lc,o.material,false,ltHash(p.x,p.z));o.material=m}}
    else if(o.isPointLight||o.isSpotLight){const p=o.getWorldPosition(new THREE.Vector3());LT.objs.push({o,k:'in',b:o.intensity,last:-1,h:ltHash(p.x,p.z),lc:'l'})}
    for(const c of o.children)st.push(c)}}
function lightTarget(){const S=typeof LF!=='undefined'&&LF.sky;if(S&&(S.on||S.rev>0)&&S.light!=null)return S.light;return LT.base}
function lightTick(dt){LT.t.value=performance.now()/1000;const tg=lightTarget();
  /* 들어갈 때 깨어나는 속도: 약 12초 동안 0→1. 틀어 두기에서는 노을·밤 변화를 따라가요 */
  const rate=dt/12;LT.level+=clamp(tg-LT.level,-rate,rate);LT.u.value=LT.level;
  const cp=camera.position;for(const q of LT.objs){const r=LCLS[q.lc],th=r[0]+r[1]*q.h,on=clamp((LT.level-th)/.05,0,1),k=on*on*(3-2*on),dk=ltDayK(q.lc),v=dk+(1-dk)*k;
    if(q.k==='op'){const m=q.o.material;if(q.last>=0&&Math.abs(m.opacity-q.last)>1e-4)q.b=q.lv>.05?m.opacity/q.lv:m.opacity;const nv=q.b*v;m.opacity=nv;q.last=nv;q.lv=v;const dx=q.x-cp.x,dz=q.z-cp.z;q.o.visible=nv>.003&&dx*dx+dz*dz<LT_FAR2}
    else{const L=q.o;if(q.last>=0&&Math.abs(L.intensity-q.last)>1e-4)q.b=q.lv>.05?L.intensity/q.lv:L.intensity;const nv=q.b*v;L.intensity=nv;q.last=nv;q.lv=v}}}
HOOKS.map.push(W=>{LT.level=0;LT.u.value=0;lightCollect(W)});
HOOKS.tick.push(dt=>lightTick(dt));
