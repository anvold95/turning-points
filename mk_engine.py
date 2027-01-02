import re
s=open('_engine_raw.js').read();assert s.count('//@@BUILD@@')==1;
_a='function liteSet(on)';assert s.count(_a)==1;s=s.replace(_a,open('_soft.js').read()+_a)
s=s.replace('//@@BUILD@@',open('_build.js').read()+open('_land.js').read()+open('_vox.js').read()+open('_craft.js').read()+open('_shape.js').read()+open('_folk.js').read()+open('_farm.js').read()+open('_grav.js').read()+open('_fx.js').read()+open('_surv.js').read()+open('_hew.js').read()+open('_aim.js').read()+'const ARMAP='+__import__('json').dumps([l.strip() for l in open('arena.txt') if l.strip()])+';\n'+open('_match.js').read()+open('_mnet.js').read()+open('_real.js').read()+open('_rooms.js').read()+open('_inside.js').read()+open('_clues.js').read()+open('_sense.js').read()+open('_far.js').read()+open('_people.js').read()+open('_menu.js').read()+open('_together.js').read()+open('_traffic.js').read()+open('_map.js').read()+open('_play.js').read()+open('_way.js').read()+open('_bag.js').read()+open('_gear.js').read()+open('_body.js').read()+open('_rag.js').read()+open('_dead.js').read()+open('_cave.js').read()+open('_goes.js').read()+open('_buddy.js').read()+open('_design.js').read()+open('_param.js').read()+open('_decor.js').read()+open('_atelier.js').read()+open('_studio.js').read()+open('_ride.js').read()+open('_road.js').read()+open('_wardrobe.js').read()+open('_arms.js').read()+open('_same.js').read()+open('_swim.js').read()+open('_soul.js').read()+open('_crash.js').read()+open('_veins.js').read()+open('_deep.js').read()+open('_haul.js').read()+open('_wide.js').read()+open('_ears.js').read()+open('_stand.js').read()+open('_height.js').read()+open('_field.js').read()+open('_slide.js').read()+open('_flow.js').read()+open('_fall.js').read()+open('_film.js').read()+open('_street.js').read()+open('_plans.js').read()+open('_open.js').read()+open('_chase.js').read()+open('_echo.js').read()+open('_ice.js').read()+open('_coach.js').read()+open('_books.js').read()+open('_burn.js').read()+open('_bike.js').read()+open('_desk.js').read()+open('_late.js').read()+open('_pad.js').read()+open('_gi.js').read()+open('_liquid.js').read()+open('_goo.js').read()+open('_break.js').read()+open('_stalls.js').read()+open('_grip.js').read()+open('_lawn.js').read()+open('_tale.js').read()+open('_gather.js').read()+open('_app.js').read())
def rep(a,b,c=1):
    global s
    assert s.count(a)==c,(a[:90],s.count(a)); s=s.replace(a,b)
def repfunc(name,new):
    global s
    i=s.index('function '+name+'(');j=s.index('\nfunction ',i+5)
    # include up to next top-level function/const/let/comment line
    m=re.search(r'\n(function |const |let |\$\(|// |/\*)',s[i+5:]);j=i+5+m.start()
    s=s[:i]+new+s[j:]
rep('{\nconst $=id=>document.getElementById(id);','''{
const $=id=>document.getElementById(id);
const ERA=window.ERA;
const PROFILE=(()=>{try{return JSON.parse(localStorage.getItem("tp-profile")||"{}")}catch(e){return{}}})();
PROFILE.cardDefs=PROFILE.cardDefs||{};PROFILE.cards=PROFILE.cards||[];PROFILE.done=PROFILE.done||{};
const CARDS=Object.assign({},PROFILE.cardDefs,ERA.cards||{});
const WHO=Object.assign({N:"",Y:"You"},ERA.who);const FACE={};const NPCOF=ERA.npcof;const NODES=ERA.nodes;const GOALS=ERA.goals||[];''')
rep('let st={stage:0,cards:[],pat:3,meter:false,seen:{},px:2,pz:20,yaw:0,started:false,ended:false,char:null,builds:[]};',
    'function freshState(){return{stage:0,cards:PROFILE.cards.slice(),pat:3,meter:false,seen:{},px:ERA.start[0],pz:ERA.start[1],yaw:ERA.start[2]||0,started:true,ended:false,builds:[],followers:[]}}\nlet st=freshState();st.started=false;')
