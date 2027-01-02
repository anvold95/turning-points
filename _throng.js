// ======================= THRONG =======================
// The rest of the town: dozens of background people, one draw call per kind. Every figure is a table of positions baked from the rigged
// citizens (blender/vat.py): walk, idle, talk, run. The vertex shader blends two rows of it, so they move smoothly at any frame rate,
// and the walk is driven by the ground covered, so a foot that is down stays put.
// Era config (optional): throng:{n, models:["man","woman"], knots:[[x,z],...], paths:[[[x,z],...],...], runs:[{path,n}]}
const THR={m:[],p:[],t:0,hr:matchMedia("(pointer:coarse)").matches?8.5:PRO?30:14,M:new THREE.Matrix4(),Q:new THREE.Quaternion(),P:new THREE.Vector3(),S:new THREE.Vector3(),Y:new THREE.Vector3(0,1,0),C:new THREE.Color()};
// Two bodies share one table of bone matrices (blender/vat.py): the full figure as drawn for those who stand near you, a lighter one for the rest of the square.
// Same rows, so a person can change from one to the other in the middle of a step.
// nobody pops in or out: whoever stands between you and the camera thins out in a fine grid, and comes back
const HID="varying float vFd;float hiBy(vec2 p){p=mod(floor(p),4.);float a=mod(p.x,2.),b=mod(p.y,2.),c=floor(p.x*.5),d=floor(p.y*.5);return(mod(a+b,2.)*8.+b*4.+mod(c+d,2.)*2.+d+.5)/16.;}\nvoid main() {\n if(vFd<.98&&hiBy(gl_FragCoord.xy)>vFd)discard;\n";
const HIF={value:.05};   // light that comes back from the ground and the walls onto a face; more when you talk with somebody
function hiPatch(m,u,normals){m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,u);
  sh.vertexShader="uniform highp sampler2D hiT;attribute vec4 hJ;attribute vec4 hW;attribute vec4 iF;varying float vFd;\nmat4 hiB(float j,int r){int x=int(j+.5)*3;vec4 a=texelFetch(hiT,ivec2(x,r),0),b=texelFetch(hiT,ivec2(x+1,r),0),c=texelFetch(hiT,ivec2(x+2,r),0);return mat4(a.x,b.x,c.x,0.,a.y,b.y,c.y,0.,a.z,b.z,c.z,0.,a.w,b.w,c.w,1.);}\nmat4 hiS(int r){return hiB(hJ.x,r)*hW.x+hiB(hJ.y,r)*hW.y+hiB(hJ.z,r)*hW.z+hiB(hJ.w,r)*hW.w;}\nmat4 hiM;void hiGet(){mat4 a=hiS(int(iF.x+.5)),b=hiS(int(iF.y+.5));hiM=a*(1.-iF.z)+b*iF.z;vFd=iF.w;}\n"
   +sh.vertexShader.replace("#include <beginnormal_vertex>","hiGet();vec3 objectNormal=normalize(mat3(hiM)*normal+vec3(0.,1e-5,0.));").replace("#include <begin_vertex>",(normals?"":"hiGet();")+"vec3 transformed=(hiM*vec4(position,1.)).xyz;");
  if(normals){sh.uniforms.hiF=HIF;sh.fragmentShader="uniform float hiF;\n"+sh.fragmentShader.replace("void main() {",HID).replace("#include <output_fragment>","outgoingLight+=diffuseColor.rgb*hiF*(.3+.7*clamp(dot(normal,normalize(vViewPosition)),0.,1.));\n#include <output_fragment>")}};
  m.customProgramCacheKey=()=>"hi"+(normals?1:0);return m}
