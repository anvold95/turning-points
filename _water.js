// ======================= WATER =======================
// One painted water for every river, channel, basin and falling sheet. It runs (along the longest side of a river), glitters, throws rings
// where somebody steps, and splashes. Falling sheets are recognised by their upright faces.
const WAT={m:[],tri:[],r:[],k:0,p:[],in:0,t:0};
const WATU={t:{value:0},rg:{value:Array.from({length:12},()=>new THREE.Vector4(0,0,-99,0))},sun:{value:new THREE.Vector3(.5,.6,.5)}};
function watMat(src,flow,round){const tint=src.color?src.color.clone():new THREE.Color(0x5fc3e8);const m=new THREE.ShaderMaterial({fog:true,transparent:true,side:THREE.DoubleSide,uniforms:Object.assign(THREE.UniformsUtils.clone(THREE.UniformsLib.fog),{wT:WATU.t,rg:WATU.rg,sun:WATU.sun,fl:{value:flow},rd:{value:round||new THREE.Vector4(0,0,0,0)},ti:{value:tint}}),
 vertexShader:`varying vec3 vW;varying vec3 vNw;
#include <fog_pars_vertex>
void main(){vec4 q=vec4(position,1.);vec3 nn=normal;
#ifdef USE_INSTANCING
q=instanceMatrix*q;nn=mat3(instanceMatrix)*nn;
#endif
vec4 w=modelMatrix*q;vW=w.xyz;vNw=normalize(mat3(modelMatrix)*nn);vec4 mvPosition=viewMatrix*w;gl_Position=projectionMatrix*mvPosition;
#include <fog_vertex>
}`,
 fragmentShader:`uniform float wT;uniform vec4 rg[12];uniform vec3 sun;uniform vec3 fl;uniform vec4 rd;uniform vec3 ti;varying vec3 vW;varying vec3 vNw;
#include <common>
#include <fog_pars_fragment>
float h2(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.35);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return ns(p)*.6+ns(p*2.1+7.)*.28+ns(p*4.3+3.)*.12;}
void main(){vec3 V=normalize(cameraPosition-vW);float lum=dot(ti,vec3(.3,.59,.11));vec3 deep=mix(vec3(.03,.22,.36),ti*.55,lum<.12?.55:.12),shal=mix(vec3(.16,.58,.70),ti*1.5,lum<.12?.35:.1),col;float al=1.;
 if(abs(vNw.y)<.55){vec2 s=normalize(vec2(-vNw.z,vNw.x)+1e-4);float x=dot(vW.xz,s),y=vW.y+wT*2.6;float a=ns(vec2(x*11.,y*1.1)),b=ns(vec2(x*23.+5.,y*2.3+9.)),k=smoothstep(.42,.72,a*.6+b*.4);col=mix(mix(deep,shal,.7+.3*a),vec3(.92,.98,1.),k);al=.78+.22*k;}
 else{vec2 F=fl.xy,N=vec2(-F.y,F.x);vec2 p=length(F)>.1?vec2(dot(vW.xz,F)*.42-wT*fl.z*.42,dot(vW.xz,N)):vW.xz+vec2(sin(wT*.21),cos(wT*.17))*.35;
  vec2 wb=vec2(fb(p*.8+wT*.05),fb(p*.8+31.-wT*.04))-.5;float a=fb(p*1.5+wb*1.6),b=fb(p*1.9-wb*1.3+vec2(-wT*.10,wT*.13)+17.);
  col=mix(deep,shal,smoothstep(.28,.75,a));float fw=max(fwidth(vW.x)+fwidth(vW.z),.001),far=clamp(1.-fw*2.2,0.,1.);
  float ln=(1.-smoothstep(.012,.05+fw*.3,abs(a-b)))*far;col=mix(col,vec3(.55,.86,.93),ln*.55);
  float ring=0.;vec2 sl=(vec2(a,b)-.5)*.5;for(int i=0;i<12;i++){float ag=wT-rg[i].z;if(ag<0.||ag>2.2)continue;vec2 d=vW.xz-rg[i].xy;float r=length(d)+(a-.5)*.09;float am=rg[i].w*(1.-ag/2.2);for(int j=0;j<2;j++){float q=r-(ag-.22*float(j))*.95;ring+=am*exp(-q*q*420.)*(j==0?1.:.6)*step(.0,ag-.22*float(j));}}
  if(rd.w>0.){float r=length(vW.xz-rd.xy)/rd.z;ring+=.42*smoothstep(.86,1.,sin(r*17.-wT*4.+(a-.5)*3.))*(1.-r*.8);}
  col=mix(col,vec3(.90,.98,1.),clamp(ring,0.,1.)*.9);
  vec3 nn=normalize(vec3(sl.x,1.,sl.y));float fr=pow(1.-max(dot(nn,V),0.),3.);col=mix(col,vec3(.46,.70,.92),fr*.75);
  vec3 H=normalize(V+normalize(sun));float g=pow(max(dot(normalize(vec3(sl.x*1.7,1.,sl.y*1.7)),H),0.),160.);col+=vec3(1.,.93,.75)*smoothstep(.25,.7,g)*.9;}
 gl_FragColor=vec4(col,al);
 #include <tonemapping_fragment>
 #include <encodings_fragment>
 #include <fog_fragment>
}`});m.name="water_painted";m.userData.wat=1;return m}
function watScan(){scene.updateMatrixWorld(true);const v=[new THREE.Vector3(),new THREE.Vector3(),new THREE.Vector3()],bb=new THREE.Box3();scene.traverse(o=>{if(!o.isMesh||Array.isArray(o.material))return;const m=o.material;if(m.userData.wat||!(m===M.water||m.userData.isWater||/^water/.test(m.name)))return;
  bb.setFromObject(o);const w=bb.max.x-bb.min.x,d=bb.max.z-bb.min.z,big=Math.max(w,d),flat=bb.max.y-bb.min.y<.3,f=new THREE.Vector3();let rd=null;
  if(flat&&big>7){const n=fl=>f.set(w>d?1:0,w>d?0:1,fl);n(ERA.key==="konigsberg"?.55:.8);if(!LAND.on)rd=new THREE.Vector4(0,0,0,.25)}else if(flat){rd=new THREE.Vector4((bb.min.x+bb.max.x)/2,(bb.min.z+bb.max.z)/2,big/2,1)}
  if(!flat&&(Math.min(w,d)<.9||bb.max.y-bb.min.y>big*1.05&&big<4))rd=new THREE.Vector4(0,0,0,-1);o.material=watMat(m,f,rd);o.castShadow=false;WAT.m.push(o);
  const P=o.geometry.attributes.position,I=o.geometry.index,N=(I?I.count:P.count)/3;if(o.isInstancedMesh||N>6000)return;for(let t=0;t<N;t++){for(let k=0;k<3;k++)v[k].fromBufferAttribute(P,I?I.getX(t*3+k):t*3+k).applyMatrix4(o.matrixWorld);const y=Math.max(v[0].y,v[1].y,v[2].y);if(y-Math.min(v[0].y,v[1].y,v[2].y)>.06)continue;
    WAT.tri.push([v[0].x,v[0].z,v[1].x,v[1].z,v[2].x,v[2].z,y,Math.min(v[0].x,v[1].x,v[2].x),Math.max(v[0].x,v[1].x,v[2].x),Math.min(v[0].z,v[1].z,v[2].z),Math.max(v[0].z,v[1].z,v[2].z)])}})}
