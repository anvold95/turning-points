// ======================= SOLID GROUND PLAN =======================
// m/col_<era>.json is a map of everything solid between knee and chest height, measured from the world's own geometry (tools/bake_col.py).
// It is used on top of the hand-set colliders, for the player, the townspeople and the crowd.
const SOL={b:null,x:0,z:0,n:0,m:0,s:.2};
// the full PC version has other houses in some towns, and so a plan of its own
const SOLP=["konigsberg"];function solLoad(){if(window.__nocol)return;fetch("m/col_"+ERA.key+(PRO&&SOLP.includes(ERA.key)?"_pro":"")+".json").then(r=>r.ok?r.json():null).then(j=>{if(!j)return;const dec=d=>{const t=atob(d),b=new Uint8Array(j.n*j.m);let o=0,v=0,i=0;while(i<t.length){let k=0,sh=0,c;do{c=t.charCodeAt(i++);k|=(c&127)<<sh;sh+=7}while(c&128);if(v)b.fill(1,o,o+k);o+=k;v^=1}return b};const decE=d=>{const t=atob(d),b=new Uint8Array(j.n*j.m);let o=0,i=0;while(i<t.length){let k=0,sh=0,c;do{c=t.charCodeAt(i++);k|=(c&127)<<sh;sh+=7}while(c&128);const v=t.charCodeAt(i++);if(v)b.fill(v,o,o+k);o+=k}return b};Object.assign(SOL,j,{b:dec(j.d),h:j.h?dec(j.h):null,e:j.e?decE(j.e):null,d:0});SOLE=SOL}).catch(()=>{})}
// how much higher than the plain ground a step, a slab or a kerb is here
var SOLE;function solStep(x,z){const S=SOLE;if(!S||!S.e)return 0;const i=Math.floor((x-S.x)/S.s),j=Math.floor((z-S.z)/S.s);return i<0||j<0||i>=S.n||j>=S.m?0:S.e[j*S.n+i]/50}
function solAt(x,z,r){const S=SOL;if(!S.b)return false;const s=S.s,i0=Math.max(0,Math.floor((x-r-S.x)/s)),i1=Math.min(S.n-1,Math.floor((x+r-S.x)/s)),j0=Math.max(0,Math.floor((z-r-S.z)/s)),j1=Math.min(S.m-1,Math.floor((z+r-S.z)/s));
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++)if(S.b[j*S.n+i]){const cx=S.x+i*s,cz=S.z+j*s,dx=x-Math.max(cx,Math.min(x,cx+s)),dz=z-Math.max(cz,Math.min(z,cz+s));if(dx*dx+dz*dz<r*r)return true}return false}
function solPush(x,z,r){const S=SOL;if(!S.b)return[x,z];const s=S.s;
  if(solAt(x,z,.001)){for(let R=s;R<1.6;R+=s)for(let a=0;a<16;a++){const X=x+Math.cos(a*.3927)*R,Z=z+Math.sin(a*.3927)*R;if(!solAt(X,Z,.06)){x=X;z=Z;R=9;break}}}
  for(let k=0;k<5;k++){const i0=Math.max(0,Math.floor((x-r-S.x)/s)),i1=Math.min(S.n-1,Math.floor((x+r-S.x)/s)),j0=Math.max(0,Math.floor((z-r-S.z)/s)),j1=Math.min(S.m-1,Math.floor((z+r-S.z)/s));let best=r,bx=0,bz=0;
    for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++)if(S.b[j*S.n+i]){const cx=S.x+i*s,cz=S.z+j*s,dx=x-Math.max(cx,Math.min(x,cx+s)),dz=z-Math.max(cz,Math.min(z,cz+s)),d=Math.hypot(dx,dz);if(d<best&&d>1e-4){best=d;bx=dx/d;bz=dz/d}}
    if(best>=r)break;x+=bx*(r-best);z+=bz*(r-best)}return[x,z]}
// a step towards a target that goes round things and people instead of into them; returns a direction, or null when there is no way
function citSteer(c,ux,uz){const free=(x,z)=>{if(blocked(x,z)||Math.hypot(x-st.px,z-st.pz)<.7||(citNpc(x,z,.75)&&!citNpc(c.x,c.z,.75)))return false;for(const o of CITS)if(o!==c&&Math.hypot(o.x-x,o.z-z)<.62&&Math.hypot(o.x-c.x,o.z-c.z)>Math.hypot(o.x-x,o.z-z))return false;return true};
  const sd=c.sd||(c.sd=c.i%2?1:-1);for(const a of [0,.45*sd,.9*sd,-.45*sd,-.9*sd,1.4*sd,-1.4*sd]){const s=Math.sin(a),k=Math.cos(a),x=ux*k-uz*s,z=uz*k+ux*s;if(free(c.x+x*.3,c.z+z*.3)&&free(c.x+x*.65,c.z+z*.65)){if(a*sd<0)c.sd=-sd;return[x,z]}}return null}
