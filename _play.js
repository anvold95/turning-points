// ======================= THE STORY IS PLAYED =======================
// Nobody has to read their way through an age. People talk in short bubbles while you walk together, you answer with your feet (step onto the side you believe in),
// the missions are the story, and an idea is given for something you did. The long conversations are still there for whoever wants them.
// A beat: ["say",who,[lines],o] ["walk",who,[x,z],[lines],o] ["feet",who,question,[[label,right,reply]..],o] ["ms",id,who,line,o] ["tie",a,b,[lines a],[lines b],o] ["crowd"] ["end",who,[lines]]
// o: {pre: act before, act: act after (or several), card, st: story stage reached, g: goal text}
const PLAYS={
athens:[["say","socrates",["Ah, a stranger! Walk with me.","My feet think better than I do."],{g:"Find Socrates"}],
 ["walk","socrates",[-13,-7],["They say I ruin the young.","I only ask questions.","For example: what is courage?"],{g:"Walk with Socrates"}],
 ["feet","socrates","Quick! What is courage?",[["Never running away",0,"So whoever runs to fetch help is a coward?"],["Not being afraid",0,"Then a drunk is the bravest man in Athens."],["I’m not sure",1,"Ha! That makes two of us."]],{card:"ignorance"}],
 ["ms","thief","socrates","That boy has somebody’s purse! Is he wicked? Go and find out!",{g:"Catch the boy"}],
 ["say","socrates",["You looked at ONE boy, not at “thieves”.","One real case can sink a whole rule."],{card:"counter",g:"Tell Socrates what happened"}],
 ["say","euthyphro",["Out of my way! I am taking my own father to court!","The gods approve. I know what is right."],{pre:"euthArrive",g:"Who is that in such a hurry?"}],
 ["feet","euthyphro","It is good BECAUSE the gods love it!",[["Yes, that’s why",0,"And if they loved theft tomorrow?"],["They love it because it’s good",1,"…Then what makes it good? I… I am late. Goodbye!"]],{card:"dilemma",act:"euthLeave",st:2}],
 ["say","woman",["I carry water past wise men all day.","He is the only one who ever asked ME something.","I’m coming to your school."],{act:"follow:woman",g:"The woman with the water jar"}],
 ["say","socrates",["They vote before the water clock runs out.","Don’t save me. Make them think."],{act:"follow:socrates",g:"Back to Socrates"}],["crowd"]],
liang:[["say","wen",["You are late! The king wants numbers tonight.","War numbers. Come."],{g:"Find the court official"}],
 ["walk","wen",[-5,2],["Bai counts soldiers.","Mengzi counts hearts.","The king can only listen to one of them."],{st:1,g:"Walk with the official"}],
 ["ms","child","mengzi","Quick! The child, by the well!",{g:"Run to the well!"}],
 ["feet","mengzi","You ran. Why?",[["To be praised",0,"Nobody was looking."],["I just ran",1,"Yes! That is the sprout. Everybody has it."],["For her parents",0,"You have never met them."]],{card:"sprouts",st:2}],
 ["ms","ox","mengzi","They are leading that ox to be killed, and it knows. Take the rope and bring it to the meadow.",{g:"Lead the ox to the meadow"}],
 ["say","bai",["Very touching. A kind king loses wars.","Promise them profit, and they will march."],{g:"Minister Bai has something to say"}],
 ["feet","bai","What should a king ask first?",[["What do I gain?",0,"Then every minister asks it. And every son."],["What is right?",1,"…And they would follow him for THAT? Hm."]],{card:"profit",act:"follow:bai",st:3}],
 ["say","mengzi",["They call him a king. Is he one?","A thing must earn its name.","The court is listening now. Go to them!"],{card:"names",act:"follow:mengzi",g:"Back to Mengzi"}],["crowd"]],
rome:[["say","lucius",["You are the Greek? My brother drowned in that river.","Come. Galen needs hands."],{g:"Find Lucius"}],
 ["walk","lucius",[-32,-1],["He was nineteen.","The emperor says: bear it.","You tell me how."],{st:1,g:"Walk with Lucius"}],
 ["ms","sick","galen","One at a time! And think before you lift!",{g:"Carry in the sick"}],
 ["feet","galen","The fever spreads. What is in our power?",[["Boiling the water",1,"Good. That we can do. Tonight."],["Who dies",0,"Not even I decide that."],["What the gods want",0,"I have asked. No reply so far."]],{card:"control",act:"follow:galen",st:2}],
 ["ms","letter","galen","A page of the emperor’s, lying in the snow! Put it back before somebody reads it.",{g:"Take back the emperor’s page"}],
 ["say","marcus",["You read it. So you know: I am afraid as well.","It isn’t the cold that hurts. It is what I tell myself about it.","Shouting! The prisoners’ pen. It’s Lucius. RUN!"],{card:"judgement",act:"crisis",g:"The emperor is awake"}],
 ["tie","lucius","envoy",["Get out of my way!","His people killed my brother!","I’ll make him pay!"],["I also lost one.","At the river.","The same ice."],{g:"Get between them!"}],
 ["feet","lucius","Give me ONE reason!",[["It won’t bring him back",0,"I KNOW that!"],["What you do next is yours",1,"…Mine. Yes. That, at least, is mine."]],{card:"obstacle",act:["follow:lucius","follow:envoy"],st:4}],["crowd"]],
cordoba:[["say","yusuf",["They are carrying his books into the square!","All of them. Come!"],{g:"Find Yusuf the scribe"}],
 ["walk","yusuf",[-1,-1],["Ibn Rushd reads Aristotle AND the Quran.","Some people find that one book too many."],{st:1,g:"Run with Yusuf"}],
 ["ms","books","ibnrushd","It is burning at one end. Save what you can carry!",{g:"Save the books"}],
 ["feet","ibnrushd","Faith says one thing, reason another. So?",[["One of them must lose",0,"Then one of them was never true."],["Truth can’t fight truth",1,"So if they quarrel, I have read one of them badly."]],{card:"truth"}],
 ["ms","copy","ibnrushd","And THAT line I never wrote. One of three scribes did. Find out who.",{g:"Who changed the page?"}],
 ["say","ibnrushd",["Every text has an outside and an inside.","Now talk to Abu Bakr. He is no fool."],{card:"interpret",st:2,g:"Tell Ibn Rushd who it was"}],
 ["say","abubakr",["I don’t hate books.","I am afraid of what people do with them."],{g:"Abu Bakr, by the fountain"}],
 ["feet","abubakr","So should everybody be allowed to read them?",[["No. Lock them away",0,"Then they will read them in the dark, and badly."],["Yes, and learn to ask",1,"Teach them HOW to ask? …That I can live with."]],{card:"proof",act:["follow:abubakr","follow:ibnrushd"],st:3}],["crowd"]],
konigsberg:[["say","clock",["Half past three! Set your watch, here he comes!","His servant is ill. YOU walk with him."],{g:"Find the clockmaker"}],
 ["ms","walk","clock","Every corner on the second. Not late. And not early!",{st:1,g:"Walk with Professor Kant"}],
 ["feet","kant","Why do grown people let others think for them?",[["They are stupid",0,"No. They are comfortable."],["It’s easier",1,"Exactly! Laziness and fear. Not lack of brains."]],{card:"sapere"}],
 ["ms","bridges7","kant","All seven bridges, once each. Everybody’s uncle has done it. Don’t believe the uncle: walk!",{g:"Seven bridges, once each"}],
 ["say","kant",["You did not ask anybody. You tried.","THAT is enlightenment. Tell Johann."],{st:2,g:"Tell Kant what you found"}],
 ["say","johann",["Thinking? I have a master for that."],{g:"Johann, at the bridge"}],
 ["feet","johann","He says: work, and don’t ask why. What now?",[["Obey and be quiet",0,"That is what I do. It makes me so tired."],["Do the work. Ask out loud",1,"Both? One can do BOTH?"]],{card:"publicreason",act:"follow:johann",st:3}],
 ["feet","kant","May I tell a lie, just this once?",[["If it helps me",0,"And if everybody did?"],["Only if everybody may",1,"Then nobody would believe anybody. There is your answer."]],{card:"universal",act:"follow:kant"}],["crowd"]],
paris1791:[["say","marie",["Twelve loaves, and a street full of mouths!","Help me throw!"],{g:"Find Marie at the bread stall"}],
 ["ms","bread","marie","One each! And remember who has had one!",{g:"Throw the bread"}],
 ["walk","marie",[-5,-4],["We walked to Versailles for that bread.","In the rain. With pitchforks.","Then they wrote down the rights of man. MAN!"],{st:1,g:"Walk with Marie"}],
 ["feet","gouges","A law! And who agreed to it?",[["God",0,"He did not sign it. I looked."],["The strongest",0,"Then wait until I have stronger friends."],["The people",1,"Good. Then let us count the people."]],{card:"consent"}],
 ["feet","gouges","“All men are born free.” Who is missing?",[["Nobody",0,"Who baked your bread this morning?"],["Half of us",1,"HALF of us! At last, somebody who can count."]],{card:"everyone",st:2}],
 ["ms","post","gouges","Six posters. Don’t let the Guard see you!",{g:"Put up the posters"}],
 ["say","marie",["I saw them. I can’t read.","But I know what they say."],{act:"follow:marie",st:3,g:"Back to Marie"}],
 ["say","gouges",["They are coming for my press.","Talk to them. I’ll do the shouting."],{act:"follow:gouges",g:"Olympe’s press is in danger"}],["crowd"]],
paris1943:[["say","waiter",["In, quickly. It is warm here.","Don’t look at the man by the window."],{g:"Find the waiter"}],
 ["say","beauvoir",["Listen to them: “I had no choice.”","Everybody in here says it."],{st:1,g:"The woman who is writing"}],
 ["feet","beauvoir","This knife was made to cut paper. And you?",[["I was born this way",0,"By whose drawing? Show me."],["I decide as I go",1,"Yes. First you are here. Then you become somebody."]],{card:"essence"}],
 ["ms","contact","waiter","Somebody in here wants the envelope. The RIGHT somebody. Look closely.",{g:"Find the right stranger"}],
 ["ms","leaf","waiter","Five letterboxes. After curfew. If you hear boots, stand still.",{st:2,g:"After curfew"}],
 ["feet","waiter","I only bring the coffee. I had no choice, had I?",[["No. It’s the war",0,"That is what I say too. It doesn’t help."],["You opened the door",1,"…I did. This morning. I could have stayed in bed."]],{card:"badfaith",act:"follow:waiter",st:3}],
 ["say","beauvoir",["The patrol comes at eleven.","Until then, everybody in here is still deciding."],{act:"follow:beauvoir",g:"Back to Simone de Beauvoir"}],["crowd"]],
jerusalem:[["say","dan",["The man in the glass box! The whole world wants a monster.","Come and meet somebody who looked at him."],{g:"Find Dan the reporter"}],
 ["walk","dan",[-6,0],["My paper wants horns on him.","He looks like a man who has lost his umbrella."],{st:1,g:"Walk with Dan"}],
 ["ms","who","arendt","Put on the headphones. Listen for sentences in which nobody does anything.",{g:"Listen to the trial"}],
 ["feet","arendt","So. What did you hear?",[["A monster",0,"I looked for one. It would have been easier."],["A man who never stopped to think",1,"Yes. THAT is what frightens me."]],{card:"thinking"}],
 ["feet","arendt","He says he only obeyed.",[["Then it’s not his fault",0,"A child obeys. A grown man supports."],["To obey is to help",1,"Without thousands who “only obeyed”, nothing moves."]],{card:"obedience",st:2}],
 ["ms","reel","dan","Five cans of film. The car leaves on the minute!",{g:"Carry the film to the car"}],
 ["say","dan",["Now the headline. “Monster” sells.","…No. I’ll write what she said."],{act:"follow:dan",st:3,g:"Back to Dan"}],
 ["say","arendt",["The gallery is going home.","What will they take with them?"],{act:"follow:arendt",g:"Back to Hannah Arendt"}],["crowd"]],
today:[["say","kai",["My wrist! And four dinners getting cold.","Can you carry?"],{g:"Find Kai the courier"}],
 ["ms","round","kai","Four doors. Don’t run with four boxes!",{g:"Deliver the dinners"}],
 ["walk","kai",[-3,4],["The app says: well done.","The app says: faster.","And they want a ROAD through here. See?"],{st:1,g:"Walk with Kai"}],
 ["feet","leguin","What did people invent first?",[["A spear",0,"So they say. Spears get the better stories."],["A bag",1,"A bag! To carry home the berries. And the baby."]],{card:"bag",st:2}],
 ["feet","latour","Four in the morning. Who slows the cars down?",[["The driver’s conscience",0,"At four in the morning? Ha!"],["That bump",1,"The bump! A policeman who lies down."]],{card:"actants",st:3}],
 ["ms","garden","leguin","The mowers start at six. Nobody asked who sleeps in the grass.",{g:"Get the hedgehogs out"}],
 ["say","leguin",["People, bumps, hedgehogs.","Put them all in the bag, and tell THAT story."],{act:["follow:kai","follow:latour","follow:leguin"],st:4,g:"Back to Ursula K. Le Guin"}],["crowd"]]};
