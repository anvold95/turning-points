// ======================= STONE =======================
// Walls and floors laid stone by stone in Blender (blender/west.py) carry their colour and their shade in the points. What is finer than a stone is drawn here by the
// pixel, in metres of the world, so that no two stones are alike: grain, pits, rain streaks, damp at the foot. It fades out before it can flicker.
const RELP={// grain, pits, streaks, damp, roughness, metal
  r_stone:[1,1,1,1,.93,0],r_carve:[.55,.5,.8,.5,.86,0],r_brick:[.7,.35,.5,.3,.92,0],r_mortar:[1,.2,.6,.6,.98,0],r_earth:[1.25,.7,1.2,1.2,.98,0],r_pave:[.6,.6,0,0,.74,0],r_dust:[1.2,0,0,0,1,0],r_wood:[.25,0,.5,.8,.66,0],r_iron:[.25,.1,.3,0,.52,.75],r_lime:[.8,.25,1.1,1.6,.94,0],r_tile:[.5,.3,.8,0,.84,0],r_leaf:[0,0,0,0,.62,0],r_flower:[0,0,0,0,.6,0],r_red:[.6,.2,.8,1,.9,0],r_cloth:[.3,0,.3,0,.95,0],r_gold:[.2,0,.2,0,.3,1],r_orange:[.15,0,0,0,.5,0],r_sack:[1.1,0,.3,.3,.97,0],r_wick:[.6,0,.2,.2,.9,0],r_grain:[1.4,.3,0,0,.95,0],r_olive:[.1,0,0,0,.35,0],r_soot:[.6,0,0,0,1,0],r_water:[0,0,0,0,.06,0]};
function relMat(m,q){if(m._rel)return m;m._rel=1;const p=q||RELP[m.name]||RELP.r_stone,wood=m.name==="r_wood"||p[6]?1:0;if(!q){m.vertexColors=true;m.roughness=p[4];m.metalness=p[5];m.envMapIntensity=p[5]?.7:.35;m.userData.noPhoto=1}if(LITE)return m;
  const o=m.onBeforeCompile,k0=m.customProgramCacheKey?m.customProgramCacheKey.bind(m):()=>"";
  m.onBeforeCompile=(s,r)=>{if(o)o.call(m,s,r);s.uniforms.relA={value:new THREE.Vector4(p[0],p[1],p[2],p[3])};s.uniforms.relW={value:wood};
    s.vertexShader=s.vertexShader.replace("#include <common>","#include <common>\nvarying vec3 relP;").replace("#include <begin_vertex>","#include <begin_vertex>\n{vec4 q=vec4(position,1.);\n#ifdef USE_INSTANCING\nq=instanceMatrix*q;\n#endif\nrelP=(modelMatrix*q).xyz;}");
    s.fragmentShader=(PRO?"#define RELHI\n":"")+s.fragmentShader.replace("#include <common>",`#include <common>
varying vec3 relP;uniform vec4 relA;uniform float relW;float relH;
float relN(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec4 a=vec4(0.,1.,57.,58.)+dot(i,vec3(1.,57.,113.));vec4 b=fract(sin(a)*43758.5453),c=fract(sin(a+113.)*43758.5453);vec4 d=mix(b,c,f.z);return mix(mix(d.x,d.y,f.x),mix(d.z,d.w,f.x),f.y);}`)
     .replace("#include <color_fragment>",`#include <color_fragment>
{vec3 P=relP*(relW>.5?vec3(3.,.35,3.):vec3(1.));float px=length(fwidth(relP));float f1=1.-smoothstep(.02,.09,px),f2=1.-smoothstep(.006,.024,px),f3=1.-smoothstep(.0022,.008,px);
float a=relN(P*1.1+3.),b=relN(P*4.7);float c=relN(P*17.),d=0.,e=0.;
#ifdef RELHI
d=relN(P*46.);e=relN(P*118.);
#endif
c=mix(.5,c,f1);d=mix(.5,d,f2);e=mix(.5,e,f3);
float up=abs(normalize(cross(dFdx(relP),dFdy(relP))).y);float wall_=1.-smoothstep(.35,.8,up);
float pit=relA.y*f1*(1.-smoothstep(.16,.27,relN(P*11.+9.)))*smoothstep(.42,.62,b);
float st=relN(vec3(relP.x*2.6,relP.y*.22,relP.z*2.6))*.65+relN(vec3(relP.x*7.,relP.y*.5,relP.z*7.))*.35;st=smoothstep(.50,.78,st)*relA.z*wall_;
float dm=relA.w*wall_*(1.-smoothstep(.0,1.25+.9*a,relP.y));
float k=(.70+.34*a+.26*b)*(.84+.32*c)*(1.+relA.x*((d-.5)*.34+(e-.5)*.30));k*=1.-pit*.42;k*=1.-st*.30;
diffuseColor.rgb*=k;diffuseColor.rgb*=mix(vec3(1.),vec3(.66,.62,.54),clamp(dm,0.,1.)*.75);float gl=dot(diffuseColor.rgb,vec3(.3,.59,.11));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(gl)*vec3(1.02,1.,.95),st*.35+.18*smoothstep(.55,.8,b)*relA.x*(1.-relW));
relH=relA.x*(b*.016+c*.0085*f1+d*.0034*f2+e*.0014*f3)-pit*.013;}`)
     .replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
{vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition);vec3 r1=cross(sy,normal),r2=cross(normal,sx);float d=dot(sx,r1);vec3 gr=sign(d)*(dFdx(relH)*r1+dFdy(relH)*r2);normal=normalize(abs(d)*normal-gr*.9);}`)};
  m.customProgramCacheKey=()=>k0()+"rel1"+(PRO?1:0)+wood;return m}
// in the PC version the older walls, columns and roofs get the same grain, rain and wear over their own colour
const RELO={stone:[.8,.6,.7,.8],stone_light:[.7,.5,.7,.6],limestone:[.8,.6,.7,.8],brick_red:[.7,.4,.5,.4],brick:[.7,.4,.5,.4],marble:[.28,.12,.25,.5],marble_pink:[.28,.12,.25,.5],marble_grey:[.28,.12,.25,.5],plaster:[.8,.2,.9,1.1],tiles:[.6,.3,.7,0],wood:[.25,0,.4,.5,0,0,1],wood_dark:[.25,0,.4,.5,0,0,1],wood_light:[.25,0,.4,.5,0,0,1],clay:[.5,.3,.6,.5],terracotta:[.5,.3,.6,.5],earth_wall:[1.1,.6,1.1,1.1]};
if(PRO){{const o=canonMat;canonMat=function(m){const r=o(m),p=RELO[r.name];if(p&&!r.transparent)relMat(r,p);return r}}{const o=plaster;plaster=function(c,q){return relMat(o(c,q),RELO.plaster)}}{const o=ashlar;ashlar=function(c,q){return relMat(o(c,q),RELO.stone)}}}
