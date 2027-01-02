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
// people who live in the square: no two of the same figure get the same jacket, hair or skin
const _dyN={};function dyNext(n){const i=(_dyN[n]=(_dyN[n]||0)+1)-1,k=dySeed(),h=dySeed()[1];const U=_dyN["_"+n]=_dyN["_"+n]||[];for(let t=0;t<14&&U.some(u=>Math.abs(u[0]-k[0])<.11&&u[1]===k[1]);t++){const q=dySeed();k[0]=q[0];k[1]=q[1]}k[2]=((i===0?9:(i*3-3)%8)+.5)/13;U.push(k);return k}
const dyHex=q=>(Math.round(q[0]*255)<<16)|(Math.round(q[1]*255)<<8)|Math.round(q[2]*255);
// where is the head on this model, and which way does it look? measured once per geometry
function dyBox(g){if(g.userData.dy)return g.userData.dy;const P=g.attributes.position,lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9],G=[i=>P.getX(i),i=>P.getY(i),i=>P.getZ(i)];for(let i=0;i<P.count;i+=2)for(let k=0;k<3;k++){const v=G[k](i);if(v<lo[k])lo[k]=v;if(v>hi[k])hi[k]=v}const d=hi.map((v,k)=>v-lo[k]),u=d[1]>=d[2]?1:2,f=u===1?2:1,H=d[u];let a=1e9,b=-1e9;for(let i=0;i<P.count;i+=2)if(G[u](i)>lo[u]+H*.66){const v=G[f](i);if(v<a)a=v;if(v>b)b=v}
  const U=new THREE.Vector4(0,0,0,-lo[u]/H),F=new THREE.Vector4(0,0,0,0);U.setComponent(u,1/H);const s=u===1?1:-1;F.setComponent(f,s/(b-a));F.w=s>0?-a/(b-a):b/(b-a);return g.userData.dy=[U,F]}
