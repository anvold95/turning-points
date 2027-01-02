s=open('engine.js').read()
def R2(a,b):
  global s
  assert s.count(a)==1,a[:70]
  s=s.replace(a,b)
R2('t.encoding=THREE.sRGBEncoding;t.wrapS=t.wrapT=THREE.RepeatWrapping;if(rep)t.repeat.set(rep[0],rep[1]);t.anisotropy=4;return t}','t.encoding=THREE.sRGBEncoding;t.wrapS=t.wrapT=THREE.RepeatWrapping;if(rep)t.repeat.set(rep[0],rep[1]);t.anisotropy=8;t.userData.cv=c;return t}')
i=s.index('function tree(x,z,s){');j=s.index('function cypress(');k=s.index('\n',j)
s=s[:i]+'function tree(x,z,s){return organicTree(x,z,s)}\nfunction cypress(x,z,h){return organicCypress(x,z,h)}'+s[k:]
W=open('_world.js').read()+'\n'+open('_hansa.js').read()+'\n'+open('_car.js').read()
R2('ERA.build({scene,M,mat,tex,rnd,mesh,rbox,uvScale,stoa,house,stall,stripe,tree,cypress,fire,fires,ampG,colliders,addBox,floors,glowTex,softTex,floorAt,placeModel});',
   W+'\nERA.build({scene,M,mat,tex,rnd,mesh,rbox,uvScale,stoa,house,stall,stripe,tree,cypress,fire,fires,ampG,colliders,addBox,floors,glowTex,softTex,floorAt,placeModel,bldg,B,bbox,bflush,lamp,bareTree,organicTree,leafBlobs,plaster,ashlar,shingles,brick,GLASS,GLASS_LIT,IRON,RAIL,prism,lathe,ctex,cvs,fbm,LAMPGLOW,CLAY,smat,carModel});\n'
   'bflush();if(ERA.hills!==false)hills(ERA.hills||0x8a9a62,ERA.hillsFrom);try{grassField()}catch(e){console.warn("grass",e)}try{leafPass()}catch(e){console.warn("leaf",e)}surfacePass();')
POST=open('_post.js').read()
R2('const comp={render(){R.render(scene,camera)},setSize(){},setPixelRatio(){}};',POST)
R2('function resize(){const w=innerWidth,h=innerHeight;R.setPixelRatio(DPR);R.setSize(w,h,false);','function resize(){const w=innerWidth,h=innerHeight;R.setPixelRatio(DPR);R.setSize(w,h,false);comp.setPixelRatio(DPR);comp.setSize(w,h);')
R2('if(ERA.tick)ERA.tick(dt,T);','if(ERA.tick)ERA.tick(dt,T);worldTick(T);PPOS.value.set(st.px,0,st.pz);if(player)contact(player.g,0.9);for(const id in NPC)contact(NPC[id].g,0.9);')
R2('if(useComp)comp.render();else R.render(scene,camera);','fxDraw();if(useComp)comp.render();else{R.toneMapping=THREE.ACESFilmicToneMapping;R.render(scene,camera)}')
open('engine.js','w').write(s);print('world ok')
s=open('engine.js').read()
i=s.index('function house(x,z,w,d,h,rot){');j=s.index('colliders.circ.push([x,z,Math.max(w,d)*0.55])}',i)+len('colliders.circ.push([x,z,Math.max(w,d)*0.55])}')
s=s[:i]+'function house(x,z,w,d,h,rot){bldg({x,z,rot,w:w+1.5,d:d+1,floors:h>3.7?2:1,style:"greek",col:[0xe8dcc4,0xdcc8a8,0xe4d2b2,0xd6c3a0][Math.floor(Math.random()*4)],sides:false})}'+s[j:]
a='const cg=new THREE.CylinderGeometry(0.42,0.5,h,20,1),capG=new THREE.CylinderGeometry(0.66,0.46,0.32,20)'
assert s.count(a)==1
s=s.replace(a,'const cg=lathe([[0.5,0],[0.5,h*0.25],[0.47,h*0.6],[0.42,h],[0,h]],24).translate(0,-h/2,0),capG=lathe([[0.4,-0.16],[0.44,-0.1],[0.62,0.04],[0.66,0.16],[0,0.16]],24)')
open('engine.js','w').write(s);print('house ok')
s=open('engine.js').read()
def R3(a,b):
  global s
  assert s.count(a)==1,a[:70]
  s=s.replace(a,b)
R3('moonL.shadow.bias=-0.0006;moonL.shadow.normalBias=0.04;','moonL.shadow.bias=-0.0011;moonL.shadow.normalBias=0.05;moonL.shadow.radius=2;')
i=s.index('const dust=new THREE.Points(');j=s.index(';',s.index('scene.add(dust)',i))
s=s[:j+1]+'dust.material.map=cloudTex;dust.material.transparent=true;dust.material.depthWrite=false;dust.material.size=ERA.snow?0.14:0.07;dust.material.needsUpdate=true;if(!ERA.snow)dust.visible=false;'+s[j+1:]
open('engine.js','w').write(s);print('fx ok')
s=open('engine.js').read()
assert s.count('new THREE.PerspectiveCamera(55,1,0.08,900)')==1
s=s.replace('new THREE.PerspectiveCamera(55,1,0.08,900)','new THREE.PerspectiveCamera(55,1,0.22,800)')
open('engine.js','w').write(s);print('cam ok')

s=open('engine.js').read()
a='bflush();if(ERA.hills!==false)'
assert s.count(a)==1
s=s.replace(a,open('_sky.js').read()+'\n'+a)
a='surfacePass();'
assert s.count(a)==1
s=s.replace(a,'surfacePass();try{pomPass()}catch(e){console.warn("pom",e)}')
open('engine.js','w').write(s);print('sky ok')

s=open('engine.js').read()
i=s.index('function stoa(o){');j=s.index('// little houses all around',i)
s=s[:i]+s[j:]
a='\nERA.build({scene,'
assert s.count(a)==1
s=s.replace(a,'\n'+open('_doric.js').read()+a)
open('engine.js','w').write(s);print('doric ok')

s=open('engine.js').read()
a='a.textContent="Talk to "+({socrates:"Socrates",euthyphro:"Euthyphro",guard:"the guard",woman:"the water-carrier"})[nearNpc.id];'
assert s.count(a)==1
s=s.replace(a,'a.textContent="Talk to "+((ERA.names&&ERA.names[nearNpc.id])||({socrates:"Socrates",euthyphro:"Euthyphro",guard:"the guard",woman:"the water-carrier"})[nearNpc.id]||"them");')
open('engine.js','w').write(s);print('talk ok')

s=open('engine.js').read()
a='const MODELCACHE={};function getModel(n){return MODELCACHE[n]||(MODELCACHE[n]=loadModel(n).then(calmIdle))}'
assert s.count(a)==1
s=s.replace(a,a+'\n'+open('_crowd.js').read())
assert s.count('loadCustoms();')>=1
s=s.replace('loadCustoms();','loadCustoms();try{spawnCrowd()}catch(e){console.warn(e)}',1)
s=s.replace('worldTick(T);PPOS.value.set(st.px,0,st.pz);','worldTick(T);PPOS.value.set(st.px,0,st.pz);crowdTick(dt);',1)
open('engine.js','w').write(s);print('crowd ok')

s=open('engine.js').read()
a='function show(id){\n  const n=NODES[id];cur=n;curId=id;'
assert s.count(a)==1
s=s.replace(a,open('_duel.js').read()+'\n'+a+'\n  if(n.duel&&ERA.duels&&ERA.duels[n.duel]){startDuel(ERA.duels[n.duel],()=>show(n.win),()=>show(n.lose));return}')
open('engine.js','w').write(s);print('duel ok')

