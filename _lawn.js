// ======================= GRASS THAT GROWS WHERE YOU ARE =======================
// The ground is cut into squares of two metres. Only the squares you can see are planted, and each is as thick as it needs to be: near you some two hundred
// blades to the square metre, then fewer and broader ones, and at last only the colour of the ground. The blades stand still in the world; what changes is which squares are drawn.
// What grows where (height of the ground, how tall, what colour) lies in a small map that is filled in ahead of you as you walk.
const LW={mf:()=>lwMask(),on:0,N:160,S:.5,C:2,cx:1e9,cz:1e9,L:[],q:[],up:0,ut:0,sw:0,sn:0,mk:null,mt:0,tr:[],n:[0,0,0,0],R:37};
const LWGL=`precision highp float;precision highp int;
uniform sampler2D fA,fB,shT;uniform mat4 shM;uniform float shO,t,dk,fogD;uniform vec3 mdS,mdC,mdK,cam,fogC;uniform vec4 pu[18];uniform vec4 burnC[6];uniform vec2 burnK[6];uniform int burnN;
attribute vec4 bl;attribute vec2 sd;attribute vec2 cell;varying vec3 vC;varying float vF;
float ih(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float inz(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(ih(i),ih(i+vec2(1,0)),f.x),mix(ih(i+vec2(0,1)),ih(i+vec2(1,1)),f.x),f.y);}
`;
function lwPatch(den,seg){// k-th blade by a sequence whose every beginning is evenly strewn, so that a square can be thinned by drawing fewer
  const n=Math.round(den*LW.C*LW.C),B=[],S=[],I=[];let v=0;for(let k=0;k<n;k++){const x=(k*.7548776662466927+.5)%1,z=(k*.5698402909980532+.5)%1,r=((k*7919+13)*.6180339887)%1,id=k/(LW.D0*LW.C*LW.C);const put=(s,q)=>{B.push(x,z,id,r);S.push(s,q)};
    if(seg===2){put(-1,0);put(1,0);put(-.80,.5);put(.80,.5);put(0,1);I.push(v,v+1,v+2,v+1,v+3,v+2,v+2,v+3,v+4);v+=5}else{put(-1.15,0);put(1.15,0);put(0,1);I.push(v,v+1,v+2);v+=3}}
  const g=new THREE.InstancedBufferGeometry();g.setAttribute("position",new THREE.BufferAttribute(new Float32Array(v*3),3));g.setAttribute("bl",new THREE.Float32BufferAttribute(B,4));g.setAttribute("sd",new THREE.Float32BufferAttribute(S,2));g.setIndex(new THREE.BufferAttribute(v>65535?new Uint32Array(I):new Uint16Array(I),1));const M=900,c=new THREE.InstancedBufferAttribute(new Float32Array(M*2),2);c.setUsage(THREE.DynamicDrawUsage);g.setAttribute("cell",c);g.instanceCount=0;g.userData={ni:I.length,per:seg===2?9:3};return g}
