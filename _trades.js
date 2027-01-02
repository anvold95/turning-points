// ======================= WHAT PEOPLE ARE BUSY WITH =======================
// The rest of the town is not only standing about: some carry things home, some sit round a board, one hammers while two look on, one sweeps.
// The figures and their hands come from the baked tables (blender/vat.py); what they hold is put into the hands here, one mesh per kind of thing.
const TRD={on:0,K:{},H:[]};
const TRV={u:new THREE.Vector3(),l:new THREE.Vector3(),d:new THREE.Vector3(),y:new THREE.Vector3(0,1,0),q:new THREE.Quaternion(),m:new THREE.Matrix4(),m2:new THREE.Matrix4(),s:new THREE.Vector3(1,1,1)};
function tdwGeo(L){const P=[],N=[],C=[],c=new THREE.Color();for(const[g0,col]of L){const g=g0.index?g0.toNonIndexed():g0;const p=g.attributes.position,n=g.attributes.normal;for(let i=0;i<p.count;i++){P.push(p.getX(i),p.getY(i),p.getZ(i));N.push(n.getX(i),n.getY(i),n.getZ(i));const q=.93+.14*Math.abs(Math.sin(i*12.9+p.getX(i)*40));c.set(col).convertSRGBToLinear();C.push(c.r*q,c.g*q,c.b*q)}}const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(P,3));g.setAttribute("normal",new THREE.Float32BufferAttribute(N,3));g.setAttribute("color",new THREE.Float32BufferAttribute(C,3));return g}
const tdwB=(w,h,d,x,y,z,ry)=>{const g=new THREE.BoxGeometry(w,h,d);if(ry)g.rotateY(ry);return g.translate(x||0,y||0,z||0)},tdwC=(a,b,h,x,y,z,n)=>new THREE.CylinderGeometry(a,b,h,n||12).translate(x||0,y||0,z||0),tdwS=(r,x,y,z,sx,sy,sz)=>new THREE.IcosahedronGeometry(r,1).scale(sx||1,sy||1,sz||1).translate(x||0,y||0,z||0),tdwL=(p,x,y,z)=>new THREE.LatheGeometry(p.map(q=>new THREE.Vector2(q[0],q[1])),14).translate(x||0,y||0,z||0);
// things that are carried: the middle of the underside is at 0,0,0
const TRM={
 basket:()=>{const L=[[tdwL([[.0,0],[.12,0],[.165,.13],[.17,.15],[.15,.15],[.14,.10],[0,.10]]),0xb58a4e]];for(let i=0;i<3;i++)L.push([new THREE.TorusGeometry(.135+.013*i,.009,5,16).rotateX(Math.PI/2).translate(0,.03+.042*i,0),0x8f6632]);return L},
 fruit:c=>{const L=TRM.basket();for(let i=0;i<9;i++)L.push([tdwS(.042,Math.cos(i*2.4)*.09*(i?1:0),.14+(i%3)*.018,Math.sin(i*2.4)*.09*(i?1:0)),(c||[0xc8432e,0xd9a02e,0x7e9a3c])[i%3]]);return L},
 bread:()=>{const L=TRM.basket();for(let i=0;i<4;i++)L.push([tdwS(.062,Math.cos(i*1.6)*.075,.155,Math.sin(i*1.6)*.075,1,.62,1),i%2?0xc98f4a:0xb87a38]);return L},
 fish:()=>{const L=TRM.basket();for(let i=0;i<5;i++)L.push([tdwS(.05,-.08+i*.04,.15+(i%2)*.02,(i%2)*.04-.02,.45,.4,2.1),i%2?0x9fb4bd:0x7f98a6]);return L},
 jar:()=>[[tdwL([[0,0],[.05,0],[.115,.10],[.13,.18],[.09,.26],[.045,.29],[.045,.33],[.065,.35],[.05,.35],[0,.33]],0,-.06,0),0xbf6f42],[new THREE.TorusGeometry(.045,.011,5,10).translate(.09,.22,0),0xa85c34],[new THREE.TorusGeometry(.045,.011,5,10).translate(-.09,.22,0),0xa85c34]],
 sack:()=>[[tdwS(.15,0,.11,0,1.1,.85,.85),0xcdb88c],[tdwC(.02,.05,.07,.13,.18,0,7).rotateZ(-.2),0xb8a274]],
 crate:c=>{const L=[];for(const s of[-1,1]){for(let i=0;i<2;i++){L.push([tdwB(.36,.07,.015,0,.045+i*.09,s*.12),0xb58a56],[tdwB(.015,.07,.24,s*.18,.045+i*.09,0),0xa67c4a])}}L.push([tdwB(.36,.012,.24,0,.006,0),0x8f6a40]);for(let i=0;i<12;i++)L.push([tdwS(.042,-.13+(i%4)*.086,.135,-.075+(i/4|0)*.075),(c||[0xe8892b,0xf09a38])[i%(c||[1,2]).length]]);return L},
 books:()=>[[tdwB(.24,.05,.17,0,.03,0),0x7a3428],[tdwB(.225,.04,.16,.006,.03,0),0xf0e4c6],[tdwB(.22,.05,.16,.01,.085,0,.12),0x2f4f46],[tdwB(.2,.045,.15,-.01,.135,0,-.1),0x9a7434]],
 bundle:()=>{const L=[];for(let i=0;i<9;i++)L.push([tdwC(.02,.024,.52,0,0,0,6).rotateZ(Math.PI/2).translate(0,.03+(i%3)*.042,-.05+(i/3|0)*.045),i%2?0x8a6238:0x74502c]);for(const x of[-.14,.14])L.push([new THREE.TorusGeometry(.085,.009,5,12).rotateY(Math.PI/2).translate(x,.075,-.005),0xd6c08a]);return L},
 cloth:()=>[[tdwB(.30,.055,.2,0,.03,0),0x355a86],[tdwB(.29,.05,.19,.01,.085,0),0xb23b34],[tdwB(.28,.05,.19,-.006,.135,0),0xe2b04a]],
 box:()=>[[tdwB(.32,.22,.24,0,.11,0),0xc49a66],[tdwB(.055,.004,.242,0,.222,0),0xe2cfa4]],
 paper:()=>[[tdwB(.19,.26,.13,0,.13,0),0xc9a06c],[tdwS(.055,-.04,.28,0),0x5f9a44],[tdwC(.022,.022,.2,.05,.30,.01,7),0xd9a860]],
 papers:()=>[[tdwB(.28,.10,.2,0,.05,0),0xe9e4d6],[tdwB(.282,.012,.202,0,.055,0),0xb9b3a4],[tdwB(.02,.106,.206,0,.05,0),0x8a6a40]],
 case_:()=>[[tdwB(.34,.22,.12,0,.11,0),0x7a4a2c],[tdwB(.345,.02,.125,0,.15,0),0x4f2f1c],[new THREE.TorusGeometry(.04,.01,5,10,Math.PI).translate(0,.22,0),0x3c2416]]};