s=open('engine.js').read()
a='function show(id){'
assert s.count(a)==1
s=s.replace(a,open('_claims.js').read()+'\n'+a)
s=s.replace('loadCustoms();try{spawnCrowd()}catch(e){console.warn(e)}','loadCustoms();try{spawnCrowd()}catch(e){console.warn(e)}try{spawnClaims()}catch(e){console.warn("claims",e)}',1)
s=s.replace('crowdTick(dt);','crowdTick(dt);claimTick(T);',1)
a='a.classList.remove("hidden")}else a.classList.add("hidden");'
assert s.count(a)==1
s=s.replace(a,'a.classList.remove("hidden")}else if(nearClaim){a.textContent="Challenge: “"+nearClaim.c.label+"”";a.classList.remove("hidden")}else a.classList.add("hidden");')
a='$("act").onclick=()=>{if(nearNpc)startTalk(nearNpc)};'
assert s.count(a)==1
s=s.replace(a,'$("act").onclick=()=>{if(nearNpc)startTalk(nearNpc);else if(nearClaim)challengeClaim(nearClaim)};')
a='$("endV").querySelector("ol").innerHTML=ERA.endItems.map('
assert s.count(a)==1
s=s.replace(a,'$("endV").querySelector("ol").innerHTML=(ERA.claims?[["Claims you exposed",Object.keys(st.claimsDone||{}).length+" of "+ERA.claims.length+(Object.keys(st.claimsDone||{}).length<ERA.claims.length?". There are still claims out there; keep exploring before you travel on.":". You questioned everything.")]]:[]).concat(typeof dramaEndItems==="function"?dramaEndItems():ERA.endItems).map(')
open('engine.js','w').write(s);print('claims ok')

s=open('engine.js').read()
s=open('_side.js').read()+s
a='function startNode(id){return ERA.startNode(id,st,NPC)}'
assert s.count(a)==1
s=s.replace(a,'function startNode(id){const sd=(ERA.side||[]).find(x=>x.id===id);if(sd)return (st.followers||[]).includes(id)?sd.after:sd.start;return ERA.startNode(id,st,NPC)}')
a='const w=swapModel(id,g);if(w){'
assert s.count(a)==1
s=s.replace(a,'const w=swapModel(id,g);if(w&&c.hue)w.traverse(m=>{if(m.isMesh&&m.material&&m.material.map){m.material=m.material.clone();m.material.map=redye(m.material.map,c.hue,1)}});if(w){')
open('engine.js','w').write(s);print('side ok')

s=open('engine.js').read()
a='function show(id){'
assert s.count(a)==1
s=s.replace(a,open('_activity.js').read()+'\n'+a)
s=s.replace('try{spawnClaims()}catch(e){console.warn("claims",e)}','try{spawnClaims()}catch(e){console.warn("claims",e)}try{spawnActivities()}catch(e){console.warn("acts",e)}',1)
s=s.replace('claimTick(T);','claimTick(T);activityTick(T);',1)
a='}else if(nearClaim){a.textContent="Challenge: “"+nearClaim.c.label+"”";a.classList.remove("hidden")}else a.classList.add("hidden");'
assert s.count(a)==1
s=s.replace(a,'}else if(nearClaim){a.textContent="Challenge: “"+nearClaim.c.label+"”";a.classList.remove("hidden")}else if(nearAct){a.textContent=nearAct.a.label;a.classList.remove("hidden")}else if(US&&US.k==="swing"){a.textContent="🎠 Push";a.classList.remove("hidden")}else if(nearIt){a.textContent=nearIt.l||"🎒 Pick it up";a.classList.remove("hidden")}else if(nearIn){a.textContent=nearIn.l;a.classList.remove("hidden")}else if(nearPc){a.textContent=pcWord(nearPc);a.classList.remove("hidden")}else a.classList.add("hidden");')
a='else if(nearClaim)challengeClaim(nearClaim)};'
assert s.count(a)==1
s=s.replace(a,'else if(nearClaim)challengeClaim(nearClaim);else if(nearAct)startActivity(nearAct);else if(nearIt)bagTake(nearIt);else if(nearIn)inAct(nearIn);else if(!usePush()&&nearPc)pieceUse(nearPc)};')
open('engine.js','w').write(s);print('acts ok')

s=open('engine.js').read()
# insight also counts in the profile, shown in the top bar
s=s.replace('st.insight=(st.insight||0)+1;save();','st.insight=(st.insight||0)+1;PROFILE.insight=(PROFILE.insight||0)+1;save();updInsight();',1)
s=s.replace('st.insight=(st.insight||0)+2;save();','st.insight=(st.insight||0)+2;PROFILE.insight=(PROFILE.insight||0)+2;save();updInsight();',1)
s=s.replace('const CLAIMS=[];let nearClaim=null;','const CLAIMS=[];let nearClaim=null;function updInsight(){let e=$("insightN");if(!e){e=document.createElement("span");e.id="insightN";e.style.cssText="color:#e9c070;margin-left:8px";$("top").querySelector(".where").appendChild(e)}e.textContent="✦ "+(PROFILE.insight||0)}',1)
s=s.replace('try{spawnClaims()}catch(e){console.warn("claims",e)}','try{spawnClaims();updInsight()}catch(e){console.warn("claims",e)}',1)
open('engine.js','w').write(s);print('unlock ok')

s=open('engine.js').read()
a='if(n.duel&&ERA.duels&&ERA.duels[n.duel]){startDuel(ERA.duels[n.duel],()=>show(n.win),()=>show(n.lose));return}'
assert s.count(a)==1
s=s.replace(a,'if(n.duel&&ERA.duels&&ERA.duels[n.duel]){if((st.duelsWon||{})[n.duel]){show(n.win);return}startDuel(ERA.duels[n.duel],()=>{st.duelsWon=st.duelsWon||{};if(!st.duelsWon[n.duel]){st.duelsWon[n.duel]=1;PROFILE.insight=(PROFILE.insight||0)+3;save();updInsight();flash(duelSwing(.06))}show(n.win)},()=>{duelSwing(-.08);show(n.lose)});return}')
open('engine.js','w').write(s);print('duelins ok')

s=open('engine.js').read()
# the stalls are dressed in _stalls.js
open('engine.js','w').write(s);print('stall ok')

s=open('engine.js').read()

open('engine.js','w').write(s);print('perf ok')

s=open('engine.js').read()
a='tmp2.y=Math.max(gy+0.4,tmp2.y);\n    camPos.lerp(tmp2,Math.min(1,dt*8));'
assert s.count(a)==1,"cam"
s=s.replace(a,'tmp2.y=Math.max(gy+0.4,tmp2.y);\n    {let k=1;if(SOL.h)camClear(st.px,gy+ly,st.pz,tmp2);else for(let q=0.12;q<=1.0;q+=0.04){const x=st.px+(tmp2.x-st.px)*q,z=st.pz+(tmp2.z-st.pz)*q;if(colliders.circ.some(c=>c[2]>0.35&&Math.hypot(x-c[0],z-c[1])<c[2]+0.2)||colliders.box.some(b=>x>b[0]-0.2&&x<b[1]+0.2&&z>b[2]-0.2&&z<b[3]+0.2)){k=Math.max(0.28,q-0.06);break}}if(k<1){tmp2.x=st.px+(tmp2.x-st.px)*k;tmp2.z=st.pz+(tmp2.z-st.pz)*k;tmp2.y=gy+0.9+(tmp2.y-gy-0.9)*k+0.35*(1-k)}}\n    camPos.lerp(tmp2,Math.min(1,dt*8));')
open('engine.js','w').write(s);print('camcol ok')

s=open('engine.js').read()
a='function claimTick(T){nearClaim=null;'
assert s.count(a)==1
s=s.replace(a,"""let ALSO_T=0;function alsoTick(T){if(T-ALSO_T<0.7)return;ALSO_T=T;let e=$("also");if(!e){e=document.createElement("div");e.id="also";e.style.cssText="position:fixed;left:50%;transform:translateX(-50%);top:calc(env(safe-area-inset-top) + 92px);z-index:5;font:12px Georgia,serif;color:#e9d9b8;background:#120d0b99;border-radius:12px;padding:3px 10px;white-space:nowrap;pointer-events:none";document.body.appendChild(e)}
  const c=(ERA.claims||[]).length-Object.keys(st.claimsDone||{}).length,a=(ERA.activities||[]).length-Object.keys(st.actsDone||{}).length,t=(ERA.side||[]).filter(s=>!(st.followers||[]).includes(s.id)).length;const parts=[];if(c>0)parts.push(c+" claim"+(c>1?"s":"")+" to challenge");if(a>0)parts.push(a+" activit"+(a>1?"ies":"y"));if(t>0)parts.push(t+" more thinker"+(t>1?"s":""));
  e.textContent=parts.length?"Also here: "+parts.join(" · "):"";e.style.display=(mode==="walk"&&parts.length&&!$("goal").classList.contains("hidden"))?"block":"none"}
"""+a+"alsoTick(T);")
open('engine.js','w').write(s);print('also ok')