function lwInit(){if(LW.on||!R.capabilities.isWebGL2||ILLU<2)return;const N=LW.N;LW.D0=LITE?120:230;
  LW.A=new Uint16Array(N*N*4);LW.B=new Uint8Array(N*N*4);LW.H=new Float32Array(N*N);LW.Z=new Float32Array(N*N);LW.X=new Int32Array(N*N).fill(1e9|0);LW.Y=new Int32Array(N*N).fill(1e9|0);LW.K=new Uint8Array((N/4)*(N/4));LW.KH=new Float32Array((N/4)*(N/4));
  const mk=(d,ty)=>{const x=new THREE.DataTexture(d,N,N,THREE.RGBAFormat,ty);x.wrapS=x.wrapT=THREE.RepeatWrapping;x.magFilter=x.minFilter=THREE.LinearFilter;x.generateMipmaps=false;x.needsUpdate=true;return x};LW.tA=mk(LW.A,THREE.HalfFloatType);LW.tB=mk(LW.B,THREE.UnsignedByteType);
  const U=LW.U={fA:{value:LW.tA},fB:{value:LW.tB},shT:{value:null},shM:{value:new THREE.Matrix4()},shO:{value:0},t:{value:0},dk:{value:1},fogD:{value:0},fogC:{value:new THREE.Color()},mdS:MDLU.s,mdC:MDLU.c,mdK:MDLU.k,cam:{value:new THREE.Vector3()},pu:{value:Array.from({length:18},()=>new THREE.Vector4(0,0,0,0))},burnC:BURNU.c,burnK:BURNU.k,burnN:BURNU.n,giT:LUXU.t,giO:LUXU.o,giN:LUXU.n,giC:LUXU.c,giW:LUXU.w,giA:LUXU.a};
  const vs=near=>LWGL+LUXGL.replace("precision highp sampler3D;","precision highp sampler3D;")+`
void main(){vec2 w=cell+bl.xy*2.,uv=(w/${LW.S}+.5)/${N}.;vec4 A=texture2D(fA,uv);vec3 g=texture2D(fB,uv).rgb;g*=g;float e=1./${N}.,hx=texture2D(fA,uv+vec2(e,0.)).r-texture2D(fA,uv-vec2(e,0.)).r,hz=texture2D(fA,uv+vec2(0.,e)).r-texture2D(fA,uv-vec2(0.,e)).r;
 vec3 N=normalize(vec3(-hx,1.,-hz)),P=vec3(w.x,A.r-.03,w.y);float d=distance(P,cam),q=1.+d*d/49.,keep=1./q;
 // tussocks: blades that stand together lean the same way and are of a height
 vec2 cp=w*1.55,ci=floor(cp),bc=vec2(0.);float bd=9.,cr=0.;for(int i=-1;i<2;i++)for(int j=-1;j<2;j++){vec2 o=ci+vec2(float(i),float(j)),c=o+vec2(ih(o),ih(o+7.7));float r=distance(c,cp);if(r<bd){bd=r;bc=c;cr=ih(o+3.1);}}
 float r1=bl.w,r2=ih(w*37.),r3=ih(w*91.+5.),big=inz(w*.16+3.),mid=inz(w*.55);
 float h=A.g*(.15+.15*r1+.16*cr)*(.62+.75*big)*(1.-.35*bd);bool st=r1>.985;if(st)h=h*1.35+.10*min(1.,A.g*2.);h*=smoothstep(.35,1.3,d);
 h*=1.-smoothstep(keep*.82,keep,bl.z);h*=smoothstep(${(LW.R+1.5).toFixed(1)},${(LW.R-9).toFixed(1)},d);
 if(burnN>0)for(int i=0;i<6;i++){vec3 b=P-burnC[i].xyz;h*=1.-burnK[i].x*smoothstep(1.15,.7,length(b)/burnC[i].w);}
 if(h<.015||N.y<.45){gl_Position=vec4(2.,2.,2.,1.);vC=vec3(0.);vF=0.;return;}
 float a=r2*6.2832;vec2 out_=(cp-bc)/max(bd,.05),ln=normalize(vec2(cos(a),sin(a))*.75+out_*.8+vec2(cos(cr*6.28),sin(cr*6.28))*.5);
 vec2 side=normalize(mix(vec2(-ln.y,ln.x),normalize(vec2(cam.z-P.z,P.x-cam.x)+1e-4)*(dot(vec2(-ln.y,ln.x),vec2(cam.z-P.z,P.x-cam.x))<0.?-1.:1.),.62));
 float gust=inz(w*.085-vec2(t*.55,t*.32)),fl=sin(t*(2.3+r3)+w.x*.9+w.y*.7+r1*4.);float bend=(.22+.55*r3)*h+h*(gust*gust*.95+.07*fl);vec2 wd=vec2(.86,.5)*gust*gust*.8*h;float s=sd.y,low=0.;
`+(near?` for(int i=0;i<18;i++){vec4 u=pu[i];if(u.w<=0.)continue;vec2 v=w-u.xy;float l=length(v),k=(1.-smoothstep(u.z*.35,u.z,l))*u.w;if(k>low){low=k;ln=normalize(mix(ln,v/max(l,.02),k));}}bend=mix(bend,h*1.05,low);`:"")+`
 float wi=.0105*sqrt(q)*(.75+.5*r3)*(st?.55:1.),y=h*s*(1.-.22*s)*(1.-.80*low);vec2 of=ln*bend*s*s+wd*s*s;P.xz+=of+side*sd.x*wi;P.y+=y+(N.x*of.x+N.z*of.y)*-.6;
 // light: the same as falls on the ground below, so that grass and ground are one thing
 float sh=1.;if(shO>.5){vec4 c=shM*vec4(P+vec3(0.,.05,0.),1.);c.xyz/=c.w;if(c.x>.01&&c.x<.99&&c.y>.01&&c.y<.99&&c.z<1.){vec2 j=(vec2(r2,r3)-.5)*.0011;float z=dot(textureLod(shT,c.xy+j,0.),vec4(255./256.,255./256./256.,255./256./65536.,255./256./16777216.));sh=step(c.z-.0016,z);}}
 float gg=dot(g,vec3(.3,.59,.11));vec3 b=mix(g,mix(vec3(.038,.120,.028),vec3(.235,.385,.078),smoothstep(.03,.50,gg)),clamp((g.g-max(g.r,g.b))/max(g.g,.02)*3.2,0.,1.)*.85);
 float mot=inz(w*.32+inz(w*1.1)*.8)-.5;b*=1.+mot*.24;b+=gg*vec3(.07,0.,-.08)*mot;float l_=dot(b,vec3(.3,.59,.11));b=max(mix(vec3(l_),b,1.18),vec3(.008));
 float far=smoothstep(7.,30.,d);vec3 hue=cr<.3?vec3(1.16,1.04,.72):cr<.62?vec3(.84,1.,1.02):vec3(1.02,1.04,.86);vec3 tip=b*mix(hue,vec3(1.),far*.6)*(1.45+.5*(mid-.5)+.3*(r3-.5))+vec3(.012,.018,.0);if(st)tip=mix(tip,vec3(.55,.46,.22),.55);
 vec3 c=mix(b*mix(.50,.92,far),mix(tip,b*1.12,far*.8),smoothstep(0.,.95,s));
 float nl=max(dot(normalize(N+vec3(ln.x,0.,ln.y)*.22*s),mdS),0.);vec3 am=mix(mdK*vec3(1.02,.84,.62)*.42,mdK,.5+.5*N.y),V=normalize(cam-P);vec4 gi=giAt(P,N,am);gi.rgb+=vec3(.036,.036,.038);am=mix(am,gi.rgb,gi.a)*vec3(.80,.80,.83)*mix(mix(.72,1.,far),1.,s);
 float thr=pow(max(dot(-V,mdS),0.),3.)*s*s;c=c*(mdC*1.06*nl*sh+am)+c*vec3(1.1,1.15,.35)*mdC*sh*(.10*s*s+.75*thr);
 c+=mdC*sh*gust*gust*s*s*.022*(1.-far);vC=c;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);vF=1.-exp(-fogD*fogD*gl_Position.w*gl_Position.w);}`;
  const fs="uniform vec3 fogC;varying vec3 vC;varying float vF;void main(){gl_FragColor=vec4(vC,1.);\n#include <tonemapping_fragment>\n#include <encodings_fragment>\ngl_FragColor.rgb=mix(gl_FragColor.rgb,fogC,vF);}";
  const mt=n=>new THREE.ShaderMaterial({uniforms:U,vertexShader:vs(n),fragmentShader:fs,side:THREE.DoubleSide,fog:false}),near=mt(1),far=mt(0);
  LW.D=[LW.D0,LW.D0*.5,LW.D0*.165,LW.D0*.052];LW.r=[7,15.7,30.2];LW.L=LW.D.map((d,i)=>{const m=new THREE.Mesh(lwPatch(d,i<1?2:1),i<1?near:far);m.frustumCulled=false;m.castShadow=false;m.raycast=()=>{};m.renderOrder=-1;m.matrixAutoUpdate=false;Object.assign(m.userData,{noBatch:1,noMap:1,noSplit:1,lawn:1});scene.add(m);return m});{const v=illuAvgOf(M.grass.map),q=M.grass.color;if(v&&v.x>=0)LW.gc=[v.x*q.r,v.y*q.g,v.z*q.b]}LW.on=1;lwMask()}
