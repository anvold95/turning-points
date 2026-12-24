// ======================= MANY KINDS OF PEOPLE =======================
// Two or three figures per age are drawn; the shader makes them many. It knows skin, hair and cloth apart by their colour and by where on the body they are,
// and gives every person their own: skin, hair, dye, height and build. k = three numbers per person (skin, hair, cloth), 0..1.
const DYP={athens:[0xd9a441,0xa8432f,0xf2ead6,0x2f6f9a,0x6f7f3a,0xe0762e,0x6a3f6a,0xb98a5a],liang:[0x9a2f28,0x3a5a7a,0x6a7f5a,0xc9a25a,0x5a4a7a,0x2f6a62,0xb0643a,0x8a8f96],rome:[0xb0402c,0x5f6f4a,0xc99a4a,0x3f5a72,0x8a5a3a,0xe0d2b4,0x6a3a44,0x7a8a8a],
 cordoba:[0x1f7a78,0xc99a2f,0x9a3a4a,0xf0e6cf,0x3a5a9a,0x6a8a4a,0xd0703a,0x6a4a7a],konigsberg:[0x3a5a7a,0x7a3a3a,0x4a6a4a,0x8a6a4a,0x6a6a7a,0xb08a4a,0x4a3a5a,0x9aa6b0],paris1791:[0x2f4f8a,0xb0302c,0xd0a050,0x5a7a5a,0x8a5a7a,0xc9b08a,0x4a6a7a,0xa05a3a],
 paris1943:[0x5a6a7a,0x7a4a4a,0x6a7a5a,0x9a8260,0x4a5a4a,0x8a6a7a,0x3f5a7a,0xa08a5a],jerusalem:[0x6a8fb5,0xc98a4a,0x7a8a5a,0xd8c8a0,0xb0503f,0x4f7f7a,0x8a6a9a,0xe0b050],today:[0xd0473a,0x2f7fb8,0xe0b03a,0x3f8f5a,0x8a4fb0,0xe07aa0,0x2f3a4a,0xe8e2d4]},
 // how light or dark, and how often what hair: black, dark brown, brown, red, blond, grey
 DYS={athens:[.3,.72,.05],liang:[.18,.5,0],rome:[.12,.6,.12],cordoba:[.3,.9,.12],konigsberg:[0,.26,.03],paris1791:[0,.34,.09],paris1943:[0,.36,.1],jerusalem:[.12,.7,.1],today:[0,1,.34],school:[0,.9,.2]},
 DYH={athens:[5,5,2,0,1,2],liang:[9,2,0,0,0,2],rome:[4,4,3,1,1,2],cordoba:[7,4,1,0,0,2],konigsberg:[1,3,4,1,4,2],paris1791:[2,4,4,1,2,2],paris1943:[3,4,4,1,2,2],jerusalem:[5,4,3,1,1,2],today:[5,4,3,1,3,2],school:[3,3,3,1,2,2]};
function dySeed(k){const S=DYS[k||ERA.key]||DYS.school,H=DYH[k||ERA.key]||DYH.school,s=Math.random()<S[2]?.78+Math.random()*.22:S[0]+Math.random()*(S[1]-S[0]);let t=Math.random()*H.reduce((a,b)=>a+b),h=0;while((t-=H[h])>0)h++;if(s>.7&&h>1&&h<5)h=0;return[s,(h+.5)/6,Math.random()]}
const dyHex=q=>(Math.round(q[0]*255)<<16)|(Math.round(q[1]*255)<<8)|Math.round(q[2]*255);
// where is the head on this model, and which way does it look? measured once per geometry
function dyBox(g){if(g.userData.dy)return g.userData.dy;const P=g.attributes.position,lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9],G=[i=>P.getX(i),i=>P.getY(i),i=>P.getZ(i)];for(let i=0;i<P.count;i+=2)for(let k=0;k<3;k++){const v=G[k](i);if(v<lo[k])lo[k]=v;if(v>hi[k])hi[k]=v}const d=hi.map((v,k)=>v-lo[k]),u=d[1]>=d[2]?1:2,f=u===1?2:1,H=d[u];let a=1e9,b=-1e9;for(let i=0;i<P.count;i+=2)if(G[u](i)>lo[u]+H*.66){const v=G[f](i);if(v<a)a=v;if(v>b)b=v}
  const U=new THREE.Vector4(0,0,0,-lo[u]/H),F=new THREE.Vector4(0,0,0,0);U.setComponent(u,1/H);const s=u===1?1:-1;F.setComponent(f,s/(b-a));F.w=s>0?-a/(b-a):b/(b-a);return g.userData.dy=[U,F]}