async function hiLoad(n){const r=await fetch("m/hi_"+n+".bin");if(!r.ok)throw new Error("hi_"+n);const b=await r.arrayBuffer(),L=new DataView(b).getUint32(0,true),h=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,L)));let o=4+L+(-L&3);const pd=n=>n+(-n&3);
  const part=(V,C)=>{const P=new Uint16Array(b,o,V*3);o+=pd(V*6);const N=new Int8Array(b,o,V*3);o+=pd(V*3);const U=new Uint16Array(b,o,V*2);o+=V*4;const J=new Uint8Array(b,o,V*4);o+=V*4;const W=new Uint8Array(b,o,V*4);o+=V*4;const I=new Uint16Array(b,o,C);o+=pd(C*2);
    const p=new Float32Array(V*3),q=new Float32Array(V*3);for(let i=0;i<V*3;i++){p[i]=P[i]/65535*h.s+h.lo[i%3];q[i]=N[i]/127}
    const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.BufferAttribute(p,3));g.setAttribute("normal",new THREE.BufferAttribute(q,3));g.setAttribute("uv",new THREE.BufferAttribute(U.slice(),2,true));g.setAttribute("hJ",new THREE.BufferAttribute(J.slice(),4));g.setAttribute("hW",new THREE.BufferAttribute(W.slice(),4,true));g.setIndex(new THREE.BufferAttribute(I.slice(),1));return g};
  const full=part(h.v,h.i),g=part(h.lv,h.li),B=new Float32Array(b.slice(o,o+h.f*h.b*48));
  const t=new THREE.DataTexture(B,h.b*3,h.f,THREE.RGBAFormat,THREE.FloatType);t.minFilter=t.magFilter=THREE.NearestFilter;t.generateMipmaps=false;t.needsUpdate=true;
  const map=await new Promise((ok,no)=>new THREE.TextureLoader().load("m/cit_"+n+"_0.webp",ok,null,no));map.encoding=THREE.sRGBEncoding;map.anisotropy=4;return{g,full,map,h,u:{hiT:{value:t}}}}
const HIN=PRO?30:12;   // how many full figures at most, of each kind
function spawnThrong(){const T=ERA.throng;if(!T)return;const T0=0,mob=matchMedia("(pointer:coarse)").matches,N=Math.round(T.n*(LITE?.55:mob?0.8:PRO?1.35:1));
  const MD=ERA.key==='athens'?(T.models||['man','woman','elder']).concat(['child']):T.models;T.models=MD;Promise.all(T.models.map(n=>hiLoad(n).catch(e=>(console.warn(e),null)))).then(gl=>{const names=T.models.filter((_,i)=>gl[i]);gl=gl.filter(Boolean);if(!gl.length)return;const cap=N+20;THR.names=names;
    gl.forEach((v,gi)=>{const mt=hiPatch(new THREE.MeshStandardMaterial({map:v.map,metalness:0,roughness:.85}),v.u,true);dyePatch(mt,v.g,{inst:1,reg:names[gi],hair:names[gi]==='konig_m'?0:1});mt.color.setScalar(names[gi]==='elder'?.72:.84);
      const im=new THREE.InstancedMesh(v.g,mt,cap);im.customDepthMaterial=hiPatch(new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking}),v.u,false);v.f=new THREE.InstancedBufferAttribute(new Float32Array(cap*4),4);v.f.setUsage(THREE.DynamicDrawUsage);v.g.setAttribute("iF",v.f);
      im.count=0;im.castShadow=true;im.frustumCulled=false;im.raycast=()=>{};im.userData.noSplit=im.userData.noBatch=1;im.setColorAt(0,THR.C.set(0xffffff));scene.add(im);
      const f2=new THREE.InstancedBufferAttribute(new Float32Array(HIN*4),4);f2.setUsage(THREE.DynamicDrawUsage);v.full.setAttribute("iF",f2);const i2=new THREE.InstancedMesh(v.full,mt,HIN);i2.customDepthMaterial=im.customDepthMaterial;i2.castShadow=true;i2.frustumCulled=false;i2.raycast=()=>{};i2.userData.noSplit=i2.userData.noBatch=1;i2.setColorAt(0,THR.C.set(0xffffff));i2.count=0;i2.visible=false;scene.add(i2);{const sg=new THREE.BufferGeometry();for(const k in v.g.attributes)if(k!=="iF")sg.setAttribute(k,v.g.attributes[k]);sg.setAttribute("iF",f2);sg.setIndex(v.g.index);IL.SW.push([i2,sg])}
      THR.m.push({im,f:v.f,c:v.h.clips,H:v.h.hands,hi:{im:i2,f:f2,n:0}})});
    const tint=[0xffffff,0xf4e2c8,0xdfe8f2,0xf0d6c4,0xe6efd6,0xf6ecd0],free=(x,z)=>!blocked(x,z),nk=T.knots||[],pt=T.paths||[],who=(p,q)=>Object.assign({m:0,h:1,c:0x4d2033,ph:Math.random(),ox:0,oz:0,v:0,clip:"idle",bl:1,row:0},p,q);
    for(let i=0;i<N;i++){const p=who({m:i%gl.length,h:names[i%gl.length]==='child'?rnd(.68,.82):names.includes('child')?rnd(.92,1.09):Math.random()<.09?rnd(.68,.8):rnd(.92,1.09),w:rnd(.93,1.13),c:dyHex(dySeed()),sp:rnd(.72,1.12)});
      if(pt.length&&i%5<3){p.path=pt[i%pt.length];p.i=Math.floor(Math.random()*(p.path.length-1));p.u=Math.random();p.d=Math.random()<.5?1:-1;p.off=rnd(.25,1.7);const a=p.path[p.i],b=p.path[p.i+1];p.x=a[0]+(b[0]-a[0])*p.u;p.z=a[1]+(b[1]-a[1])*p.u;p.r=Math.atan2((b[0]-a[0])*p.d,(b[1]-a[1])*p.d)}
      else{const g=Math.floor(i/3),k=nk[g%nk.length];if(!k)continue;const a=(i%3)*2.1+g*1.3,R=rnd(.75,1.05);p.x=k[0]+Math.cos(a)*R;p.z=k[1]+Math.sin(a)*R;if(!free(p.x,p.z))continue;p.r=Math.atan2(k[0]-p.x,k[1]-p.z)+rnd(-.3,.3);p.g=g;p.gi=i%3;p.hx=p.x;p.hz=p.z}
      THR.p.push(p)}
    // runners at practice on the track
    let ri=0;const mi=Math.max(0,names.indexOf('man'));(T.runs||[]).forEach(r=>{for(let i=0;i<r.n;i++){const a=r.path[0],b=r.path[1],u=i/r.n;THR.p.push(who({m:mi,h:rnd(.95,1.05),c:dyHex(dySeed()),sp:rnd(2.5,3.0),run:1,path:r.path,i:0,u,d:ri++%2?1:-1,off:rnd(.1,.6),x:a[0]+(b[0]-a[0])*u,z:a[1]+(b[1]-a[1])*u,r:0}))}})})}
