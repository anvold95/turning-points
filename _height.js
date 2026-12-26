// ======================= UP AND DOWN =======================
// Whatever you hold can be raised or lowered: ▲ ▼ on a phone, Page Up and Page Down (or Shift and the wheel), L1/LB held with the cross up and down. The height stays for the next piece, so a whole floor can be laid up there. What hangs free gets legs down to the ground.
const HT={y:null,t:0,d:0,n:0,g:0,s:0},htCan=()=>LAND.on&&mode==="build"&&BL.cat!=="land"&&(!BL.set||!!BL.sel);
const htStep=t=>{const d=PIECES[t];return d&&d.w===1&&d.d===1&&!d.air?Math.min(1,d.h||1)*(d.h>.9?.5:1):.25};
function htSay(y,x,z){const h=y-landTop(x,z);flash(Math.abs(h)<.13?"On the ground":(h>0?"▲ ":"▼ ")+Math.abs(h).toFixed(h%1?2:0).replace(/0$/,"")+" m "+(h>0?"above":"below")+" the ground")}
function htGo(k){if(!htCan())return false;const p=BL.sel;Snd.click();buzz(6);
  if(p){if(p.vil)return false;const y=+(p.y+k*htStep(p.t)).toFixed(2),n=ftMove(p,y);BL.sel=n;htSay(y,n.x,n.z);saveBuilds();return true}
  if(BL.hg){BL.hg.y=+(BL.hg.y+k*.1).toFixed(2);BL.hg.c+=k*.1;BL.fy=BL.hg.y;return true}
  const P=bPlan()[0];HT.y=+((HT.y===null?P[4]:HT.y)+k*htStep(buildSel)).toFixed(2);HT.s=buildSel;htSay(HT.y,BL.x,BL.z);BL.tip=null;return true}