# ---- per-era synthesised sound (replaces the old one-size AUDIO block) ----
s=open('engine.js').read()
i=s.index('/* ======================= AUDIO =======================');j=s.index('/* ======================= WORLD =======================')
s=s[:i]+open('_sound.js').read()+s[j:]
a='$("line").textContent=full.slice(0,shown);Snd.tick();'
assert s.count(a)==1
s=s.replace(a,'$("line").textContent=full.slice(0,shown);Snd.tick(n.who==="N"?"":WHO[n.who]);')
s=s.replace('typing=setInterval(()=>{shown=Math.min(full.length,shown+2);','const vd=voLine(n,full),vs=vd?full.length/(vd*.97)*.026:2;let vn=0;typing=setInterval(()=>{vn+=vs;shown=Math.min(full.length,Math.floor(vn));',1);assert 'voLine(n,full)' in s
s=s.replace('Snd.tick(n.who==="N"?"":WHO[n.who]);','if(!VO.on)Snd.tick(n.who==="N"?"":WHO[n.who]);',1)
open('engine.js','w').write(s);print('sound ok')

# ---- puppets: skin the static chibi figures at load time so they can act ----
s=open('engine.js').read()
a='function loadCustoms(){loadRigged();if(!GL)return;'
assert s.count(a)==1
s=s.replace(a,open('_puppet.js').read()+open('_dress.js').read()+a.replace('return;','return;',1))
_q='for(const id in CUSTOM){const c=CUSTOM[id];loadModel(c.file)'
assert s.count(_q)==1
s=s.replace(_q,'for(const id in CUSTOM){const c=CUSTOM[id];if(c.rig){rigCustom(id,c);continue}loadModel(c.file)')
a='const f=portraitOf(w.clone(true),c.h);if(f)FACE[c.who]=f}'
assert s.count(a)==1,'portrait'
s=s.replace(a,a+'if(w){puppetize(NPC[id],w,c);cullN=0}')
a='if(lookAt){const want=Math.atan2(lookAt.x-n.g.position.x,lookAt.z-n.g.position.z);let d=want-n.g.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));n.g.rotation.y+=d*Math.min(1,dt*2.5)}}'
assert s.count(a)==1,'look'
s=s.replace(a,'n.listen=mode==="talk"&&n===talkNpc&&!talking;if(lookAt){const want=Math.atan2(lookAt.x-n.g.position.x,lookAt.z-n.g.position.z);let d=want-n.g.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));const lim=mode==="talk"?.22:.95;if(Math.abs(d)>(n.trn?.12:lim))n.trn=1;else n.trn=0;n.av=(n.av||0)+((n.trn?Math.max(-2.4,Math.min(2.4,d*3.5)):0)-(n.av||0))*Math.min(1,dt*7);n.g.rotation.y+=n.av*dt;n.lookD=d}else{n.lookD=null;n.trn=0;n.av=0}const shuf=n.trn&&Math.abs(n.av)>.9;play(n,shuf?"walk":talking?"talk":"idle",shuf?.18:.35);if(shuf&&n.act&&n.act.walk)n.act.walk.timeScale=.95}')
a='speaking=NPCOF[n.who]||null;'
assert s.count(a)==1,'speak'
s=s.replace(a,a+'autoEmote(n,full);')
# the rigged player: breathing and a wandering gaze on top of the clips
a='a.rig=true;a.cur=null;a.mixer=mixer;'
assert s.count(a)==1,'rig'
s=s.replace(a,'a.rig=true;a.cur=null;a.mixer=mixer;{const hb=o.getObjectByName("Head"),sb=o.getObjectByName("Spine01");if(hb&&sb){let tt=Math.random()*9,qh=null,qs=null;a.mixer={update(dt){if(qh){hb.quaternion.copy(qh);sb.quaternion.copy(qs);qh=null}mixer.update(dt);tt+=dt;if(a.cur==="idle"||a.cur==="talk"){sb.scale.setScalar(1+Math.sin(tt*1.8)*0.012);qh=hb.quaternion.clone();qs=sb.quaternion.clone();sb.rotateX(Math.sin(tt*1.8)*0.02);hb.rotateY(Math.sin(tt*0.6)*0.2*Math.sin(tt*0.23));hb.rotateX(Math.sin(tt*0.9)*0.03)}else sb.scale.setScalar(1)}}}}')
a='window.__dbg={Snd,'
assert s.count(a)==1
s=s.replace(a,'window.__dbg={Snd,emote,')
open('engine.js','w').write(s);print('puppet ok')

# the walk hint must not sit on top of a conversation
s=open('engine.js').read()
a='function startTalk(n){const s=startNode(n.id);if(!s||mode!=="walk")return;'
assert s.count(a)==1
s=s.replace(a,a+'$("hint").style.opacity=0;')
open('engine.js','w').write(s);print('hint ok')

# ---- citizens: rigged Meshy figures who walk, chat, greet and gossip ----
s=open('engine.js').read()
a='function crowdTick(dt){'
assert s.count(a)==1
s=s.replace(a,open('_citizens.js').read()+a)
a='loadCustoms();try{spawnCrowd()}catch(e){console.warn(e)}'
assert s.count(a)==1
s=s.replace(a,a+'try{spawnProps()}catch(e){console.warn(e)}try{spawnCitizens()}catch(e){console.warn(e)}')
a='crowdTick(dt);claimTick(T);'
assert s.count(a)==1
s=s.replace(a,'crowdTick(dt);citizenTick(dt);claimTick(T);')
a='window.__dbg={Snd,emote,'
assert s.count(a)==1
s=s.replace(a,'window.__dbg={Snd,emote,CITS,')
open('engine.js','w').write(s);print('citizens ok')

