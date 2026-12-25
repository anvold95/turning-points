// ======================= CLOAK =======================
// A real piece of cloth: 15 x 14 points hung from the shoulders, pulled by gravity and wind, kept outside body, arms and legs.
// The collar and the hood are sewn shapes that follow the skeleton. Units below: 1 = the height of the figure, feet at 0.
const CK={N:15,M:14,on:false,o:null};
const CKT={athens:[0x521713,0xd8bf86],liang:[0x2d4a5e,0xc9b88a],rome:[0x5e1512,0xc9a24a],cordoba:[0x2f5f58,0xe6cf8a],konigsberg:[0x2f3a52,0x8a93a8],paris1791:[0x3b4f7a,0xd8d2c0],paris1943:[0x4a4238,0x6b6152],jerusalem:[0x7a6a48,0xe8dcc0],today:[0x2f6a72,0xe8a24a],school:[0x521713,0xd8bf86]};
function ckMat(){const m=new THREE.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:1,metalness:0,envMapIntensity:.05,side:THREE.DoubleSide});return m}
function ckGrid(nu,nv,f,col,close){const P=[],C=[],I=[],c=new THREE.Color();for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const p=f(i/(close?nu:nu-1),j/(nv-1));P.push(...p);c.set(col(i/(nu-1),j/(nv-1)));C.push(c.r,c.g,c.b)}
  for(let j=0;j<nv-1;j++)for(let i=0;i<(close?nu:nu-1);i++){const a=j*nu+i,b=j*nu+(i+1)%nu;I.push(a,a+nu,b,b,a+nu,b+nu)}const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(P,3));g.setAttribute("color",new THREE.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();return g}
