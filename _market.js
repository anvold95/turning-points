// ---- the market: citizens who keep a stall stand behind it, call out their wares and sell you what is on the table ----
// Every stall() records itself in STALLS. Once the citizens have spawned, the nearest ones are given a stall (about one in three),
// walk to the back of it and stay there. Their goods are the era's life.goods that are not drinks, one kind per stall.
const MK={done:false,t:0,callT:4,sellers:[]};
function marketAssign(){MK.done=true;const L=ERA.life;if(!L||!L.goods||!STALLS.length)return;
  const goods=L.goods.filter(g=>g[2]==="").sort((a,b)=>/fig|fruit|olive|date|orange|apple/i.test(b[0])-/fig|fruit|olive|date|orange|apple/i.test(a[0]));if(!goods.length)return;const n=Math.min(STALLS.length,Math.max(1,Math.floor(CITS.length/3)));const free=CITS.slice();
  STALLS.slice(0,n).forEach((s,k)=>{const [x,z,r]=s,bx=x-Math.sin(r)*1.25,bz=z-Math.cos(r)*1.25;let best=null,bd=1e9;
    for(const c of free){const d=Math.hypot(c.x-bx,c.z-bz);if(d<bd){bd=d;best=c}}if(!best)return;free.splice(free.indexOf(best),1);
    best.sell={x:bx,z:bz,r,g:goods[k%goods.length]};if(best.mate){best.mate.mate=null;best.mate.state="stand";best.mate=null}
    // a seller starts at the stall, not across the square
    best.x=bx;best.z=bz;best.g.position.set(bx,floorAt(bx,bz),bz);best.g.rotation.y=r;best.state="sell";citAct(best,"idle",0);MK.sellers.push(best)})}
function marketCall(c){const g=c.sell.g[0],L=ERA.life,p=c.sell.g[1]+" "+(L.coin||"coins");
  const lines=(L.calls||["Come and see! "+g[0].toUpperCase()+g.slice(1)+"!",g[0].toUpperCase()+g.slice(1)+", only "+p+"!","You there! You look like you need "+g+".","Best in the city. Ask anyone."]);
  return lines[Math.floor(Math.random()*lines.length)]}
function marketTick(dt){if(!CITS.length)return;if(!MK.done){if(!MK.t)MK.t=performance.now();if(performance.now()-MK.t>1200)marketAssign();return}
  for(const c of MK.sellers){const S=c.sell;if(c.state==="down"||c.state==="greet"||c.state==="watch")continue;
    if(c.mate){c.mate.mate=null;c.mate.state="stand";c.mate.wait=rnd(1,3);c.mate=null}
    const d=Math.hypot(c.x-S.x,c.z-S.z);
    if(d>0.35){if(c.state!=="walk"||Math.hypot(c.tx-S.x,c.tz-S.z)>0.1){c.tx=S.x;c.tz=S.z;c.state="walk";citAct(c,"walk")}}
    else if(c.state!=="sell"){c.state="sell";citAct(c,"idle")}
    if(c.state==="sell"){let a=S.r-c.g.rotation.y;a=Math.atan2(Math.sin(a),Math.cos(a));c.g.rotation.y+=a*Math.min(1,dt*3)}}
  if(mode!=="walk")return;MK.callT-=dt;if(MK.callT>0)return;MK.callT=rnd(5,9);
  const near=MK.sellers.filter(c=>c.state==="sell"&&Math.hypot(c.x-st.px,c.z-st.pz)<9);if(!near.length)return;
  const c=near[Math.floor(Math.random()*near.length)];citSay(c,marketCall(c),"",3.2);citAct(c,"talk");setTimeout(()=>{if(c.state==="sell")citAct(c,"idle")},1800)}