# ---- sway: ideas as powers on the crowd, opinion meters, a crisis with a clock ----
s=open('engine.js').read()
a='function crowdTick(dt){'
assert s.count(a)==1
s=s.replace(a,open('_sway.js').read()+open('_life.js').read()+'const LOF=new Set('+__import__('json').dumps(sorted(f.replace('_lo.glb','.glb') for f in __import__('glob').glob('m/*_lo.glb')))+');\n'+open('_ilod.js').read()+open('_air.js').read()+open('_cull.js').read()+open('_rel.js').read()+'const HIX=new Set('+__import__('json').dumps(sorted(__import__('os').path.basename(f)[:-4] for f in __import__('glob').glob('m/hi/*.bin')))+');\n'+open('_hi.js').read()+open('_perf.js').read()+open('_throng.js').read()+open('_trades.js').read()+open('_dig.js').read()+open('_drama.js').read()+open('_props.js').read()+open('_collide.js').read()+open('_face.js').read()+open('_multi.js').read()+open('_water.js').read()+open('_look.js').read()+open('_cloak.js').read()+open('_focus.js').read()+open('_dice.js').read()+open('_mission.js').read()+open('_home.js').read()+open('_mkit.js').read()+open('_mathens.js').read().replace('/*ERAS*/',open('_meras.js').read())+open('_alive.js').read()+open('_guard.js').read()+open('_place.js').read()+open('_anim.js').read()+open('_lift.js').read()+open('_quest.js').read()+open('_table.js').read()+open('_roof.js').read()+a)
a='$("box").classList.remove("hidden");setMeter();show(s)}'
assert s.count(a)==1
s=s.replace(a,'$("box").classList.remove("hidden");setMeter();show(questRemark(n,s))}')
a='function floorAt(x,z){for(const f of floors)if(x>f.minx&&x<f.maxx&&z>f.minz&&z<f.maxz)return f.h;return 0}'
assert s.count(a)==1
s=s.replace(a,'// floors are platforms: the last 0.7 m inside each edge is a ramp (so steps are climbed, not jumped); f.fn gives a shaped deck (bridges)\nfunction floorAt(x,z,Y){if(window.__land)return landFloor(x,z,Y);let h=0;for(const f of floors)if(x>f.minx&&x<f.maxx&&z>f.minz&&z<f.maxz){const v=f.fn?f.fn(x,z):f.h*Math.min(1,Math.min(x-f.minx,f.maxx-x,z-f.minz,f.maxz-z)/(f.ramp||0.7));if(v>h)h=v}return h+solStep(x,z)}')
a='const gy=floorAt(st.px,st.pz);'
assert s.count(a)==1
s=s.replace(a,'const gyT=floorAt(st.px,st.pz);gyS+=(gyT-gyS)*Math.min(1,dt*14);const gy=gyS;')
a='let facing=0;'
assert s.count(a)==1
s=s.replace(a,'let facing=0,gyS=0;')
a='function maybeTap(x,y){'
assert s.count(a)==1
s=s.replace(a,a+'if(mode==="walk"&&typeof lifeTap==="function"&&lifeTap(x,y))return;')
a='crowdTick(dt);citizenTick(dt);'
assert s.count(a)==1
s=s.replace(a,a+'swayTick(dt);lifeTick();tableTick();')
a='else if(nearClaim){a.textContent="Challenge: “"'
assert s.count(a)==1
s=s.replace(a,'else if(nearCit&&PLY.ask){a.classList.add("hidden")}else if(nearCit&&plCan(nearCit)){a.textContent="💭 What do you think, "+(nearCit.name||"friend")+"?";a.classList.remove("hidden")}else if(nearCit){a.textContent="Talk to "+(nearCit.name||nearCit.role.replace(/^An? /,m=>m.toLowerCase()));a.classList.remove("hidden")}'+a)
a='$("act").onclick=()=>{if(nearNpc)startTalk(nearNpc);else '
assert s.count(a)==1
s=s.replace(a,a+'if(nearCit&&PLY.ask){}else if(nearCit&&plCan(nearCit))plDoubt(nearCit);else if(nearCit)verbOpen(nearCit);else ')
assert '(mode==="walk"||mode==="build")&&mag>0.08' in s
s=s.replace('(mode==="walk"||mode==="build")&&mag>0.08','(mode==="walk"||mode==="build")&&mag>0.08&&!(LF.lock>0)',1)
s=s.replace('PV.z*=9/w}}moving=true;','PV.z*=9/w}}moving=true;plSp=sp;plVx=vx;plVz=vz;')
assert 'plSp=sp' in s
a='window.__dbg={Snd,emote,CITS,'
assert s.count(a)==1
s=s.replace(a,'window.__dbg={get RF(){return RF},FIN,NPC,SPR,input,rfTop,rfWall,jump:()=>jump(),JMP,get BRN(){return BRN},get stt(){return st},IL,GQ,IN,EF,inEnter,inLeave,inAct,nearIn:()=>nearIn,M,BL,bCheck,PLB,pieceUse,useEnd,useJump,US:()=>US,topAt,PIECES,BSETS,BMAT,Snd,emote,CITS,PROPS,CK,msStop,dcThrow,dcShut,DC,dcUp,gameOpen,FO,MS,msBegin,msFree,placeFind,PL,mpGot,BT,WU,GQ,gqSet,btTick,warmTick,cullTick,HM,home,homeBuild,homeTalk,homeQuarrel,homePack,homeUnpack,homeStones,hDays,LF,ANI,aniRig,floorAt,knock:(c,a,f)=>citKnock(c,a,f,true),AONE,liftDo,liftThrow,lookOpen,PROFILE,WAT,watAt,MP,mpHost,mpJoin,mpSend,mpOpen,addPiece,colliders,placed,SOL,THR,solAt,solPush,blocked,collide,ERA,handDo,jump,JMP,swayVotes,TACT,lifeTap,lifeHit,waySchool,floorAt,plAct,pa:()=>PA,du:()=>DU,sw:()=>SW,pl:()=>player,')
a='if(mode==="walk"){const a=$("act");if(nearNpc){'
assert s.count(a)==1
s=s.replace(a,'if(nearNpc&&nearCit&&Math.hypot(nearCit.x-st.px,nearCit.z-st.pz)<Math.hypot(nearNpc.g.position.x-st.px,nearNpc.g.position.z-st.pz)-0.8)nearNpc=null;'+a)
a='else if(mode==="talk"&&focus&&player){const fp=focus.g.position;'
assert s.count(a)==1
s=s.replace(a,'else if(((mode==="talk"&&focus)||(mode==="sway"&&swT))&&player){const fp=(mode==="sway"?swT:focus).g.position,swm=mode==="sway";')
a='camLook.lerp(tmp2.set(fp.x,fp.y+(innerWidth<innerHeight?0.55:0.8),fp.z)'
assert s.count(a)==1
a2='camPos.lerp(tmp2,Math.min(1,dt*2.5));\n    camLook.lerp(tmp2.set(fp.x,fp.y+(innerWidth'
assert s.count(a2)==1
s=s.replace(a2,'camPos.lerp(tmp2,Math.min(1,dt*(swm?6:2.5)));player.g.visible=!swm||Math.hypot(camPos.x-st.px,camPos.z-st.pz)>1.25;\n    camLook.lerp(tmp2.set(fp.x,fp.y+(innerWidth')
s=s.replace(a,'camLook.lerp(tmp2.set(fp.x,fp.y+(swm?1.22:innerWidth<innerHeight?0.55:0.8),fp.z)')
a='fp.z),Math.min(1,dt*3));\n    const want=Math.atan2(tmp.x,tmp.z);'
assert s.count(a)==1
s=s.replace(a,'fp.z),Math.min(1,dt*(swm?7:3)));\n    const want=Math.atan2(tmp.x,tmp.z);')
a='const rx=-tmp.z,rz=tmp.x;tmp2.set(st.px-tmp.x*1.1+rx*0.8,gy+1.35,st.pz-tmp.z*1.1+rz*0.8);'
assert s.count(a)==1
s=s.replace(a,'const rx=-tmp.z,rz=tmp.x;if(swm){const q=swSide(fp,rx,rz);tmp2.set(fp.x-tmp.x*swD+rx*swD*q,gy+1.35,fp.z-tmp.z*swD+rz*swD*q)}else tmp2.set(st.px-tmp.x*1.1+rx*0.8,gy+1.35,st.pz-tmp.z*1.1+rz*0.8);')
a='function updateGoal(){$("goalT").textContent=goalText()||"";'
assert s.count(a)==1
s=s.replace(a,'function updateGoal(){{const q=typeof questText==="function"?questText():null;$("goal").classList.toggle("cr",!!q);if(q)$("goalT").innerHTML="<b>"+q+"</b>"+(plText()?"":"<small>"+(goalText()||"")+"</small>");else $("goalT").textContent=goalText()||""}')
a='scene.add(moonL);scene.add(moonL.target);'
assert s.count(a)==1
s=s.replace(a,a+"""
// more than one light: a cool rim from behind the sun, a warm bounce from the side; and in dim eras the nearest lamps really shine
{const rim=new THREE.DirectionalLight(0xbfd4ff,LP.sun[1]*0.12);rim.position.set(-LP.dir[0]*100,LP.dir[1]*70+25,-LP.dir[2]*100);scene.add(rim);
 const bounce=new THREE.DirectionalLight(LP.hemi[1],LP.sun[1]*0.05);bounce.position.set(LP.dir[2]*100,12,-LP.dir[0]*100);scene.add(bounce)}
function lampLights(){if(typeof LAMPS==="undefined"||!LAMPS.length)return;const dim=LP.sun[1]<1.6;LAMPS.slice().sort((a,b)=>Math.hypot(a[0]-ERA.start[0],a[1]-ERA.start[1])-Math.hypot(b[0]-ERA.start[0],b[1]-ERA.start[1])).slice(0,dim?4:2).forEach(l=>{const p=new THREE.PointLight(0xffc27a,dim?0.45:0.25,dim?10:8,2);p.position.set(l[0],l[2]-0.3,l[1]);scene.add(p)})}
""")
a="try{spawnProps()}catch(e){console.warn(e)}"
assert s.count(a)==1
s=s.replace(a,"try{lampLights()}catch(e){console.warn(e)}"+a)
# ---- parallax reads a real height map when a photo brings one ----
a='float pomh(vec2 uv,vec2 dx,vec2 dy){vec3 c=textureGrad(map,uv,dx,dy).rgb;return 1.0-clamp(dot(c,vec3(.3,.59,.11))*1.6-0.15,0.,1.);}'
assert s.count(a)==1
s=s.replace(a,'${m.userData.hmap?"uniform sampler2D pomMap;\\nfloat pomh(vec2 uv,vec2 dx,vec2 dy){return 1.0-textureGrad(pomMap,uv,dx,dy).r;}":"'+a+'"}')
a='sh.uniforms.pomH={value:k};'
assert s.count(a)==1
s=s.replace(a,a+'if(m.userData.hmap)sh.uniforms.pomMap={value:m.userData.hmap};')
a='m.customProgramCacheKey=()=>"pom"+k;'
assert s.count(a)==1
s=s.replace(a,'m.customProgramCacheKey=()=>"pom"+k+(m.userData.hmap?"h":"");')
# ---- photo textures for walls and grounds ----
a='function plaster(col,opt){'
assert s.count(a)==1
s=s.replace(a,open('_photo.js').read()+a)
a='m.normalScale=new THREE.Vector2(0.5,0.5);m.userData.tile=opt.tile||4;return m}'
assert s.count(a)==1
s=s.replace(a,'m.normalScale=new THREE.Vector2(0.5,0.5);m.userData.tile=opt.tile||4;return photoWall("plaster",m,col)}')
a='m.normalScale=new THREE.Vector2(1,1);m.userData.tile=opt.tile||3.2;return m}'
assert s.count(a)==1
s=s.replace(a,'m.normalScale=new THREE.Vector2(1,1);m.userData.tile=opt.tile||3.2;return photoWall("ashlar",m,col)}')
a='const m=mat(0xffffff,0.9,{map:ctex(cv)});m.userData.tile=1.2;m.name="brick";return m}'
assert s.count(a)==1
s=s.replace(a,'const m=mat(0xffffff,0.9,{map:ctex(cv)});m.userData.tile=1.2;m.name="brick";return photoWall("brick",m,col)}')
a='const m=mat(0xffffff,opt.r||0.75,{map:ctex(cv)});m.normalScale=new THREE.Vector2(1.2,1.2);m.userData.tile=opt.tile||2.4;m.name=c.r>c.b*1.25?"roof_tile":"slate";return m}'
assert s.count(a)==1
s=s.replace(a,'const m=mat(0xffffff,opt.r||0.75,{map:ctex(cv)});m.normalScale=new THREE.Vector2(1.2,1.2);m.userData.tile=opt.tile||2.4;m.name=c.r>c.b*1.25?"roof_tile":"slate";return photoWall("roof",m,col)}')
a='const m=mat(0xffffff,0.42,{map:ctex(cv),metalness:0.35});m.userData.tile=2;return m}'
assert s.count(a)==1
s=s.replace(a,'const m=mat(0xffffff,0.42,{map:ctex(cv),metalness:0.35});m.userData.tile=2;return photoWall("zinc",m,0xffffff)}')
a='ERA.build({scene,M,'
assert s.count(a)==1
s=s.replace(a,'try{photoGlobals()}catch(e){console.warn(e)}'+a)
a='m.rotation.x=-Math.PI/2;m.position.y=-0.05;m.receiveShadow=true;scene.add(m)}\n\n// ---- grass'
assert s.count(a)==1,'hills end'
s=s.replace(a,'m.rotation.x=-Math.PI/2;m.position.y=-0.05;m.receiveShadow=true;scene.add(m);m.userData.hill=m.userData.noBatch=1;try{photoHills(m.material,col)}catch(e){}}\n\n// ---- grass')
a='surfacePass();try{pomPass()}catch(e){console.warn("pom",e)}'
assert s.count(a)==1
s=s.replace(a,a+'try{photoAuto()}catch(e){console.warn("photoAuto",e)}')
# debug: window.__camO=[[x,y,z],[lx,ly,lz]] overrides the camera (for overview screenshots in tests)
a='  camera.position.copy(camPos);camera.lookAt(camLook);'
assert s.count(a)==1
s=s.replace(a,a+'if(window.__camO){camera.position.fromArray(window.__camO[0]);camera.lookAt(window.__camO[1][0],window.__camO[1][1],window.__camO[1][2])}')
# ---- kerbs and soft ground transitions, available to every era's build ----
a='function plaster(col,opt){'
assert s.count(a)==1
s=s.replace(a,open('_edges.js').read()+a)
a='ERA.build({scene,M,'
s=s.replace(a,'ERA.build({curbRect,curbRing,curbRun,edgeRing,edgeRect,photo,scene,M,',1)
a='BARK=mat(0xffffff,0.95,{map:ctex(cv)})'
assert s.count(a)==1
s=s.replace(a,a+';photo(BARK,"bark",{k:1,tint:0xd8ccbc})')
# ---- ARCH: masonry parts with real openings (churches, towers) ----
a='function plaster(col,opt){'
assert s.count(a)==1
s=s.replace(a,open('_arch.js').read()+a)
s=s.replace('ERA.build({curbRect,','ERA.build({ARCH,curbRect,',1)
# ---- modern facades: recessed glazing, balconies with glass rails, vertical fins, spandrels, rooftop plant ----
a="    if(Math.random()<0.25){bbox(w*0.5,0.15,1.3,T,rnd(-w/4,w/4),y0+0.05,zf+0.65,0,sb)}}\n  bbox(w+0.04,0.8,0.25,T,0,h+0.3,zf+0.1-PEN,0,sb)}"
assert s.count(a)==1
s=s.replace(a,"""    if(o.__ty===undefined)o.__ty=Math.floor(Math.random()*3);
    if(o.__ty===0){// balconies: a slab with a glass balustrade on steel posts, every floor
      bbox(w-0.4,0.16,1.25,T,0,y0+0.08,zf+0.62,0,sb);bbox(w-0.5,0.95,0.03,GLASS,0,y0+0.65,zf+1.22,0,sb);bbox(w-0.45,0.05,0.07,IRON,0,y0+1.14,zf+1.22,0,sb);for(let x=-w/2+0.3;x<=w/2-0.3;x+=1.4)bbox(0.04,1.0,0.04,IRON,x,y0+0.66,zf+1.22,0,sb)}
    else if(o.__ty===1){// vertical fins between the windows
      for(let k=0;k<=n;k++)bbox(0.12,fh,0.55,T,-w/2+k*w/n,y0+fh/2,zf+0.28,0,sb)}
    else{// a sunshade ledge over each window row
      bbox(w,0.08,0.7,T,0,y0+fh-0.1,zf+0.36,0,sb)}}
  bbox(w+0.04,0.8,0.25,T,0,h+0.3,zf+0.1-PEN,0,sb)}""")