const htOff=()=>{HT.y=null;BL.tip=null};
// the same piece, standing somewhere higher or lower
function ftMove(p,y){const u=BL.undo,q=[p.t,p.x,p.z,p.y,p.r,p.m],pn=p.pn;GR.busy=1;mpSend({k:"b",x:mpPack(p)});removePiece(p);HT.nx=htFree(q[0],q[1],q[2],y,q[4]);const n=addPiece(q[0],q[1],q[2],y,q[4],true,q[5]);GR.busy=0;mpSend({k:"b",b:mpPack(n)});u.push(()=>{if(!placed.includes(n))return;GR.busy=1;mpSend({k:"b",x:mpPack(n)});removePiece(n);HT.nx=pn;const b=addPiece(...q.slice(0,5),true,q[5]);GR.busy=0;mpSend({k:"b",b:mpPack(b)})});return n}
// 0 = it rests on the earth like anything else, 1 = nothing at all holds it, 2 = something beside it or under it does
function htFree(t,x,z,y,r){if(FUR(t)||PIECES[t].air)return 0;const d=PIECES[t],f={t,x,z,y,r},B=grBox(f);if(grEarth(f,B))return 0;for(const p of placed)if(Math.abs(p.x-x)<9&&Math.abs(p.z-z)<9&&!p.gf&&grTouch(B,grBox(p)))return 2;return 1}
{const o=addPiece;addPiece=function(...a){const v=HT.nx;HT.nx=0;const p=o(...a);if(v){p.pn=v;if(v===1)htLegsCol(p);if(PCG)pcFill(p)}return p}}
const htLegs=p=>{const d=PIECES[p.t];return p.pn===1&&(d.flr||d.flat||d.lid)&&d.w>=1.5&&d.d>=1.5?[1,1,-1,-1].map((a,i)=>{const u=a*(d.w/2-.12),v=(i%2?1:-1)*(d.d/2-.12),s=Math.sin(p.r),c=Math.cos(p.r),x=p.x+u*c+v*s,z=p.z-u*s+v*c;return[u,v,x,z,vxIn(x,z)?vxFloor(x,z,p.y-.1):landH(x,z)]}).filter(q=>p.y-q[4]>.15&&p.y-q[4]<24):[]};
function htLegsCol(p){for(const[, ,x,z,g]of htLegs(p)){const q=[colliders.circ,[x,z,.1,g-.2,p.y,1]];p.col.push(q);q[0].push(q[1])}}
{const o=pcFill;pcFill=function(p){o(p);if(!p.pn||!p.b||!p.o)return;const m=p.m||bdef(p.t);for(const[u,v,,,g]of htLegs(p)){const H=p.y-g+.25,G=new THREE.CylinderGeometry(.075,.09,H,9);G.translate(u,-H/2+.02,v);G.setAttribute("color",new THREE.BufferAttribute(new Float32Array(G.attributes.position.count*3).fill(.95),3));const e=new THREE.Mesh(G,bmat(BOLD(p.t)?m:"wood","t"));e.castShadow=e.receiveShadow=true;p.b.add(e)}}}
{const o=landFoot;landFoot=function(p,m,g){if(!p.pn)o(p,m,g)}}
{const o=grEarth;grEarth=function(p,B){return p.pn===1||o(p,B)}}
// where it goes while a height is chosen
{const o=bPlan;bPlan=function(){const P=o();if(HT.y!==null){if(BL.set||BL.cat==="land"||HT.s!==buildSel||BL.hg){HT.y=null;return P}P[0][4]=HT.y}return P};
 const c=bCheck;bCheck=function(){const w=c();return HT.y!==null&&/^Something is in the way/.test(w)?"":w};
 const b=bPlaceNow;bPlaceNow=function(){if(HT.y!==null&&!BL.set){const P=bPlan()[0];if(HT.y!==null&&!BL.rest)HT.nx=htFree(P[0],P[1],P[2],P[4],P[3])}const n=placed.length;b();HT.nx=0;if(HT.y!==null&&placed.length===n&&BL.bad)return}}
{const o=shAim;shAim=function(x,y){o(x,y);if(HT.y===null||BL.set||BL.cat==="land"||BL.hg)return;ray.setFromCamera({x:x/innerWidth*2-1,y:-(y/innerHeight)*2+1},camera);const q=ray.ray.origin,d=ray.ray.direction,t=(HT.y-q.y)/d.y;if(!(t>.5&&t<26))return;SH.hit=null;[BL.x,BL.z]=bsnap(buildSel,q.x+d.x*t,q.z+d.z*t);BL.fy=null;SH.hit={x:q.x+d.x*t,y:HT.y,z:q.z+d.z*t,p:null,d:t}}}
{const o=bHit;bHit=function(x,y){if(HT.y===null||!LAND.on||BL.set||BL.cat==="land")return o(x,y);ray.setFromCamera({x:x/innerWidth*2-1,y:-(y/innerHeight)*2+1},camera);const q=ray.ray.origin,d=ray.ray.direction,t=(HT.y-q.y)/d.y;return t>.5&&t<60?{x:q.x+d.x*t,y:HT.y,z:q.z+d.z*t}:o(x,y)}}
{const o=exitBuild;exitBuild=function(){htOff();o()};const s=shTip;shTip=function(){return HT.y!==null&&!BL.set&&BL.cat!=="land"?"<b>"+PIECES[buildSel].label+"</b> held at this height · ▼ all the way, or ⤓, to the ground":s()}}
// ---------- buttons, keys, controller ----------
setTimeout(()=>{const g=document.createElement("div");g.id="htB";g.innerHTML='<button data-h="1" aria-label="Raise">▲</button><small>Height</small><button data-h="-1" aria-label="Lower">▼</button><button data-h="0" aria-label="Back to the ground">⤓</button>';document.body.appendChild(g);g.addEventListener("pointerdown",e=>{const b=e.target.closest("button");if(!b)return;e.preventDefault();e.stopPropagation();const h=+b.dataset.h;if(!h){htOff();if(BL.sel){const p=BL.sel;BL.sel=ftMove(p,topAt(p.x,p.z,p.t,p.r,p));saveBuilds()}Snd.click();return}HT.d=h;HT.t=.34;htGo(h)});for(const t of["pointerup","pointercancel","pointerleave"])g.addEventListener(t,()=>HT.d=0);g.addEventListener("touchstart",e=>e.preventDefault(),{passive:false})},0);
{const o=buildTick;buildTick=function(dt){o(dt);const g=$("htB");if(g){const on=htCan();if(g._on!==on)g.classList.toggle("on",g._on=on);const f=HT.y!==null;if(g._f!==f)g.classList.toggle("set",g._f=f)}if(HT.d&&(HT.t-=dt)<0){HT.t=.09;htGo(HT.d)}}}
addEventListener("keydown",e=>{if(mode!=="build"||!htCan()||/INPUT|TEXTAREA/.test(e.target.tagName))return;const k=e.key==="PageUp"||e.key==="+"?1:e.key==="PageDown"||e.key==="-"?-1:0;if(k){e.preventDefault();htGo(k)}else if(e.key==="Home"){htOff();Snd.click()}},true);
addEventListener("wheel",e=>{if((e.shiftKey||e.altKey)&&mode==="build"&&htCan()){e.preventDefault();e.stopImmediatePropagation();const v=e.deltaY||e.deltaX;if(v)htGo(v<0?1:-1)}},{passive:false,capture:true});
{const o=shPad;shPad=function(B,hit,dt){if(!htCan())return o(B,hit,dt);
  // the left shoulder: alone = the piece before, held = the cross is height
  if(B[4]&&(B[12]||B[13])){HT.g=1;const k=B[12]?1:-1;if(HT.pk!==k){HT.pk=k;HT.pt=.34;htGo(k)}else if((HT.pt-=dt)<0){HT.pt=.09;htGo(k)}}else HT.pk=0;
  if(B[4])HT.p4=1;else if(HT.p4){HT.p4=0;if(!HT.g)shStep(-1);HT.g=0}const C=B.slice();C[4]=false;if(B[4])C[12]=C[13]=false;return o(C,i=>i===4||B[4]&&(i===12||i===13)?false:hit(i),dt)}}
