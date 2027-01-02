// ======================= STONE =======================
// Walls and floors laid stone by stone in Blender (blender/west.py) carry their colour and their shade in the points. What is finer than a stone is drawn here by the
// pixel, in metres of the world, so that no two stones are alike: grain, pits, rain streaks, damp at the foot. It fades out before it can flicker.
// one sum that cannot be done (a wall seen exactly edge on, a normal without length) must not become a black hole that the blur then spreads
{const C=THREE.ShaderChunk;C.output_fragment="if(!(dot(outgoingLight,vec3(1.))<1e5))outgoingLight=dot(diffuseColor.rgb,vec3(1.))<1e3?diffuseColor.rgb*.45:vec3(.2);outgoingLight=max(outgoingLight,vec3(0.));\n"+C.output_fragment;C.normal_fragment_begin+="\nif(!(dot(normal,normal)>.5))normal=geometryNormal=vec3(0.,0.,1.);\n"}
const RELP={// grain, pits, streaks, damp, roughness, metal
  r_stone:[1,1,1,1,.93,0],r_carve:[.55,.5,.8,.5,.86,0],r_brick:[.7,.35,.5,.3,.92,0],r_mortar:[1,.2,.6,.6,.98,0],r_earth:[1.25,.7,1.2,1.2,.98,0],r_pave:[.6,.6,0,0,.74,0],r_dust:[1.2,0,0,0,1,0],r_wood:[.25,0,.5,.8,.66,0],r_iron:[.25,.1,.3,0,.52,.75],r_lime:[.8,.25,1.1,1.6,.94,0],r_tile:[.5,.3,.8,0,.84,0],r_leaf:[0,0,0,0,.62,0],r_flower:[0,0,0,0,.6,0],r_glass:[0,0,0,0,.10,0],r_red:[.6,.2,.8,1,.9,0],r_cloth:[.3,0,.3,0,.95,0],r_gold:[.2,0,.2,0,.3,1],r_orange:[.15,0,0,0,.5,0],r_sack:[1.1,0,.3,.3,.97,0],r_wick:[.6,0,.2,.2,.9,0],r_grain:[1.4,.3,0,0,.95,0],r_olive:[.1,0,0,0,.35,0],r_soot:[.6,0,0,0,1,0],r_water:[0,0,0,0,.06,0]};
// PC: the finest layer is no longer drawn but scanned: real stone, plaster, clay and wood (tools/scans.py), in two stacks of pictures. layer, size in the world, colour, relief, second layer for the broad stains
const SCN_={stone:[0,1.5,1,1,1],carve:[8,.8,.9,.7,1],brick:[7,.7,1,1,9],mortar:[9,1.1,1,1,2],earth:[9,1.7,.9,1,5],pave:[2,1.9,.8,.75,1],dust:[9,1.5,1,1,9],wood:[6,.9,.9,1,6],iron:[7,.5,.6,.5,9],lime:[3,2.6,.55,.8,4],tile:[7,.55,1,.9,1],sack:[5,.3,.5,1,9],marble:[4,2.2,.35,.15,1]},
 SCNK=(n,m)=>{n=(n||"").replace(/^r_/,"");if(SCN_[n])return SCN_[n];if(/glass|leaf|flower|orange|olive|grain|water|gold|cloth|red|wick|soot/.test(n))return null;if(/marble/.test(n))return SCN_.marble;if(/wood/.test(n))return SCN_.wood;if(/plaster/.test(n))return SCN_.lime;if(/brick/.test(n))return SCN_.brick;if(/tile|clay|terra|roof/.test(n))return SCN_.tile;if(/earth|mud/.test(n))return SCN_.earth;return SCN_.stone},
 SCNU={a:{value:null},n:{value:null},on:{value:0}};
if(PRO&&!LITE)(async()=>{const N=10,S=1024,A=new Uint8Array(S*S*4*N),B=new Uint8Array(S*S*4*N),c=document.createElement("canvas");c.width=c.height=S;const x=c.getContext("2d",{willReadFrequently:true});
 const im=u=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=u});try{for(let k=0;k<N;k++)for(const[q,D]of[["",A],["_n",B]]){x.drawImage(await im("m/scan/"+k+q+".webp"),0,0);D.set(x.getImageData(0,0,S,S).data,S*S*4*k)}
 const mk=D=>{const t=new THREE.DataArrayTexture(D,S,S,N);t.format=THREE.RGBAFormat;t.type=THREE.UnsignedByteType;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.onUpdate=()=>{t.image={data:null,width:S,height:S,depth:N}};t.needsUpdate=true;return t};SCNU.a.value=mk(A);SCNU.n.value=mk(B);SCNU.on.value=1}catch(e){console.warn("scans",e)}})();