# fires: warm, translucent flame sprites (three white additive sprites blew out to a glowing goblet), darker patinated bronze
a='const s=new THREE.Sprite(new THREE.SpriteMaterial({map:flameTex,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true}));'
assert s.count(a)>=1
s=s.replace(a,'const s=new THREE.Sprite(new THREE.SpriteMaterial({map:flameTex,color:0xffa050,opacity:0.7,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true}));')
a='M.bronze=mat(0xc0894a,0.5,{metalness:0.3})'
print('bronze count',s.count(a))
s=s.replace(a,'M.bronze=mat(0x7a5530,0.62,{metalness:0.55})')
# ---- chimney smoke ----
a='for(let k=0;k<4;k++)B(lathe([[0.12,0],[0.14,0.05],[0.1,0.4],[0.13,0.5],[0.0,0.5]],8),CLAY,cx,rb+hi+2.0,-0.9+k*0.6,0,0,0,1,1,1,base)}}'
assert s.count(a)==1
s=s.replace(a,'for(let k=0;k<4;k++){B(lathe([[0.12,0],[0.14,0.05],[0.1,0.4],[0.13,0.5],[0.0,0.5]],8),CLAY,cx,rb+hi+2.0,-0.9+k*0.6,0,0,0,1,1,1,base);if(k===1)CHIMNEYS.push(new THREE.Vector3(cx,rb+hi+2.6,-0.9+k*0.6).applyMatrix4(base))}}}')
a='function plaster(col,opt){'
s=s.replace(a,open('_smoke.js').read()+a,1)
a='surfacePass();try{pomPass()}catch(e){console.warn("pom",e)}'
s=s.replace(a,a+'try{smokeInit()}catch(e){console.warn("smoke",e)}',1)
a='citizenTick(dt);'
assert s.count(a)==1
s=s.replace(a,a+'smokeTick(dt);')
# ---- GLB assets built in Blender: shared loader (meshopt-compressed files), material photos by name, leaf foliage for "plant" meshes ----
a='function plaster(col,opt){'
s=s.replace(a,"""const GLB_CACHE={};
// models come with relief and gloss maps the painted look never shows: they are taken out before they are fetched
function paintOnly(p){return{name:"PAINT",beforeRoot(){for(const m of p.json.materials||[]){delete m.normalTexture;delete m.occlusionTexture;const q=m.pbrMetallicRoughness;if(q&&q.metallicRoughnessTexture){delete q.metallicRoughnessTexture;q.metallicFactor=0;q.roughnessFactor=.85}}return null}}}
function loadGLB(url){if(!GLB_CACHE[url])GLB_CACHE[url]=new Promise((ok,no)=>{const L=new THREE.GLTFLoader();L.register(paintOnly);if(typeof MeshoptDecoder!=="undefined")L.setMeshoptDecoder(MeshoptDecoder);L.load(url,g=>ok(g.scene),undefined,no)});return GLB_CACHE[url]}
// leaves for clipped hedges and planted things that arrive after the build: a small extra instanced batch
function leafBlobs(list){if(!list.length)return;const keep=LEAFQ.splice(0);for(const b of list)LEAFQ.push({x:b.x,y:b.y,z:b.z,r:b.r,sy:b.sy||1,sz:1,n:b.n||Math.round(b.r*b.r*520),col:b.col||0x3f6a34});leafPass();LEAFQ.length=0;for(const q of keep)LEAFQ.push(q)}
const GLB_PHOTO={brick_red:["brick",0.45,null],brick_dark:["brick",0.45,null],limestone:["ashlar",0.3,null],stone:["ashlar",0.24,0xf4e8d0],stone_light:["ashlar",0.3,0xfff6e2],zinc:["zinc",0.5,0xffffff],slate:["slate",0.5,0xffffff],brick:["brick",0.45,null],plaster:["plaster",0.35,null],wood:["wood",0.5,null],tiles:["roof",0.45,null],marble:["marble",0.3,0xffffff],marble_shade:["marble",0.3,0xeee6d8],roof:["marble",0.4,0xf2ece0],snow:null,lead:null,shutter:null,shopfront:null,iron:null,water_sheet:null,earth_wall:["earth",0.3,0xe6d2ac],lacquer:null,tiles_grey:["slate",0.4,0xd2c6b4],bronze:null,paint_blue:null,paint_red:null,inside_dark:null,marble_grey:null,marble_pink:null,marble_green:null,paving:["paving",0.4,null],brick_buff:null,marble_ny:null,paint_white:null,limestone_ny:null};
const MATC={};function canonMat(mt){if(mt.name==="glass"&&!mt.polygonOffset){mt.polygonOffset=true;mt.polygonOffsetFactor=-1;mt.polygonOffsetUnits=-3}if(!(mt.name in GLB_PHOTO)||mt.map)return mt;const k=[mt.name,mt.color.getHex(),mt.roughness,mt.metalness,mt.side,mt.vertexColors,mt.transparent,mt.flatShading,mt.emissive&&mt.emissive.getHex()].join();return MATC[k]||(MATC[k]=mt)}
// place a Blender-built asset: position, rotation, scale (number or [sx,sy,sz]); photo textures by material name; "plant" meshes become leaves
function instGLB(url,list,lod){if(!list.length)return;(window.__IG=window.__IG||[]).push([url,list]);   // list of [x,y,z,ry,sx,sy,sz]: one draw call per mesh of the asset
  loadGLB(url).then(src=>{const g=src.clone(true);g.updateMatrixWorld(true);const T=new THREE.Matrix4(),Q=new THREE.Quaternion(),S=new THREE.Vector3(),P=new THREE.Vector3(),Y=new THREE.Vector3(0,1,0),ims=[];
    g.traverse(m=>{if(!m.isMesh)return;if(m.geometry.attributes.color)m.material.vertexColors=true;const mt=m.material=canonMat(m.material),P2=mt._ph?null:GLB_PHOTO[mt.name];if(/^r_/.test(mt.name))relMat(mt);mt._ph=1;if(mt.name==="snow")mt.color.set(0xc9d9ec);if(P2)photo(mt,P2[0],{rep:P2[1],tint:P2[2]==null?undefined:P2[2]});
      const im=new THREE.InstancedMesh(m.geometry,mt,list.length);im.receiveShadow=true;im.castShadow=!/_lo\\.glb$/.test(url);if(/\\/(tr_|cw_orange|cw_palm)/.test(url))im.userData.noMap=1;im.userData.cs0=im.castShadow&&!mt.userData.noCast;ims.push([im,m.matrixWorld.clone()]);
      list.forEach((e,i)=>{T.compose(P.set(e[0],e[1],e[2]),Q.setFromAxisAngle(Y,e[3]),S.set(e[4],e[5],e[6]));T.multiply(m.matrixWorld);im.setMatrixAt(i,T)});
      if(list[0][7]&&list[0][7][mt.name]){const c=new THREE.Color();list.forEach((e,i)=>im.setColorAt(i,c.setRGB(...e[7][mt.name])))}
      const bb=new THREE.Box3();list.forEach(e=>bb.expandByPoint(P.set(e[0],e[1]+3,e[2])));const gs=new THREE.BufferGeometry();gs.name=url;for(const k in m.geometry.attributes)gs.setAttribute(k,m.geometry.attributes[k]);gs.setIndex(m.geometry.index);gs.boundingSphere=bb.getBoundingSphere(new THREE.Sphere());m.geometry.computeBoundingSphere();gs.boundingSphere.radius+=3+(m.geometry.boundingSphere.radius+m.geometry.boundingSphere.center.length())*m.matrixWorld.getMaxScaleOnAxis()*Math.max(...list.map(e=>Math.max(e[4],e[5],e[6])));im.geometry=gs;im.frustumCulled=true;if(lod){im.userData.lod=[lod[0],bb.min.x*.5+bb.max.x*.5,bb.min.z*.5+bb.max.z*.5,Math.hypot(bb.max.x-bb.min.x,bb.max.z-bb.min.z)*.5,lod[1]];im.visible=lod[0]!=="hi"}scene.add(im)});if(!lod)ilReg(url,ims)})}
function placeGLB(url,x,y,z,ry,sc,o){o=o||{};const root=new THREE.Group();root.position.set(x,y,z);root.rotation.y=ry||0;if(Array.isArray(sc))root.scale.set(sc[0],sc[1],sc[2]);else root.scale.setScalar(sc||1);scene.add(root);
  loadGLB(url).then(src=>{const g=src.clone(true);const blobs=[],plants=[];g.traverse(m=>{if(!m.isMesh)return;m.castShadow=m.receiveShadow=true;if(m.geometry.attributes.color)m.material.vertexColors=true;const mt=m.material=canonMat(m.material),n=mt.name;
      if(n==="glass"){m.material=GLASS;return}
      if(n.startsWith("plant")){plants.push(m);return}
      const P=mt._ph?null:GLB_PHOTO[n];mt._ph=1;if(mt.name==="snow")mt.color.set(0xc9d9ec);if(P)photo(mt,P[0],{rep:P[1],tint:P[2]==null?undefined:P[2]})});root.add(g);root.updateMatrixWorld(true);
    // each clipped hedge ball in a "plant" mesh becomes a dense blob of leaf cards; vertices are clustered into balls first
    for(const m of plants){m.visible=false;const P=m.geometry.attributes.position,v=new THREE.Vector3(),cl=[];for(let i=0;i<P.count;i+=2){v.fromBufferAttribute(P,i).applyMatrix4(m.matrixWorld);
        let c=cl.find(c=>c.s.distanceTo(v)<0.75*(root.scale.y||1));if(!c){c={s:v.clone(),sum:new THREE.Vector3(),n:0,max:0};cl.push(c)}c.sum.add(v);c.n++}
      for(const c of cl){const ctr=c.sum.multiplyScalar(1/c.n);blobs.push({x:ctr.x,y:ctr.y,z:ctr.z,r:0.4*(root.scale.y||1),n:170,col:0x3a6630})}}
    if(blobs.length)leafBlobs(blobs);if(o.done)o.done(root)});
  return root}
"""+a,1)
s=s.replace('ERA.build({ARCH,curbRect,','ERA.build({ARCH,placeGLB,loadGLB,leafBlobs,curbRect,',1)
s=s.replace('ERA.build({ARCH,placeGLB,','ERA.build({LAMPS,edgeAlpha,edgeMat,instGLB,gradTex,meXZ:()=>[st.px,st.pz],ARCH,placeGLB,',1)
# ---- the illustrated look: a switch in the top bar, remembered, and ?art=1 / ?art=0 in the address ----
a='function plaster(col,opt){'
s=s.replace(a,"""var ILLU=(()=>{const q=(location.search.match(/look=(\\w+)/)||[])[1];return q==="painted"?1:2})();
"""+a,1)
a='$("snd").onclick=()=>{$("snd").textContent=Snd.toggle()?"Sound on":"Sound off"};'
assert s.count(a)==1
pass
# ---- illustrated materials ----
a='var ILLU=(()=>{const q=(location.search.match(/look=(\\w+)/)||[])[1];return q==="painted"?1:2})();'
s=s.replace(a,open('_eyes.js').read()+open('_illu.js').read().replace('var ILLUU={value:ILLU};','')+a,1)
s=s.replace('function plaster(col,opt){','var ILLUU={value:ILLU},BURNU={c:{value:[0,1,2,3,4,5].map(()=>new THREE.Vector4(0,-999,0,.001))},k:{value:[0,1,2,3,4,5].map(()=>new THREE.Vector2())},n:{value:0}};function plaster(col,opt){',1)
pass
a='citizenTick(dt);'
s=s.replace(a,a+'illuTick(dt);',1)
# ---- jumping: Space or the Jump button; a gravity arc on top of the ground height, the camera stays steady ----
a='let facing=0,gyS=0;'
assert s.count(a)==1
s=s.replace(a,a+open('_jump.js').read())
a='const gyT=floorAt(st.px,st.pz);gyS+=(gyT-gyS)*Math.min(1,dt*14);const gy=gyS;'
assert s.count(a)==1
s=s.replace(a,a+'jumpTick(dt);')
a='if(player){player.g.position.set(st.px,gy,st.pz);'
assert s.count(a)==1
s=s.replace(a,'if(player){const _wd=watWalk(WAT,st.px,st.pz,gyT,JMP.y,moving?plV:0,moving?plVx*plV:0,moving?plVz*plV:0,dt);player.g.position.set(st.px,gy+JMP.y-_wd,st.pz);')
a='addEventListener("keydown",e=>{input.keys[e.key.toLowerCase()]=true'
assert s.count(a)==1
s=s.replace(a,a+';if(e.key===" "&&!e.repeat){jump()}')
# ---- walk bounds per era: ERA.walkBox [x0,x1,z0,z1] replaces the 33 m circle
a='const rr=Math.hypot(x,z);if(rr>33){x*=33/rr;z*=33/rr}'
assert s.count(a)==1
s=s.replace(a,'if(IN.on)return inClamp(x,z);if(ERA.walkBox){const B=ERA.walkBox;x=Math.max(B[0],Math.min(B[1],x));z=Math.max(B[2],Math.min(B[3],z))}else{const rr=Math.hypot(x,z);if(rr>33){x*=33/rr;z*=33/rr}}')
# ---- the market: sellers behind the stalls ----
a='function stall(x,z,rot,a,b){'
assert s.count(a)==1
s=s.replace(a,'var STALLS=[],STQ=[];'+a+'STALLS.push([x,z,rot]);')
a='function crowdTick(dt){'
assert s.count(a)==1
s=s.replace(a,open('_market.js').read()+a)
a='citizenTick(dt);'
assert s.count(a)==1
s=s.replace(a,'citizenTick(dt);marketTick(dt);')
s=s.replace('window.__dbg={Snd,emote,CITS,','window.__dbg={Snd,emote,CITS,MK,',1)
# a seller stands behind a table: look at them from above the baskets
a='tmp2.set(fp.x-tmp.x*swD+rx*swD*q,gy+1.35,'
assert s.count(a)==1
s=s.replace(a,'tmp2.set(fp.x-tmp.x*swD+rx*swD*q,gy+(swT.sell?2.05:1.35),')
# conversation camera: wider over-the-shoulder so the player's head frames the edge instead of filling a third of the screen
a='tmp2.set(st.px-tmp.x*1.1+rx*0.8,gy+1.35,st.pz-tmp.z*1.1+rz*0.8)'
assert s.count(a)==1
s=s.replace(a,'tmp2.set(st.px-tmp.x*1.45+rx*1.3,gy+(swm&&swT&&swT.sell?1.95:1.28),st.pz-tmp.z*1.45+rz*1.3)')
a='citizenTick(dt);marketTick(dt);'
assert s.count(a)==1
s=s.replace(a,'citizenTick(dt);apartTick(dt);marketTick(dt);')
a='throngTick(dt);cineTick(dt);'
assert s.count(a)==1
s=s.replace(a,'throngTick(dt);handTick(dt);mpTick(dt);waterTick(dt);trfTick(dt);plTick(dt);wayTick(dt);bagTick();spkTick(dt);bagNear();if(TRK)TRK.tick(dt);if(BGE.t>0)BGE.t-=dt;cloakTick(dt);aliveTick(dt);msTick(dt);crownTick();dcTick(dt);placeTick(dt);homeTick(dt);if(0)placeHint();cineTick(dt);')
s=s.replace('window.__dbg={','window.TRF={reg:trfReg,room:trfRoom};window.wd_=s=>wdSeed(s);window.LANDT=()=>LAND.on&&!!LAND.fr;window.__dbg={ilAll:()=>ilAll(),FC,VO,STQ,mkFall,SV,AM,WP,wpNext:d=>wpNext(d),svAttack:()=>svAttack(),wpList:()=>wpList(),AL,brBoom,amSet:v=>amSet(v),floorAt:(x,z)=>floorAt(x,z),citKnock:(...a)=>citKnock(...a),face:a=>{facing=a;if(player)player.g.rotation.y=a},BRK,brSmash,brNoise,brPane,brMake,BRT,thingBreak,LF,LQM,handDo,CITS,THR,brDown,WAT,GLASS,SCN,LQM,FW,fwPour,LV,LUX,LUXU,MDLU,LW,TL,LTE,ltJump,DSK,dkStamp,dkRead,dkPush,dkTurn,NBK,nbThrow,nbPick,BKR,bqJump,bqPick,COA,ICE,ECH,CHA,wyField,OPN,wyTrace,WY,PLY,plGoal,MS,msEnd,wdDress,wdMe,wngWear,stFigure,STd:ST,PLT,RGS,JMP,LAND,jump,plnSpot,plnGot,plnOpen,plnHas,craftOpen,BK,FLK,STd:ST,bkIn,bkOut,stFling,TFA,TFL:TF,SWI1:SWI,FAL,rAn1:(a,d,r)=>rAnimal(a,d,r),FW,fwPour,fwTop,fwScan,shWorkT:SH,SLD,slIslands,slRoof,vxFloorT:(x,z,y)=>vxFloor(x,z,y),vxDT:(i,k,j)=>vxD(i,k,j),AN1:AONE,ARM,arShow,wpNextT:d=>wpNext(d),amReloadT:()=>amReload(),HT,htGo,FFD,shAimT:(x,y)=>shAim(x,y),shTapT:(x,y)=>shTap(x,y),placeT:()=>bPlaceNow(),checkT:()=>bCheck(),planT:()=>bPlan(),BLT:BL,FT,FUR,HNG,ftUp,ftSettle,ftLies,addPiece,removePiece,saveBuilds,viewFlip,CF,HS,hsIns,WD:WLD,wdFalls_:()=>{wdBergs();wdFalls();return[WLI.B&&WLI.B.map(b=>[b.x|0,b.z|0,+b.S.toFixed(1)]),WLI.W.map(w=>[w.x|0,w.z|0,w.h|0])]},wdAt,landBase_:(x,z)=>landBase(x,z),landMap_:()=>landMap(),HL,hlDo,hlPut,vhPose,VN_,DP,caveOfB,caveOpen_:(c,q)=>caveOpen(c,q),vxFloor,vxBall_:(...a)=>vxBall(...a),vnStain,CF,gy_:v=>{LAND.gy=v;gyS=v},AN_:AN,crFling,crToss,rdY,GA_:GA,gaFind_:()=>gaFind(),RL_:RL,scene_:()=>scene,landNear_:(x,z,r,f)=>landNear(x,z,r,f),lgone_:n=>lgone(n),placed_:()=>placed,PLB,BY,bdyAdd_:()=>bdyAdd(),liftDo_:()=>liftDo(),liftThrow_:h=>liftThrow(h),LF_:LF,rLoose_:(p,x,z,y)=>rLoose(p,x,z,y),MP_:MP,FK,folkMake,soPick,soDo,SPR_:SPR,shWalk,SW:SWI,SPR,pit:v=>pitch=v,swStep,swUnder,swDeep,swFloor,landDeep,BD,vhU,vhStep,vhDel,vhIn_:v=>vhIn(v),vhBars,mpPack,mpHello_:()=>mpHello(),shD:(x,y)=>shDown(x,y),shM:(x,y)=>shMove(x,y),shU:()=>shUp(),rdBuild,RD,rdAt,jump_:()=>jump(),JMP_:()=>JMP,fac:()=>facing,lookOpen_:()=>lookOpen(),wcOpen,WDK,wdMe,WDO,craftOpen_:()=>craftOpen(1),artOf,artOpen,artPack,atOpen,ATL,pxDec,pxEnc,pxGeo,chgOpen,bPlaceNow,bPlan,bCheck,buildTap,renderPalette,ghostFor,enterBuild,exitBuild,PXI,PXD,landSetPad,pickP:v=>{BL.sel=v},setT:(t,c)=>{BL.set=null;BL.sel=null;BL.cat=c||BL.cat;buildSel=t;ghostFor(t)},setRot:r=>{buildRot=r},BL,BSETS_:()=>BSETS,VH,DS,vhNew,vhIn,vhOut,vhShop,vhGet,vhU,dsShut,caveCam_:()=>caveCam,vxAt,grasBare,hHour,VL,BY,SLP,vlSites,vlFound,vlItems,ckSet,bdyAdd,bdyClear,slpGo,byPlan,CF,setPitchRaw:v=>{pitch=v},landFloor,PCGet:t=>PCG&&PCG[t],RG,DB,ragOn,ragPush,ragUp,svDown,dbGrave,skSite,skXZ:(r,c)=>[skCx(c),skCz(r)],skLobbyOpen,skNet,skPlant,FX,lkind,fxBoom,fxFire,fxFlame,fxPuff,fxMuzzle,rIgnite,rBoom,addPiece,landTop,setF:a=>{facing=a},RL,rIgnite,rFireAt,rBoom,rFuse,rKill,rAnimal,rBreak,rLoose,rClimb,rAni,pieceUse,svFist,input,amReload,GEK,GEAR,geMake,bagShow,wear,bagAdd,bagDress,grMax,SK,skStart,skStop,skRound,skBuy,skAt,skSee,skMe,skHurt,AM,amSet,amFire,amRay,amCam,gaFind:()=>gaFind(),drop,DR,LV,lvAt,landJump,hwFind,landInst,CR,SV,VIL,VFOLK,WP,svAttack,svHit,svRaid,svWolf,svOn,svOpen,svDraw,svMine,svHurt,svDown,vilTalk,capTalk,svFree,vilOwn,vilRep,repAdd,wpCur,wpNext,vilTick,svTargets,folkMake,folkH,shAct,gaTick,removePiece,GR,grCheck,grHurt,grMark,rot:()=>buildRot,shBtn,craftBuild,FI,AN,fishDo,farmSow,anUse,FK,folkOpen,folkTalk,folkShut,landSave,landPack,landUnpack,vxPack,vxUnpack,LAND,VX,SH,GA,CR,LBR,craftOpen,craftShut,mats,matAdd,shTool,shAim,shBegin,shEnd,shTap,gaDo,gaFind,bPlaceNow,shPad,techHas,setCat:c=>{BL.cat=c;shCat();renderPalette()},setSel:(t,m)=>{BL.set=null;buildSel=t;if(m)BL.m=m;ghostFor(t);renderPalette()},vxBall,vxFloor,vxAt,vxIn,landSolid,landH,landBrush,landRay,landMap,landPad,landType,landNear,LITE,resize,getModel,dyeOne,wyGoalT:()=>wyGoal(),wyPath:(x,z)=>{const F=wyField(x,z);if(!F)return[[x,z]];WY.f=F;let P=null;try{P=wyTrace(x,z)}catch(e){}WY.t=0;return P&&P.length?P:[[x,z]]},msEnd,PLY,PLAYS,plBeat,plOn,plDoubt,plCan,TFA,loadGLB,WY,wyClear,home0,TF,TP,TV,tpAsk,travelTo,VISIT,trfDanger,mapOpen,mapShut,MPP,mapBake,wayTo,THR,fc:()=>facing,BGO,bagAdd,invOpen,invShut,invSel,invPick,trOpen,trDo,giftSet,giftOpen,pandSet,pandTell,TRK:()=>TRK,nearIt:()=>nearIt,bagTake,padTick,PROFILE,BGE,MK,verbOpen,ITEMS:IT,AL,guardNew,ALE,alStart,alCrime,alGuard,',1)
a='collide(st.px+PV.x*dt,st.pz+PV.z*dt,0.35);'
assert s.count(a)==1
s=s.replace(a,a+'{const jx=st.px-ox,jz=st.pz-oz,jl=Math.hypot(jx,jz),jm=Math.max(sp*1.25,3.4)*dt;if(jl>jm){st.px=ox+jx/jl*jm;st.pz=oz+jz/jl*jm}}')   # pushed out of the way, never thrown
open('engine.js','w').write(s);print('sway ok')