rep('function save(){try{localStorage.setItem("tp1-cute",JSON.stringify(st))}catch(e){}}','''function save(){if(window.__nosave)return;try{localStorage.setItem("tp-"+ERA.key,JSON.stringify(st));
  st.cards.forEach(k=>{if(!PROFILE.cards.includes(k))PROFILE.cards.push(k);if(CARDS[k])PROFILE.cardDefs[k]=CARDS[k]});if(st.ended)PROFILE.done[ERA.key]=true;
  localStorage.setItem("tp-profile",JSON.stringify(PROFILE))}catch(e){}}''')
# world: era builds its own place before sparks
rep('// sparks and floating petals\nconst EM=60,','const PLACE_Q=[];const placeModel=(n,x,z,rot,h,col,sink)=>{PLACE_Q.push(()=>getModel(n).then(g=>{const w=fitModel(g.scene.clone(true),h);if(sink)w.children[0].position.y-=sink*h;w.position.set(x,floorAt(x,z),z);w.rotation.y=rot||0;scene.add(w)}).catch(e=>console.warn(n,e)));if(col)colliders.circ.push([x,z,col])};\nERA.build({scene,M,mat,tex,rnd,mesh,rbox,uvScale,stoa,house,stall,stripe,tree,cypress,fire,fires,ampG,colliders,addBox,floors,glowTex,softTex,floorAt,placeModel});\n// sparks and floating petals\nconst EM=fires.length?60:0,')
# characters
rep('const NPC={};','const NPC={};const LOOKS=ERA.looks||{};const CUSTOM=ERA.custom||{};const RIGGED=ERA.rigged||{};')
rep('function play(a,name){if(a)a.cur=name}','''function play(a,name,fade=0.3){if(!a)return;if(a.rig){if(a.cur===name)return;const n=a.act[name]||a.act.idle;if(!n){a.cur=name;return}{const o=a.act[a.cur],u=o&&/^(walk|run)$/.test(a.cur)&&/^(walk|run)$/.test(name)?o.time/o.getClip().duration:-1;/* from walking to running on the same foot */n.reset().play();if(u>=0)n.time=u*n.getClip().duration}if(a.cur&&a.act[a.cur]&&a.act[a.cur]!==n)a.act[a.cur].crossFadeTo(n,fade,false);a.cur=name}else a.cur=name}''')
rep('function loadCustoms(){if(!GL)return;','''// rigged (skeleton + clips) models: realistic people who really walk
const MODELCACHE={};function getModel(n){return MODELCACHE[n]||(MODELCACHE[n]=loadModel(n).then(calmIdle))}
function attachRig(a,g,scale){const o=g.scene;o.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=true;if(m.isSkinnedMesh)m.frustumCulled=false;(Array.isArray(m.material)?m.material:[m.material]).forEach(x=>{if(x){x.metalness=0;x.roughness=Math.max(0.7,x.roughness||0.7)}})}});
  o.scale.setScalar(scale||1);a.g.remove(a.c);a.g.add(o);a.c=o;const mixer=new THREE.AnimationMixer(o);a.act={};g.animations.forEach(c=>a.act[c.name]=mixer.clipAction(c));if(!a.act.idle&&a.act.walk){const wc=g.animations.find(c=>c.name==="walk");a.act.idle=mixer.clipAction(THREE.AnimationUtils.subclip(wc,"idle",0,1,30))}if(!a.act.talk&&a.act.idle)a.act.talk=a.act.idle;a.rig=true;a.cur=null;a.mixer=mixer;play(a,"idle",0)}
function loadRigged(){for(const id in RIGGED){const r=RIGGED[id];getModel(r.file).then(g=>{if(NPC[id])attachRig(NPC[id],g,r.scale)}).catch(e=>console.warn("rigged",id,e))}}
function loadCustoms(){loadRigged();if(!GL)return;''')
# era-driven story hooks
repfunc('startNode','function startNode(id){return ERA.startNode(id,st,NPC)}\n')
rep('''  if(a==="euthArrive"){st.stage=1;const e=NPC.euthyphro;e.g.visible=true;e.g.position.set(12,0,-13);e.walk={pts:[[4,-10.5],[-8.4,-10.8]],i:0}}
  if(a==="euthLeave"){const e=NPC.euthyphro;e.walk={pts:[[0,-8],[14,-6],[30,-4]],i:0,hide:true}}
''','''  if(!a.startsWith("follow:")&&ERA.act)ERA.act(a,st,NPC);
''')
s=re.sub(r'flash\("✦ "\+\(\{woman:"The water-carrier",guard:"The guard",socrates:"Socrates"\}\)\[id\]\+" joined your school"\)','flash("✦ "+(ERA.names[id]||id)+" joined your school")',s)
rep('const PLOT={x:-3,z:26};','const PLOT=ERA.plot;')
repfunc('goalText','function goalText(){return ERA.goalText(st,NPC)}\n')
rep('function updateGoal(){$("goalT").textContent=goalText()||"";setMeter();if(st.stage===2&&(st.followers||[]).length>=3&&!st.toldTravel){',
    'function updateGoal(){$("goalT").textContent=goalText()||"";setMeter();if(st.ended&&(st.followers||[]).length>=(ERA.need||3)&&!st.toldTravel){')
