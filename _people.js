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
// Which part of the figure is hair, which is skin, which is the main garment? Colour alone cannot say (a brown eye is as brown as the hair), so the surface is
// walked from corner to corner: what hangs together and has one colour is one thing. Hair must reach the back or the top of the head; the garment is the largest coloured piece below it.
function dyHSV(r,g,b){const a=Math.max(r,g,b),n=Math.min(r,g,b),d=a-n+1e-5;return[(a===r?((g-b)/d+6)%6:a===g?(b-r)/d+2:(r-g)/d+4)*60,d/(a+1e-5),a]}
function dyReg(g,map,hairOff){if(g.userData.reg)return g.userData.reg;const P=g.attributes.position,V=P.count,T=g.attributes.uv,ix=g.index,[U,F]=dyBox(g),im=map&&map.image,out=new Float32Array(V*3),info=g.userData.reg={h:200,v:.56,ok:0};g.setAttribute("dyR",new THREE.BufferAttribute(out,3));if(!im||!T)return info;
  const N=512,c=document.createElement("canvas");c.width=c.height=N;const x=c.getContext("2d",{willReadFrequently:true});let D;try{x.drawImage(im,0,0,N,N);D=x.getImageData(0,0,N,N).data}catch(e){return info}
  const W=new Int32Array(V),K=new Map();let n=0;const hh=[],fr=[],col=[],cnt=[];for(let i=0;i<V;i++){const X=P.getX(i),Y=P.getY(i),Z=P.getZ(i),k=X.toFixed(4)+","+Y.toFixed(4)+","+Z.toFixed(4);let w=K.get(k);if(w===undefined){w=n++;K.set(k,w);hh.push(X*U.x+Y*U.y+Z*U.z+U.w);fr.push(X*F.x+Y*F.y+Z*F.z+F.w);col.push([0,0,0]);cnt.push(0)}W[i]=w;
    let u=T.getX(i),v=T.getY(i);u-=Math.floor(u);v-=Math.floor(v);if(map.flipY)v=1-v;const px=Math.min(N-1,u*N|0),py=Math.min(N-1,v*N|0),o=(py*N+px)*4;col[w][0]+=D[o]/255;col[w][1]+=D[o+1]/255;col[w][2]+=D[o+2]/255;cnt[w]++}
  const nb=Array.from({length:n},()=>[]),M=ix.count;for(let t=0;t<M;t+=3){const a=W[ix.getX(t)],b=W[ix.getX(t+1)],d=W[ix.getX(t+2)];nb[a].push(b,d);nb[b].push(a,d);nb[d].push(a,b)}
  const hs=col.map((q,i)=>dyHSV(q[0]/cnt[i],q[1]/cnt[i],q[2]/cnt[i])),cl=new Uint8Array(n);   // 1 skin, 2 hair-coloured, 3 coloured cloth
  for(let i=0;i<n;i++){const[h,s,v]=hs[i];if(h>7&&h<38&&s>.15&&s<.54&&v>.64)cl[i]=1;else if(hh[i]>.6&&v<.46&&!(h>48&&h<325&&s>.2&&v>.14))cl[i]=2;else if(s>.26&&v>.12&&hh[i]<.7&&hh[i]>.06)cl[i]=3}
  const comp=(k,same)=>{const id=new Int32Array(n).fill(-1),L=[];for(let i=0;i<n;i++){if(cl[i]!==k||id[i]>=0)continue;const q=[i],m=[];id[i]=L.length;while(q.length){const a=q.pop();m.push(a);for(const b of nb[a])if(id[b]<0&&cl[b]===k&&same(a,b)){id[b]=L.length;q.push(b)}}L.push(m)}return L.sort((a,b)=>b.length-a.length)};
  const hair=new Float32Array(n),cloth=new Float32Array(n),grow=(R,may,k)=>{for(let q=0;q<k;q++){const A=[];for(let i=0;i<n;i++)if(!R[i]&&may(i)){let y=0;for(const b of nb[i])if(R[b])y++;if(y>nb[i].length*.5)A.push(i)}for(const i of A)R[i]=1}};
  if(!hairOff){const L=comp(2,()=>1);for(const m of L){if(m.length<Math.max(24,L[0].length*.06))break;let b=0;for(const i of m)if(fr[i]<.5||hh[i]>.86)b++;if(b>m.length*.12)for(const i of m)hair[i]=1}grow(hair,i=>cl[i]===2||cl[i]===0&&hh[i]>.62,3)}
  const L=comp(3,(a,b)=>{let d=Math.abs(hs[a][0]-hs[b][0]);d=Math.min(d,360-d);return d<16&&Math.abs(hs[a][2]-hs[b][2])<.26});if(L[0]&&L[0].length>n*.03){const m=L[0],md=k=>{const q=m.map(i=>hs[i][k]).sort((a,b)=>a-b);return q[q.length>>1]};info.h=md(0);info.v=Math.max(.25,md(2));info.ok=1;
    for(const c of L){if(c.length<8)break;const q=c.map(i=>hs[i][0]).sort((a,b)=>a-b)[c.length>>1],vv=c.map(i=>hs[i][2]).sort((a,b)=>a-b)[c.length>>1];let d=Math.abs(q-info.h);d=Math.min(d,360-d);if(c===m||d<14&&Math.abs(vv-info.v)<.16)for(const i of c)cloth[i]=1}
    grow(cloth,i=>cl[i]!==1&&!hair[i]&&hh[i]<.7&&(d=>Math.min(d,360-d)<30)(Math.abs(hs[i][0]-info.h)),2)}
  for(let i=0;i<V;i++){const w=W[i];out[i*3]=cl[w]===1?1:0;out[i*3+1]=hair[w];out[i*3+2]=cloth[w]}info.n=[n,hair.reduce((a,b)=>a+b,0),cloth.reduce((a,b)=>a+b,0)];return info}