const SCNG=`uniform highp sampler2DArray scA,scB;uniform float scOn;uniform vec4 scK;uniform float scL;vec3 scD=vec3(1.),scG=vec3(0.);float scR=-1.;
void scan(vec3 P,vec3 n){vec3 a=abs(n);vec2 u;vec3 t,b;if(a.y>a.x&&a.y>a.z){u=P.xz;t=vec3(1.,0.,0.);b=vec3(0.,0.,1.);}else if(a.x>a.z){u=P.zy;t=vec3(0.,0.,1.);b=vec3(0.,1.,0.);}else{u=P.xy;t=vec3(1.,0.,0.);b=vec3(0.,1.,0.);}
 vec2 dx=dFdx(P.xz+P.yy*vec2(.3,.7)),dy=dFdy(P.xz+P.yy*vec2(.3,.7));dx=vec2(length(dFdx(P))*.8,0.);dy=vec2(0.,length(dFdy(P))*.8);
 vec2 q=u/scK.y+vec2(dot(floor(n*1.9+.5),vec3(.37,.11,.73)));vec2 g1=dx/scK.y,g2=dy/scK.y;vec3 c=textureGrad(scA,vec3(q,scK.x),g1,g2).rgb,m=textureGrad(scB,vec3(q,scK.x),g1,g2).rgb;c=c*c*4.;
 vec2 w=vec2(u.x*.83-u.y*.56,u.x*.56+u.y*.83)/(scK.y*3.7)+.31;vec3 e=textureGrad(scA,vec3(w,scL),g1*.27,g2*.27).rgb;e=e*e*4.;
 scD=mix(vec3(1.),c,scK.z)*mix(vec3(1.),e,.42);vec2 s=(m.xy-.5)*2.*scK.w;scG=t*s.x+b*s.y;scR=m.z;}
`;
function relMat(m,q){if(m._rel)return m;m._rel=1;const p=q||RELP[m.name]||RELP.r_stone,wood=m.name==="r_wood"||p[6]?1:0;if(!q){m.vertexColors=true;m.roughness=p[4];m.metalness=p[5];m.envMapIntensity=p[5]?.7:.35;m.userData.noPhoto=1}if(LITE)return m;
  const o=m.onBeforeCompile,k0=m.customProgramCacheKey?m.customProgramCacheKey.bind(m):()=>"";
  m.onBeforeCompile=(s,r)=>{if(o)o.call(m,s,r);s.uniforms.relA={value:new THREE.Vector4(p[0],p[1],p[2],p[3])};s.uniforms.relW={value:wood};const K=PRO&&(q&&q.k||SCNK(m.name,m));if(K){Object.assign(s.uniforms,{scA:SCNU.a,scB:SCNU.n,scOn:SCNU.on,scK:{value:new THREE.Vector4(K[0],K[1],K[2],K[3])},scL:{value:K[4]}})}const HK=K?'#define SCAN\n':'';
    s.vertexShader=s.vertexShader.replace("#include <common>","#include <common>\nvarying vec3 relP;").replace("#include <begin_vertex>","#include <begin_vertex>\n{vec4 q=vec4(position,1.);\n#ifdef USE_INSTANCING\nq=instanceMatrix*q;\n#endif\nrelP=(modelMatrix*q).xyz;}");
    s.fragmentShader=HK+(PRO?"#define RELHI\n":"")+s.fragmentShader.replace("#include <common>",`#include <common>
varying vec3 relP;uniform vec4 relA;uniform float relW;float relH;
#ifdef SCAN
${SCNG}
#endif
float relN(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec4 a=vec4(0.,1.,57.,58.)+dot(i,vec3(1.,57.,113.));vec4 b=fract(sin(a)*43758.5453),c=fract(sin(a+113.)*43758.5453);vec4 d=mix(b,c,f.z);return mix(mix(d.x,d.y,f.x),mix(d.z,d.w,f.x),f.y);}`)
     .replace("#include <color_fragment>",`#include <color_fragment>
{vec3 P=relP*(relW>.5?vec3(3.,.35,3.):vec3(1.));float px=length(fwidth(relP));float f1=1.-smoothstep(.02,.09,px),f2=1.-smoothstep(.006,.024,px),f3=1.-smoothstep(.0022,.008,px);
float a=relN(P*1.1+3.),b=relN(P*4.7);float c=relN(P*17.),d=0.,e=0.;
#ifdef RELHI
d=relN(P*46.);e=relN(P*118.);
#endif
c=mix(.5,c,f1);d=mix(.5,d,f2);e=mix(.5,e,f3);
float up=abs((cross(dFdx(relP),dFdy(relP))/max(length(cross(dFdx(relP),dFdy(relP))),1e-10)).y);float wall_=1.-smoothstep(.35,.8,up);
float pit=relA.y*f1*(1.-smoothstep(.16,.27,relN(P*11.+9.)))*smoothstep(.42,.62,b);
float st=relN(vec3(relP.x*2.6,relP.y*.22,relP.z*2.6))*.65+relN(vec3(relP.x*7.,relP.y*.5,relP.z*7.))*.35;st=smoothstep(.50,.78,st)*relA.z*wall_;
float dm=relA.w*wall_*(1.-smoothstep(.0,1.25+.9*a,relP.y));
float k=(.70+.34*a+.26*b)*(.84+.32*c)*(1.+relA.x*((d-.5)*.34+(e-.5)*.30));k*=1.-pit*.42;k*=1.-st*.30;
diffuseColor.rgb*=k;diffuseColor.rgb*=mix(vec3(1.),vec3(.66,.62,.54),clamp(dm,0.,1.)*.75);float gl=dot(diffuseColor.rgb,vec3(.3,.59,.11));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(gl)*vec3(1.02,1.,.95),st*.35+.18*smoothstep(.55,.8,b)*relA.x*(1.-relW));
relH=relA.x*(b*.016+c*.0085*f1+d*.0034*f2+e*.0014*f3)-pit*.013;
#ifdef SCAN
if(scOn>.5){vec3 gn=cross(dFdx(relP),dFdy(relP));gn=dot(gn,gn)>1e-20?normalize(gn):vec3(0.,1.,0.);diffuseColor.rgb=diffuseColor.rgb/max(k,.2)*(.80+.24*a+.10*b)*(1.-st*.28);scan(relP,gn);diffuseColor.rgb*=scD;relH=relA.x*b*.010;}
#endif
}`).replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
#ifdef SCAN
if(scR>=0.)roughnessFactor=clamp(mix(roughnessFactor,scR,.65),.28,1.);
#endif`)
     .replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
{vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition);vec3 r1=cross(sy,normal),r2=cross(normal,sx);float d=dot(sx,r1);vec3 gr=sign(d)*(dFdx(relH)*r1+dFdy(relH)*r2);normal=(abs(d)>1e-16?normalize(abs(d)*normal-gr*.9):normal);}
#ifdef SCAN
{float fa=1.-smoothstep(.02,.10,length(fwidth(relP)));normal=normalize(normal+(viewMatrix*vec4(scG,0.)).xyz*fa);}
#endif`)};
  m.customProgramCacheKey=()=>k0()+"rel2"+(PRO&&(q&&q.k||SCNK(m.name,m))?"s":"")+(PRO?1:0)+wood;return m}