const ckS=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
function ckBuild(){ckGone();const o=player.c,q=n=>o.getObjectByName(n);let sk=null;o.traverse(m=>{if(m.isSkinnedMesh&&!sk)sk=m});const sp=q("Spine02")||q("Spine01"),hd=q("Head");if(!sk||!sp||!hd)return;
  const inv=b=>{const i=sk.skeleton.bones.indexOf(b);return i<0?null:sk.skeleton.boneInverses[i].clone().multiply(sk.bindMatrix).multiply(new THREE.Matrix4().set(2,0,0,0, 0,2,0,-1, 0,0,2,0, 0,0,0,1))};
  const [main,trim]=CKT[ERA.key]||CKT.athens,girl=(PROFILE.char||"")==="pl_girl",sh=girl?.515:.578,hy=girl?.755:.80,hz=girl?.005:0;const m=ckMat(),grp=new THREE.Group();scene.add(grp);
  const dark=new THREE.Color(main).multiplyScalar(.62).getHex();
  // the collar: folds of cloth lying round the neck, deeper in front, pinned on the right shoulder
  const pr=[[.060,.030],[.082,.034],[.108,.020],[.128,-.008],[.136,-.040],[.130,-.066]];
  const collar=new THREE.Mesh(ckGrid(44,6,(u,v)=>{const a=u*6.2832,k=v*5,i=Math.min(4,k|0),t=k-i,r=pr[i][0]+(pr[i+1][0]-pr[i][0])*t,y=pr[i][1]+(pr[i+1][1]-pr[i][1])*t,fr=Math.max(0,Math.cos(a)),w=(Math.sin(a*9+v*2)*.004+Math.sin(a*5-v*3)*.005)*ckS(.1,.6,v);return[Math.sin(a)*(r+w)*(1.12+.34*Math.abs(Math.sin(a))*v),sh+y-fr*fr*.030*v+w*.6,Math.cos(a)*(r+w)*.92+(girl?.045:.008)-.004]},(u,v)=>v>.85?trim:main,true),m);
  const pin=new THREE.Mesh(new THREE.SphereGeometry(.017,14,10),new THREE.MeshStandardMaterial({color:0xe2b04a,metalness:.4,roughness:.4}));pin.position.set(-.085,sh-.004,.082+(girl?.03:0));pin.scale.z=.6;
  // hood down: it lies in a soft fold behind the neck
  const down=new THREE.Mesh(ckGrid(26,12,(u,v)=>{const a=(u-.5)*2.9,b=v*3.1416,r=.050+.016*Math.cos(a*1.3),x=Math.sin(a)*(.098+Math.sin(b)*r*.75),z=-Math.cos(a)*(.082+Math.sin(b)*r*1.15),y=sh+.012+Math.cos(b)*.040*(1-.35*Math.abs(a)/1.45)-.034*ckS(.3,1,v)*Math.cos(a)+Math.sin(a*6+v*4)*.004;return[x,y,z+(girl?.03:0)]},(u,v)=>v<.12?trim:main),m);
  // hood up: cloth laid over the head, open round the face, a soft point behind, falling on to the shoulders
  const HX=girl?.196:.203,HY=girl?.205:.212,HZ=.212;
  const up=new THREE.Mesh(ckGrid(40,15,(u,v)=>{const span=2.42,p=(u-.5)*2*span,up=Math.cos(p),sd=Math.sin(p),lip=v<.07,al=(lip?1.10:1.02+(v-.07)/.93*2.12),low=ckS(.15,-.9,up);let s=Math.sin(al),c=Math.cos(al),R=lip?.95:1.0;const fold=(Math.sin(p*7+v*5)*.006+Math.sin(p*4-v*7)*.006)*ckS(.1,.5,v)*(1-ckS(.8,1,v));R+=fold*4;
    let x=sd*s*HX*R,y=up*s*HY*R,z=c*HZ*R+(1-v)*.030*ckS(0,1,up);const bk=ckS(1.9,3.1,al);z-=bk*.085;y-=bk*.075;y-=low*(.072+.03*v);x*=1+low*.04;return[x,hy+y,z+hz]},(u,v)=>v<.12?trim:v<.2?main:main),m);
  const inner=new THREE.Mesh(up.geometry.clone(),new THREE.MeshStandardMaterial({color:dark,roughness:1,side:THREE.BackSide}));inner.geometry.deleteAttribute("color");inner.scale.setScalar(1);
  for(const x of[collar,pin,down,up])Object.assign(x,{castShadow:true,matrixAutoUpdate:false,frustumCulled:false});inner.matrixAutoUpdate=false;inner.frustumCulled=false;pin.updateMatrix();const pinM=pin.matrix.clone();grp.add(collar,pin,down,up);
  // the cloth
  const N=CK.N,M=CK.M,rest=[],col=new THREE.Color(),C=[],I=[];for(let j=0;j<M;j++)for(let i=0;i<N;i++){const e=i===0||i===N-1||j>=M-1;col.set(e?trim:main).multiplyScalar(e?1:(.80+.20*Math.cos(i*2.09))*(1-.12*(j/(M-1))));C.push(col.r,col.g,col.b);if(j<M-1&&i<N-1){const a=j*N+i;I.push(a,a+N,a+1,a+1,a+N,a+N+1)}
    const a=(i/(N-1)-.5)*2*2.05,t=j/(M-1),f=ckS(0,.22,t),rx=.126+.054*f+.095*t,rz=.080+.030*f+.105*t;const pl=1+.10*Math.cos(i*2.09)*ckS(.12,.6,t);rest.push([Math.sin(a)*rx*pl,sh-.012-.050*f-t*(sh-.17),-Math.cos(a)*rz*pl+(girl?.03:0)])}
  const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(new Float32Array(N*M*3),3));g.setAttribute("color",new THREE.Float32BufferAttribute(C,3));g.setIndex(I);const cloth=new THREE.Mesh(g,m);cloth.castShadow=true;cloth.receiveShadow=true;cloth.frustumCulled=false;grp.add(cloth);
  const L=[];const d=(a,b)=>Math.hypot(rest[a][0]-rest[b][0],rest[a][1]-rest[b][1],rest[a][2]-rest[b][2]),ad=(a,b,s)=>L.push([a,b,d(a,b),s]);for(let j=0;j<M;j++)for(let i=0;i<N;i++){const a=j*N+i;if(j>1){ad(a-N,a,1)}if(j>0&&i<N-1)ad(a,a+1,.9);if(j>1&&i<N-1){ad(a-N,a+1,.35);ad(a-N+1,a,.35)}if(j>2)ad(a-2*N,a,.18);if(j>0&&i<N-2)ad(a,a+2,.22)}
  CK.o={for:player.c,grp,collar,pin,pinM,down,up,cloth,rest,L,sp,hd,is:inv(sp),ih:inv(hd),arms:["Left","Right"].map(s=>[q(s+"Arm"),q(s+"ForeArm"),q(s+"Hand")]),legs:["Left","Right"].map(s=>[q(s+"UpLeg"),q(s+"Leg"),q(s+"Foot")]),X:new Float32Array(N*M*3),O:new Float32Array(N*M*3),t:0,hood:0}}
