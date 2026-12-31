// ======================= CITIZENS =======================
// A living square: rigged Meshy figures (same skeleton, shared clips) who walk between places, stop to chat,
// greet you, and gossip in speech bubbles. What you overhear is the "listen" layer of the game.
// Era config:  citizens:{models:[...], n:12, hues:[...], spots:[[x,z],...] (optional), greet:[...], gossip:[[text,opinion],...]}
// Each citizen carries an opinion in [-1,1] (used by the crowd / trial systems).
const CITS=[];let CITCFG=null,citBubT=0,citGreetT=0;
(function(){const css=document.createElement("style");css.textContent=`
.cbub{position:fixed;left:0;top:0;z-index:5;max-width:210px;padding:7px 11px;border-radius:14px;background:#fffaf0f2;color:#2a1d16;font:14px/1.3 Georgia,serif;box-shadow:0 4px 14px #0005;pointer-events:none;opacity:0;transition:opacity .35s;transform:translate(-50%,-100%);text-align:center}
.cbub:after{content:"";position:absolute;left:50%;bottom:-7px;margin-left:-7px;border:7px solid transparent;border-top-color:#fffaf0f2;border-bottom:0}
.cbub.on{opacity:1}.cbub.emo{font-size:26px;padding:4px 9px;background:#fffaf0}.cbub.pro{border-bottom:3px solid #7fae5a}.cbub.con{border-bottom:3px solid #c8643c}`;document.head.appendChild(css)})();
// c.want is what the person is doing; citPlay is what the legs show. A body that has to turn a long way takes steps to do it
const CITV=.78;   // ground covered per second by the walk as animated
function citPlay(c,name,fade){if(c.cur===name)return;const n=c.acts[name]||c.acts.idle||c.acts.walk;if(!n)return;n.reset().play();const o=c.acts[c.cur];if(o&&o!==n)o.crossFadeTo(n,fade==null?0.3:fade,false);c.cur=name}
function citAct(c,name,fade){c.want=name;if(name==="walk"||!c.step)citPlay(c,name,fade)}
function citLegs(c,dt){const w=c.acts.walk,k=c.o?c.o.scale.x/(c.k0||c.o.scale.x):1;if(!c.moved)c.v=Math.max(0,(c.v||0)-dt*6);const mv=c.moved;c.moved=false;
  const av=Math.abs(c.av||0);if(!mv&&c.want!=="walk"){if(!c.step&&av>1.5)c.step=.3;else if(c.step&&(c.step-=dt)<=0)c.step=av>.7?.12:0;citPlay(c,c.step?"walk":c.want||"idle",.18)}else c.step=0;
  if(w&&c.cur==="walk")w.timeScale=mv?Math.max(.45,(c.v||0)/CITV):.95;if(!c.faced)c.av=0;c.faced=false}
