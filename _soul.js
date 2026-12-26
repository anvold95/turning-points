// ======================= A LIFE OF THEIR OWN =======================
// Nobody hangs on your heels any more. Whoever lives out here has things to do: they work, rest, eat, stroll, look at the water, scratch a sheep, meet and talk.
// They look up when you come by, say hello once, step aside, and go on with their day. Only somebody you have asked to come with you does, at a distance, and not for ever.
const SOT=[["The wind is turning.","My knee said so this morning."],["Did you sleep?","Like a stone. A stone with a cold."],["What are you making?","A mistake. But a careful one."],["Is that your sheep?","It thinks I am its person."],["Who built that?","Somebody who had seen a house once."],["Do you miss home?","Only the bread. And one window."],["Have you talked with Socrates?","I asked the time. It took all day."],["It is quiet today.","Do not say it aloud."],["You look happy.","I found my hammer."],["What is over the hill?","Another hill. Better, though."],["Would you go back?","To my time? The teeth, no."],["Lend me a hand?","Which one? This one is asleep."],["I had an idea in the night.","And?","It was gone by breakfast."],["Do you believe in fate?","I believe in dry firewood."],["The lake is deep.","So is Lan, when she gets going."],["Is it true, what they say?","No. But it is well told."]],SOH=["Good day!","Hello there.","Ah, you!","Fine weather.","Morning. Or is it?","Mind the step."];
const soIdle=a=>a.st==="idle"&&!a.held&&!a.cb&&!a.raid&&!a.dead&&!a.on&&!a.tk,soTurn=(a,x,z,dt)=>{let e=Math.atan2(x-a.x,z-a.z)-a.r;a.r+=Math.atan2(Math.sin(e),Math.cos(e))*Math.min(1,dt*6)},soAni=(a,n,o)=>{if(!a.o||!ANI.lib||!ANI.lib.clips[n])return null;return a.an=aniOnce(a.o,n,Object.assign({loop:1,fi:.35,fo:.35},o||{}))};
// what one could do just now
function soPick(a){const H=folkH(),R=Math.random(),s=folkSpot(a.id),bx=a.hx===undefined?s[0]:a.hx,bz=a.hz===undefined?s[1]:a.hz;a.fx=null;a.do=null;a.p=null;const at=(x,z,w,fx)=>{if(landDeep(x,z)>-.05||blocked(x,z)||Math.hypot(x-bx,z-bz)>60)return false;a.tx=x;a.tz=z;a.w=w;a.fx=fx;return true};
  if(R<.30){let b=null,d=22;for(const q of FK.A.values()){const e=Math.hypot(q.x-a.x,q.z-a.z);if(q!==a&&e<d&&soIdle(q)&&(q.vil||0)===(a.vil||0)){d=e;b=q}}if(b){const w=Math.atan2(a.x-b.x,a.z-b.z);if(at(b.x+Math.sin(w)*1.15,b.z+Math.cos(w)*1.15,14,{k:"talk",b}))return true}}
  if(R<.42)for(const q of AN.L)if(q.g&&!q.dead&&q.k!=="hen"&&Math.hypot(q.x-a.x,q.z-a.z)<20){const w=Math.atan2(a.x-q.x,a.z-q.z);if(at(q.x+Math.sin(w)*.95,q.z+Math.cos(w)*.95,6,{k:"beast",b:q}))return true}
  if(R<.56)for(let i=0;i<10;i++){const w=Math.random()*6.28,r=6+Math.random()*26,x=a.x+Math.sin(w)*r,z=a.z+Math.cos(w)*r;if(landDeep(x,z)>.2){for(let q=r;q>2;q-=.8){const X=a.x+Math.sin(w)*q,Z=a.z+Math.cos(w)*q;if(landDeep(X,Z)<-.25&&at(X,Z,14+Math.random()*12,{k:"sit",r:w}))return true}}}
  if(R<.68){let g=null,d=16;landNear(a.x,a.z,16,(n,e)=>{if(e<d&&!lgone(n)&&/reed|tree/.test(LNK[lkind(n)][2])){d=e;g=n}});if(g){const w=Math.atan2(a.x-g.x,a.z-g.z);if(at(g.x+Math.sin(w)*.85,g.z+Math.cos(w)*.85,7,{k:"pick",x:g.x,z:g.z}))return true}}
  if(R<.76&&at(a.x+(Math.random()-.5)*6,a.z+(Math.random()-.5)*6,7,{k:"eat"}))return true;
  if(R<.84&&at(a.x+(Math.random()-.5)*9,a.z+(Math.random()-.5)*9,16+Math.random()*14,{k:"sit"}))return true;
  for(let i=0;i<5;i++){const w=Math.random()*6.28,r=9+Math.random()*24;if(at(bx+Math.sin(w)*r,bz+Math.cos(w)*r,2.5+Math.random()*6,{k:"look"}))return true}return false}
{const o=folkPick;folkPick=function(a){const q=a.vil?["live"]:folkH().as[a.id]||["roam"],nt=hPart()==="night",gd=(folkH().gd||[]).includes(a.id);a.fx=null;
  if(q[0]==="come"){// near you, not on you: each to their own side, looking about when you stand still
    const s=(hSeed(a.id)<.5?1:-1),r=2.6+hSeed(a.id+"r")*2.2,w=facing+Math.PI+s*(.5+hSeed(a.id+"w")*.8);if(msDist(a.x,a.z)<6.5&&plMove<.5&&Math.random()<.8&&soPick(a)&&msDist(a.tx,a.tz)<9)return;a.fx=null;a.do=null;a.p=null;a.tx=st.px+Math.sin(w)*r;a.tz=st.pz+Math.cos(w)*r;a.w=2+Math.random()*3;return}
  if(!nt&&!gd&&Math.random()<(q[0]==="work"?.28:.55)&&soPick(a))return;o(a)}}