// Which part of the figure is hair and which is the main garment is drawn once from the full model (tools/dye_regions.js) as a small picture that shares the
// figure's own texture layout, so the simple people in the crowd and the detailed ones close by are dyed alike. DYT: hue and brightness of the garment as drawn.
const DYT={"man":[9,0.6,1],"woman":[206,0.47,1],"elder":[55,0.32,1],"rome_m":[5,0.56,1],"rome_w":[103,0.28,1],"liang_m":[216,0.31,1],"liang_w":[7,0.52,1],"cordoba_m":[189,0.31,1],"cordoba_w":[15,0.59,1],"konig_m":[145,0.25,1],"konig_w":[216,0.42,1],"p1791_m":[207,0.39,1],"p1791_w":[5,0.59,1],"p1943_m":[-1,0.56,0],"p1943_w":[352,0.34,1],"jeru_m":[-1,0.97,1],"jeru_w":[-1,0.95,1],"today_m":[39,0.93,1],"today_w":[93,0.29,1],"child":[22,0.34,1]};
const _dyM={};let _dy0=null;function dyMask(n,flip){if(!_dy0){_dy0=new THREE.DataTexture(new Uint8Array([0,0,0,255]),1,1,THREE.RGBAFormat);_dy0.needsUpdate=true}if(!n||!DYT[n])return _dy0;const k=n+(flip?"|f":"");if(!_dyM[k]){const t=_dyM[k]=new THREE.TextureLoader().load("m/reg_"+n+".webp");t.flipY=!!flip}return _dyM[k]}
function dyePatch(m,geo,o){o=o||{};const pal=(o.pal||DYP[ERA.key]||DYP.athens).map(c=>{const q=new THREE.Color(c);return new THREE.Vector3(q.r,q.g,q.b)}),R=DYT[o.reg]||[200,.5,0],mk=dyMask(o.reg,m.map&&m.map.flipY);const un={dyM:{value:mk},dyP:{value:pal},dyK:{value:new THREE.Vector3(...(o.k||[.3,.2,.1]))},dyH:{value:o.hair===0?0:1},dyA:{value:o.skin||!R[2]?0:1},dyG:{value:new THREE.Vector2(R[0],R[1])}};const pv=m.onBeforeCompile,pk=m.customProgramCacheKey?m.customProgramCacheKey.bind(m):()=>"";m.userData.dy=un;m.userData.reg=o.reg;
  m.onBeforeCompile=(sh,r)=>{if(pv)pv.call(m,sh,r);Object.assign(sh.uniforms,un);const dyC=`uniform sampler2D dyM;uniform vec3 dyP[8];uniform vec3 dyK;uniform float dyH,dyA;uniform vec2 dyG;float dySk=0.,dyHa=0.;
#define DYS

vec3 dyHsv(vec3 c){float a=max(c.r,max(c.g,c.b)),b=min(c.r,min(c.g,c.b)),d=a-b+1e-5,h=a==c.r?mod((c.g-c.b)/d,6.):a==c.g?(c.b-c.r)/d+2.:(c.r-c.g)/d+4.;return vec3(h*60.,d/(a+1e-5),a);}
vec3 dySkin(float k){k*=5.;vec3 a=vec3(1.,.875,.79),b=vec3(.965,.78,.65),c=vec3(.88,.655,.495),d=vec3(.70,.455,.30),e=vec3(.49,.30,.19),f=vec3(.33,.20,.135);return k<1.?mix(a,b,k):k<2.?mix(b,c,k-1.):k<3.?mix(c,d,k-2.):k<4.?mix(d,e,k-3.):mix(e,f,k-4.);}
vec3 dyHair(float k){k*=6.;return k<1.?vec3(.125,.082,.06):k<2.?vec3(.22,.13,.085):k<3.?vec3(.39,.24,.14):k<4.?vec3(.60,.26,.12):k<5.?vec3(.84,.66,.38):vec3(.72,.71,.69);}
vec3 dyPal(float i){int n=int(mod(i,8.)+.01);for(int j=0;j<8;j++)if(j==n)return dyP[j];return dyP[0];}
vec3 dyGo(vec3 l,vec3 k){vec3 vDyR=texture2D(dyM,vUv).rgb;vec3 c=pow(clamp(l,0.,1.),vec3(.4545)),h=dyHsv(c);
 float sk=smoothstep(6.,12.,h.x)*(1.-smoothstep(33.,39.,h.x))*smoothstep(.13,.19,h.y)*(1.-smoothstep(.46,.56,h.y))*smoothstep(.62,.72,h.z)*step(vDyR.z,.5);
 float sm=smoothstep(.35,.65,vDyR.x)*(1.-smoothstep(42.,50.,h.x)*(1.-step(345.,h.x)))*smoothstep(.15,.23,h.y)*smoothstep(.26,.40,h.z);sk=max(sk*step(.12,vDyR.x),sm);
 float ha=dyH*smoothstep(.35,.65,vDyR.y)*(1.-sk);dySk=sk;dyHa=smoothstep(.35,.65,vDyR.y)*(1.-sk);
 float dh=abs(h.x-dyG.x);dh=min(dh,360.-dh);float cl=dyA*(1.-ha)*(1.-smoothstep(26.,40.,dh))*smoothstep(.14,.22,h.y);if(dyG.x<0.)cl=dyA*(1.-ha)*(1.-sk);cl*=smoothstep(.35,.65,vDyR.z);
 vec3 r=c;r=mix(r,dySkin(k.x)*clamp(mix(vec3(dot(c,vec3(.3,.59,.11))/.79),c/vec3(.975,.735,.60),.5),.42,1.2),sk);r=mix(r,dyHair(k.y)*clamp(h.z/.16,.8,1.35),ha);
 float n=floor(k.z*13.);r=mix(r,dyPal(n)*clamp(h.z/dyG.y,.45,1.3),cl*step(n,8.5));
 return pow(clamp(r,0.,1.),vec3(2.2));}
`;sh.fragmentShader=sh.fragmentShader.replace("#include <uv_pars_fragment>",m=>m+"\n"+dyC).replace("#include <map_fragment>","#include <map_fragment>\n"+(o.inst?"diffuseColor.rgb=dyGo(diffuseColor.rgb/max(diffuse,vec3(.01)),vColor.rgb)*diffuse;":"diffuseColor.rgb=dyGo(diffuseColor.rgb/max(diffuse,vec3(.01)),dyK)*diffuse;"));if(o.inst)sh.fragmentShader=sh.fragmentShader.replace("#include <color_fragment>","")};
  m.customProgramCacheKey=()=>pk()+"dm"+(o.inst?1:0);m.needsUpdate=true;return m}
// one rigged person: own copy of the material, own numbers
function dyeOne(o,k,opt){o.traverse(m=>{if(!m.isMesh||!m.material||!m.material.map||m.userData.dyed)return;m.userData.dyed=1;const c=m.material.clone();c.metalness=0;c.roughness=.8;m.material=dyePatch(c,m.geometry,Object.assign({k},opt||{}))})}