// one step towards a point: turn first, then gather speed; returns how far to move
function citGo(c,x,z,dt,top){const d=citFace(c,x,z,dt,7),want=top*Math.max(0,Math.cos(d));c.v=(c.v||0)+(want-(c.v||0))*Math.min(1,dt*4);c.moved=true;return c.v*dt}
function citSay(c,text,cls,sec){if(!c.bub){c.bub=document.createElement("div");c.bub.className="cbub";document.body.appendChild(c.bub)}c.bub.textContent=text;c.bub.className="cbub on "+(cls||"");c.bubT=sec||4.5}
function citNpc(x,z,r){for(const id in NPC){const p=NPC[id].g.position;if(NPC[id].g.visible!==false&&Math.hypot(p.x-x,p.z-z)<r)return true}return false}
function citTarget(c){const S=CITCFG.spots;for(let k=0;k<10;k++){const s=S[Math.floor(Math.random()*S.length)];if(s===c.spot)continue;const a=Math.random()*6.28,r=rnd(0.6,1.8),x=s[0]+Math.cos(a)*r,z=s[1]+Math.sin(a)*r;if(blocked(x,z)||citNpc(x,z,1.4))continue;c.spot=s;c.tx=x;c.tz=z;c.state="walk";c.stuck=0;return}c.wait=rnd(1,3)}
function spawnCitizens(){const C=ERA.citizens;if(!C||!THREE.SkeletonUtils)return;CITCFG=C;
  // what happened in earlier eras is still talked about here
  if(C.echo&&PROFILE.flags&&!C.echoed){C.echoed=1;for(const k in C.echo){const f=PROFILE.flags[k];if(f)C.gossip.unshift([C.echo[k][f.good?0:1],0])}}
  Promise.all(C.models.map(m=>getModel(m).then(g=>{g.dyn=m.replace(/^cit_/,'');return g}).catch(e=>null))).then(gl=>{gl=gl.filter(Boolean);if(!gl.length)return;const hues=C.hues||[0,35,-25,150,80];// no spots given: people gather where things happen (other figures, posters, activities) and around the middle
    if(!C.spots){C.spots=[[6,0],[-6,0],[0,6],[0,-6],[0,0]];(ERA.npcs||[]).forEach(n=>{if(!n.hidden)C.spots.push([n.x,n.z])});(ERA.claims||[]).forEach(n=>C.spots.push([n.x,n.z]));(ERA.activities||[]).forEach(n=>C.spots.push([n.x,n.z]))}
    C.spots=C.spots.filter(p=>{for(let k=0;k<8;k++)if(!blocked(p[0]+Math.cos(k*0.785)*1.5,p[1]+Math.sin(k*0.785)*1.5))return true;return false});if(!C.spots.length)return;
    for(let i=0;i<C.n;i++){const g=gl[i%gl.length],o=THREE.SkeletonUtils.clone(g.scene),hue=hues[Math.floor(i/gl.length)%hues.length];
      o.traverse(m=>{if(!m.isMesh)return;m.castShadow=true;m.frustumCulled=false;m.material=m.material.clone();m.material.metalness=0;m.material.roughness=0.8});dyeOne(o,dyNext(g.dyn),{hair:g.konig?0:1,reg:g.dyn});
      const holder=new THREE.Group();o.scale.multiplyScalar((C.scale||1)*rnd(0.9,1.1));holder.add(o);scene.add(holder);contact(holder,0.8);
      const mixer=new THREE.AnimationMixer(o),acts={};g.animations.forEach(k=>acts[k.name]=mixer.clipAction(k));
      const s=C.spots[i%C.spots.length];let a=Math.random()*6.28,r=rnd(0.5,2.2);for(let k=0;k<10&&(blocked(s[0]+Math.cos(a)*r,s[1]+Math.sin(a)*r)||citNpc(s[0]+Math.cos(a)*r,s[1]+Math.sin(a)*r,1.3));k++){a=Math.random()*6.28;r=rnd(1.3,2.4)}
      const c={i,g:holder,o,mixer,acts,cur:null,x:s[0]+Math.cos(a)*r,z:s[1]+Math.sin(a)*r,spot:s,tx:0,tz:0,state:"stand",wait:rnd(0.5,6),spd:rnd(0.85,1.25),op:rnd(-1,1),mate:null,chatT:0,greetT:0,bub:null,bubT:0,stuck:0,fin:"cit_"+g.dyn,head:o.getObjectByName("Head")};
      if(acts.walk)acts.walk.timeScale=c.spd;holder.position.set(c.x,floorAt(c.x,c.z),c.z);holder.rotation.y=Math.random()*6.28;citAct(c,"idle",0);mixer.update(Math.random()*3);CITS.push(c)}
  }).catch(e=>console.warn("citizens",e))}