// what the hands have to do, in a line. The people say the rest
const PHOW={thief:"Run, and cut him off",child:"Run!",ox:"Walk BEHIND it. Running scares it",sick:"Stand by a man. Lift. Walk to Galen’s door",letter:"Pick up the page. Walk, don’t run. Stay out of the light",books:"Pile them up. The higher, the slower",copy:"Read all three. Look at what lies about",walk:"Stay at his side. On the second",bridges7:"Cross every bridge once",bread:"Tap a raised hand to throw. One each!",post:"Stand still at a board to paste. Keep out of sight",contact:"Says the snow is early · Never asks your name · Left-handed",leaf:"Walk softly. Hear boots? Stand still",who:"Press when nobody seems to have DONE it",reel:"Don’t run with a full pile",round:"Four doors. Running drops the pile",garden:"Get behind them. Slowly"};
const PLY={lock:0,again:0,i:-1,b:null,t:0,say:[],R:[],ask:null,tail:[],tr:[],f:0};
const plOn=()=>!!PLAYS[ERA.key]&&!window.__old&&!CLASSROOM&&st.sc!=null&&st.sc>=0&&!st.ended&&!(SW&&SW.verdict),plBeat=()=>plOn()?PLAYS[ERA.key][st.sc]:null;
function plOpt(b){const o=b&&b[b.length-1];return o&&typeof o==="object"&&!Array.isArray(o)?o:{}}
const plWho=b=>!b?null:b[0]==="ms"?b[2]:b[0]==="crowd"?null:b[1];
const plHold=id=>{const b=plBeat();return !!b&&b[0]!=="crowd"&&(plWho(b)===id||b[0]==="tie"&&b[2]===id)};
// somebody the story still needs does not walk off to the school yet
function plNeeds(id){if(!plOn()||!PLAYS[ERA.key])return false;return PLAYS[ERA.key].slice(st.sc+(PLY.b?0:1)).some(b=>plWho(b)===id||b[0]==="tie"&&b[2]===id)}
// ---- bubbles: one short line at a time, big enough to read while walking ----
function plSay(who,t,sec,cls){for(const q of PLY.say)if(q.w!==who&&q.t>0)q.t=0;let e=PLY.say.find(q=>q.w===who);if(!e){e={w:who,el:document.createElement("div")};document.body.appendChild(e.el);PLY.say.push(e)}e.el.className="pbub "+(cls||"");e.el.textContent=t;void e.el.offsetWidth;e.el.classList.add("on");e.t=sec||plTime(t);$("sight").classList.remove("on");const n=who.n;if(n&&n.act&&n.act.talk&&!n.walk)play(n,"talk",.25);if(Snd.tick)for(let i=0;i<4;i++)setTimeout(()=>Snd.tick(who.k),i*85);return e}
const plTime=t=>1.15+t.split(/\s+/).length*.29,plNpc=id=>{const n=NPC[id];return n?PLY["w_"+id]||(PLY["w_"+id]={n,k:id,p:()=>n.g.position}):null},plMe={k:"me",p:()=>player.g.position};
function plSayTick(dt){for(let i=PLY.say.length-1;i>=0;i--){const e=PLY.say[i],p=e.w.p();e.t-=dt;if(e.t<=0){e.el.classList.remove("on");if(e.w.n&&!e.w.n.walk&&e.t>-dt*1.5)play(e.w.n,"idle",.3);if(e.t<-.5){e.el.remove();PLY.say.splice(i,1)}continue}
  _mv.set(p.x,p.y+(e.w===plMe?1.72:1.78),p.z).project(camera);const back=_mv.z>1,w=Math.min(150,innerWidth*.36);let lt=1e9;if(e.w!==plMe)for(const r of PLY.R)if(r.bx&&!r.no)lt=Math.min(lt,r.bx[1]-r.bx[3]-14);const x=back?innerWidth/2:Math.max(w,Math.min(innerWidth-w,(_mv.x+1)/2*innerWidth)),y=back?innerHeight*.3:Math.max(190,Math.min(innerHeight*.72,lt,(1-_mv.y)/2*innerHeight));e.el.style.transform=`translate(${x.toFixed(0)}px,${y.toFixed(0)}px) translate(-50%,-100%)`;e.el.style.opacity=mode==="walk"||mode==="open"?"":0}}