// everybody else who has a body: villagers, the crowd, people in a mission, the other side in a match, animals. They give way a little, but you do not walk through them
function folkPush(x,z){const hit=(X,Z,m,a)=>{const dx=x-X,dz=z-Z;if(Math.abs(dx)>m||Math.abs(dz)>m)return;const d=Math.hypot(dx,dz);if(d>=m||d<1e-4)return;const e=m-d;x=X+dx/d*m;z=Z+dz/d*m;if(a&&a.x===X&&!a.on){const q=X-dx/d*e*.45,w=Z-dz/d*e*.45;if(!blocked(q,w)){a.x=q;a.z=w}}};
  if(window.__land&&LAND.on){const y=LAND.gy+JMP.y;for(const a of FK.A.values())if(a.g.visible&&!a.held&&!a.dead&&!(a.cb&&a.cb.m==="down")&&!(LF.h&&LF.h.c===a)&&Math.abs((a.y||0)-y)<1.25)hit(a.x,a.z,.46,a);if(SK.on)for(const b of SK.B)if(!b.dn&&Math.abs(b.y-y)<1.25)hit(b.x,b.z,.46);for(const a of AN.L)if(a.g&&a.g.visible&&!a.dead&&Math.abs((a.y||0)-y)<.8)hit(a.x,a.z,a.k==="hen"?.32:.62,a)}
  for(const a of MS.A)if(a.g.visible&&!a.held&&!a.air&&!(LF.h&&LF.h.c===a)&&!a.ghost)hit(a.x,a.z,.46);
  if(!THR.court&&!THR.hide)for(const p of THR.p)if(p.x!==undefined&&!p.air&&!p.away)hit(p.x+p.ox,p.z+p.oz,.44);return[x,z]}
// nobody stands inside anybody else: overlapping people are eased apart
function apartTick(dt){const L=[],k=Math.min(1,dt*7);for(const c of CITS)if(c.state!=="down"&&c.state!=="held")L.push([c.x,c.z,.31,1,c]);const nc=L.length;
  for(const id in NPC){const n=NPC[id];if(n&&n.g.visible)L.push([n.g.position.x,n.g.position.z,.34,0,n])}
  if(!THR.court)for(const p of THR.p)if(p.x!==undefined&&!p.run&&!p.air&&!p.away)L.push([p.x+p.ox,p.z+p.oz,.27,2,p]);
  L.push([st.px,st.pz,.3,0,null]);
  for(let i=0;i<L.length;i++){const a=L[i];for(let j=i+1;j<L.length;j++){const b=L[j];if(!a[3]&&!b[3])continue;const dx=a[0]-b[0],dz=a[1]-b[1],m=a[2]+b[2];if(Math.abs(dx)>m||Math.abs(dz)>m)continue;const d=Math.hypot(dx,dz)||.01;if(d>=m)continue;
    const f=(m-d)*k/(a[3]&&b[3]?2:1);if(a[3]){a[0]+=dx/d*f;a[1]+=dz/d*f;a[5]=1}if(b[3]){b[0]-=dx/d*f;b[1]-=dz/d*f;b[5]=1}}}
  for(const a of L){if(!a[3])continue;if(a[3]===2&&!a[5]&&!solAt(a[0],a[1],.2))continue;if(a[3]===1&&!a[5])continue;const q=solPush(a[0],a[1],.22);
    if(a[3]===1){a[4].x=q[0];a[4].z=q[1]}else{const p=a[4];p.ox+=Math.max(-.06,Math.min(.06,q[0]-p.x-p.ox));p.oz+=Math.max(-.06,Math.min(.06,q[1]-p.z-p.oz))}}}