// seen straight from above: where lawn lies open to the sky, and where something stands on it
function lwMask(){const E=window.__land?48:128,n=E*4,rt=new THREE.WebGLRenderTarget(n,n,{minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter}),c=new THREE.OrthographicCamera(-E,E,E,-E,0,3),k=new THREE.MeshBasicMaterial({color:0,side:THREE.DoubleSide,fog:false}),w=new THREE.MeshBasicMaterial({color:0xffffff,side:THREE.DoubleSide,fog:false}),W=[],Hd=[];k.toneMapped=w.toneMapped=false;
  LW.G=[];scene.updateMatrixWorld(true);const pl=player&&player.g;(function go(o){if(!o.visible)return;if(o===pl||o.userData.lawn||o.isSkinnedMesh||o.isSprite||o.isPoints||o.isLine||typeof NPCS!=="undefined"&&NPCS.some&&NPCS.some(q=>q.g===o)){Hd.push(o);o.visible=false;return}if(o.isMesh){const m=Array.isArray(o.material)?o.material[0]:o.material,g=window.__land?m===LAND.mat:m===M.grass||m.userData.lawn;if(!g&&(m.transparent&&!m.userData.isWater||m===PSKY.material||o===SKY||o.userData.grow)){Hd.push(o);o.visible=false;for(const q of o.children)go(q);return}
      if(g&&!o.isInstancedMesh){const b=new THREE.Box3().setFromObject(o);if(b.max.y-b.min.y<.4)LW.G.push([b.min.x,b.max.x,b.min.z,b.max.z,b.max.y])}W.push([o,o.material]);o.material=g&&!o.isInstancedMesh?w:k}for(const q of o.children)go(q)})(scene);
  c.position.set(0,.42,0);c.up.set(0,0,-1);c.lookAt(0,-1,0);c.updateMatrixWorld(true);const pr=R.getRenderTarget(),bg=scene.background,fg=scene.fog,sa=R.shadowMap.autoUpdate,cc=R.getClearColor(new THREE.Color()),ca=R.getClearAlpha();scene.background=null;scene.fog=null;R.shadowMap.autoUpdate=false;const px=new Uint8Array(n*n*4);
  try{R.setRenderTarget(rt);R.setClearColor(0,1);R.clear();R.render(scene,c);R.readRenderTargetPixels(rt,0,0,n,n,px)}finally{R.setRenderTarget(pr);R.setClearColor(cc,ca);scene.background=bg;scene.fog=fg;R.shadowMap.autoUpdate=sa;for(const[o,m]of W)o.material=m;for(const o of Hd)o.visible=true;rt.dispose();k.dispose();w.dispose()}
  if(window.__lwd)window.__lwd={px,W:W.map(q=>[q[0].name,q[0].type,q[1].name||q[1].type,q[0].material===w])};
  const m=new Uint8Array(n*n);for(let i=0;i<n*n;i++)m[i]=px[i*4]>127?1:0;LW.mk={E,n,m};LW.X.fill(1e9|0);LW.cx=1e9}