// ---- rings on the ground: stand in one, and you have answered ----
const _plG={};function plRing(x,z,label,o){const p=msFree(x,z,.5);x=p[0];z=p[1];const g=new THREE.Group(),m=c=>new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.85,depthWrite:false,side:THREE.DoubleSide,fog:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-8});_plG.r=_plG.r||new THREE.RingGeometry(.66,.78,44).rotateX(-Math.PI/2);_plG.d=_plG.d||new THREE.CircleGeometry(.66,40).rotateX(-Math.PI/2);const r=new THREE.Mesh(_plG.r,m(0x49c2ff)),d=new THREE.Mesh(_plG.d,m(0x9fe4ff));d.material.opacity=.32;d.position.y=.01;g.add(r);g.add(d);g.position.set(x,floorAt(x,z)+.06,z);g.traverse(q=>{q.raycast=()=>{};q.userData.noBatch=q.userData.noMap=1;q.renderOrder=4});scene.add(g);const el=document.createElement("button");el.className="plab";el.textContent=label;document.body.appendChild(el);const R=Object.assign({x,z,g,r,d,el,f:0,s:0},o);el.addEventListener("click",()=>{walkTo={x:R.x,z:R.z,stuck:0}});PLY.R.push(R);return R}
function plClear(){for(const r of PLY.R){scene.remove(r.g);r.el.remove()}PLY.R=[]}
function plRingTick(dt){for(const r of PLY.R.slice()){r.s=Math.min(1,r.s+dt*3);const d=Math.hypot(r.x-st.px,r.z-st.pz),on=d<.78&&!r.no&&PLY.lock<=0;r.f=Math.max(0,Math.min(1,r.f+(on?dt/.62:-dt*2.4)));const k=r.s*(1+Math.sin(T*3+r.x)*.03);r.g.scale.set(k,1,k);r.d.scale.setScalar(.35+.65*(on||r.f?r.f:1));r.d.material.opacity=r.f>0?.75:.3;
  _mv.set(r.x,r.g.position.y+.42,r.z).project(camera);const vis=_mv.z<1&&mode==="walk";r.el.style.opacity=vis?(r.no?0:1):0;if(vis){const w=(r.w=r.w||r.el.offsetWidth||140)/2+4,h=r.h=r.h||r.el.offsetHeight||50;const X=Math.max(w+4,Math.min(innerWidth-w-4,(_mv.x+1)/2*innerWidth));let Y=(1-_mv.y)/2*innerHeight;
    // two answers never lie on top of each other: the later one moves up until it is free
    for(let n=0;n<4;n++){const q=PLY.R.find(q=>q!==r&&q.bx&&!q.no&&PLY.R.indexOf(q)<PLY.R.indexOf(r)&&Math.abs(q.bx[0]-X)<q.bx[2]+w&&Y>q.bx[1]-q.bx[3]-3&&Y-h<q.bx[1]+3);if(!q)break;Y=q.bx[1]-q.bx[3]-6}
    r.bx=[X,Y,w,h];r.el.style.transform=`translate(${X.toFixed(0)}px,${Y.toFixed(0)}px) translate(-50%,-100%)`}else r.bx=null;if(r.f>=1&&!r.dn){r.dn=1;r.cb(r)}}}