function citFace(c,x,z,dt,rate){const want=Math.atan2(x-c.x,z-c.z);let d=want-c.g.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));const lim=c.moved?4.2:3.4,w=Math.max(-lim,Math.min(lim,d*(rate||5)));c.av=(c.av||0)+(w-(c.av||0))*Math.min(1,dt*10);c.g.rotation.y+=Math.abs(d)<.02?0:c.av*dt;c.faced=true;return d}
const _cv=new THREE.Vector3();
function citizenTick(dt){if(!CITS.length)return;citBubT-=dt;citGreetT-=dt;const walking=mode==="walk";
  for(const c of CITS){const dp=Math.hypot(c.x-st.px,c.z-st.pz);c.greetT-=dt;
    // --- you walk up to someone: they stop, turn and greet you ---
    if(c.state!=="down"&&walking&&dp<2.4+(typeof lifeNotice==="function"?lifeNotice()*0.035:0)&&c.state!=="greet"&&c.state!=="chat"&&c.greetT<=0&&citGreetT<=0&&!(typeof lifeSneak==="function"&&lifeSneak(c))){c.prev=c.state==="chat"?"stand":c.state;c.state="greet";c.gT=3;c.greetT=22;citGreetT=3;if(c.mate){c.mate.mate=null;c.mate.state="stand";c.mate.wait=rnd(1,3);c.mate=null}
      const met=st.met=st.met||{},g=CITCFG.greet[Math.floor(Math.random()*CITCFG.greet.length)],pick=a=>a[Math.floor(Math.random()*a.length)];let line=g;
      if(c.name){if(c.used&&c.op>0.25)line=pick(CITCFG.again||["I keep turning over what you said.","You again! I told my neighbours what you asked me.","I haven’t stopped thinking since we spoke."]);
        else if(c.op<-0.9&&met[c.i]>1)line=pick(["I haven’t changed my mind.","Not you again.","Save your breath."]);
        else if(!met[c.i])line="I’m "+c.name+". "+g;else line=pick(["Back again?","Ah, it’s you.",g])}
      {const m=(st.cit||{})[c.i]||{};if(m.hit&&!m.sorry)line="Stay away from me!";else if(m.wrong&&!m.sorry)line="I’m watching you.";else if(m.gift&&met[c.i])line=pick(["My friend!","Good to see you again.","Sit with me again sometime."]);else if(!met[c.i]&&PROFILE.deeds&&PROFILE.deeds.hit>1&&c.i%3===0)line="They say you settle arguments with your fists."}if(typeof lifeNotice==="function"&&c.name){const f=lifeNotice(),sd=lifeStanding();if(f>=40&&sd>0.25&&!(st.cit&&st.cit[c.i]&&st.cit[c.i].wrong))line=pick(["It’s you! They talk of nothing else.","You’re the one who argues! Come, tell me I’m wrong.","Everyone says to hear you out."]);else if(f>=40&&sd<-0.25){line=pick(["It’s that one. Hold on to your purse.","Keep your distance.","We know about you."]);c.back=1}else if(lifeHooded())line=pick(["Who’s under that hood?","…Do I know you?"])}
      met[c.i]=(met[c.i]||0)+1;citSay(c,line,c.used&&c.op>0.25?"pro":"",3);citAct(c,"talk")}
    if(c.state==="down"){citAct(c,"idle")}
    else if(c.state==="greet"){citFace(c,st.px,st.pz,dt,6);c.gT-=dt;if(c.gT<1.2)citAct(c,"idle");if(c.back&&c.gT<1.6){c.back=0;c.state="stand";c.wait=0;const a=Math.atan2(c.x-st.px,c.z-st.pz),tx=c.x+Math.sin(a)*4,tz=c.z+Math.cos(a)*4;if(!blocked(tx,tz)){c.tx=tx;c.tz=tz;c.state="walk";c.stuck=0}}else if(c.gT<=0||dp>4+(typeof lifeNotice==="function"?lifeNotice()*0.035:0)){c.state=c.prev==="walk"?"walk":"stand";c.wait=rnd(1,4)}}
    else if(c.state==="walk"){const dx=c.tx-c.x,dz=c.tz-c.z,d=Math.hypot(dx,dz);
      if(d<0.25){c.state="stand";c.wait=rnd(4,13);citAct(c,"idle")}
      else{const q=citSteer(c,dx/d,dz/d)||[dx/d,dz/d],s=citGo(c,c.x+q[0]*3,c.z+q[1]*3,dt,Math.min(1.75,c.spd*1.05)),nx=c.x+q[0]*s,nz=c.z+q[1]*s;let stop=blocked(nx,nz)||trfStop(nx+q[0]*.7,nz+q[1]*.7,c.x,c.z)||Math.hypot(nx-st.px,nz-st.pz)<0.75||(citNpc(nx,nz,0.9)&&!citNpc(c.x,c.z,0.9));
        if(!stop)for(const o of CITS)if(o!==c&&Math.hypot(o.x-nx,o.z-nz)<0.65&&(o.x-c.x)*dx+(o.z-c.z)*dz>0){stop=true;break}
        if(stop){c.moved=false;c.v=0;c.stuck+=dt;citAct(c,"idle");if(c.stuck>1.2){c.stuck=0;if(Math.random()<0.5)citTarget(c);else{const a=Math.atan2(dx,dz)+(Math.random()<0.5?1:-1)*1.2;const sx=c.x+Math.sin(a)*1.4,sz=c.z+Math.cos(a)*1.4;if(!blocked(sx,sz)){c.x+=Math.sin(a)*s;c.z+=Math.cos(a)*s}}}}
        else{c.stuck=0;c.x=nx;c.z=nz;citAct(c,"walk",0.25)}}}
    else if(c.state==="watch"){const t=typeof swT!=="undefined"&&swT;if(!t||mode!=="sway"){c.state="stand";c.wait=rnd(2,5);citAct(c,"idle")}
      else{const dx=c.tx-c.x,dz=c.tz-c.z,d=Math.hypot(dx,dz);if(d>0.3&&c.wT>0){c.wT-=dt;const s=citGo(c,c.tx,c.tz,dt,Math.min(1.75,c.spd*1.3)),nx=c.x+dx/d*s,nz=c.z+dz/d*s;if(blocked(nx,nz))c.wT=0;else{c.x=nx;c.z=nz;citAct(c,"walk",0.25)}}
        else{citFace(c,t.x,t.z,dt,5);if(c.cur==="walk")citAct(c,"idle")}}}
    else if(c.state==="stand"){c.wait-=dt;
      if(!c.mate&&c.wait>3)for(const o of CITS)if(o!==c&&o.state==="stand"&&!o.mate&&o.wait>3&&Math.hypot(o.x-c.x,o.z-c.z)<2.6){c.mate=o;o.mate=c;c.state=o.state="chat";c.chatT=0;o.chatT=rnd(2,4);c.wait=o.wait=rnd(8,18);break}
      if(c.wait<=0)citTarget(c)}
    else if(c.state==="chat"){const m=c.mate;if(!m||m.state!=="chat"){c.mate=null;c.state="stand";c.wait=rnd(1,3)}
      else{citFace(c,m.x,m.z,dt,4);c.wait-=dt;c.chatT-=dt;
        if(c.chatT<=0){c.chatT=rnd(5,8);m.chatT=Math.max(m.chatT,rnd(2.5,4));citAct(c,"talk");citAct(m,"idle");
          if(dp<11&&citBubT<=0&&walking){const pool=CITCFG.gossip.filter(l=>l[1]===0||(l[1]>0)===(c.op>0)),l=CITCFG.hot>0?(CITCFG.hot--,CITCFG.gossip[0]):pool[Math.floor(Math.random()*pool.length)];if(l){citSay(c,l[0],l[1]>0?"pro":l[1]<0?"con":"",5);citBubT=rnd(5,9);(st.heard=st.heard||{})[l[0]]=1;if(Object.keys(st.heard).length<=2)updateGoal()}}}
        if(c.wait<=0){m.mate=null;m.state="stand";m.wait=rnd(1,4);citAct(m,"idle");c.mate=null;citTarget(c)}}}
    c.g.position.set(c.x,floorAt(c.x,c.z),c.z);if(c.head)headOff(c,c.head);citLegs(c,dt);c.md=(c.md||0)+dt;c.mk=((c.mk||0)+1)%(dp<36?1:dp<60?2:4);if(!c.mk&&dp<110){c.mixer.update(c.md);c.md=0};
    // a head that follows you when you pass
    if(c.head&&dp<45){let d=0;if(dp<5+(typeof lifeNotice==="function"?lifeNotice()*0.06:0)&&c.state!=="chat"&&c.state!=="down"&&!(typeof lifeSneak==="function"&&dp>1&&lifeSneak(c))){d=Math.atan2(st.px-c.x,st.pz-c.z)-c.g.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d))}headOn(c,c.head,d,dt)}
    if(c.bub){c.bubT-=dt;if(c.bubT<=0||!(walking||mode==="sway"))c.bub.classList.remove("on");
      if(c.bub.classList.contains("on")){_cv.set(c.x,c.g.position.y+1.62,c.z).project(camera);if(_cv.z>1||dp>16||Math.abs(_cv.x)>1.15)c.bub.classList.remove("on");else c.bub.style.transform=`translate(${bubX(_cv.x,c.bub)}px,${((1-_cv.y)/2*innerHeight).toFixed(0)}px) translate(-50%,-100%)`}}}}