// arrived: do it
function soDo(a){const f=a.fx;if(!f)return false;const lk=(x,z)=>a.r=Math.atan2(x-a.x,z-a.z);a.v=0;
  if(f.k==="talk"){const b=f.b;if(!b||!soIdle(b)||Math.hypot(b.x-a.x,b.z-a.z)>2.6){a.t=.5;return true}const L=SOT[Math.random()*SOT.length|0];a.tk={b,L,i:0,t:.5,a:1};b.tk={b:a,s:1};b.st="idle";b.t=30;a.t=30;return true}
  if(f.k==="beast"){const q=f.b;if(!q||q.dead||Math.hypot(q.x-a.x,q.z-a.z)>2){a.t=.5;return true}lk(q.x,q.z);q.t=Math.max(q.t||0,5);a.on=1;soAni(a,"tend");if(msDist(a.x,a.z)<9&&Math.random()<.5)msSay(a,lfRnd(["Good. Good girl.","You are mostly wool.","Hold still, you."]),2.6);return true}
  if(f.k==="pick"){lk(f.x,f.z);a.on=1;soAni(a,Math.random()<.5?"tend":"pickup",{sp:.8});return true}
  if(f.k==="eat"){a.on=1;soAni(a,"eat");return true}
  if(f.k==="sit"){if(f.r!==undefined)a.r=f.r;a.on=1;soAni(a,Math.random()<.25?"sit_read":"sit_rest");a.low=1;return true}
  if(f.k==="look"){a.lk=T+a.w;return true}return false}
// every frame: talk goes back and forth, heads turn, hello once in a while
function soTick(dt){for(const a of FK.A.values()){if(a.tk){const k=a.tk,b=k.b;if(!b||b.tk&&b.tk.b!==a||!b.tk||a.held||b.held||a.cb||b.cb||a.st!=="idle"||b.st!=="idle"){soQuit(a);continue}soTurn(a,b.x,b.z,dt);if(k.a&&(k.t-=dt)<0){const w=k.i%2?b:a,q=k.i%2?a:b;if(k.i>=k.L.length){soQuit(a);continue}if(q.bT)q.bT=0;if(msDist(a.x,a.z)<13)msSay(w,k.L[k.i],2.8);if(w.o&&ANI.lib)aniOnce(w.o,"speak",{fi:.3,fo:.4,uo:1});k.i++;k.t=3+Math.random()*.8}continue}
  if(a.st!=="idle"||a.on||a.held||a.cb)continue;const d=msDist(a.x,a.z);if(d<4.2&&a.f){soTurn(a,st.px,st.pz,dt);if(d<3.4&&!(a.hi>T)&&mode==="walk"&&!a.raid&&!a.foe){a.hi=T+90+Math.random()*120;if(!(a.bT>0))msSay(a,lfRnd(SOH),2.2);if(a.o&&ANI.lib)aniOnce(a.o,"wave",{uo:1})}}else if(a.lk>T){a.r+=Math.sin(T*.7+hSeed(a.id)*9)*dt*.35}}
  // nobody walks beside you for ever
  if((FK.ct=(FK.ct||0)-dt)<0){FK.ct=3;const H=folkH();for(const id in H.as)if(H.as[id][0]==="come"){const a=FK.A.get(id);if(!a)continue;a.cw=(a.cw||0)+3;if(a.cw>240&&mode==="walk"&&!a.held&&!a.cb){a.cw=0;H.as[id]=H.was&&H.was[id]||["roam"];a.hx=a.x;a.hz=a.z;msSay(a,"I will go back to my own things now. Ask me again any time.",4);save()}}}}