// the answers lie in front of you, fanned out round the one who asks
// and never inside a wall or behind one: if the way there is shut, the nearest open place round you is taken
function plSpot(x,z,j){const free=(x,z)=>{for(let k=1;k<=6;k++)if(blocked(st.px+(x-st.px)*k/6,st.pz+(z-st.pz)*k/6))return false;return PLY.R.every(r=>Math.hypot(r.x-x,r.z-z)>1.45)};if(blocked(st.px,st.pz)||free(x,z))return[x,z];const a0=Math.atan2(x-st.px,z-st.pz);for(const R of[1.7,1.35,2.2,2.8])for(let k=1;k<=12;k++){const a=a0+(k%2?1:-1)*Math.ceil(k/2)*.5,X=st.px+Math.sin(a)*R,Z=st.pz+Math.cos(a)*R;if(free(X,Z))return[X,Z]}return[x,z]}
function plFan(x,z,L,cb){plClear();const dx=x-st.px,dz=z-st.pz,l=Math.hypot(dx,dz)||1,f=[dx/l,dz/l],n=L.length,S=n>2?[[-1.5,1.05],[0,1.9],[1.5,1.05]]:n>1?[[-1.2,1.3],[1.2,1.3]]:[[0,1.6]];PLY.face=[x,z,2.4];
  L.map((l,i)=>[l,i]).sort((a,b)=>hSeed(hday()+a[0][0]+st.sc)-hSeed(hday()+b[0][0]+st.sc)).forEach(([l,i],j)=>{const [a,b]=S[j]||S[0];const q=plSpot(st.px+f[0]*b-f[1]*a,st.pz+f[1]*b+f[0]*a,j);plRing(q[0],q[1],l[0],{l,i,cb})});PLY.lock=.5}