// which two rows to blend, and how much
function vatRows(F,p,clip,dt){const C=F.c[clip]?clip:clip==="run"?"walk":"idle";if(C!==p.clip){p.from=p.row;p.bl=0;p.clip=C;if(C==="walk"||C==="run")p.ph=Math.random()<.5?0:.5}
  const [r0,k,dur,sp]=F.c[C];p.ph=(p.ph+(sp?p.v*dt/(sp*dur*p.h):dt/dur*(p.q||(p.q=rnd(.85,1.15)))))%1;const f=p.ph*k,i=f|0;let a=r0+i%k,b=r0+(i+1)%k,m=f-i;p.row=m<.5?a:b;
  if(p.bl<1){p.bl=Math.min(1,p.bl+dt/.34);const e=p.bl*p.bl*(3-2*p.bl);if(p.bl<1){a=p.from;b=p.row;m=e;if(e<.5)p.row=p.from}}return[a,b,m]}
function throngTick(dt){window.CAMP=camera.position;if(!THR.p.length)return;dt=Math.min(dt,.1);THR.t+=dt;const T=THR.t,cx=camera.position.x,cz=camera.position.z;{const e=camera.matrixWorld.elements,l=Math.hypot(e[8],e[10])||1;THR.fx=-e[8]/l;THR.fz=-e[10]/l;THR.fc=l<.6?-1:Math.cos(Math.min(1.5,Math.atan(Math.tan(camera.fov*Math.PI/360)*camera.aspect)+.42))}for(const F of THR.m){F.n=0;if(F.hi)F.hi.n=0}if(!TRD.on)tdwSet();
  let ci=0;const G=THR.court,near=mode==="creator"?5:mode==="title"?3.4:1.7;THR.k=(THR.k||0)+1;
  for(let j=0;j<(THR.hide?0:THR.p.length);j++){const p=THR.p[j];let clip="idle";if(G&&(p.dig||(G.no||[]).includes(THR.names[p.m])))continue;if(p.air){p.v=p.av||0;p.ox=p.oz=0;p.x=p.air[0];p.z=p.air[2];if(p.hid)continue}
    if(G){const i=ci++,ring=i<18?0:i<44?1:i<78?2:3,n=[18,26,34,60][ring],q=i-[0,18,44,78][ring],a=G.a+(q/n-.5)*5.0+(ring%2)*.09,rr=(G.r0||3.1)+ring*1.25+((i*7)%5)*.11;if(p.sx===undefined){p.sx=p.x;p.sz=p.z;p.x=G.x+Math.sin(a)*rr;p.z=G.z+Math.cos(a)*rr;p.fy=null}p.ox=p.oz=0;if(G.r0&&(i>=G.n||solAt(p.x,p.z,.2)))continue;p.r=Math.atan2(G.x-p.x,G.z-p.z)+Math.sin(i*3.7)*.22;clip=(i*13+(T*.25|0))%9===0?"talk":"idle"}
    else{if(p.sx!==undefined){p.x=p.sx;p.z=p.sz;p.sx=undefined;p.fy=null}
      if(p.air)clip=p.ac||"talk";
      else if(p.bk){clip=brThr(p,dt)}
      else if(p.away){let tx=p.hx,tz=p.hz;if(p.path){const a=p.path[p.i],b=p.path[p.i+1];tx=a[0]+(b[0]-a[0])*p.u;tz=a[1]+(b[1]-a[1])*p.u}const dx=tx-p.x,dz=tz-p.z,d=Math.hypot(dx,dz);if(d<.35)p.away=0;else{let w=Math.atan2(dx,dz)-p.r;w=Math.atan2(Math.sin(w),Math.cos(w));p.r+=Math.max(-3.4,Math.min(3.4,w*5))*dt;p.v+=(1.25*Math.max(0,Math.cos(w))-p.v)*Math.min(1,dt*4);const q=solPush(p.x+Math.sin(p.r)*p.v*dt,p.z+Math.cos(p.r)*p.v*dt,.22);p.x=q[0];p.z=q[1];clip=p.v>.1?"walk":"idle"}}
      else if(p.path){const P=p.path,a=P[p.i],b=P[p.i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1])||1,ux=(b[0]-a[0])/L*p.d,uz=(b[1]-a[1])/L*p.d;
        let w=Math.atan2(ux,uz)-p.r;w=Math.atan2(Math.sin(w),Math.cos(w));   // turn first, then set off; everyone keeps to the right
        if(TF.L.length&&!p.run&&trfStop(p.x+ux*1.0,p.z+uz*1.0,p.x,p.z)){p.v=Math.max(0,p.v-dt*5);p.wt=1}
        else if(p.stop>0){p.stop-=dt;p.v=Math.max(0,p.v-dt*3);if(p.stop<=0&&p.flip){p.d=-p.d;p.flip=0}}
        else{const want=p.sp*Math.max(.12,Math.cos(w));p.v+=(want-p.v)*Math.min(1,dt*3.5);p.r+=Math.max(-2.8,Math.min(2.8,w*4))*dt;p.u+=p.d*p.v*Math.max(0,Math.cos(w))*dt/L}
        if(p.u>1){if(p.i<P.length-2){p.i++;p.u=0}else{p.u=1;if(!p.flip){p.flip=1;p.stop=p.run?.35:rnd(1.5,6)}}}else if(p.u<0){if(p.i>0){p.i--;p.u=1}else{p.u=0;if(!p.flip){p.flip=1;p.stop=p.run?.35:rnd(1.5,6)}}}
        const A=P[p.i],B=P[p.i+1],l2=Math.hypot(B[0]-A[0],B[1]-A[1])||1,sx=(B[0]-A[0])/l2*p.d,sz=(B[1]-A[1])/l2*p.d,tx=A[0]+(B[0]-A[0])*p.u-sz*p.off,tz=A[1]+(B[1]-A[1])*p.u+sx*p.off,dx=tx-p.x,dz=tz-p.z,dd=Math.hypot(dx,dz),mx=Math.max(p.v*1.25,.02)*dt;   // never faster than the legs
        if(dd>4){p.x=tx;p.z=tz}else if(dd>1e-4){const f=Math.min(1,mx/dd);p.x+=dx*f;p.z+=dz*f}
        clip=p.v>.12?(p.run?"run":"walk"):"idle";p.wt=0}
      else clip=p.jb||(((T+p.g*2.3)/5.5|0)%3===p.gi?"talk":"idle");
      if(p.ld!=null&&!p.air&&(clip==="walk"||clip==="idle"))clip="carry";
      // step aside for the player
      const dx=p.x+p.ox-st.px,dz=p.z+p.oz-st.pz,d=Math.hypot(dx,dz);if(d<1){const f=(1-d)*Math.min(1,dt*6);p.ox+=dx/(d||1)*f;p.oz+=dz/(d||1)*f}else{const f=1-Math.min(1,dt*.6);p.ox*=f;p.oz*=f}}
    const F=THR.m[p.m],R3=vatRows(F,p,clip,dt),x=p.x+p.ox,z=p.z+p.oz,vx=x-cx,vz=z-cz,vd=Math.hypot(vx,vz);let fd=1;if(THR.clr&&Math.hypot(x-THR.clr.x,z-THR.clr.z)<THR.clr.r)fd=0;if(mode==="walk"&&!p.air&&p!==DG.tk&&vd<9){const dx=st.px-cx,dz=st.pz-cz,L=Math.hypot(dx,dz)||1,u=(vx*dx+vz*dz)/L;/* right before the lens: gone. Further off people may stand in the way, as people do */if(u>0&&u<Math.min(L-.6,1.9)&&Math.abs(vx*dz-vz*dx)/L<.34)fd=0}if(vd<(p===DG.tk?.4:mode==="walk"?.95:near))fd=0;p.fd=p.fd===undefined||mode!=="walk"&&!fd?fd:p.fd+Math.max(-dt*4.5,Math.min(dt*3,fd-p.fd));if(p.fd<=.03&&!fd||vd>115||vd>7&&(vx*THR.fx+vz*THR.fz)/vd<THR.fc)continue;
    if(p.fy==null)p.fy=p.fl=floorAt(x,z);else if((j+THR.k)%6===0)p.fl=floorAt(x,z);p.fy+=(p.fl-p.fy)*Math.min(1,dt*10);
    if(p.air){p.r=p.air[3];THR.Q.setFromEuler(new THREE.Euler(p.air[4],p.air[3],0,"YXZ"))}else THR.Q.setFromAxisAngle(THR.Y,p.r);THR.M.compose(THR.P.set(x,p.air?p.air[1]:p.fy,z),THR.Q,THR.S.set(p.h*(p.w||1),p.h,p.h*(p.w||1)));{const lens=vd*(camera.fov>50?1:camera.fov/50),near2=lens<(p.hq?THR.hr+1:THR.hr),K=F.hi&&F.hi.n<HIN&&(near2||p===DG.tk)?F.hi:F;p.hq=K!==F;K.im.setMatrixAt(K.n,THR.M);K.im.setColorAt(K.n,THR.C.setHex(p.c));K.f.setXYZW(K.n,R3[0],R3[1],R3[2],p.fd);K.n++}if((p.jb||p.ld!=null)&&!p.air&&p.bl>.5&&p.fd>.5)tdwDraw(p,F,THR.M,R3,clip)}
  for(const F of THR.m){F.im.count=F.n;F.im.visible=F.n>0;if(F.n){F.im.instanceMatrix.needsUpdate=true;F.f.needsUpdate=true;if(F.im.instanceColor)F.im.instanceColor.needsUpdate=true}const K=F.hi;if(K){K.im.count=K.n;K.im.visible=K.n>0;if(K.n){K.im.instanceMatrix.needsUpdate=true;K.f.needsUpdate=true;K.im.instanceColor.needsUpdate=true}}}if(TRD.on>0)tdwEnd()}