repfunc('goalTarget','function goalTarget(){return (typeof dramaTarget==="function"&&dramaTarget())||ERA.goalTarget(st,NPC)}\n')
rep('function endGame(){st.stage=2;st.ended=true;','function endGame(){if(!st.ended&&typeof dramaHold==="function"&&dramaHold())return;try{setTexts();endAsk()}catch(e){}st.stage=ERA.endStage||2;st.ended=true;')
# BOOT: replace whole section
i=s.index('/* ======================= BOOT ======================= */');j=s.index('window.__dbg=')
boot=open('boot.js').read()
s=s[:i]+boot+s[j:]
open('engine.js','w').write(s);print('engine ok',len(s))
s=open('engine.js').read()
s=s.replace("dust.position.set(st.px,0,st.pz);for(let i=0;i<DM;i++){dPos[i*3]+=Math.sin(T*0.3+i)*0.002;dPos[i*3+1]+=Math.cos(T*0.2+i*1.3)*0.0015}",
 "dust.position.set(st.px,0,st.pz);for(let i=0;i<DM;i++){dPos[i*3]+=Math.sin(T*0.3+i)*0.002;dPos[i*3+1]+=ERA.snow?-dt*0.9:Math.cos(T*0.2+i*1.3)*0.0015;if(dPos[i*3+1]<0)dPos[i*3+1]=6}")
s=s.replace("new THREE.PointsMaterial({color:0xffc6d9,size:0.07,","new THREE.PointsMaterial({color:ERA.dustColor||0xffc6d9,size:ERA.snow?0.09:0.07,")
open('engine.js','w').write(s);print('dust ok')
s=open('engine.js').read()
s=s.replace('if(st.pat<=0){show("storm");return}','if(st.pat<=0){show(ERA.storm||"storm");return}')
s=s.replace('$("travelOk").textContent=ERA.next?"Travel on":"Keep building";','$("travelOk").textContent=ERA.next?"Travel on":"Keep building";$("meter").firstChild.textContent=(ERA.meterLabel||"Patience")+" ";')
open('engine.js','w').write(s);print('storm ok')
s=open('engine.js').read()
a='moonL.target.position.set(st.px,0,st.pz);'
assert s.count(a)==1
s=s.replace(a,'if(ERA.tick)ERA.tick(dt,T);'+a)
open('engine.js','w').write(s);print('tick ok')
s=open('engine.js').read()
s=s.replace('window.__dbg={','window.__dbg={Snd,R,moonL,scene,camera,carModel,CROWD,setPitch:(p)=>{pitch=p},info:()=>JSON.stringify(R.info.render),gt:()=>{const t=goalTarget();return t?t.id:null},',1)
open('engine.js','w').write(s);print('dbg ok')
# ---- realistic light for a chibi world: IBL, filmic tone, per-era mood ----
s=open('engine.js').read()
def R1(a,b):
  global s
  assert s.count(a)==1,a[:60]
  s=s.replace(a,b)