// the picture turns to whoever is speaking, as long as you are not turning it yourself
function plFace(dt){const F=PLY.face;if(!F)return;if((F[2]-=dt)<=0||look&&look.id!=null){PLY.face=null;return}if(!input.mx&&!input.mz&&!walkTo){const e=Math.atan2(F[0]-st.px,F[1]-st.pz)-facing;facing+=Math.atan2(Math.sin(e),Math.cos(e))*Math.min(1,dt*8)}const w=Math.atan2(-(F[0]-st.px),-(F[1]-st.pz))-st.yaw+.2;st.yaw+=Math.atan2(Math.sin(w),Math.cos(w))*Math.min(1,dt*4)}
// ---- an idea, as a card that turns up and goes into your head ----
function plCard(k){const c=CARDS[k];if(!c)return;try{$("ideaCount").textContent=st.cards.length}catch(e){}const e=document.createElement("div");e.className="pcard";e.innerHTML=`<svg viewBox="0 0 64 64">${c.glyph||""}</svg><b></b><span></span>`;e.querySelector("b").textContent=c.title;e.querySelector("span").textContent=c.body.split(/(?<=[.?!])\s/)[0];document.body.appendChild(e);Snd.sting?Snd.sting("card"):Snd.chime(1);buzz(35);for(const q of PLY.say)q.t=0;PLY.hold=4.6;const off=()=>{if(e.off)return;e.off=1;PLY.hold=0;e.classList.add("go");setTimeout(()=>e.remove(),750)};e.onclick=off;setTimeout(off,4600)}
// ---- moving on ----
function plNext(){const b=PLAYS[ERA.key][st.sc],o=plOpt(b);if(o.act)plActs(o.act);if(o.card){PLY.hold=b[0]==="feet"?1.7:.5;if(!st.cards.includes(o.card))st.cards.push(o.card);setTimeout(()=>plCard(o.card),b[0]==="feet"?1500:300)};if(o.st)st.stage=Math.max(st.stage,o.st);plClear();st.sc++;PLY.b=null;PLY.t=0;PLY.i=-1;save();try{updateGoal()}catch(e){}WY.t=0}
function plActs(a){for(const q of[].concat(a)){if(q==="euthLeave")setTimeout(()=>doAct(q),2600);else doAct(q)}}
function plPathTo(n,x,z){const p=n.g.position,s=[st.px,st.pz],f=WY.f;const F=wyField(x,z);if(!F)return[[x,z]];WY.f=F;st.px=p.x;st.pz=p.z;let P=null;try{P=wyTrace(x,z)}catch(e){}st.px=s[0];st.pz=s[1];WY.f=f;if(!P||P.length<2)return[[x,z]];return P.filter((q,i)=>i%4===3||i===P.length-1)}
function plTick(dt){if(PLY.lock>0)PLY.lock-=dt;if(PLY.say.length)plSayTick(dt);plRingTick(dt);plTail(dt);plFace(dt);document.body.classList.toggle("plAsk",!MS.cur&&(PLY.R.length>0||PLY.say.length>0));document.body.classList.toggle("plOn",plOn()&&!st.storyDone);if(PLY.hold>0){PLY.hold-=dt;return}
  if(st.sc===undefined&&PLAYS[ERA.key]&&mode==="walk"){st.sc=(!st.stage&&!st.ended)?0:-1;save()}
  if(!plOn()){if(PLY.b){PLY.b=null;plClear()}plDoubtTick(dt);return}if(mode!=="walk"||IN.on||IN.lv)return;
  // whoever took the long way (the conversations) is not made to do it twice
  const L=PLAYS[ERA.key];if(PLY.b===null){let j=-1;L.forEach((b,i)=>{const s=plOpt(b).st;if(i>=st.sc&&s&&s<=st.stage)j=i});if(j>=0){st.sc=j+1;save()}if(st.storyDone&&L[st.sc]&&L[st.sc][0]!=="crowd")st.sc=L.length-1}
  const b=L[st.sc];if(!b){return}if(b!==PLY.b){PLY.b=b;plClear();for(const q of PLY.say)if(q.t>20)q.t=0;PLY.i=-1;PLY.t=0;PLY.wt=0;PLY.mt=0;const o=plOpt(b);if(o.pre&&!PLY["p"+st.sc]){PLY["p"+st.sc]=1;doAct(o.pre)}try{updateGoal()}catch(e){}}
  if(MS.cur){PLY.inms=1;if(PLY.R.length){plClear();PLY.i=-1;for(const q of PLY.say)q.t=0}return}
  const k=b[0];if(k==="crowd"){if(!st.storyDone){regroup(false);endGame();try{updateGoal()}catch(e){}}plDoubtTick(dt);return}
  const n=NPC[plWho(b)];if(!n||!n.g)return;const p=n.g.position,d=Math.hypot(p.x-st.px,p.z-st.pz),W=plNpc(plWho(b));
  if(d<7&&!n.walk&&k!=="tie"){let e=Math.atan2(st.px-p.x,st.pz-p.z)-n.g.rotation.y;e=Math.atan2(Math.sin(e),Math.cos(e));n.g.rotation.y+=e*Math.min(1,dt*4)}
  if(k==="say"){if(PLY.i<0){if(d<3&&!n.walk){PLY.i=0;PLY.t=0}else if(d<9&&!PLY.hi&&(PLY.hi=1)){}return}PLY.t-=dt;if(PLY.t<=0){if(PLY.i<b[2].length){if(!PLY.i)PLY.face=[p.x,p.z,1.6];plSay(W,b[2][PLY.i]);PLY.t=plTime(b[2][PLY.i])+.15;PLY.i++}else plNext()}return}
  if(k==="walk"){const T0=b[2],at=Math.hypot(p.x-T0[0],p.z-T0[1])<1.1;if(PLY.i<0){if(d<3.2&&!n.walk){PLY.i=0;PLY.t=0}return}
    if(d>6.5&&n.walk){n.walk=null;play(n,"idle",.3);PLY.wt=1;if(PLY.i<b[3].length+9)plSay(W,["Coming?","This way!","Keep up!"][Math.random()*3|0],1.8)}else if(!n.walk&&!at&&d<4&&PLY.lock<=0){n.lead=1;n.walk={pts:plPathTo(n,T0[0],T0[1]),i:0};PLY.wt=0}
    if((PLY.t-=dt)<=0&&PLY.i<b[3].length&&d<6.5){plSay(W,b[3][PLY.i]);PLY.t=plTime(b[3][PLY.i])+1.1;PLY.i++}
    if(at&&PLY.i>=b[3].length&&PLY.t<=.9){n.walk=null;n.lead=0;plNext()}else if((PLY.mt+=dt)>75){n.walk=null;n.lead=0;plNext()}return}
  if(k==="feet"){if(PLY.i<0){if(d<3.4&&!n.walk){PLY.i=0;plSay(W,b[2],99,"ask");plFan(p.x,p.z,b[3],r=>{const l=r.l;PLY.lock=1.2;for(const e of PLY.say)if(e.w===W)e.t=0;plSay(W,l[2],plTime(l[2])+.6,l[1]?"yes":"no");if(l[1]){Snd.chime(1);buzz(25);PLY.i=1;PLY.t=plTime(l[2])*.8;for(const q of PLY.R)if(q!==r)q.no=1;play(n,n.act&&n.act.cheer?"cheer":"talk",.2)}else{Snd.thud();buzz(15);r.no=1;r.dn=0;r.f=0;r.r.material.color.set(0x9aa0a6);PLY.again=plTime(l[2])+.8}})}return}
    if(PLY.i===0){if(PLY.again>0&&(PLY.again-=dt)<=0)plSay(W,b[2],99,"ask");if(d>11){plClear();for(const e of PLY.say)e.t=0;PLY.i=-1}return}if((PLY.t-=dt)<=0)plNext();return}
  if(k==="ms"){const m=MS.L.find(q=>q.id===b[1]);if(!m||((st.ms||{})[b[1]]||{}).d){plNext();return}if(PLY.inms){PLY.inms=0;PLY.fail=(PLY.fail||0)+1;if(PLY.fail>1){PLY.fail=0;plSay(W,"You tried. That counts. Come.");plNext();return}PLY.i=-1}
    if(PLY.i<0){if(d<3.4&&!n.walk||msDist(m.x,m.z)<2.2){PLY.i=0;plSay(W,b[3]);PLY.t=plTime(b[3])}return}
    if((PLY.t-=dt)<=0&&PLY.i===0){PLY.i=1;PLY.story=m.id;MS.track=m;const hw=PHOW[m.id];if(hw)setTimeout(()=>{for(const q of PLY.say)q.t=0;if(MS.cur===m)usSight(m.icon+" "+m.title,hw,"",m.id==="contact"?30:6)},700);try{msBegin(m)}catch(e){console.warn("beat",e);plNext()}}return}
  if(k==="tie"){const A=NPC[b[1]],B=NPC[b[2]],a=A.g.position,c=B.g.position;if(PLY.i<0){if(A.walk)return;PLY.i=0;PLY.h=0;const v=[c.x-a.x,c.z-a.z],l=Math.hypot(v[0],v[1])||1;PLY.m=[a.x+v[0]*.5,a.z+v[1]*.5];PLY.u=[v[0]/l,v[1]/l];const f=msFree(PLY.m[0],PLY.m[1],.6);PLY.m=f;A.walk={pts:[[f[0]-PLY.u[0]*1.5,f[1]-PLY.u[1]*1.5]],i:0};B.walk={pts:[[f[0]+PLY.u[0]*1.5,f[1]+PLY.u[1]*1.5]],i:0}}
    const m=PLY.m,me=Math.hypot(m[0]-st.px,m[1]-st.pz);if(me<9&&!A.walk&&!B.walk){A.g.rotation.y=Math.atan2(m[0]-a.x,m[1]-a.z);B.g.rotation.y=Math.atan2(m[0]-c.x,m[1]-c.z);if((PLY.t-=dt)<=0){const q=PLY.i%2,L=b[3+q],i=PLY.i>>1;PLY.i++;const s=L[i%L.length];plSay(plNpc(b[1+q]),s,null,q?"":"no");PLY.t=plTime(s)*.72}}
    if(!PLY.R.length)plRing(m[0],m[1],"Stand here!",{cb:()=>{}});const r=PLY.R[0];r.dn=0;if(r.f>=1){PLY.h+=dt;r.r.material.color.set(0x7fe07a);r.el.textContent="Hold on! "+Math.max(0,Math.ceil(6-PLY.h));if(PLY.h>6)plNext()}else{PLY.h=Math.max(0,PLY.h-dt);r.r.material.color.set(0x49c2ff);r.el.textContent="Stand here!"}return}}
