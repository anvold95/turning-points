// ======================= LIFT AND THROW =======================
// Pick anybody up over your head, carry them (slowly), put them down or throw them. Townspeople, the crowd, the thinkers and other players.
const LF={h:null,fly:[],down:[],t:0};
const lfPos=(o,x,y,z,r,tilt)=>{o.X=x;o.Y=y;o.Z=z;o.R=r;o.T=tilt};
function lfSet(o){const c=o.c;if(o.k===0){c.x=o.X;c.z=o.Z;c.g.rotation.order="YXZ";c.g.position.set(o.X,o.Y,o.Z);c.g.rotation.set(o.T,o.R,0)}else if(o.k===1){c.air=[o.X,o.Y,o.Z,o.R,o.T]}else if(o.k===3){c.g.rotation.order="YXZ";c.g.position.set(o.X,o.Y,o.Z);c.g.rotation.set(o.T,o.R,0);c.v=0}}
function liftDo(){if(LF.h){liftThrow(1);return}if(mode!=="walk"||performance.now()<LF.t)return;const t=handTarget(1);if(!t){flash("Nobody close enough to lift");return}const o={k:t.k,c:t.c,t:0,y0:floorAt(t.x,t.z),x0:t.x,z0:t.z};if(t.k===2){if(t.c.pose===2)return;mpSend({k:"lf",to:t.c.id})}
  if(t.k===0){const c=t.c;if(c.mate){c.mate.mate=null;c.mate.state="stand";c.mate.wait=2;c.mate=null}c.state="held";citAct(c,"angry");citSay(c,["Hey! Put me down!","What are you doing?!","I am not a sack of grain!"][c.i%3],"con",2.6);if(ERA.life){const m=lifeMem(c);m.wrong=1;lifeDeed("push",c);lifeOp(c,-.2);lifeSeen(c,-.04,7,"😯")}}
  if(t.k===3){const n=t.c;if(!n.home)n.home=[n.g.position.x,n.g.position.z,n.g.rotation.y];n.walk=null;play(n,"talk",.2);flash("“"+({socrates:"Ah. So this is what it is to be carried away by an argument.",euthyphro:"Unhand me! This is impious!",guard:"You are so arrested."}[n.id]||"Put me down, please.")+"”")}
  LF.h=o;Snd.thud();buzz(20);if(ERA.life)wayAdd("fist",1);handLabel()}
function liftThrow(hard){const o=LF.h;if(!o)return;LF.h=null;LF.t=performance.now()+350;const a=facing,v=hard?5.6:.9,vy=hard?4.3:.4;if(o.k===2)mpSend({k:"th",to:o.c.id,a:+a.toFixed(2),h:hard?1:0});else{Object.assign(o,{vx:Math.sin(a)*v,vz:Math.cos(a)*v,vy,hard,t:0});LF.fly.push(o)}
  if(hard){plAct("push",a);Snd.step();if(o.k===0)citSay(o.c,"Aaaaah!","con",1.6)}handLabel()}
function liftLand(o){const c=o.c,w=watAt(o.X,o.Z);if(w!==null){watSplash(o.X,w,o.Z,40,1.7,0,0);watRing(o.X,o.Z,1);watSnd(1)}else Snd.thud();
  if(!o.hard){o.T=0;lfSet(o);if(o.k===0){c.g.rotation.x=0;c.state="stand";c.wait=1}else if(o.k===1){c.air=null;lfAway(c,o)}else lfHome(c,o);return}
  o.t=0;o.y1=floorAt(o.X,o.Z);LF.down.push(o)}