R1('R.toneMapping=THREE.NoToneMapping;','R.toneMapping=THREE.ACESFilmicToneMapping;')
R1('function mat(c,r=0.75,extra){return new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:r,metalness:0},extra||{}))}',
   'function mat(c,r=0.75,extra){const e=Object.assign({},extra||{});delete e.flatShading;return new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:r,metalness:0,envMapIntensity:0.55},e))}')
R1('scene.add(new THREE.Mesh(new THREE.SphereGeometry(600,32,16),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,',
   'const LP=Object.assign({sun:[0xfff0d8,2.2],dir:[.55,.5,.66],hemi:[0xdcefff,0xa89270,.35],zen:[.30,.60,.95],hor:[.86,.92,.97],fog:[0xd6e6f2,.006],exp:1.0},({'
   'athens:{sun:[0xffd29a,3.0],dir:[.72,.3,.5],hemi:[0xbcd6ff,0x86a65c,.34],zen:[.22,.48,.9],hor:[.9,.9,.84],fog:[0xe3e6e4,.0022],exp:0.74},'
   'rome:{sun:[0xffe6c4,2.7],dir:[-.5,.3,-.55],hemi:[0xcfe2ff,0xc4ccd8,.5],zen:[.30,.52,.86],hor:[.88,.92,.96],fog:[0xdbe6f0,.0035],exp:0.86},'
   'paris1791:{sun:[0xffd6a0,2.8],dir:[.6,.42,.55],hemi:[0xdce8f6,0xb09a78,.4],zen:[.25,.5,.88],hor:[.94,.9,.82],fog:[0xe6dccb,.0045],exp:0.8},'
   'paris1943:{sun:[0xffd2a0,2.1],dir:[-.62,.17,.42],hemi:[0xc4d0e2,0x6a6870,.5],zen:[.28,.38,.58],hor:[.88,.84,.8],fog:[0xb8b8bc,.013],exp:0.82},'
   'jerusalem:{sun:[0xfff2e0,2.4],dir:[.45,.6,.4],hemi:[0xe8f0ff,0xd8c8a0,.3],zen:[.2,.45,.88],hor:[.86,.9,.95],fog:[0xf0eadc,.004],exp:0.68},'
   'liang:{sun:[0xffe0b0,2.5],dir:[.58,.4,.5],hemi:[0xe4ecf2,0xb8a078,.35],zen:[.3,.52,.86],hor:[.95,.9,.8],fog:[0xe8dcc4,.006],exp:0.8},cordoba:{sun:[0xfff0d8,2.8],dir:[.5,.62,.45],hemi:[0xe8f0ff,0xd8c09a,.32],zen:[.22,.48,.9],hor:[.92,.9,.86],fog:[0xf0e6d4,.004],exp:0.72},konigsberg:{sun:[0xffe2b8,2.5],dir:[.62,.36,.48],hemi:[0xdde8f5,0xa08a6a,.35],zen:[.3,.5,.85],hor:[.94,.9,.82],fog:[0xdcd8cc,.006],exp:0.82},school:{sun:[0xffd8a0,2.4],dir:[.62,.34,.5],hemi:[0xdfeeff,0xb0a070,.35],zen:[.28,.52,.9],hor:[.98,.88,.72],fog:[0xeadcc0,.004],exp:0.85},today:{sun:[0xffad66,2.8],dir:[.78,.2,.3],hemi:[0xd8e0ff,0xb09070,.4],zen:[.28,.42,.78],hor:[1,.8,.6],fog:[0xf2c9a2,.008],exp:1.0}'
   '})[ERA.key]||{});R.toneMappingExposure=LP.exp*0.62;scene.fog=new THREE.FogExp2(LP.fog[0],LP.fog[1]*0.6);\n'
   'const SKYMAT=new THREE.ShaderMaterial({uniforms:{zen:{value:new THREE.Vector3(...LP.zen)},hor:{value:new THREE.Vector3(...LP.hor)},sd:{value:new THREE.Vector3(...LP.dir).normalize()},sc:{value:new THREE.Color(LP.sun[0])}},side:THREE.BackSide,depthWrite:false,fog:false,')