const TRE={athens:[["jar",.3],["fruit",.25],["fish",.2],["bread",.25]],liang:[["bundle",.3],["cloth",.35],["sack",.35]],rome:[["bread",.35],["jar",.3],["bundle",.35]],cordoba:[["books",.35],["fruit",.35],["jar",.3]],konigsberg:[["sack",.4],["crate",.3],["fish",.3]],paris1791:[["bread",.45],["bundle",.25],["fruit",.3]],paris1943:[["case_",.4],["bread",.2],["crate",.4]],jerusalem:[["crate",.4],["papers",.3],["bread",.3]],today:[["paper",.5],["box",.5]]};
const TRW={ // what stands where they are busy. stool, board and bench: [geometry list]
 stool:()=>[[tdwC(.13,.13,.035,0,.215,0,12),0x9a6c40],...[0,1,2].map(i=>[tdwC(.018,.022,.22,Math.cos(i*2.1)*.085,.105,Math.sin(i*2.1)*.085,6),0x7a5230])],
 board:()=>{const L=[[tdwC(.24,.24,.035,0,.36,0,18),0x9a6c40],[tdwC(.035,.05,.34,0,.17,0,8),0x74502e],[tdwC(.15,.17,.03,0,.015,0,12),0x74502e],[tdwB(.26,.014,.26,0,.385,0),0xe4cfa0]];for(let i=0;i<8;i++)for(let j=0;j<8;j++)if((i+j)%2)L.push([tdwB(.028,.002,.028,-.11+i*.0315,.3935,-.11+j*.0315),0x7a5230]);for(let i=0;i<9;i++)L.push([tdwC(.011,.012,.013,-.11+((i*5)%8)*.0315,.40,-.11+((i*3+1)%8)*.0315,8),i%2?0xf6efe0:0x2e2622]);L.push([tdwL([[0,0],[.03,0],[.04,.05],[.033,.05],[.026,.012],[0,.012]],.19,.378,.06),0xb0623a]);return L},
 bench:m=>[[tdwB(.62,.05,.34,0,.53,0),0x8a6038],...[[-.26,-.12],[.26,-.12],[-.26,.12],[.26,.12]].map(q=>[tdwB(.05,.51,.05,q[0],.255,q[1]),0x6c4828]),[tdwB(.13,.06,.10,-.12,.585,-.02),m||0x5c5a58],[tdwB(.24,.016,.12,.15,.563,.03),0xb58a4e],[tdwC(.012,.012,.18,.2,.575,-.09,6).rotateX(0),0x74502e]],
 hammer:()=>[[tdwC(.012,.014,.24,0,.09,0,7),0x9a6c40],[tdwB(.045,.045,.11,0,.20,0),0x5c5a58]],
 broom:()=>[[tdwC(.012,.012,.84,0,-.42,0,7),0xa9834f],[tdwC(.028,.075,.17,0,-.915,0,9),0xc9a45a],[tdwC(.03,.03,.02,0,-.83,0,9),0x7a5230]]};