function lwYard(x,z){const k=LW.mk;if(!k)return null;const i=Math.floor((x+k.E)*2),j=Math.floor((k.E-z)*2);let a=0;for(let v=-1;v<2;v++)for(let u=-1;u<2;u++){const I=i+u,J=j+v;if(I<0||J<0||I>=k.n||J>=k.n)return null;a+=k.m[J*k.n+I]}if(a<5)return null;if(window.__land)return[landH(x,z),a/9];let y=null;for(const g of LW.G)if(x>=g[0]-.3&&x<=g[1]+.3&&z>=g[2]-.3&&z<=g[3]+.3&&(y===null||g[4]>y))y=g[4];return y===null?null:[y,a/9]}
const _lwc=[0,0,0];
// one point of the map: true if it is not as it was
function lwPut(i,j){const N=LW.N,a=((i%N)+N)%N,b=((j%N)+N)%N,k=b*N+a,x=i*LW.S,z=j*LW.S,r=Math.hypot(x,z);let h=0,s=0,c=_lwc;
  if(LAND.on&&r>47){h=landH(x,z);if(h>LAND.wl+.35&&!skIn(x,z)){const t=landType(Math.round(x),Math.round(z),h,landSlope(x,z));if((t===0||t===8)&&!grasBare(x,z,h))s=(t===8?1.3:1)*(.72+lnz(x*.2,z*.2)*.75)*Math.min(1,(h-LAND.wl-.3)*1.2);if(s>0)lcol(Math.round(x),Math.round(z),h,landSlope(x,z),c,0)}}
  else{const y=lwYard(x,z);if(y&&!(LAND.on&&grasBare(x,z,y[0]))){h=y[0];s=y[1]*(LAND.on?.72:Math.max(.6,ERA.grassH||1)*.95);if(LAND.on)lcol(Math.round(x),Math.round(z),h,0,c,0);else{const n=lnz2(x*.11,z*.11)-.5;c[0]=LW.gc?LW.gc[0]*(1+n*.4):.13;c[1]=LW.gc?LW.gc[1]*(1+n*.26):.27;c[2]=LW.gc?LW.gc[2]:.05}}else h=y?y[0]:LAND.on?landH(x,z):0}
  const nw=LW.X[k]!==i||LW.Y[k]!==j;if(!nw&&Math.abs(LW.H[k]-h)<.004&&Math.abs(LW.Z[k]-s)<.02)return false;LW.X[k]=i;LW.Y[k]=j;LW.H[k]=h;LW.Z[k]=s;const o=k*4,F=THREE.DataUtils.toHalfFloat;LW.A[o]=F(h);LW.A[o+1]=F(s);LW.B[o]=Math.sqrt(Math.min(1,Math.max(0,c[0])))*255;LW.B[o+1]=Math.sqrt(Math.min(1,Math.max(0,c[1])))*255;LW.B[o+2]=Math.sqrt(Math.min(1,Math.max(0,c[2])))*255;
  const n4=N/4,q=(b>>2)*n4+(a>>2);LW.KH[q]=h;if(s>0)LW.K[q]=1;else{let y=0;for(let v=0;v<4&&!y;v++)for(let u=0;u<4;u++)if(LW.Z[((b>>2)*4+v)*N+(a>>2)*4+u]>0){y=1;break}LW.K[q]=y}return true}