# ---- your own land: hills to walk on, storeys to build, things that stand in the way only at their own height ----
s=open('engine.js').read()
def R9(a,b,c=1):
    global s
    assert s.count(a)==c,(a[:90],s.count(a)); s=s.replace(a,b)
R9('const gyT=floorAt(st.px,st.pz);','const gyT=landStand();')
R9('moonL.target.position.set(st.px,0,st.pz)','moonL.target.position.set(st.px,LAND.on?LAND.gy||0:0,st.pz)')
R9('for(const [cx,cz,cr] of colliders.circ){const dx','for(const [cx,cz,cr,y0,y1,lo] of colliders.circ){if(y1!==undefined&&landOver(y0,y1,lo))continue;const dx')
R9('for(const [x0,x1,z0,z1] of colliders.box){const nx','for(const [x0,x1,z0,z1,y0,y1,lo] of colliders.box){if(y1!==undefined&&landOver(y0,y1,lo))continue;const nx')
i=s.index('function collide(x,z,r){');s=s[:i]+'function collide(x,z,r){if(LAND.on)[x,z]=landMove(st.px,st.pz,x,z);'+s[i+len('function collide(x,z,r){'):]
R9('if(ray.ray.intersectPlane(gPlane,hitP)){const d=','if(LAND.on?landRay(ray.ray.origin,ray.ray.direction):ray.ray.intersectPlane(gPlane,hitP)){const d=')
R9('colliders.circ.some(c=>Math.hypot(x-c[0],z-c[1])<c[2]+0.3)||colliders.box.some(b=>x>b[0]-0.3','colliders.circ.some(c=>!(window.__land&&c[3]>landH0(x,z)+1.2)&&Math.hypot(x-c[0],z-c[1])<c[2]+0.3)||colliders.box.some(b=>!(window.__land&&b[4]>landH0(x,z)+1.2)&&x>b[0]-0.3')
s=s.replace('focusCam(dt);\n','focusCam(dt);fcRun(dt);if(window.__land){caveCam(dt);amCam(dt);skCam(dt)}else{if(CF.m===1||CF.w>0||CF.fv)caveCam(dt);if(DS.on)dsCam(dt);if(SV.dr>0||AM.k>0||AM.on)amCam(dt)}\n',1);assert 'amCam(dt);skCam' in s
i=s.index('[x,z]=solPush(x,z,Math.min(r,.3));',s.index('function collide(x,z,r){'));s=s[:i]+'[x,z]=folkPush(x,z);'+s[i:]
open('engine.js','w').write(s);print('land ok')
