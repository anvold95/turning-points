// ======================= CLOSE UP =======================
// Only where the machine can carry it (the PC version). The town is a grid; what stands in the cells round you is fetched in its finest form, one thing at a time,
// and thrown away again when you have left. m/hi/NAME.bin: a rounder body on the figure's own bones, single hairs, real eyes. Made in blender/hi_fig.py.
// Switched off: the figures as they were first made are better than these. ?hi=1 shows them.
const FIN={on:PRO&&typeof HIX!=="undefined"&&/[?&]hi=1/.test(location.search)?1:0,lo:PRO?0:1,C:12,q:null,D:{},t:0,L:new Map()};
const finCell=(x,z)=>Math.floor(x/FIN.C)+","+Math.floor(z/FIN.C);
const finDir=()=>"m/hi/"+(FIN.lo?"lo/":"");
function finLoad(n){const c=FIN.D[n]||(FIN.D[n]={});c.use=T;return c.p||(c.p=(async()=>{const r=await fetch(finDir()+n+".bin");if(!r.ok)throw new Error("HTTP "+r.status);const b=await r.arrayBuffer(),k=new DataView(b).getUint32(0,true),h=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,k))),o=4+k,tx=e=>new Promise((ok,no)=>new THREE.TextureLoader().load(finDir()+n+e+".webp",t=>{t.flipY=true;t.anisotropy=8;if(e!=="_m")t.encoding=THREE.sRGBEncoding;ok(t)},undefined,no));
  h.b=b;h.o=o;[h.col,h.msk,h.eye]=await Promise.all([tx(""),tx("_m"),tx("_e")]);return h})())}
function finFree(n){const c=FIN.D[n];if(!c)return;delete FIN.D[n];c.p.then(h=>{for(const t of[h.col,h.msk,h.eye])t.dispose();for(const g of h.G||[])g.dispose();for(const m of h.M||[])m.dispose()}).catch(()=>{})}
// the fine points lie in the box of the figure's own points: the same bones move both
function finGeo(h,src,bones){const jm=h.joints.map(n=>Math.max(0,bones.findIndex(b=>b.name===n)));const lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];let nk=1;for(const g of src){const P=g.attributes.position,A=P.isInterleavedBufferAttribute?P.data.array:P.array;if(P.normalized)nk=A instanceof Int16Array?1/32767:A instanceof Int8Array?1/127:A instanceof Uint16Array?1/65535:1/255;for(let i=0;i<P.count;i++){const v=[P.getX(i),P.getY(i),P.getZ(i)];for(let k=0;k<3;k++){lo[k]=Math.min(lo[k],v[k]);hi[k]=Math.max(hi[k],v[k])}}}const raw=Math.max(...hi.map(Math.abs))>1.5;const f=raw?nk:1,K=h.lo.map((v,k)=>(hi[k]-lo[k])*f/(h.hi[k]-v)),u=h.rng/50000;
  return h.G=h.parts.map(p=>{const at=(T_,q)=>new T_(h.b,h.o+q[0],q[1]),g=new THREE.BufferGeometry(),s=at(Uint16Array,p.p),a=new Float32Array(s.length);for(let i=0;i<s.length;i++){const k=i%3;a[i]=(s[i]-5000)*u*K[k]+lo[k]*f}g.setAttribute("position",new THREE.BufferAttribute(a,3));
    const n=at(Int8Array,p.N),N=new Int8Array(n.length/4*3);for(let i=0;i<n.length/4;i++)for(let k=0;k<3;k++)N[i*3+k]=n[i*4+k];g.setAttribute("normal",new THREE.BufferAttribute(N,3,true));const nv=s.length/3;let J,W;if(p.j){J=at(Uint8Array,p.j).map(i=>jm[i]);W=at(Uint8Array,p.w)}else{J=new Uint8Array(nv*4);W=new Uint8Array(nv*4);for(let i=0;i<nv;i++){J[i*4]=jm[p.b];W[i*4]=255}}g.setAttribute("skinIndex",new THREE.BufferAttribute(J,4));g.setAttribute("skinWeight",new THREE.BufferAttribute(W,4,true));if(p.u)g.setAttribute("uv",new THREE.BufferAttribute(at(Uint16Array,p.u),2,true));if(p.c){const c=at(Uint8Array,p.c),C=new Float32Array(c.length/4*3);for(let i=0;i<c.length/4;i++)for(let k=0;k<3;k++)C[i*3+k]=(c[i*4+k]/255)**2;g.setAttribute("color",new THREE.BufferAttribute(C,3))}if(p.K){const K=p.K,n=nv/K/2,I=new Uint32Array(n*(K-1)*6);let o=0;for(let a=0;a<n;a++)for(let b=0;b<K-1;b++){const v=(a*K+b)*2;I[o++]=v;I[o++]=v+1;I[o++]=v+2;I[o++]=v+1;I[o++]=v+3;I[o++]=v+2}g.setIndex(new THREE.BufferAttribute(I,1))}else g.setIndex(new THREE.BufferAttribute(at(p.i16?Uint16Array:Uint32Array,p.i),1));g.name=p.n;g.userData.mk=h.m/K[0];return g})}