// the shared standing clip looks round with the whole neck (130 degrees each way in four seconds); a quarter of that is a person at ease
function calmIdle(g){(g.animations||[]).forEach(c=>{if(c.calm||c.name!=="idle")return;c.calm=1;const a=new THREE.Quaternion(),b=new THREE.Quaternion();c.tracks.forEach(t=>{if(/\.position$/.test(t.name)){const v=t.values,n=v.length/3;for(let k=0;k<3;k++){let m=0;for(let i=0;i<n;i++)m+=v[i*3+k]/n;for(let i=0;i<n;i++)v[i*3+k]=m+(v[i*3+k]-m)*.2}return}if(!/\.quaternion$/.test(t.name))return;const v=t.values;let x=0,y=0,z=0,w=0;for(let i=0;i<v.length;i+=4){const s=v[i]*v[0]+v[i+1]*v[1]+v[i+2]*v[2]+v[i+3]*v[3]<0?-1:1;x+=v[i]*s;y+=v[i+1]*s;z+=v[i+2]*s;w+=v[i+3]*s}a.set(x,y,z,w).normalize();
  for(let i=0;i<v.length;i+=4){b.set(v[i],v[i+1],v[i+2],v[i+3]);const q=a.clone().slerp(b,.2);v[i]=q.x;v[i+1]=q.y;v[i+2]=q.z;v[i+3]=q.w}})});return g}
// ---------- a head turned towards you: added after the clip, taken off again before the next frame, and never faster than a neck ----------
function headOff(n,h){if(n.hq){h.quaternion.copy(n.hq);n.hq=null}}
function headOn(n,h,want,dt){if(Math.abs(want)>1.9)want=0;want=Math.max(-.65,Math.min(.65,want));let d=(want-(n.lk||0))*Math.min(1,dt*3.5);d=Math.max(-1.8*dt,Math.min(1.8*dt,d));n.lk=(n.lk||0)+d;if(Math.abs(n.lk)>.01){n.hq=h.quaternion.clone();h.rotateY(n.lk)}}
// ---------- hands: push and hit whoever is in front of you ----------
let HB=null;
function handTarget(all){let b=null,bd=1.9;const f=(x,z,c,k)=>{const dx=x-st.px,dz=z-st.pz,d=Math.hypot(dx,dz);if(d>=bd)return;if(d>.6&&(dx*Math.sin(facing)+dz*Math.cos(facing))/d<.1)return;bd=d;b={c,k,x,z}};
  for(const c of CITS)if(c.state!=="down"&&c.state!=="held")f(c.x,c.z,c,0);if(all)for(const id in NPC){const n=NPC[id];if(n&&n.g.visible&&!n.walk&&!n.sell)f(n.g.position.x,n.g.position.z,n,3)}for(const p of THR.p)if(p.x!==undefined&&!p.air)f(p.x+p.ox,p.z+p.oz,p,1);if(all){for(const o of LF.things)if(o.g.visible)f(o.x,o.z,o,5);for(const a of MS.A)if(a.can&&!a.air)f(a.x,a.z,a,6)}if(all&&window.__land)for(const a of FK.A.values())if(a.g.visible&&!a.held&&a.o)f(a.x,a.z,a,6);if(typeof MS!=="undefined"&&MS.th)f(MS.th.x,MS.th.z,MS.th,4);if(typeof MP!=="undefined")for(const q in MP.all)f(MP.all[q].x,MP.all[q].z,MP.all[q],2);return b}
function handDo(hit){if(window.__land&&!LF.h&&svFist(hit))return;if(LF.h){liftThrow(0);return}const t=handTarget(),a=t?Math.atan2(t.x-st.px,t.z-st.pz):facing;if(!t){plAct(hit?"punch":"push",a);return}
  if(t.k>=5){plAct(hit?"punch":"push",a);Snd.thud();if(t.k===5){const o={k:5,c:t.c,X:t.c.x,Y:t.c.g.position.y+.1,Z:t.c.z,R:0,T:0,hard:1,vx:Math.sin(a)*2.6,vz:Math.cos(a)*2.6,vy:1.4,t:0};LF.fly.push(o)}return}
  if(!t.k){if(hit)lifeHit(t.c);else{verbDo(t.c,"push")}return}
  if(t.k===4){plAct(hit?"punch":"push",a);Snd.thud();t.c.stun=1.3;t.c.v=0;msSay(t.c,"Ow!",1.2);return}
  if(t.k===2){plAct(hit?"punch":"push",a);Snd.thud();mpSend({k:"kn",to:t.c.id,h:hit?1:0,a:+a.toFixed(2)});return}
  plAct(hit?"punch":"push",a);const p=t.c,f=hit?2.6:3.4;setTimeout(()=>{p.kx=Math.sin(a)*f;p.kz=Math.cos(a)*f;Snd.thud()},140);alCrime(hit?"hit":"push");if(ERA.life){wayAdd("fist",1);lifeFame(hit?5:2,false,1)}
  const s=hit?["Aah!","Help!","What did I do?"]:["Hey!","Watch it!","No need to push!"];if(performance.now()-(handDo.t||0)>1500){handDo.t=performance.now();flash("“"+s[Math.floor(Math.random()*3)]+"”")}}