R1('fragmentShader:"varying vec3 vP;void main(){float h=clamp(vP.y,-.1,1.);vec3 zen=vec3(.30,.60,.95);vec3 hor=vec3(.82,.93,.99);vec3 c=mix(hor,zen,pow(max(h,0.),.6));float s=pow(max(dot(normalize(vec3(.55,.5,.66)),vP),0.),180.);c+=vec3(1.,.95,.8)*s*1.5;gl_FragColor=vec4(c,1.);}"})));',
   'fragmentShader:"uniform vec3 zen,hor,sd,sc;varying vec3 vP;void main(){float h=clamp(vP.y,-.1,1.);vec3 c=mix(hor,zen,pow(max(h,0.),.6));float d=max(dot(sd,vP),0.);c+=sc*(pow(d,900.)*6.+pow(d,40.)*.35+pow(d,6.)*.12);c=mix(c,hor*.8,smoothstep(.0,-.1,vP.y));gl_FragColor=vec4(c,1.);}"});\n'
   'scene.add(new THREE.Mesh(new THREE.SphereGeometry(600,32,16),SKYMAT));\n'
   '{const es=new THREE.Scene();es.add(new THREE.Mesh(new THREE.SphereGeometry(50,32,16),SKYMAT));const gnd=new THREE.Mesh(new THREE.CircleGeometry(49,24),new THREE.MeshBasicMaterial({color:new THREE.Color(LP.hemi[1]).multiplyScalar(.7)}));gnd.rotation.x=-Math.PI/2;gnd.position.y=-2;es.add(gnd);'
   'const pm=new THREE.PMREMGenerator(R);scene.environment=pm.fromScene(es,0.02).texture;pm.dispose()}')
R1('scene.add(new THREE.HemisphereLight(0xdcefff,0xa89270,0.62));','scene.add(new THREE.HemisphereLight(LP.hemi[0],LP.hemi[1],LP.hemi[2]*0.6));')
R1('const moonL=new THREE.DirectionalLight(0xfff2dc,0.95);','const moonL=new THREE.DirectionalLight(LP.sun[0],LP.sun[1]);')
R1('const moonPos=new THREE.Vector3(0.55,0.5,0.66).normalize().multiplyScalar(500);','const moonPos=new THREE.Vector3(...LP.dir).normalize().multiplyScalar(500);')
# cloud tint follows the mood
s=s.replace('new THREE.SpriteMaterial({map:cloudTex,fog:false,depthWrite:false,transparent:true,opacity:0.95})','new THREE.SpriteMaterial({map:cloudTex,fog:false,depthWrite:false,transparent:true,opacity:0.95,color:new THREE.Color(...LP.hor).lerp(new THREE.Color(1,1,1),.5)})',1)
# standing pose = the passing frame of the walk, arms down
R1('THREE.AnimationUtils.subclip(wc,"idle",0,1,30)','THREE.AnimationUtils.subclip(wc,"idle",8,9,30)')
# subtle filmic vignette

open('engine.js','w').write(s);print('light ok')
s=open('engine.js').read()
a='function flashUsed(k){const u=$("used");u.textContent="✦ You used: "+CARDS[k].title;'
assert s.count(a)==1
s=s.replace(a,'function flashUsed(k){if(!CARDS[k]||!(st.cards.includes(k)||PROFILE.cards.includes(k)))return;const u=$("used");u.textContent="✦ You used: "+CARDS[k].title;')
a='$("choices").innerHTML=cur.choices.map((c,i)=>`<button data-i="${i}">${c[0]}</button>`).join("")'
assert s.count(a)==1
s=s.replace(a,'$("choices").innerHTML=cur.choices.map((c,i)=>{const own=c[3]&&CARDS[c[3]]&&(st.cards.includes(c[3])||PROFILE.cards.includes(c[3]));return `<button data-i="${i}"${own?\' style="border-color:#e9a070"\':""}>${own?"✦ ":""}${c[0]}</button>`}).join("")')
open('engine.js','w').write(s);print('cards ok')
exec(open('mk_world.py').read())