function dyePatch(m,geo,o){o=o||{};const pal=(o.pal||DYP[ERA.key]||DYP.athens).map(c=>{const q=new THREE.Color(c);return new THREE.Vector3(q.r,q.g,q.b)}),B=dyBox(geo),un={dyU:{value:B[0]},dyF:{value:B[1]},dyP:{value:pal},dyK:{value:new THREE.Vector3(...(o.k||[.3,.2,.1]))},dyH:{value:o.hair===0?0:1},dyA:{value:o.skin?-1:o.all?1:0}};const pv=m.onBeforeCompile,pk=m.customProgramCacheKey?m.customProgramCacheKey.bind(m):()=>"";m.userData.dy=un;
  m.onBeforeCompile=(sh,r)=>{if(pv)pv.call(m,sh,r);Object.assign(sh.uniforms,un);sh.vertexShader="uniform vec4 dyU,dyF;varying vec2 vDy;\n"+sh.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\nvDy=vec2(dot(position,dyU.xyz)+dyU.w,dot(position,dyF.xyz)+dyF.w);");if(!/vDy=/.test(sh.vertexShader))sh.vertexShader=sh.vertexShader.replace("#include <project_vertex>","vDy=vec2(dot(position,dyU.xyz)+dyU.w,dot(position,dyF.xyz)+dyF.w);\n#include <project_vertex>");
    sh.fragmentShader=`varying vec2 vDy;uniform vec3 dyP[8];uniform vec3 dyK;uniform float dyH,dyA;
vec3 dyHsv(vec3 c){float a=max(c.r,max(c.g,c.b)),b=min(c.r,min(c.g,c.b)),d=a-b+1e-5,h=a==c.r?mod((c.g-c.b)/d,6.):a==c.g?(c.b-c.r)/d+2.:(c.r-c.g)/d+4.;return vec3(h*60.,d/(a+1e-5),a);}
vec3 dySkin(float k){k*=5.;vec3 a=vec3(1.,.875,.79),b=vec3(.965,.78,.65),c=vec3(.88,.655,.495),d=vec3(.70,.455,.30),e=vec3(.49,.30,.19),f=vec3(.33,.20,.135);return k<1.?mix(a,b,k):k<2.?mix(b,c,k-1.):k<3.?mix(c,d,k-2.):k<4.?mix(d,e,k-3.):mix(e,f,k-4.);}
vec3 dyHair(float k){k*=6.;return k<1.?vec3(.09,.07,.07):k<2.?vec3(.22,.13,.085):k<3.?vec3(.39,.24,.14):k<4.?vec3(.60,.26,.12):k<5.?vec3(.84,.66,.38):vec3(.72,.71,.69);}
vec3 dyPal(float i){int n=int(mod(i,8.)+.01);for(int j=0;j<8;j++)if(j==n)return dyP[j];return dyP[0];}
vec3 dyGo(vec3 l,vec3 k){vec3 c=pow(clamp(l,0.,1.),vec3(.4545)),h=dyHsv(c);float hd=smoothstep(.60,.625,vDy.x);
 float sk=smoothstep(6.,12.,h.x)*(1.-smoothstep(33.,39.,h.x))*smoothstep(.13,.19,h.y)*(1.-smoothstep(.46,.56,h.y))*smoothstep(.62,.72,h.z);
 float face=step(.60,vDy.x)*step(vDy.x,.835)*step(.60,vDy.y);
 float ha=dyH*hd*(1.-face)*(1.-smoothstep(.36,.44,h.z))*max(step(.16,h.y),step(h.z,.2))*(1.-step(48.,h.x)*step(h.x,325.)*step(.3,h.y));
 float n=floor(k.z*13.),cl=(1.-sk)*(1.-ha)*smoothstep(.30,.38,h.y)*smoothstep(.10,.16,h.z)*(1.-face),wh=(1.-sk)*(1.-smoothstep(.12,.18,h.y))*smoothstep(.6,.7,h.z)*(1.-hd),dk=(1.-sk)*(1.-hd)*(1.-smoothstep(.30,.36,h.z))*(1.-cl);
 vec3 r=c;r=mix(r,dySkin(k.x)*clamp(c/vec3(.975,.735,.60),.55,1.22),sk);r=mix(r,dyHair(k.y)*clamp(h.z/.16,.72,1.4),ha);
 vec3 q=dyPal(n);float keep=step(-.5,dyA),on=max(dyA,step(n,7.5))*step(.075,vDy.x)*keep;r=mix(r,q*clamp(h.z/.56,.5,1.34),cl*on);
 vec3 w=dyPal(n+3.);r=mix(r,c*mix(vec3(1.),w,.55),wh*keep*step(.35,fract(k.z*29.)));r=mix(r,dyPal(n+5.)*clamp(.38+h.z*1.3,.3,.9),dk*keep*step(.45,fract(k.z*47.)));
 return pow(clamp(r,0.,1.),vec3(2.2));}
`+sh.fragmentShader.replace("#include <map_fragment>","#include <map_fragment>\n"+(o.inst?"diffuseColor.rgb=dyGo(diffuseColor.rgb/max(diffuse,vec3(.01)),vColor.rgb)*diffuse;":"diffuseColor.rgb=dyGo(diffuseColor.rgb/max(diffuse,vec3(.01)),dyK)*diffuse;"));if(o.inst)sh.fragmentShader=sh.fragmentShader.replace("#include <color_fragment>","")};
  m.customProgramCacheKey=()=>pk()+"dy"+(o.inst?1:0);m.needsUpdate=true;return m}