function ckGone(){if(CK.o){scene.remove(CK.o.grp);CK.o.grp.traverse(m=>{if(m.geometry)m.geometry.dispose()});CK.o=null}}
const _cm=new THREE.Matrix4(),_cg=new THREE.Matrix4(),_c1=new THREE.Vector3(),_c2=new THREE.Vector3(),_c3=new THREE.Vector3();
function cloakTick(dt){const want=!!st.cloak&&!skOn()&&!!player&&player.rig&&mode!=="title";if(!want){if(CK.o)ckGone();return}if(!CK.o||CK.o.for!==player.c){ckBuild();if(!CK.o)return}const o=CK.o,N=CK.N,M=CK.M,X=o.X,O=o.O;o.grp.visible=player.g.visible;if(!o.grp.visible)return;
  player.g.updateMatrixWorld(true);_cm.multiplyMatrices(o.sp.matrixWorld,o.is);o.collar.matrix.copy(_cm);o.down.matrix.copy(_cm);o.pin.matrix.multiplyMatrices(_cm,o.pinM);const k=_c1.setFromMatrixColumn(_cm,1).length();
  const hood=!!st.hood;o.up.visible=hood;o.down.visible=!hood;if(hood)o.up.matrix.multiplyMatrices(o.hd.matrixWorld,o.ih);
  // pins move with the shoulders
  const pin=[];for(let i=0;i<N*2;i++){const r=o.rest[i];pin.push(_c1.set(r[0],r[1],r[2]).applyMatrix4(_cm).toArray())}
  const mv=o.last?Math.hypot(pin[7][0]-o.last[0],pin[7][1]-o.last[1],pin[7][2]-o.last[2]):9;o.last=pin[7];if(mv>.9){for(let i=0;i<N*M;i++){const r=o.rest[i];_c1.set(r[0],r[1],r[2]).applyMatrix4(_cm);X[i*3]=O[i*3]=_c1.x;X[i*3+1]=O[i*3+1]=_c1.y;X[i*3+2]=O[i*3+2]=_c1.z}}
  const caps=[];const cap=(a,b,ra,rb)=>{if(!a||!b)return;a.getWorldPosition(_c1);b.getWorldPosition(_c2);caps.push([_c1.x,_c1.y,_c1.z,_c2.x-_c1.x,_c2.y-_c1.y,_c2.z-_c1.z,ra*k,rb*k])};
  for(const a of o.arms){cap(a[0],a[1],.058,.050);cap(a[1],a[2],.050,.044)}for(const a of o.legs){cap(a[0],a[1],.085,.070);cap(a[1],a[2],.070,.058)}
  _c1.set(0,.56,0).applyMatrix4(_cm);_c2.set(0,.30,.0).applyMatrix4(_cm);const T0=[_c1.x,_c1.y,_c1.z,_c2.x-_c1.x,_c2.y-_c1.y,_c2.z-_c1.z],fy=floorAt(st.px,st.pz)+.03,cy=Math.cos(player.g.rotation.y),sy=Math.sin(player.g.rotation.y);
  o.t+=dt;const n=Math.max(1,Math.min(3,Math.round(dt*60))),h=Math.min(1/40,dt/n);for(let s=0;s<n;s++){const f=(s+1)/n,tt=o.t+s*h,wx=Math.sin(tt*1.3)*.5+Math.sin(tt*3.1)*.25,wz=Math.cos(tt*1.1)*.45;
    for(let i=0;i<N*2;i++)for(let c=0;c<3;c++){const p=X[i*3+c];X[i*3+c]=O[i*3+c]=p+(pin[i][c]-p)*(1/(n-s))}
    for(let i=N*2;i<N*M;i++){const j=i*3,w=.6+.4*Math.sin(i*1.7+tt*2.3);for(let c=0;c<3;c++){const p=X[j+c],v=(p-O[j+c])*.955;O[j+c]=p;X[j+c]=p+v+(c===1?-7.5:c===0?wx*w:wz*w)*h*h}}
    for(let q=0;q<5;q++){for(const l of o.L){const a=l[0]*3,b=l[1]*3,dx=X[b]-X[a],dy=X[b+1]-X[a+1],dz=X[b+2]-X[a+2],d=Math.hypot(dx,dy,dz)||1e-6,r=l[2]*k,e=(d-r)/d*l[3]*(d<r?.35:1),A=l[0]<N*2?0:l[1]<N*2?1:.5,B=l[1]<N*2?0:l[0]<N*2?1:.5;X[a]+=dx*e*A;X[a+1]+=dy*e*A;X[a+2]+=dz*e*A;X[b]-=dx*e*B;X[b+1]-=dy*e*B;X[b+2]-=dz*e*B}
      if(q%2===0)for(let i=N*2;i<N*M;i++){const j=i*3;
        // the trunk is wider than it is deep
        {let t=((X[j]-T0[0])*T0[3]+(X[j+1]-T0[1])*T0[4]+(X[j+2]-T0[2])*T0[5])/(T0[3]**2+T0[4]**2+T0[5]**2);if(t>-.1&&t<1.25){const dx=X[j]-T0[0]-T0[3]*t,dz=X[j+2]-T0[2]-T0[5]*t,lx=dx*cy-dz*sy,lz=dx*sy+dz*cy,rx=(.142+.02*t)*k,rz=(.105+.012*t)*k,e=Math.hypot(lx/rx,lz/rz);if(e<1&&e>1e-3){const nx=lx/e,nz=lz/e;X[j]+=(nx-lx)*cy+(nz-lz)*sy;X[j+2]+=-(nx-lx)*sy+(nz-lz)*cy}}}
        for(const c of caps){const L2=c[3]**2+c[4]**2+c[5]**2||1e-6;let t=((X[j]-c[0])*c[3]+(X[j+1]-c[1])*c[4]+(X[j+2]-c[2])*c[5])/L2;t=t<0?0:t>1?1:t;const dx=X[j]-c[0]-c[3]*t,dy=X[j+1]-c[1]-c[4]*t,dz=X[j+2]-c[2]-c[5]*t,d=Math.hypot(dx,dy,dz),r=c[6]+(c[7]-c[6])*t;if(d<r&&d>1e-4){const e=(r-d)/d*.8;X[j]+=dx*e;X[j+1]+=dy*e*.3;X[j+2]+=dz*e}}
        if(X[j+1]<fy)X[j+1]=fy}}}
  o.cloth.geometry.attributes.position.array.set(X);o.cloth.geometry.attributes.position.needsUpdate=true;o.cloth.geometry.computeVertexNormals()}