function dyePatch(m,geo,o){o=o||{};const pal=(o.pal||DYP[ERA.key]||DYP.athens).map(c=>{const q=new THREE.Color(c);return new THREE.Vector3(q.r,q.g,q.b)}),R=dyReg(geo,m.map,o.hair===0),B=dyBox(geo),un={dyU:{value:B[0]},dyP:{value:pal},dyK:{value:new THREE.Vector3(...(o.k||[.3,.2,.1]))},dyH:{value:o.hair===0?0:1},dyA:{value:o.skin||!R.ok?0:1},dyG:{value:new THREE.Vector2(R.h,R.v)}};const pv=m.onBeforeCompile,pk=m.customProgramCacheKey?m.customProgramCacheKey.bind(m):()=>"";m.userData.dy=un;
  m.onBeforeCompile=(sh,r)=>{if(pv)pv.call(m,sh,r);Object.assign(sh.uniforms,un);const vs="vDy=dot(position,dyU.xyz)+dyU.w;vDyR=dyR;";sh.vertexShader="uniform vec4 dyU;attribute vec3 dyR;varying float vDy;varying vec3 vDyR;\n"+sh.vertexShader.replace("#include <project_vertex>",vs+"\n#include <project_vertex>");
    sh.fragmentShader=`varying float vDy;varying vec3 vDyR;uniform vec3 dyP[8];uniform vec3 dyK;uniform float dyH,dyA;uniform vec2 dyG;
vec3 dyHsv(vec3 c){float a=max(c.r,max(c.g,c.b)),b=min(c.r,min(c.g,c.b)),d=a-b+1e-5,h=a==c.r?mod((c.g-c.b)/d,6.):a==c.g?(c.b-c.r)/d+2.:(c.r-c.g)/d+4.;return vec3(h*60.,d/(a+1e-5),a);}
vec3 dySkin(float k){k*=5.;vec3 a=vec3(1.,.875,.79),b=vec3(.965,.78,.65),c=vec3(.88,.655,.495),d=vec3(.70,.455,.30),e=vec3(.49,.30,.19),f=vec3(.33,.20,.135);return k<1.?mix(a,b,k):k<2.?mix(b,c,k-1.):k<3.?mix(c,d,k-2.):k<4.?mix(d,e,k-3.):mix(e,f,k-4.);}
vec3 dyHair(float k){k*=6.;return k<1.?vec3(.09,.07,.07):k<2.?vec3(.22,.13,.085):k<3.?vec3(.39,.24,.14):k<4.?vec3(.60,.26,.12):k<5.?vec3(.84,.66,.38):vec3(.72,.71,.69);}
vec3 dyPal(float i){int n=int(mod(i,8.)+.01);for(int j=0;j<8;j++)if(j==n)return dyP[j];return dyP[0];}
vec3 dyGo(vec3 l,vec3 k){vec3 c=pow(clamp(l,0.,1.),vec3(.4545)),h=dyHsv(c);
 float sk=smoothstep(6.,12.,h.x)*(1.-smoothstep(33.,39.,h.x))*smoothstep(.13,.19,h.y)*(1.-smoothstep(.46,.56,h.y))*smoothstep(.62,.72,h.z)*step(vDyR.z,.5);
 float ha=dyH*max(smoothstep(.72,.95,vDyR.y),step(.12,vDyR.y)*(1.-smoothstep(.40,.50,h.z)))*(1.-sk);
 float dh=abs(h.x-dyG.x);dh=min(dh,360.-dh);float cl=dyA*(1.-ha)*(1.-smoothstep(26.,40.,dh))*smoothstep(.14,.22,h.y)*smoothstep(.12,.5,vDyR.z);
 vec3 r=c;r=mix(r,dySkin(k.x)*clamp(c/vec3(.975,.735,.60),.55,1.22),sk);r=mix(r,dyHair(k.y)*clamp(h.z/.16,.72,1.4),ha);
 float n=floor(k.z*13.);r=mix(r,dyPal(n)*clamp(h.z/dyG.y,.45,1.3),cl*step(n,8.5));
 return pow(clamp(r,0.,1.),vec3(2.2));}
`+sh.fragmentShader.replace("#include <map_fragment>","#include <map_fragment>\n"+(o.inst?"diffuseColor.rgb=dyGo(diffuseColor.rgb/max(diffuse,vec3(.01)),vColor.rgb)*diffuse;":"diffuseColor.rgb=dyGo(diffuseColor.rgb/max(diffuse,vec3(.01)),dyK)*diffuse;"));if(o.inst)sh.fragmentShader=sh.fragmentShader.replace("#include <color_fragment>","")};
  m.customProgramCacheKey=()=>pk()+"dz"+(o.inst?1:0);m.needsUpdate=true;return m}
// one rigged person: own copy of the material, own numbers
function dyeOne(o,k,opt){o.traverse(m=>{if(!m.isMesh||!m.material||!m.material.map||m.userData.dyed)return;m.userData.dyed=1;const c=m.material.clone();c.metalness=0;c.roughness=.8;m.material=dyePatch(c,m.geometry,Object.assign({k},opt||{}))})}