// in the PC version the older walls, columns and roofs get the same grain, rain and wear over their own colour
const RELO={stone:[.8,.6,.7,.8],stone_light:[.7,.5,.7,.6],limestone:[.8,.6,.7,.8],brick_red:[.7,.4,.5,.4],brick:[.7,.4,.5,.4],marble:[.28,.12,.25,.5],marble_pink:[.28,.12,.25,.5],marble_grey:[.28,.12,.25,.5],plaster:[.8,.2,.9,1.1],tiles:[.6,.3,.7,0],wood:[.25,0,.4,.5,0,0,1],wood_dark:[.25,0,.4,.5,0,0,1],wood_light:[.25,0,.4,.5,0,0,1],clay:[.5,.3,.6,.5],terracotta:[.5,.3,.6,.5],earth_wall:[1.1,.6,1.1,1.1]};
if(PRO){{const o=canonMat;canonMat=function(m){const r=o(m),p=RELO[r.name];if(r.name==="tiles"&&ERA.key==="athens"&&!r._at){r._at=1;r.color.multiply(new THREE.Color().setRGB(.66,.74,.80))}if(p&&!r.transparent)relMat(r,p);return r}}{const o=plaster;plaster=function(c,q){return relMat(o(c,q),RELO.plaster)}}{const o=ashlar;ashlar=function(c,q){return relMat(o(c,q),RELO.stone)}}}