function lfAway(p,o){p.x=o.X;p.z=o.Z;p.ox=p.oz=0;p.fy=null;p.r=o.R;p.away=1}
function lfHome(n,o){n.g.rotation.x=0;n.g.position.y=floorAt(o.X,o.Z);if(!n.home)return;if(Math.hypot(n.home[0]-o.X,n.home[1]-o.Z)>.4)n.walk={pts:[[n.home[0],n.home[1]]],i:0}}
function liftTick(dt){const o=LF.h;
  if(o){o.t+=dt;const gone=o.k===2&&!MP.all[o.c.id]||mode!=="walk";if(gone||o.k===2&&o.t>7){if(o.k===2)LF.h=null,handLabel();else liftThrow(0)}
    else{const u=Math.min(1,o.t/.35),e=u*u*(3-2*u),y=player.g.position.y,k=Math.sin(o.t*11)*.05,hx=Math.cos(facing)*.68,hz=-Math.sin(facing)*.68;if(o.k!==2){lfPos(o,o.x0+(st.px-hx-o.x0)*e,o.y0+(y+1.36-o.y0)*e+k,o.z0+(st.pz-hz-o.z0)*e,facing-Math.PI/2,0);o.R=facing+Math.PI/2;o.T=1.5*e+k;lfSet(o)}
      const c=player.c;_pd.set(0,1,0);for(const s of["Right","Left"]){const q=s==="Right"?-1:1,d=new THREE.Vector3(Math.cos(facing)*.22*q,1,-Math.sin(facing)*.22*q).normalize();plAim(c.getObjectByName(s+"Arm"),c.getObjectByName(s+"ForeArm"),d,e);plAim(c.getObjectByName(s+"ForeArm"),c.getObjectByName(s+"Hand"),new THREE.Vector3(0,1,0),e)}}}
  for(let i=LF.fly.length-1;i>=0;i--){const f=LF.fly[i];f.t+=dt;f.vy-=12*dt;let nx=f.X+f.vx*dt,nz=f.Z+f.vz*dt;if(solAt(nx,nz,.2)||colliders.box.some(b=>nx>b[0]&&nx<b[1]&&nz>b[2]&&nz<b[3])){f.vx*=-.25;f.vz*=-.25;nx=f.X;nz=f.Z}f.X=nx;f.Z=nz;f.Y+=f.vy*dt;if(f.hard)f.R+=dt*5;
    if(f.hard)for(const c of CITS)if(c!==f.c&&c.state!=="down"&&c.state!=="held"&&Math.hypot(c.x-f.X,c.z-f.Z)<.6&&f.Y<floorAt(f.X,f.Z)+1.1&&!f.hit){f.hit=1;citKnock(c,Math.atan2(f.vx,f.vz),4.5,true);citSay(c,"Oof!","con",1.5);Snd.thud()}
    const g=floorAt(f.X,f.Z);if(!f.hard)f.T*=1-Math.min(1,dt*7);if(f.Y<=g+(f.hard?.12:0)&&f.vy<0){f.Y=g+(f.hard?.12:0);LF.fly.splice(i,1);liftLand(f)}else lfSet(f)}
  // they lie there for a moment, get up, and go back to what they were doing
  for(let i=LF.down.length-1;i>=0;i--){const f=LF.down[i];f.t+=dt;const u=Math.max(0,Math.min(1,(f.t-1.7)/.8)),e=u*u*(3-2*u);f.vx*=1-Math.min(1,dt*6);f.vz*=1-Math.min(1,dt*6);const q=solPush(f.X+f.vx*dt,f.Z+f.vz*dt,.22);f.X=q[0];f.Z=q[1];f.T=1.5*(1-e);f.Y=f.y1+.12*(1-e);lfSet(f);if(u>=1){LF.down.splice(i,1);const c=f.c;if(f.k===0){c.g.rotation.x=0;c.state="stand";c.wait=.6;citSay(c,["My back!","I felt like Icarus.","Do that again and I call the guard."][c.i%3],"con",2.4)}else if(f.k===1){c.air=null;lfAway(c,f)}else lfHome(c,f)}}
  // you yourself are being carried or thrown
  const M=MP;if(M.held){const a=M.all[M.held];M.ht0=(M.ht0||0)+dt;if(!a||M.ht0>7||JMP.v>0){M.held=null;JMP.y=1.2;JMP.v=1.5;M.safe=performance.now()+2500}else{const s=Math.cos(a.r)*.68,c=-Math.sin(a.r)*.68;st.px=a.x-s;st.pz=a.z-c;JMP.y=1.36;JMP.v=0;facing=a.r+Math.PI/2;player.g.position.set(st.px,floorAt(a.x,a.z)+1.36+a.j+Math.sin(T*11)*.05,st.pz);player.g.rotation.y=facing;M.lie=1.5}}
  else if(M.air){const q=collide(st.px+M.ax*dt,st.pz+M.az*dt,.3);st.px=q[0];st.pz=q[1];if(JMP.y<=0&&JMP.v===0){M.air=0;M.lieT=1.1;Snd.thud();buzz(50);const w=watAt(st.px,st.pz);if(w!==null)watSplash(st.px,w,st.pz,40,1.6,0,0)}}
  else if(M.lieT>0)M.lieT-=dt;else M.lie=Math.max(0,(M.lie||0)-dt*4);if(player&&(M.lie||player.g.rotation.x)){player.g.rotation.order="YXZ";player.g.rotation.x=M.lie||0}}
function handLabel(){const h=$("hitB"),p=$("pushB"),l=$("liftB");if(!h)return;const c=!!LF.h;document.body.classList.toggle('carry',c);h.style.display=c?"none":"";p.textContent=c?"⬇️":"✋";p.setAttribute("aria-label",c?"Put down":"Push");l.textContent=c?"🚀":"🙌";l.setAttribute("aria-label",c?"Throw":"Lift");l.classList.toggle("thr",c)}