// wool, linen and skin are drawn by the pixel, in the figure's own measure, and fade out before they can flicker
function finSkin(h,g,lid){const hy=h.dy&&h.hdy!==0&&!lid;const m=new THREE.MeshStandardMaterial({map:lid?null:h.col,roughness:.9,metalness:0,envMapIntensity:.55});m.name="hi_body";const un={hiM:{value:h.msk},hiK:{value:g.userData.mk},hiD:{value:new THREE.Color(.05,.035,.03)},hiQ:{value:h.hl||.02}};m.userData.hiD=un.hiD;m.onBeforeCompile=s=>{Object.assign(s.uniforms,un);if(hy)s.fragmentShader='#define HDY\n'+s.fragmentShader;if(FIN.lo)s.fragmentShader='#define LOW\n'+s.fragmentShader;if(lid){s.vertexShader='#define LID\n'+s.vertexShader;s.fragmentShader='#define LID\n'+s.fragmentShader}s.vertexShader=s.vertexShader.replace("#include <common>","#include <common>\nvarying vec3 hiP;varying float hiA;varying vec3 hiL;attribute vec3 color;uniform float hiK;").replace("#include <begin_vertex>","#include <begin_vertex>\nhiP=position*hiK;\n#ifdef LID\nhiA=1.;hiL=color;\n#else\nhiA=sqrt(color.r);\n#endif\n");
    s.fragmentShader=s.fragmentShader.replace("#include <common>",`#include <common>
varying vec3 hiP;varying float hiA;varying vec3 hiL;uniform sampler2D hiM;uniform vec3 hiD;uniform float hiQ;vec3 hiS;float hiFd;
float hiN(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec4 a=vec4(0.,1.,57.,58.)+dot(i,vec3(1.,57.,113.));vec4 b=fract(sin(a)*43758.5453),c=fract(sin(a+113.)*43758.5453);vec4 d=mix(b,c,f.z);return mix(mix(d.x,d.y,f.x),mix(d.z,d.w,f.x),f.y);}
#ifdef LOW
float hiH(){float cl=(1.-hiS.x)*(1.-hiS.y);return hiN(hiP*vec3(30.,38.,30.))*.0062*cl+hiN(hiP*170.)*.0004*hiS.x;}
#else
float hiH(){float u=(hiP.x+hiP.z*.8)*1050.,v=(hiP.y+hiP.z*.25)*1050.;float w=sin(u)*sin(v);float cl=(1.-hiS.x)*(1.-hiS.y);return w*.00030*cl*hiFd+(hiN(hiP*vec3(26.,34.,26.))*.0060+hiN(hiP*70.)*.0018+hiN(hiP*170.)*.0005)*cl+hiS.x*(hiN(hiP*420.)*.00042*hiFd+hiN(hiP*170.)*.0003)+hiS.z*(.0013+sin(u*1.8+v*1.8)*.0003*hiFd);}
#endif`)
     .replace("#include <map_fragment>",`#include <map_fragment>

#ifdef LID
hiS=vec3(1.,0.,0.);diffuseColor.rgb*=hiL;
#else
hiS=texture2D(hiM,vUv).rgb;
#ifdef HDY
// the hair under the hairs has their colour
{float q=clamp(dot(texture2D(map,vUv).rgb,vec3(.333))/hiQ,.5,1.6)*.27;diffuseColor.rgb=mix(diffuseColor.rgb,hiD*q,hiS.z);hiS.z=0.;}
#endif
#endif
hiFd=1.-smoothstep(.0011,.0027,length(fwidth(hiP)));{float u=(hiP.x+hiP.z*.8)*1050.,v=(hiP.y+hiP.z*.25)*1050.;diffuseColor.rgb*=(1.+(1.-hiS.x)*(1.-hiS.y)*(1.-hiS.z)*hiFd*.20*sin(u)*sin(v))*(.86+.28*hiN(hiP*11.));
// skin is not one colour: blood nearer in some places, and never as clean as paint
vec3 sk=diffuseColor.rgb;float lm=dot(sk,vec3(.3,.59,.11));sk=mix(vec3(lm),sk,.80)*.80;
#ifdef LOW
float mo=hiN(hiP*30.);
#else
float mo=hiN(hiP*24.)*.6+hiN(hiP*61.)*.4;
#endif
sk*=mix(vec3(1.05,.96,.93),vec3(.93,1.0,1.02),mo);diffuseColor.rgb=mix(diffuseColor.rgb*.90,sk,hiS.x);}`)
     .replace("#include <roughnessmap_fragment>","#include <roughnessmap_fragment>\nroughnessFactor=.93-hiS.x*(.36+.16*hiN(hiP*38.))-hiS.z*.50-hiS.y*.38;").replace("#include <metalnessmap_fragment>","#include <metalnessmap_fragment>\nmetalnessFactor=hiS.z*.45;")
     .replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
{float h0=hiH();vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition);vec3 r1=cross(sy,normal),r2=cross(normal,sx);float d=dot(sx,r1);vec3 gr=sign(d)*(dFdx(h0)*r1+dFdy(h0)*r2);normal=normalize(abs(d)*normal-gr*.8);}`)
     .replace("#include <lights_fragment_end>",`#include <lights_fragment_end>
{float e=pow(1.-saturate(dot(normal,normalize(vViewPosition))),3.);float a=clamp(hiA*1.12,0.,1.);
reflectedLight.indirectDiffuse*=1.+e*(1.-hiS.x)*(1.-hiS.z)*.5;
vec3 ab=mix(vec3(a),pow(vec3(a),vec3(.62,1.05,1.2)),hiS.x);reflectedLight.indirectDiffuse*=ab*ab;reflectedLight.directDiffuse*=mix(vec3(1.),ab,.75);reflectedLight.indirectSpecular*=a*a;reflectedLight.directSpecular*=a;
#if NUM_DIR_LIGHTS>0
// light goes in under the skin and comes out red where the shadow begins
float nl=dot(normal,directionalLights[0].direction);float tz=smoothstep(-.42,.08,nl)*(1.-smoothstep(.08,.55,nl));reflectedLight.directDiffuse+=hiS.x*a*tz*diffuseColor.rgb*directionalLights[0].color*vec3(.082,.020,.009);
#endif
}`)};m.customProgramCacheKey=()=>"hi4"+(lid?1:0)+(hy?1:0)+FIN.lo;return m}
// skin and hair of the people who are dyed: the same scales as in _people.js, in numbers
const finMix=(L,k)=>{k=Math.max(0,Math.min(L.length-1.001,k));const i=Math.floor(k),f=k-i;return new THREE.Color(...L[i].map((v,q)=>Math.pow(v+(L[i+1][q]-v)*f,2.2)))},FSK=[[1,.875,.79],[.965,.78,.65],[.88,.655,.495],[.70,.455,.30],[.49,.30,.19],[.33,.20,.135]],FHR=[[.125,.082,.06],[.22,.13,.085],[.39,.24,.14],[.60,.26,.12],[.84,.66,.38],[.72,.71,.69]];
const finHair=y=>new THREE.Color(...FHR[Math.min(5,Math.floor(y*6))].map(v=>Math.pow(v,2.2)*3.1));
function finDye(h,S,M){const d=S[0].material.userData.dy;if(!h.dy||!d)return M;const k=d.dyK.value,G=h.G;return M.map((m,i)=>{const n=G[i].name;if(n==="eye"||n==="lash"||n==="brow"||n==="hair"&&h.hdy===0)return m;const q=n==="body"||n==="lid"?finSkin(h,G[i],n==="lid"):m.clone();if(n==="body"){const reg=S[0].material.userData.reg;dyePatch(q,G[i],{k:[k.x,k.y,k.z],hair:d.dyH.value,reg});q.userData.hiD.value=finHair(k.y)}else if(n==="lid")q.color=finMix(FSK,k.x*5);else q.color=finHair(k.y);q.userData.own=1;return q})}
function finMake(h,S){const sk=S[0],G=h.G||finGeo(h,S.map(m=>m.geometry),sk.skeleton.bones);if(!h.M)h.M=G.map(g=>{const n=g.name;if(n==="body"||n==="lid")return finSkin(h,g,n==="lid");if(n==="eye")return new THREE.MeshStandardMaterial({map:h.eye,roughness:.08,envMapIntensity:.5});const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:n==="lid"?.55:.62,side:THREE.DoubleSide,envMapIntensity:n==="hair"||n==="brow"?.12:.5});return m});
  const MM=finDye(h,S,h.M);return G.map((g,i)=>{const m=new THREE.SkinnedMesh(g,MM[i]);m.name="hi_"+g.name;m.bind(sk.skeleton,sk.bindMatrix);m.bindMode=sk.bindMode;m.position.copy(sk.position);m.quaternion.copy(sk.quaternion);m.scale.copy(sk.scale);m.frustumCulled=false;m.castShadow=g.name==="body";m.receiveShadow=true;m.userData.noBatch=m.userData.dyed=1;m.raycast=()=>{};return m})}
function finOn(a,n){finLoad(n).then(h=>{FIN.q=null;const sk=[];(a.c||a.o).traverse(m=>{if(m.isSkinnedMesh&&!/^hi_/.test(m.name))sk.push(m)});if(!sk.length||FIN.L.get(a))return;const M=finMake(h,sk);for(const m of M)sk[0].parent.add(m);for(const m of sk)m.visible=false;FIN.L.set(a,{n,M,sk});cullN=0}).catch(e=>{FIN.q=null;FIN.D[n]={bad:1,p:Promise.reject(e)};FIN.D[n].p.catch(()=>{});console.warn("close up",n,e)})}
function finOff(a){const r=FIN.L.get(a);if(!r)return;for(const m of r.M){m.parent&&m.parent.remove(m);if(m.material.userData.own)m.material.dispose()}for(const m of r.sk)m.visible=true;FIN.L.delete(a);FIN.D[r.n]&&(FIN.D[r.n].use=T)}
function finTick(){if(!FIN.on||T<FIN.t||!player)return;FIN.t=T+.25;const cx=Math.floor(st.px/FIN.C),cz=Math.floor(st.pz/FIN.C);
  const see=(a,n,o,p,R)=>{const d=Math.max(Math.abs(Math.floor(p.x/FIN.C)-cx),Math.abs(Math.floor(p.z/FIN.C)-cz)),m=Math.hypot(p.x-st.px,p.z-st.pz),r=FIN.L.get(a);if(r&&(d>2||m>R*1.5||!o.children.length)){finOff(a);return}if(!r&&d<=1&&m<R&&!FIN.q&&!(FIN.D[n]&&FIN.D[n].bad)&&a.g.visible){FIN.q=n;finOn(a,n)}else if(r&&FIN.D[n])FIN.D[n].use=T};
  for(const id in NPC){const a=NPC[id],n=CUSTOM[id]&&CUSTOM[id].file;if(n&&HIX.has(n)&&a.rig&&a.c&&!CUSTOM[id].hue)see(a,n,a.c,a.g.position,FIN.lo?9:24)}
  // of the others, the few who stand nearest
  let k=0;for(const c of CITS)if(FIN.L.has(c))k++;for(const c of CITS)if(c.fin&&HIX.has(c.fin)&&(FIN.L.has(c)||k<(FIN.lo?2:6)))see(c,c.fin,c.o,c.g.position,FIN.lo?5.5:8);
  for(const n in FIN.D){const c=FIN.D[n];if(!c.bad&&FIN.q!==n&&T-c.use>(FIN.lo?20:30)&&![...FIN.L.values()].some(r=>r.n===n))finFree(n)}}
{const o=cullTick;cullTick=function(){o();finTick()}}