function watAt(x,z){let h=null;for(const t of WAT.tri){if(x<t[7]||x>t[8]||z<t[9]||z>t[10])continue;const s=(a,b,c,d)=>(x-c)*(b-d)-(a-c)*(z-d),d1=s(t[0],t[1],t[2],t[3]),d2=s(t[2],t[3],t[4],t[5]),d3=s(t[4],t[5],t[0],t[1]);if(!((d1<0||d2<0||d3<0)&&(d1>0||d2>0||d3>0))&&(h===null||t[6]>h))h=t[6]}return h}
function watRing(x,z,a){const r=WATU.rg.value[WAT.k=(WAT.k+1)%12];r.set(x,z,WATU.t.value,a)}
let WSP=null;function watDrops(){const g=new THREE.IcosahedronGeometry(.024,1);WSP=new THREE.InstancedMesh(g,new THREE.MeshBasicMaterial({color:0xe4f7ff,transparent:true,opacity:.92}),140);WSP.frustumCulled=false;WSP.count=0;WSP.userData.soft=1;scene.add(WSP)}
function watSplash(x,y,z,n,f,vx,vz){if(!WSP)watDrops();for(let i=0;i<n&&WAT.p.length<140;i++){const a=Math.random()*6.283,s=(.35+Math.random()*.9)*f;WAT.p.push({x:x+Math.cos(a)*.13,y:y+.02,z:z+Math.sin(a)*.13,u:Math.cos(a)*s+(vx||0)*.35,w:Math.sin(a)*s+(vz||0)*.35,v:(1.1+Math.random()*1.7)*Math.sqrt(f),k:.6+Math.random()*.9,b:y})}}
// how deep does a body stand in the water here, and does it make a splash? o keeps the state of one walker
function watWalk(o,x,z,fy,air,v,vx,vz,dt){const w=WAT.tri.length?watAt(x,z):null,on=w!==null&&fy<w+.03&&air<.05;o.wd=(o.wd||0)+((on?.17:0)-(o.wd||0))*Math.min(1,dt*9);
  if(on){if(!o.wIn){o.wIn=1;const big=o.wAir>.1;watSplash(x,w,z,big?34:14,big?1.5:1,vx,vz);watRing(x,z,1);o===WAT?watSnd(big?.9:.5):0}o.wC=(o.wC||0)-dt*(v>.3?v:.25);if(o.wC<=0){o.wC=v>.3?.55:.45;watRing(x+(Math.random()-.5)*.2,z+(Math.random()-.5)*.2,v>.3?.95:.35);if(v>.3){watSplash(x,w,z,v>2.7?13:5,v>2.7?1.15:.65,vx,vz);if(o===WAT)watSnd(v>2.7?.5:.25)}}}else o.wIn=0;o.wAir=air;return o.wd}
function watSnd(v){try{if(Snd.splash)Snd.splash(v)}catch(e){}}
const _wm=new THREE.Matrix4();let watN=0;
function waterTick(dt){WATU.t.value+=dt;const T=WATU.t.value;if(T>watN){watN=T+(T<12?1.5:6);watScan();if(LP&&LP.dir)WATU.sun.value.set(...LP.dir)}
  if(WAT.p.length||WSP&&WSP.count){let n=0;for(let i=WAT.p.length-1;i>=0;i--){const p=WAT.p[i];p.v-=9*dt;p.x+=p.u*dt;p.y+=p.v*dt;p.z+=p.w*dt;if(p.y<p.b-.02){if(Math.random()<.12)watRing(p.x,p.z,.3);WAT.p.splice(i,1);continue}const s=p.k;_wm.makeScale(s,s*(1+Math.min(.9,Math.abs(p.v)*.3)),s);_wm.setPosition(p.x,p.y,p.z);WSP.setMatrixAt(n++,_wm)}WSP.count=n;WSP.instanceMatrix.needsUpdate=true}}