const lnz2=(x,z)=>LAND.P?lnz(x+90,z+90):.5+.25*Math.sin(x*3.1+z)+.25*Math.sin(z*2.3-x*.7);
function lwTick(dt){if(!LW.on){if(T>1.2&&(mode==="walk"||mode==="build"||mode==="mission")&&player&&(!window.__land||LAND.on))try{lwInit()}catch(e){console.warn("lawn",e);LW.on=-1}return}if(LW.on<0)return;
  const vis=!(typeof AM!=="undefined"&&AM.sc)&&!(typeof IN!=="undefined"&&IN.on);for(const m of LW.L)m.visible=vis;if(!vis)return;
  if(LW.md&&(LW.mt-=dt)<0){LW.md=0;lwMask()}if(LW.m2===undefined&&T>9){LW.m2=1;lwMask()}
  // the map goes with you: what comes into it is thought out nearest first, a little every frame
  const N=LW.N,S=LW.S,ci=Math.round(st.px/S),cj=Math.round(st.pz/S),h=N/2-1;if(Math.abs(ci-LW.cx)>1||Math.abs(cj-LW.cz)>1){LW.cx=ci;LW.cz=cj;const Q=[];for(let j=cj-h;j<=cj+h;j++){const b=((j%N)+N)%N;for(let i=ci-h;i<=ci+h;i++){const k=b*N+((i%N)+N)%N;if(LW.X[k]!==i||LW.Y[k]!==j)Q.push(i,j)}}if(Q.length>1200){const O=[];for(let k=0;k<Q.length;k+=2)O.push([Q[k],Q[k+1],(Q[k]-ci)**2+(Q[k+1]-cj)**2]);O.sort((a,b)=>b[2]-a[2]);Q.length=0;for(const o of O)Q.push(o[0],o[1])}LW.q=Q}
  const t0=performance.now(),lim=LW.q.length>9000?7:LW.q.length?1.6:.35;let n=0;while(LW.q.length){const j=LW.q.pop(),i=LW.q.pop();if(lwPut(i,j))LW.up=1;if(++n%24===0&&performance.now()-t0>lim)break}
  // the ground near you is looked over again and again: somebody may have dug, built or burnt there
  if(!LW.q.length&&LAND.on)for(let k=0;k<26;k++){const a=LW.sn++;const near=k<18,W=near?17:N-3,q=near?a%289:(LW.sw=(LW.sw+1)%(W*W));if(lwPut(ci+(q%W)-(W>>1),cj+(q/W|0)-(W>>1)))LW.up=1}
  if(LW.up&&(LW.ut-=dt)<0){LW.up=0;LW.ut=.12;LW.tA.needsUpdate=LW.tB.needsUpdate=true}
  // who treads it down; a path stays pressed for a while
  const U=LW.U,P=U.pu.value,y=LAND.on?LAND.gy||0:0;let p=0;const pr=(x,z,r,k)=>{if(p<18&&k>.02)P[p++].set(x,z,r,k)};if(JMP.y<.5)pr(st.px,st.pz,.55,1);const tr=LW.tr;if(JMP.y<.2&&(!tr.length||Math.hypot(tr[0].x-st.px,tr[0].z-st.pz)>.45)){tr.unshift({x:st.px,z:st.pz,a:0});if(tr.length>9)tr.pop()}for(const q of tr)q.a+=dt;for(let i=1;i<tr.length;i++)pr(tr[i].x,tr[i].z,.42,.85*Math.max(0,1-tr[i].a/6));
  try{const add=L=>{for(const a of L){if(p>=18)break;const x=a.x!==undefined?a.x:a.px,z=a.z!==undefined?a.z:a.pz;if(x!==undefined&&(x-st.px)**2+(z-st.pz)**2<81)pr(x,z,.5,.9)}};if(typeof VH!=="undefined")for(const v of VH.L)if(p<18&&msDist(v.x,v.z)<12)pr(v.x,v.z,1.5,1);if(typeof FK!=="undefined"&&FK.A)add([...FK.A.values?FK.A.values():FK.A]);if(typeof AN!=="undefined")add(AN.L)}catch(e){}
  for(let i=p;i<18;i++)P[i].w=0;
  U.t.value=T;U.cam.value.copy(camera.position);if(scene.fog){U.fogC.value.copy(scene.fog.color);U.fogD.value=scene.fog.density||0}const sm=moonL.shadow.map;U.shO.value=sm&&R.shadowMap.enabled?1:0;if(sm){U.shT.value=sm.texture;U.shM.value=moonL.shadow.matrix}
  // which squares, and how thick
  camera.updateMatrixWorld();_lwm.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);_lwf.setFromProjectionMatrix(_lwm);const C=LW.C,n4=N/4,cx=camera.position.x,cy=camera.position.y,cz=camera.position.z,a0=Math.floor((cx-LW.R)/C),a1=Math.floor((cx+LW.R)/C),b0=Math.floor((cz-LW.R)/C),b1=Math.floor((cz+LW.R)/C),g=GQL[GQ.q].g,cn=LW.n;cn[0]=cn[1]=cn[2]=cn[3]=0;const O=LW.O||(LW.O=[]);O.length=0;
  for(let b=b0;b<=b1;b++)for(let a=a0;a<=a1;a++){const q=(((b%n4)+n4)%n4)*n4+((a%n4)+n4)%n4;if(!LW.K[q])continue;const i=a*4+1,j=b*4+1,k=(((j%N)+N)%N)*N+((i%N)+N)%N;if(LW.X[k]!==i||LW.Y[k]!==j)continue;const x=a*C+1,z=b*C+1,yy=LW.KH[q],d=Math.hypot(x-cx,yy-cy,z-cz);if(d>LW.R+1.5)continue;_lws.center.set(x,yy+.1,z);_lws.radius=1.9;if(!_lwf.intersectsSphere(_lws))continue;O.push(d,a*C,b*C)}
  for(let k=0;k<O.length;k+=3){const d=O[k]-1.5,l=d<LW.r[0]?0:d<LW.r[1]?1:d<LW.r[2]?2:3;if(cn[l]>=900)continue;const A=LW.L[l].geometry.attributes.cell.array,m=cn[l]++;A[m*2]=O[k+1];A[m*2+1]=O[k+2]}
  LW.L.forEach((m,l)=>{const G=m.geometry,A=G.attributes.cell;G.instanceCount=cn[l];m.visible=cn[l]>0;A.updateRange.count=cn[l]*2;A.needsUpdate=cn[l]>0;const k=Math.min(1,.42+.58*g);G.setDrawRange(0,Math.floor(G.userData.ni/G.userData.per*k)*G.userData.per)})}
const _lwm=new THREE.Matrix4(),_lwf=new THREE.Frustum(),_lws=new THREE.Sphere();
{const o=illuTick;illuTick=function(dt){o(dt);if(!LW.bad)try{lwTick(Math.min(.1,Math.max(.001,T-(LW.T0||0))));LW.T0=T}catch(e){LW.bad=1;for(const m of LW.L)m.visible=false;console.warn("lawn",e)}}}