// where the light on the ground leads, and what the line at the top says
function plGoal(){const b=plBeat();if(!b)return null;if(PLY.R.length&&b[0]==="feet")return[st.px,st.pz,"x"];if(b[0]==="crowd")return null;if(b[0]==="tie"&&PLY.m)return[PLY.m[0],PLY.m[1],"t"];if(b[0]==="ms"){const m=MS.L.find(q=>q.id===b[1]),n=NPC[b[2]];if(m&&n&&msDist(m.x,m.z)<msDist(n.g.position.x,n.g.position.z))return[m.x,m.z,"m"+b[1]]}const n=NPC[plWho(b)];return n&&n.g?[n.g.position.x,n.g.position.z,"p"+st.sc]:null}
function plText(){const b=plBeat();if(!b||b[0]==="crowd")return null;const o=plOpt(b);return o.g||(b[0]==="feet"?"Step onto your answer":null)}
// ---- the crowd: ask somebody what they think, and answer with your feet. Whoever changes their mind walks with you ----
const plCan=c=>!!c&&!!c.claim&&!c.used&&c.op<=.25&&st.storyDone&&typeof swayOn==="function"&&swayOn()&&SW.clock>0&&!window.__old&&!CLASSROOM;
const plSent=t=>{const s=t.split(/(?<=[.?!…])\s+/);let o=s[0];for(let i=1;i<s.length&&(o+" "+s[i]).split(" ").length<=16;i++)o+=" "+s[i];return o};
function plDoubt(c){if(PLY.ask)return;const C=ERA.crisis,cl=c.claim,W={k:"c"+c.i,p:()=>c.g.position};if(c.mate){c.mate.mate=null;c.mate.state="stand";c.mate=null}c.state="greet";c.prev="stand";c.gT=999;if(c.bub)c.bub.classList.remove("on");citAct(c,"talk");PLY.ask={c,W,bad:0,t:0};swayGather(c);Snd.click();plSay(W,plSent(cl.t),99,"ask");
  const K=st.cards.filter(k=>C.use[k]),right=[cl.weak,cl.also].filter(k=>K.includes(k));let L=K.filter(k=>!right.includes(k)).slice(0,2);L=(right.length?[right[0]]:[]).concat(L);plFan(c.x,c.z,L.map(k=>[CARDS[k].title,right.includes(k)?1:0,k]),r=>plAnswer(r))}
