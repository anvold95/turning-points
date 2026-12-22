// ======================= THRONG =======================
// The rest of the town: dozens of background people. Each is drawn from ten held poses baked in Blender (blender/throng.py) and shown "on threes",
// like cel animation, so a crowd costs a handful of draw calls. Knots of talkers, and walkers going somewhere along the streets.
// Era config (optional): throng:{n, models:["man","woman"], knots:[[x,z],...], paths:[[[x,z],...],...]}
const THR={m:[],p:[],t:0,M:new THREE.Matrix4(),Q:new THREE.Quaternion(),P:new THREE.Vector3(),S:new THREE.Vector3(),Y:new THREE.Vector3(0,1,0),C:new THREE.Color()};
function spawnThrong(){const T=ERA.throng;if(!T)return;const mob=matchMedia("(pointer:coarse)").matches,N=Math.round(T.n*(mob?0.8:1));
  Promise.all(T.models.map(n=>loadGLB("m/th_"+n+".glb").catch(()=>null))).then(gl=>{gl=gl.filter(Boolean);if(!gl.length)return;const cap=Math.ceil(N/gl.length)+1;
    gl.forEach(g=>{const F={};g.updateMatrixWorld(true);g.traverse(o=>{if(!o.isMesh)return;const k=o.name.split("_")[0].replace(/[^a-z0-9]/gi,""),geo=new THREE.BufferGeometry();{const G=o.geometry,V=new THREE.Vector3(),NM=new THREE.Matrix3().getNormalMatrix(o.matrixWorld),A=G.attributes.position,B2=G.attributes.normal,p2=new Float32Array(A.count*3),n2=new Float32Array(A.count*3);for(let i=0;i<A.count;i++){V.fromBufferAttribute(A,i).applyMatrix4(o.matrixWorld).toArray(p2,i*3);if(B2)V.fromBufferAttribute(B2,i).applyMatrix3(NM).normalize().toArray(n2,i*3)}geo.setAttribute('position',new THREE.BufferAttribute(p2,3));geo.setAttribute('normal',new THREE.BufferAttribute(n2,3));if(G.attributes.uv)geo.setAttribute('uv',G.attributes.uv);geo.setIndex(G.index)}const mt=o.material;mt.metalness=0;mt.roughness=.85;const im=new THREE.InstancedMesh(geo,mt,cap);im.count=0;im.castShadow=true;im.frustumCulled=false;im.raycast=()=>{};im.setColorAt(0,THR.C.set(0xffffff));scene.add(im);F[k]=im});THR.m.push(F)});
    const tint=[0xffffff,0xf4e2c8,0xdfe8f2,0xf0d6c4,0xe6efd6,0xf6ecd0],free=(x,z)=>!blocked(x,z),nk=T.knots||[],pt=T.paths||[];
    for(let i=0;i<N;i++){const p={m:i%gl.length,h:rnd(.94,1.07),c:tint[Math.floor(Math.random()*tint.length)],ph:Math.random()*6,ox:0,oz:0,sp:rnd(.75,1.25)};
      if(pt.length&&i%5<3){p.path=pt[i%pt.length];p.i=Math.floor(Math.random()*(p.path.length-1));p.u=Math.random();p.d=Math.random()<.5?1:-1;p.off=rnd(-1.6,1.6);const a=p.path[p.i],b=p.path[p.i+1];p.x=a[0]+(b[0]-a[0])*p.u;p.z=a[1]+(b[1]-a[1])*p.u;p.r=0}
      else{const k=nk[Math.floor(i/3)%nk.length];if(!k)continue;const a=(i%3)*2.1+Math.floor(i/3)*1.3,R=rnd(.75,1.05);p.x=k[0]+Math.cos(a)*R;p.z=k[1]+Math.sin(a)*R;if(!free(p.x,p.z))continue;p.r=Math.atan2(k[0]-p.x,k[1]-p.z)+rnd(-.3,.3);p.talk=i%3===0}
      THR.p.push(p)}})}
function throngTick(dt){if(!THR.p.length)return;THR.t+=dt;const fr=THR.t*10|0;if(fr===THR.fr)return;const el=Math.min(.3,(fr-(THR.fr||fr-1))/10);THR.fr=fr;for(const F of THR.m)for(const k in F)F[k].n=0;
  for(const p of THR.p){let k;if(p.path){const P=p.path,a=P[p.i],b=P[p.i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1])||1,ux=(b[0]-a[0])/L,uz=(b[1]-a[1])/L;p.u+=p.d*p.sp*el/L;if(p.u>1){if(p.i<P.length-2){p.i++;p.u=0}else{p.d=-1;p.u=1}}else if(p.u<0){if(p.i>0){p.i--;p.u=1}else{p.d=1;p.u=0}}
      const tx=a[0]+(b[0]-a[0])*p.u-uz*p.off,tz=a[1]+(b[1]-a[1])*p.u+ux*p.off;p.x+=(tx-p.x)*.35;p.z+=(tz-p.z)*.35;let w=Math.atan2(ux*p.d,uz*p.d)-p.r;w=Math.atan2(Math.sin(w),Math.cos(w));p.r+=w*.3;k="w"+(((THR.t*p.sp*7.2+p.ph)|0)%6)}
    else k=p.talk?"t"+(((THR.t*1.7+p.ph)|0)%2):"i"+(((THR.t*.8+p.ph)|0)%2);
    // step aside for the player
    const dx=p.x+p.ox-st.px,dz=p.z+p.oz-st.pz,d=Math.hypot(dx,dz);if(d<1){const f=(1-d)*.5;p.ox+=dx/(d||1)*f;p.oz+=dz/(d||1)*f}else{p.ox*=.94;p.oz*=.94}
    const im=THR.m[p.m][k]||THR.m[p.m].i0;if(!im)continue;const x=p.x+p.ox,z=p.z+p.oz;THR.M.compose(THR.P.set(x,floorAt(x,z),z),THR.Q.setFromAxisAngle(THR.Y,p.r),THR.S.set(p.h,p.h,p.h));im.setMatrixAt(im.n,THR.M);im.setColorAt(im.n,THR.C.setHex(p.c));im.n++}
  for(const F of THR.m)for(const k in F){const im=F[k];im.count=im.n;im.visible=im.n>0;if(im.n){im.instanceMatrix.needsUpdate=true;if(im.instanceColor)im.instanceColor.needsUpdate=true}}}