function soQuit(a){const b=a.tk&&a.tk.b;a.tk=null;a.t=Math.min(a.t,.4+Math.random());if(b&&b.tk&&b.tk.b===a){b.tk=null;b.t=Math.min(b.t,1+Math.random()*2)}}
{const t=folkTick;folkTick=function(dt){t(dt);if(LAND.on)soTick(dt)};const s=folkStop;folkStop=function(a){a.low=0;if(a.tk)soQuit(a);s(a)};const k=folkTalk;folkTalk=function(a){if(a.tk)soQuit(a);const q=(folkH().as||{})[a.id];if(q&&q[0]!=="come"&&!a.vil){const H=folkH();(H.was=H.was||{})[a.id]=q}a.cw=0;k(a)}}
// ---------- the pretend players: friends with plans of their own ----------
const byRest=(b,n,o)=>{const A=MP.all[b.id];if(!A||!A.act||!A.act.c||!ANI.lib)return;if(b.an&&AONE.includes(b.an))return;b.an=aniOnce(A.act.c,n,Object.assign({loop:1,fi:.35},o||{}))},byStop=b=>{if(b.an){const i=AONE.indexOf(b.an);if(i>=0){aniRest(b.an.r);AONE.splice(i,1)}b.an=null}};
function byMore(b,dt){const P=b.P,near=(x,z)=>Math.hypot(x-P.x,z-P.z);
  if(b.k==="visit"){if(byGo(b,st.px,st.pz,msDist(P.x,P.z)>9?3.4:1.7,dt)<2.6||b.nt>5){P.v=0;byAni(b,"wave",{uo:1});bySay(b,lfRnd(["Look what I found over there!","Just seeing how you are doing.","Nice. I will be by the trees.","Do not mind me."]));b.k="wander";b.go=null;b.t=20+Math.random()*20}return true}
  if(b.k==="sit"){if(b.go&&near(b.go[0],b.go[1])>.8&&b.nt<4){byGo(b,b.go[0],b.go[1],1.5,dt);return true}P.v=0;if(b.go&&b.go[2]!==undefined)P.r=b.go[2];byRest(b,"sit_rest");return true}
  if(b.k==="look"){P.v=0;P.r+=Math.sin(T*.6+b.n1)*dt*.6;return true}
  if(b.k==="eat"){P.v=0;byRest(b,"eat");return true}
  if(b.k==="chat"){const a=b.go&&b.go.a;if(!a||a.held||a.cb||a.dead){b.t=0;return true}if(near(a.x,a.z)>1.5&&b.nt<6){byGo(b,a.x,a.z,1.6,dt);return true}P.v=0;P.r=Math.atan2(a.x-P.x,a.z-P.z);if((b.ct=(b.ct||0)-dt)<0){b.ct=3.2;b.ci=(b.ci||0)+1;const L=b.L=b.L||SOT[Math.random()*SOT.length|0];if(b.ci>L.length){b.t=0;return true}if(a.st==="idle"){a.t=4;a.r=Math.atan2(P.x-a.x,P.z-a.z)}b.ci%2?bySay(b,L[b.ci-1]):msDist(a.x,a.z)<14&&msSay(a,L[b.ci-1],2.8);b.ci%2&&byAni(b,"speak",{uo:1})}return true}
  return false}
byThink=function(b){if(b.cmd)return;byStop(b);b.H=b.H||[b.P.x,b.P.z];b.n1=Math.random()*9;b.nt=0;b.L=null;b.ci=0;b.ct=0;const P=b.P,R=Math.random();b.go=null;b.t=10+Math.random()*14;if(b.plan&&b.plan.i<b.plan.L.length){b.k="build";b.t=90;return}
  if(R<.14&&byPlan(b)){b.k="build";b.t=90;bySay(b,"I will put up a "+BSETS[b.plan.k][0].toLowerCase()+" over here.");return}if(R<.30){b.k="chop";return}
  if(R<.46){let a=null,d=34;for(const q of FK.A.values()){const e=Math.hypot(q.x-P.x,q.z-P.z);if(e<d&&soIdle(q)){d=e;a=q}}if(a){b.k="chat";b.go={a};b.t=40;return}}
  if(R<.60){for(let i=0;i<12;i++){const w=Math.random()*6.28,r=5+Math.random()*24;if(landDeep(P.x+Math.sin(w)*r,P.z+Math.cos(w)*r)>.2)for(let q=r;q>1;q-=.7){const x=P.x+Math.sin(w)*q,z=P.z+Math.cos(w)*q;if(landDeep(x,z)<-.25){b.k="sit";b.go=[x,z,w];b.t=26;return}}}b.k="sit";return}
  if(R<.68){b.k="eat";b.t=6;return}if(R<.76){b.k="look";b.t=5+Math.random()*5;return}if(R<.83&&msDist(P.x,P.z)<70&&!(b.vs>T)){b.vs=T+150;b.k="visit";b.t=30;return}b.k="wander";b.t=24}