function tdwMesh(k,L,n){const m=mat(0xffffff,.92,{vertexColors:true}),q=new THREE.InstancedMesh(tdwGeo(L),m,n);q.userData.noSplit=1;q.count=0;q.castShadow=q.receiveShadow=true;q.frustumCulled=false;q.raycast=()=>{};q.userData.noBatch=1;scene.add(q);return TRD.K[k]={q,n:0,cap:n}}
function tdwSet(){TRD.on=1;const E=TRE[ERA.key];if(!E||!THR.m.every(m=>m.c.sit&&m.H)){TRD.on=-1;return}
 let n=0;const c=E.map(()=>0),gr={};
 for(const p of THR.p){if(p.run||p.air)continue;const kid=/child/.test(THR.names[p.m]);if(p.path){if(!kid&&n++%3===1){let r=((n*37)%100)/100,i=0;while(i<E.length-1&&r>E[i][1]){r-=E[i][1];i++}p.ld=i;c[i]++;p.sp=Math.min(p.sp,.95)}}else(gr[p.g]=gr[p.g]||[]).push(p)}
 E.forEach((e,i)=>c[i]&&tdwMesh("l"+i,TRM[e[0]](),c[i]));
 // groups: the same three people, but busy
 let st_=0,bo=0,be=0,sw=0,k=0;for(const g in gr){const G=gr[g];if(G.length<2)continue;const c0=[G.reduce((s,p)=>s+p.x,0)/G.length,G.reduce((s,p)=>s+p.z,0)/G.length],kd=k++%5;
  if(kd===1&&Math.hypot(c0[0],c0[1])>5){bo++;G[0].bd=1;G.forEach((p,i)=>{p.jb="sit";st_++;const a=(+g)*1.3+i/G.length*Math.PI*2;p.x=c0[0]+Math.sin(a)*.62;p.z=c0[1]+Math.cos(a)*.62;p.r=a+Math.PI});colliders.circ.push([c0[0],c0[1],.34]);G[0].bx=c0}
  else if(kd===2){const p=G[0];p.jb="work";be++;for(const q of G.slice(1))q.r=Math.atan2(p.x-q.x,p.z-q.z)}
  else if(kd===3){G[0].jb="talk";G.slice(1).forEach(q=>{q.jb="sitg";q.r=Math.atan2(G[0].x-q.x,G[0].z-q.z)})}
  else if(kd===4){G[G.length-1].jb="sweep";sw++}}
 if(st_)tdwMesh("stool",TRW.stool(),st_);if(bo)tdwMesh("board",TRW.board(),bo);if(be)tdwMesh("bench",TRW.bench(),be);tdwMesh("hammer",TRW.hammer(),be+3);if(sw)tdwMesh("broom",TRW.broom(),sw)}