// one rigged person: own copy of the material, own numbers
function dyeOne(o,k,opt){o.traverse(m=>{if(!m.isMesh||!m.material||!m.material.map||m.userData.dyed)return;m.userData.dyed=1;const c=m.material.clone();c.metalness=0;c.roughness=.8;m.material=dyePatch(c,m.geometry,Object.assign({k},opt||{}))})}
// hats and scarves of the age, on every second person
const HAT={athens:["petasos"],liang:["cone","knot"],rome:["pileus","hood"],jerusalem:["bucket","flat"],today:["beanie","ball"]};
function ppHat(k){const h=new THREE.Group(),C=a=>a[Math.random()*a.length|0],add=(o,x,y,z)=>{o.position.set(x||0,y||0,z||0);h.add(o);return o},st=gdM(0xd9b26a,.95),st2=gdM(0xa87c3c,.95);
  if(k==="petasos"||k==="petasos2"){add(gdLathe([[1.02,.05],[.98,.4],[.78,.62],[.4,.7],[.01,.71]],st));add(gdLathe([[1.02,.06],[1.5,.0],[1.78,.07],[1.76,.1],[1.5,.05],[1.02,.1]],st));add(gdLathe([[1.035,.1],[1.02,.24]],k==="petasos"?st2:gdM(0xb0302c,.8)))}
  else if(k==="cone"){add(gdLathe([[1.95,-.06],[1.0,.52],[.06,1.08],[.01,1.09]],st));add(gdLathe([[1.98,-.08],[1.98,0],[1.9,0]],st2))}
  else if(k==="knot"){const b=gdM(0x17130f,.7);add(new THREE.Mesh(new THREE.SphereGeometry(.34,16,12),b),0,.72,-.1);add(gdLathe([[.36,.5],[.36,.62]],gdM(C([0xa02a1e,0x2f6a62,0xc9a25a]),.7)),0,0,-.1)}
  else if(k==="pileus"){add(gdLathe([[1.08,-.02],[1.05,.36],[.8,.76],[.36,1.0],[.01,1.04]],gdM(C([0x7a4a30,0x8a8070,0x5a4a3a]),.98)))}
  else if(k==="hood"){const m=gdM(C([0x5a3a28,0x4a5a4a,0x7a6a50]),.98);add(gdLathe([[1.16,-.75],[1.18,-.1],[1.05,.5],[.7,.86],[.3,1.02],[.01,1.1]],m,1,1.02),0,0,-.16)}
  else if(k==="turban"){const w=gdM(C([0xf2ead8,0xe8d2a0,0xc9583a,0x2f7f7a,0xe0e6ea]),.95);for(let i=0;i<4;i++){const t=add(new THREE.Mesh(new THREE.TorusGeometry(1.0-i*.14,.23,10,28),w),0,.06+i*.21,0);t.rotation.x=1.5708+(i%2?.14:-.14)}add(gdLathe([[.7,.5],[.5,.8],[.01,.92]],w))}
  else if(k==="tric"){const b=gdM(C([0x22242a,0x4a3626]),.85);add(gdLathe([[1.02,0],[1.0,.3],[.86,.6],[.5,.7],[.01,.71]],b));const f=a=>{const q=Math.pow(Math.abs(Math.cos(a*1.5)),1.4);return[1.5-.32*(1-q),.46*(1-q)+.02]};add(gdBrim(1,1,f,b),0,.05,0)}
  else if(k==="phryg"){const r=gdM(0xb8281f,.95);add(gdLathe([[1.08,-.05],[1.09,.1],[1.0,.45],[.76,.8],[.4,1.02],[.01,1.08]],r));const b=add(new THREE.Mesh(new THREE.SphereGeometry(.34,14,10),r),0,.96,.46);b.scale.set(1,.8,1.3);b.rotation.x=.5;for(const[q,c]of[[.2,0x2a4a9a],[.14,0xf4f0e6],[.07,0xc0281e]]){const d=add(new THREE.Mesh(new THREE.CylinderGeometry(q,q,.05,18),gdM(c,.7)),.62,.34,.86+(.2-q)*.2);d.rotation.set(1.35,0,-.5)}}
  else if(k==="beret2"){const b=gdM(C([0x1c2230,0x5a2a30,0x3a4a3a,0x2a2a2e]),.95);const p=add(new THREE.Mesh(new THREE.SphereGeometry(1.24,26,12),b),.16,.3,-.08);p.scale.set(1,.28,1);p.rotation.z=-.2;add(gdLathe([[1.05,-.02],[1.06,.16]],b))}
  else if(k==="flat"){const b=gdM(C([0x5a5a58,0x6a5238,0x3f4a52]),.95);add(gdLathe([[1.06,-.02],[1.16,.24],[1.0,.44],[.5,.54],[.01,.56]],b,1,1.06));const v=add(new THREE.Mesh(new THREE.CylinderGeometry(1.08,1.16,.06,22,1,false,-.8,1.6),b),0,-.01,.36);v.rotation.x=.22}
  else if(k==="bucket"){const b=gdM(C([0xf0e8d2,0x9aa6b0,0xc9b48a]),.95);add(gdLathe([[1.42,-.2],[1.06,.06],[.96,.5],[.7,.66],[.01,.68]],b))}
  else if(k==="beanie"){const b=gdM(C([0xd0473a,0x2f7fb8,0xe0b03a,0x3f8f5a,0x2f3a4a]),.98);add(gdLathe([[1.1,-.1],[1.12,.14],[1.06,.15],[1.02,.5],[.74,.84],[.3,1.0],[.01,1.02]],b));Math.random()<.5&&add(new THREE.Mesh(new THREE.SphereGeometry(.22,12,10),gdM(0xf4f0e6,1)),0,1.12,0)}
  else if(k==="ball"){const b=gdM(C([0x1f3a6a,0xa82a2a,0x2a2a2e,0x3f6a4a]),.85);add(gdLathe([[1.06,-.02],[1.05,.34],[.84,.7],[.44,.9],[.01,.94]],b));const v=add(new THREE.Mesh(new THREE.CylinderGeometry(.9,1.0,.06,22,1,false,-.9,1.8),b),0,.02,.72);v.rotation.x=.14}
  return h}
function ppDress(o){try{const L=HAT[ERA.key];if(!L||Math.random()<.62)return;const H=gdFit(o,"Head");if(!H)return;const s=H.b.getSize(new THREE.Vector3()),c=H.b.getCenter(new THREE.Vector3()),k=L[Math.random()*L.length|0];gdPut(H,ppHat(k),new THREE.Vector3(c.x,H.b.max.y-s.y*(k==="knot"?.30:k==="cone"?.26:k==="hood"?.34:.36),c.z),Math.max(s.x*.5,s.z*.46)*(k==="hood"?1:k==="petasos"||k==="petasos2"||k==="cone"?.8:.86))}catch(e){console.warn("hat",e)}}