function handTick(dt){for(const p of THR.p)if(p.kx||p.kz){p.ox+=p.kx*dt;p.oz+=p.kz*dt;const q=1-Math.min(1,dt*6);p.kx*=q;p.kz*=q;if(Math.hypot(p.kx,p.kz)<.05)p.kx=p.kz=0}
  if(!HB){HB=document.createElement("div");HB.id="handB";HB.innerHTML='<button id="liftB" aria-label="Lift">🙌</button><button id="hitB" aria-label="Hit">👊</button><button id="pushB" aria-label="Push">✋</button>';document.body.appendChild(HB);
    const go=(id,h)=>document.getElementById(id).addEventListener("pointerdown",e=>{e.preventDefault();e.stopPropagation();if(mode==="walk")handDo(h)});go("hitB",1);go("pushB",0);$("liftB").addEventListener("pointerdown",e=>{e.preventDefault();e.stopPropagation();liftDo()});addEventListener("keydown",e=>{if(mode!=="walk"||e.repeat||/INPUT|TEXTAREA/.test(e.target.tagName))return;if(e.key==="f"||e.key==="F")handDo(1);if(e.key==="g"||e.key==="G")handDo(0);if(e.key==="r"||e.key==="R")liftDo()})}
  if(!ERA.life)plActTick(dt);liftTick(dt);
  handTick.k=((handTick.k||0)+1)%6;if(!handTick.k){const on=mode==="walk"&&!CLASSROOM&&(!!LF.h||!!handTarget(1));if(on!==HB.on){HB.on=on;HB.classList.toggle("on",on)}}
  const s=player&&player.g.userData.blob;if(s){s.position.y=.025-rfAir();const k=1/(1+rfAir()*.7),b=s.userData.r||(s.userData.r=s.scale.x);s.scale.set(b*k,b*k,1)}}
// the far hills stay outside the town: any big terrain mesh is pressed flat under the walkable area
function flatHills(){const B=ERA.walkBox;if(!B)return;scene.updateMatrixWorld(true);const v=new THREE.Vector3(),I=new THREE.Matrix4();scene.traverse(m=>{if(!m.isMesh||m.userData.flat||m.isInstancedMesh)return;const g=m.geometry,P=g.attributes.position;if(!P||P.count<1500||P.count>60000)return;if(!g.boundingBox)g.computeBoundingBox();const b=g.boundingBox;if([b.max.x-b.min.x,b.max.y-b.min.y,b.max.z-b.min.z].filter(q=>q>500).length!==2||ERA.key==="athens")return;m.userData.flat=1;I.copy(m.matrixWorld).invert();let n=0;
  for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(m.matrixWorld);const dx=Math.max(B[0]-14-v.x,v.x-B[1]-14,0),dz=Math.max(B[2]-14-v.z,v.z-B[3]-14,0),t=Math.min(1,Math.hypot(dx,dz)/80),k=t*t*(3-2*t);if(k<1&&v.y>-.12){v.y=-.12+(v.y+.12)*k;v.applyMatrix4(I);P.setXYZ(i,v.x,v.y,v.z);n++}}
  if(n){P.needsUpdate=true;g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere()}})}
solLoad();flatHills();setTimeout(flatHills,1500);

// the camera stays on this side of the wall: walk from the player towards it through the map of what stands at eye height
let camK=1;function camClear(x,y,z,p){const H=SOL.h;let k=1;if(RF.H&&!LAND.on&&!IN.on&&JMP.y>1.4){for(let i=2;i<=20;i++){const u=i/20;if(rfTop(x+(p.x-x)*u,z+(p.z-z)*u)>y+(p.y-y)*u+.05){k=Math.max(.3,(i-2)/20);break}}}else if(H){const dx=p.x-x,dz=p.z-z,L=Math.hypot(dx,dz),n=Math.ceil(L/.12);let hit=0;for(let i=3;i<=n;i++){const u=i/n,c=Math.floor((x+dx*u-SOL.x)/SOL.s),r=Math.floor((z+dz*u-SOL.z)/SOL.s);if(c>=0&&r>=0&&c<SOL.n&&r<SOL.m&&H[r*SOL.n+c]){if(++hit>1||i>n-7){k=Math.max(.28,(i-3)/n);break}}else hit=0}}camK+=(k-camK)*(k<camK?.35:.045);if(camK<.995){p.x=x+(p.x-x)*camK;p.z=z+(p.z-z)*camK;p.y=y+(p.y-y)*(camK*.55+.45)}}