function plAnswer(r){const A=PLY.ask;if(!A)return;const c=A.c,cl=c.claim,C=ERA.crisis,k=r.l[2],ok=r.l[1];PLY.lock=1.4;SW.clock--;SW.tut=1;try{swayFoe()}catch(e){}plSay(plMe,plSent(C.use[k].ask),2.6);
  PLY.face=[c.x,c.z,1.8];if(ok){questOwn(k);A.done=1;A.t=1.5;for(const q of PLY.R)if(q!==r)q.no=1}else{A.bad++;Snd.thud();r.no=1;r.dn=0;r.f=0;r.r.material.color.set(0x9aa0a6);A.t=1.6;A.miss=1;citAct(c,"angry")}save();swayHud()}
function plDoubtTick(dt){const A=PLY.ask;if(!A)return;const c=A.c,out=mode!=="walk"||Math.hypot(c.x-st.px,c.z-st.pz)>7;c.gT=999;if(out&&!A.done){plEndAsk();return}if(!(A.t>0)||(A.t-=dt)>0)return;
  if(A.miss){A.miss=0;const m=plSent(c.claim.miss||ERA.crisis.miss||"That is not what I said.");if(A.bad>1||SW.clock<=0){plSay(A.W,"Enough. I know what I know.",2.4,"no");plJudge(c,false);plEndAsk(1)}else{plSay(A.W,m,2.6,"no");A.re=1;A.t=2.7}return}
  if(A.re){A.re=0;A.t=0;plSay(A.W,plSent(c.claim.t),99,"ask");return}
  if(A.done===1){A.done=2;plSay(A.W,plSent(c.claim.win),3,"yes");plJudge(c,true);PLY.tail.push(c);plEndAsk(1)}}