// and the ground of the other towns: trodden earth, grit, flags and snow as they are in the scans, over the colour they have
const RELG={earth:{p:[1.1,.5,0,0],k:[9,1.9,.95,1.15,5]},mud:{p:[1.1,.5,0,0],k:[9,1.9,.95,1.2,5]},gravel:{p:[.9,.3,0,0],k:[9,1.5,.9,1,1]},paving:{p:[.6,.5,0,0],k:[2,1.9,.75,.75,1]},cobble:{p:[.5,.4,0,0],k:[0,1.1,.7,.7,1]},marble:{p:[.28,.12,0,0],k:[4,2.2,.35,.15,1]},snow:{p:[.3,0,0,0],k:[9,2.3,.50,1.,4]}};
// the picture on the ground comes late, after the light has been laid on: take that off, and it is laid on again over this
function relUn(m){if(!m.userData.illu)return;const d=THREE.Material.prototype;if(m.onBeforeCompile.il)m.onBeforeCompile=m.onBeforeCompile.il[0]||d.onBeforeCompile;if(m.customProgramCacheKey.il)m.customProgramCacheKey=m.customProgramCacheKey.il[0]||d.customProgramCacheKey;m.userData.illu=false}
function relGround(m){if(!PRO||LITE||!m||m._rel||!m.map||!m.isMeshStandardMaterial)return;const g=m.map.isPhoto?RELG[m.map.kind]:ERA.key==="rome"&&m.color.getHex()===0xc6d7ea?RELG.snow:null;if(!g)return;const p=g.p.slice();p.k=g.k;relUn(m);relMat(m,p);m.needsUpdate=true}
// a trodden way has no ruled edge: it thins out into the grit beside it
function relEdge(o){let c=o.material;if(!PRO||LITE||o.userData.edg||o.isInstancedMesh||!o.geometry||!c||Array.isArray(c)||!c.map||!c.map.isPhoto||c.transparent||!/earth|gravel/.test(c.map.kind))return;o.userData.edg=1;const g=o.geometry,P=g.attributes.position;if(P.count>24||P.count<3||g.type==="PlaneGeometry")return;o.updateWorldMatrix(true,false);const W=[],id=[];for(let i=0;i<P.count;i++){const v=new THREE.Vector3().fromBufferAttribute(P,i).applyMatrix4(o.matrixWorld);let j=W.findIndex(w=>Math.hypot(w.x-v.x,w.z-v.z)<.01);if(j<0){j=W.length;W.push(v)}id.push(j)}
  if(W[0].y<.012)return;/* the ground itself */const C=new Map(),I=g.index?g.index.array:id.map((_,i)=>i);for(let i=0;i+2<I.length;i+=3)for(let k=0;k<3;k++){const a=id[I[i+k]],b=id[I[i+(k+1)%3]];if(a===b)continue;const q=a<b?a+"_"+b:b+"_"+a;C.set(q,(C.get(q)||0)+1)}
  const E=[];for(const[q,n]of C)if(n===1){const[a,b]=q.split("_");E.push(new THREE.Vector4(W[a].x,W[a].z,W[b].x,W[b].z))}const n=E.length;if(!n||n>24)return;relGround(c);if(!c._rel)return;
  c=o.material=c.clone();c._rel=0;c.userData.illu=false;c.userData.illuOwn=c.uuid;c.userData.illuAvg=null;c.onBeforeCompile=THREE.Material.prototype.onBeforeCompile;c.customProgramCacheKey=THREE.Material.prototype.customProgramCacheKey;relGround(c);const k=c.onBeforeCompile,kk=c.customProgramCacheKey.bind(c);c.transparent=true;c.depthWrite=false;o.renderOrder=-1;
  c.onBeforeCompile=(s,q)=>{k.call(c,s,q);s.uniforms.edE={value:E};s.fragmentShader=s.fragmentShader.replace("#include <common>","#include <common>\nuniform vec4 edE["+n+"];").replace("#include <alphamap_fragment>",`#include <alphamap_fragment>
{float d=1e3;for(int i=0;i<${n};i++){vec2 a=edE[i].xy,b=edE[i].zw-a,p=relP.xz-a;d=min(d,length(p-b*clamp(dot(p,b)/max(dot(b,b),1e-4),0.,1.)));}
if(d<5.)d+=(relN(vec3(relP.xz*.55,1.))-.5)*2.4+(relN(vec3(relP.xz*2.3,4.))-.5)*1.0+(relN(vec3(relP.xz*9.,7.))-.5)*.5;diffuseColor.a*=smoothstep(.4,2.1,d);}`)};c.customProgramCacheKey=()=>kk()+"|edg"+n;c.needsUpdate=true}
