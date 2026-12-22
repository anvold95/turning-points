// ======================= PUPPETS =======================
// The Meshy chibi figures are single unrigged meshes in a closed pose (arms against the body, some on a base plate, some
// holding props), so an auto-rigger has little to hold on to. Instead we skin them ourselves when they load:
// five bones (body, torso, head, two feet), with weights from the figure's own silhouette.
// The head is 40% of a chibi, so a head that turns, nods and tilts carries most of the acting.
function puppetize(a,w,c){try{
  if(!a||!w||a.c!==w)return;w.updateMatrixWorld(true);const inv=new THREE.Matrix4().copy(w.matrixWorld).invert(),meshes=[];w.traverse(m=>{if(m.isMesh&&!m.isSkinnedMesh)meshes.push(m)});if(!meshes.length)return;
  const geos=meshes.map(m=>{const g=m.geometry.clone();g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv,m.matrixWorld));return g});
  let top=-1e9,minY=1e9,N=0;geos.forEach(g=>{const P=g.attributes.position;N+=P.count;for(let i=0;i<P.count;i++){const y=P.getY(i);if(y>top)top=y;if(y<minY)minY=y}});const h=top-minY;
  const each=f=>geos.forEach(g=>{const P=g.attributes.position;for(let i=0;i<P.count;i++)f(P.getX(i),(P.getY(i)-minY)/h,P.getZ(i))});
  const pct=(arr,q)=>{arr.sort((p,q)=>p-q);return arr.length?arr[Math.min(arr.length-1,Math.floor(arr.length*q))]:0};
  // neck: the narrowest slice between chest and crown
  let neck=c&&c.neck;if(!neck){const S=13,xs=[],zs=[];for(let i=0;i<S;i++){xs.push([]);zs.push([])}each((x,y,z)=>{const i=Math.floor((y-0.45)/0.025);if(i>=0&&i<S){xs[i].push(x);zs[i].push(z)}});
    let best=1e9;neck=0.6;for(let i=0;i<S;i++){if(xs[i].length<20)continue;const ar=(pct(xs[i],0.95)-pct(xs[i],0.05))*(pct(zs[i],0.95)-pct(zs[i],0.05));if(ar<best){best=ar;neck=0.45+(i+0.5)*0.025}}}
  // head axis and radius (so a spear or a jar that passes the head stays with the body)
  const hx_=[],hz_=[],bx_=[];each((x,y,z)=>{if(y>neck+0.06){hx_.push(x);hz_.push(z)}else bx_.push(x)});const hx=pct(hx_,0.5),hz=pct(hz_,0.5),cx=pct(bx_,0.5);
  const rr=[];each((x,y,z)=>{if(y>neck+0.06)rr.push(Math.hypot(x-hx,z-hz))});const hr=pct(rr,0.95)*1.12;
  // feet: is there a gap between them at the ground, and how far up does it go?
  let legTop=0;{const S=13,cnt=new Array(S).fill(0),mid=new Array(S).fill(0);each((x,y)=>{const i=Math.floor(y/0.02);if(i>=0&&i<S){cnt[i]++;if(Math.abs(x-cx)<0.022*h)mid[i]++}});
    let i=0;while(i<S&&cnt[i]>10&&mid[i]<cnt[i]*0.012)i++;legTop=Math.max(.05,i*0.02)}
  const legs=true,ss=(e0,e1,v)=>{const t=Math.max(0,Math.min(1,(v-e0)/(e1-e0)));return t*t*(3-2*t)};
  const bone=(x,y,z,par)=>{const b=new THREE.Bone();b.position.set(x,y,z);if(par)par.add(b);return b};
  const tY=minY+0.22*h,nY=minY+neck*h,lY=minY+(legTop+0.02)*h;
  const body=bone(0,0,0),torso=bone(cx,tY,0,body),head=bone(hx-cx,nY-tY,hz,torso),legL=bone(cx-0.07*h,lY,0,body),legR=bone(cx+0.07*h,lY,0,body);head.rotation.order="YXZ";
  const skel=new THREE.Skeleton([body,torso,head,legL,legR]);const old=w.children.slice();old.forEach(o=>w.remove(o));w.add(body);w.updateMatrixWorld(true);
  meshes.forEach((m,mi)=>{const g=geos[mi],P=g.attributes.position,SI=new Uint16Array(P.count*4),SW=new Float32Array(P.count*4);
    for(let i=0;i<P.count;i++){const x=P.getX(i),y=(P.getY(i)-minY)/h,z=P.getZ(i);
      const wH=ss(neck-0.035,neck+0.035,y)*(1-ss(hr,hr*1.22,Math.hypot(x-hx,z-hz))),wL=legs?(1-ss(legTop-0.03,legTop+0.03,y)):0,rest=Math.max(0,1-wH-wL),wT=rest*ss(0.1,0.3,y),wB0=rest-wT,hem=wB0*.62*(1-ss(legTop,.26,y)),wB=wB0-hem;   // the hem of the robe follows the nearest foot
      
      SI[i*4]=0;SI[i*4+1]=1;SI[i*4+2]=2;SI[i*4+3]=x<cx?3:4;SW[i*4]=wB;SW[i*4+1]=wT;SW[i*4+2]=wH;SW[i*4+3]=wL+hem}
    g.setAttribute("skinIndex",new THREE.BufferAttribute(SI,4));g.setAttribute("skinWeight",new THREE.BufferAttribute(SW,4));
    const sm=new THREE.SkinnedMesh(g,m.material);sm.castShadow=true;sm.receiveShadow=m.receiveShadow;sm.frustumCulled=false;w.add(sm);sm.bind(skel)});
  w.scale.set(1,1,1);w.position.y=0;w.rotation.z=0;
  a.pup={body,torso,head,legL,legR,legs,lY,t:Math.random()*9,v:[0,0,0,0,0,0,0,0],gT:rnd(1,5),gY:0,em:null,neck,legTop};a.mixer={update:dt=>animPuppet(a,dt)}
}catch(e){console.warn("puppet",a&&a.id,e)}}
function animPuppet(a,dt){const p=a.pup;p.t+=dt;const t=p.t,s=a.walk?"walk":a.cur;
  // body y, body roll, torso pitch, torso roll, head yaw, head pitch, head roll, torso yaw
  let by=0,brz=0,trx=0,trz=0,hy=0,hx=0,hz=0,ty=0;const wob=(f,o)=>Math.sin(t*f+o)*.6+Math.sin(t*f*1.73+o*2.1)*.4;   // never quite repeats
  if(s==="walk"||s==="run"){const v=a.walk?Math.max(.35,a.v||0):.55;p.gp=(p.gp||0)+v*dt/(4*STEPL)*6.283;const ph=p.gp;by=-Math.cos(ph*2)*.012;brz=Math.sin(ph)*.028;trx=.03+v*.03;ty=Math.sin(ph+1.57)*.10;hz=-Math.sin(ph)*.022;hx=-.02;p.gw=Math.min(1,(p.gw||0)+dt*5)}
  else{p.gw=Math.max(0,(p.gw||0)-dt*5);
   if(s==="talk"){// speech comes in phrases: lean in and nod on the stress, then a breath
     p.bT=(p.bT||0)-dt;if(p.bT<=0){p.bT=rnd(.55,1.5);p.bA=Math.random()<.3?0:rnd(.05,.12);p.bY=rnd(-.16,.16);p.bZ=rnd(-.07,.07)}
     const u=Math.max(0,1-p.bT/.55);hx=.02+Math.sin(Math.min(1,u)*3.14)*p.bA;hy=p.bY;hz=p.bZ;trx=.035+wob(.9,1)*.025;trz=wob(.7,2)*.022;ty=p.bY*.35}
   else{trz=wob(.5,0)*.012;ty=wob(.33,4)*.03;hx=wob(.55,1)*.022;hz=wob(.4,3)*.022;
    if(a.listen){hz+=.06;p.nT=(p.nT==null?rnd(1,3):p.nT)-dt;if(p.nT<-.7)p.nT=rnd(1.8,4.5);if(p.nT<0)hx+=Math.sin(-p.nT/.7*6.283)*.09+.03}
    else if(a.lookD==null){p.gT-=dt;if(p.gT<=0){p.gT=rnd(2.5,7);p.gY=Math.random()<0.6?rnd(-0.5,0.5):0}hy+=p.gY}}}
  if(a.lookD!=null)hy+=a.lookD;
  const tg=[by,brz,trx,trz,hy,hx,hz,ty],v=p.v,k=Math.min(1,dt*(s==="walk"?16:6));for(let i=0;i<8;i++)v[i]+=(tg[i]-v[i])*(i===4?Math.min(1,dt*4):k);
  let ey=0,ehy=0,ehx=0,ehz=0,etx=0;
  if(p.em){const e=p.em;e.t+=dt;const u=Math.min(1,e.t/e.d),dec=1-u;
    if(e.k==="nod")ehx=Math.sin(e.t*13)*0.26*dec;else if(e.k==="no")ehy=Math.sin(e.t*12)*0.38*dec;else if(e.k==="jump")ey=Math.sin(u*Math.PI)*0.2;
    else if(e.k==="tilt")ehz=Math.sin(u*Math.PI)*0.2;else if(e.k==="recoil"){etx=-0.32*dec*dec;ehx=-0.3*dec;ey=Math.sin(u*Math.PI)*0.06}
    else if(e.k==="cheer"){ey=Math.abs(Math.sin(e.t*9))*0.16*dec;ehx=-0.2*dec}
    if(u>=1)p.em=null}
  p.body.position.y=v[0]+ey;p.body.rotation.z=v[1];p.torso.rotation.set(v[2]+etx,v[7],v[3]);p.torso.scale.y=1+Math.sin(t*1.9)*0.012;
  p.head.rotation.set(v[5]+ehx-v[2]*.7,v[4]+ehy-v[7]*.8,v[6]+ehz-v[1]-v[3]*.6);
  // feet: flat on the ground and still while they carry the body, then up and over
  const turn=!a.walk&&s==="walk"?.35:1;for(const [L,o] of [[p.legL,0],[p.legR,.5]]){const c=(((p.gp||0)/6.283+o)%1+1)%1,sw=c<.5?0:Math.sin((c-.5)*6.283),z=c<.5?STEPL*(1-c*4):STEPL*(1-Math.cos((c-.5)*6.283))-STEPL;L.position.z=z*p.gw*turn;L.position.y=p.lY+sw*.055*p.gw;L.rotation.x=(c<.5?0:Math.sin((c-.5)*12.566)*.45)*p.gw}}
const STEPL=.13;
function emote(id,kind,d){const a=typeof id==="string"?NPC[id]:id;if(a&&a.pup)a.pup.em={k:kind,t:0,d:d||0.9}}
// small acting cues read straight from the line being spoken
function autoEmote(n,text){const id=NPCOF[n.who];if(!id||!text)return;
  const k=n.emo||(/^(No[,.! ]|Never|Nonsense|Not )/.test(text)?"no":/^(Yes|Exactly|Good|True|Indeed|Right|Closer|A fine)/.test(text)?"nod":/!/.test(text.slice(0,45))?"jump":/\?\s*$/.test(text)?"tilt":null);
  if(k)emote(id,k,k==="jump"?0.45:0.9)}