function plJudge(c,won){DU={c,conv:won?0:1,comp:1,move:"claim",line:"",log:"",done:0,hit:1,okS:0,before:swayVotes()};const v0=swayVotes(),ev=evFor(c.claim);if(ev&&(st.seenS||{})[ev.id])DU.ev=ev;try{duEnd(won)}catch(e){console.warn("judge",e)}DU=null;{const g=swayVotes()-v0;$("swWin").className="";const e=document.createElement("em");e.className="gain "+(won?"":"no");e.textContent=(g>=0?"+":"−")+Math.abs(g);$("sway").appendChild(e);setTimeout(()=>e.remove(),2600)}if(SW.foeMsg){const m=SW.foeMsg;SW.foeMsg=null;setTimeout(()=>{const v=$("voice");v.innerHTML=m;v.style.top="30%";v.classList.add("on");clearTimeout(voiceT);voiceT=setTimeout(()=>v.classList.remove("on"),4500)},3200)}setTimeout(()=>{$("swWin").className="";if(SW&&SW.clock<=0&&!SW.verdict)swayTrial(false)},3600)}
function plEndAsk(keep){const A=PLY.ask;PLY.ask=null;plClear();if(!A)return;A.c.gT=1.2;if(!keep)for(const e of PLY.say)if(e.w===A.W)e.t=0}
// those you have won over walk behind you
function plTail(dt){if(!PLY.tail.length)return;const q=PLY.tr[PLY.tr.length-1];if(!q||Math.hypot(q[0]-st.px,q[1]-st.pz)>.35){PLY.tr.push([st.px,st.pz]);if(PLY.tr.length>90)PLY.tr.shift()}if((PLY.f-=dt)>0)return;PLY.f=.25;PLY.tail=PLY.tail.filter(c=>c.state!=="held"&&c.state!=="down"||1);PLY.tail.slice(-7).forEach((c,i)=>{if(/held|down|greet|watch|sell/.test(c.state)||mode!=="walk"||MS.cur||IN.on)return;const p=PLY.tr[Math.max(0,PLY.tr.length-6-i*4)];if(!p)return;const d=Math.hypot(c.x-p[0],c.z-p[1]);if(d>.9){if(c.mate){c.mate.mate=null;c.mate=null}c.tx=p[0];c.tz=p[1];c.spd=Math.max(c.spd||1,1.7);if(c.state!=="walk"){c.state="walk";citAct(c,"walk")}}else if(c.state==="walk"){c.state="stand";c.wait=3;citAct(c,"idle")}})}