function tdwPut(k,M,L){const q=TRD.K[k];if(!q||q.n>=q.cap)return;TRV.m2.multiplyMatrices(M,L);q.q.setMatrixAt(q.n++,TRV.m2)}
// p is drawn at M (feet, turned and scaled); R3 is the pair of rows it shows
function tdwDraw(p,F,M,R3,clip){const V=TRV;if(p.ld==null&&clip!==p.jb)return;const a=F.H[R3[0]]||F.H[0],b=F.H[R3[1]]||a,w=R3[2],h=i=>a[i]+(b[i]-a[i])*w;
 if(clip==="carry"){V.m.compose(V.u.set((h(0)+h(3))/2,(h(1)+h(4))/2-.045,Math.max(h(2),h(5))+.075),V.q.identity(),V.s.set(1,1,1));tdwPut("l"+p.ld,M,V.m)}
 else if(clip==="sit"){V.m.compose(V.u.set(0,.012,-.05),V.q.identity(),V.s.set(1,1,1));if(!p.ns)tdwPut("stool",M,V.m);if(p.bd){const q=TRD.K.board;if(q&&q.n<q.cap){V.m.compose(V.u.set(p.bx[0],p.fy||0,p.bx[1]),V.q.setFromAxisAngle(V.y,p.g),V.s.set(1,1,1));q.q.setMatrixAt(q.n++,V.m)}}}
 else if(clip==="work"){V.m.compose(V.u.set(0,0,.47),V.q.identity(),V.s.set(1,1,1));if(!p.nb)tdwPut("bench",M,V.m);if(p.nh)return;const g=Math.max(0,Math.min(1,(h(4)-.60)/.34)),A=.22+1.35*g;V.d.set(0,Math.sin(A),Math.cos(A));V.m.compose(V.u.set(h(3),h(4),h(5)+.02),V.q.setFromUnitVectors(V.y,V.d),V.s.set(1,1,1));tdwPut("hammer",M,V.m);if(p.lg>.6&&g<.25){const D=Math.hypot(p.x-st.px,p.z-st.pz);if(D<8&&mode==="walk"&&Snd.tick&&(TRD.ts||0)<THR.t){TRD.ts=THR.t+.3;Snd.tick()}}if(g>.6)p.lg=1;else if(g<.25)p.lg=0}
 else if(clip==="sweep"){const L=h(1)<h(4),U=L?3:0,D=L?0:3;V.u.set(h(U),h(U+1)+.06,h(U+2));const tx=h(D)+(h(D)-h(U))*1.3,tz=h(D+2)+.30;V.d.set(tx-V.u.x,.03-V.u.y,tz-V.u.z);const l=V.d.length();V.d.divideScalar(-l);V.m.compose(V.u,V.q.setFromUnitVectors(V.y,V.d),V.s.set(1,l,1));tdwPut("broom",M,V.m)}}
function tdwEnd(){for(const k in TRD.K){const q=TRD.K[k];q.q.count=q.n;q.q.visible=q.n>0;if(q.n)q.q.instanceMatrix.needsUpdate=true;q.n=0}}
