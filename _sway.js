// ======================= SWAY =======================
// Ideas as powers, a crowd with opinions, a crisis with a clock.
// Every citizen holds a claim with one weak point. Walk up, pick the idea that fits it: they change their mind, and those
// standing near shift a little too. The wrong idea hardens them. Every attempt costs time; when the clock is empty the
// crisis is decided by the mood you made, and the outcome is stored in PROFILE.flags[era] for later eras to remember.
// Era config:
//  crisis:{title, noun:"jurors", total:501, clock:8, cause:"for Socrates", roles:[...],
//    use:{cardId:{fits:"against …", ask:"your generic line"}},
//    claims:[{t, weak:cardId, you, win}],
//    call:"line when the clock runs out", count:"what is being counted",
//    verdicts:[{min:0.5, flag, title, text}, …] (highest first), history:"what really happened"}
let nearCit=null,SW=null,swT=null,swTold=false;
(function(){const css=document.createElement("style");css.textContent=`
#sway{position:fixed;left:50%;top:calc(env(safe-area-inset-top) + 118px);transform:translateX(-50%);z-index:5;display:flex;align-items:center;gap:10px;background:#120d0bdd;border:1px solid #e9c07066;border-radius:16px;padding:6px 12px;font-size:14px;color:var(--bone);white-space:nowrap}
#sway.hidden,#swayV.hidden,#trialV.hidden{display:none}
#sway b{color:#e9c070;font-size:16px}#sway .pips{display:flex;gap:3px}#sway .pips i{width:9px;height:14px;border-radius:3px;background:#e9a070}#sway .pips i.off{background:#3a2a22}
#sway .bar{width:64px;height:7px;border-radius:4px;background:#5a2d22;overflow:hidden;position:relative}#sway .bar i{position:absolute;left:0;top:0;bottom:0;background:#9fc07a;transition:width .8s}#sway .bar:after{content:"";position:absolute;left:50%;top:0;bottom:0;width:1px;background:#fff8}
.cop{position:fixed;left:0;top:0;z-index:4;width:34px;height:7px;border-radius:4px;background:#000a;border:1px solid #0008;overflow:hidden;pointer-events:none;display:none}
.cop i{display:block;height:100%;transition:width .8s,background .8s}.cop.won{border-color:#f2c14e;box-shadow:0 0 6px #f2c14e}
#swayV{position:fixed;left:10px;right:10px;bottom:calc(env(safe-area-inset-bottom) + 10px);z-index:60;background:#17100cf5;border:1px solid #d0703f77;border-radius:18px;padding:14px 14px 12px;color:var(--bone);font-family:Georgia,serif;box-shadow:0 10px 40px #000a;max-height:56vh;overflow:auto}
#swayV .h small{color:var(--dim);font-family:Georgia,serif;font-size:14px}#swayV .h{display:flex;align-items:center;gap:10px;font-family:Marcellus,serif;font-size:17px;color:var(--clay2)}#swayV .h .cop{position:static;display:block;width:70px;margin-left:auto}
#swayV .claim{background:#f1e6d2;color:#2a1d16;border-radius:12px;padding:10px 12px;margin:10px 0 8px;font-size:17px;line-height:1.35}
#swayV .q{font-size:13px;color:var(--dim);margin:2px 0 6px}
#swayV .cards{display:flex;flex-direction:column;gap:7px}
#swayV .cards button{text-align:left;padding:10px 12px;border-radius:12px;background:#2a1d16;border:1px solid #d0703f66;color:var(--bone);font-size:16px;min-height:48px}
#swayV .cards button small{display:block;color:var(--dim);font-size:12.5px;margin-top:2px}#swayV .cards button:disabled{opacity:.35}
#swayV .out p{margin:8px 0;font-size:16px;line-height:1.35}#swayV .out .you{color:#e9c9a0}#swayV .out .you b,#swayV .out .them b{font-family:Marcellus,serif;font-size:13px;display:block;color:var(--dim)}
#swayV .out .ok{color:#9fc07a}#swayV .out .no{color:#e08a6a}
#swayV .close{margin-top:10px;width:100%;min-height:46px;border-radius:24px;background:var(--clay);color:#1a0f0a;font-size:17px}
#swayV .du{display:flex;align-items:center;gap:8px;margin-top:8px;font-size:14px;color:#e9c070}#swayV .du .pp{margin-left:auto;letter-spacing:1px;font-size:13px}#swayV .du .pp.me{margin-left:6px;color:#e0705a}#swayV .du .pp i{opacity:.22;font-style:normal}
#swayV .cards.stances{flex-direction:row}#swayV .cards.stances button{flex:1;text-align:center;padding:8px 4px;min-height:74px}#swayV .cards.stances button span{display:block;font-size:22px}#swayV .cards.stances button b{font-weight:normal;font-size:14px}
#swayV .cards.ideas button{border-color:#e9c070aa;background:linear-gradient(160deg,#3a2a1a,#2a1d16)}#swayV .cards.ideas button b{font-family:Marcellus,serif;font-weight:normal;color:#f2d28a}
@keyframes swG{0%{transform:scale(1)}30%{transform:scale(1.025)}100%{transform:scale(1)}}@keyframes swB{0%,100%{transform:translateX(0)}20%{transform:translateX(-9px)}40%{transform:translateX(8px)}60%{transform:translateX(-6px)}80%{transform:translateX(4px)}}
#swayV.hitG{animation:swG .35s}#swayV.hitB{animation:swB .4s}
#swFlash{position:fixed;inset:0;z-index:55;pointer-events:none;opacity:0}#swFlash.g{background:radial-gradient(ellipse at 50% 30%,#fff6c888,#fff0 70%)}#swFlash.b{background:radial-gradient(ellipse at 50% 50%,#0000 40%,#a0201888)}@keyframes swF{0%{opacity:1}100%{opacity:0}}#swFlash.on{animation:swF .7s ease-out}
#swWin{position:fixed;left:0;right:0;top:19%;z-index:61;text-align:center;pointer-events:none;opacity:0;font-family:Marcellus,serif;color:#fff3c4;text-shadow:0 2px 12px #000,0 0 26px #e9a030}#swWin b{display:block;font-size:25px;font-weight:normal;padding:0 16px}#swWin span{display:inline-block;margin-top:6px;font-size:19px;color:#b8e08a;background:#0009;border-radius:14px;padding:3px 12px}
@keyframes swW{0%{opacity:0;transform:scale(.6)}18%{opacity:1;transform:scale(1.12)}30%{transform:scale(1)}85%{opacity:1}100%{opacity:0;transform:translateY(-16px)}}#swWin.on{animation:swW 3.2s ease-out forwards}
.cbub.intent{background:#1a120df0;color:#f2d28a;border:1px solid #e9c07088;font-size:22px}.cbub.intent:after{border-top-color:#1a120df0}
#goal.cr{white-space:normal;max-width:90vw;border-radius:14px;line-height:1.2}#goal.cr b{font-weight:normal;color:#f2d28a;font-size:14px}#goal.cr small{display:block;color:var(--dim);font-size:12.5px}
#trialV{position:fixed;inset:0;z-index:210;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:24px;background:radial-gradient(ellipse at 50% 35%,#241812f2,#070504fa);color:var(--bone);font-family:Georgia,serif;text-align:center}
#trialV h2{font-family:Marcellus,serif;color:var(--clay2);font-size:26px;margin:0}#trialV .sub{color:var(--dim);font-size:15px;max-width:330px;line-height:1.4}
#trialV .urns{display:flex;gap:26px;margin:8px 0}#trialV .urn{width:120px}#trialV .urn b{display:block;font-size:44px;font-family:Marcellus,serif}#trialV .urn.a b{color:#9fc07a}#trialV .urn.b b{color:#e08a6a}#trialV .urn span{font-size:13px;color:var(--dim)}
#trialV .v{font-family:Marcellus,serif;font-size:22px;color:#f2c14e;min-height:28px}#trialV .txt{max-width:340px;font-size:16px;line-height:1.45}#trialV .hist{max-width:340px;font-size:13px;color:var(--dim);font-style:italic}
#trialV button{min-height:48px;padding:10px 28px;border-radius:26px;background:var(--clay);color:#1a0f0a;font-size:17px}#trialV button.alt{background:#2a1d16;color:var(--bone);border:1px solid #d0703f66}`;document.head.appendChild(css);
  const mk=(id,html)=>{const e=document.createElement("div");e.id=id;e.className="hidden";e.innerHTML=html;document.body.appendChild(e);return e};
  mk("sway",'<span>⚖</span><span><b id="swN">0</b><span id="swOf"></span></span><span class="bar"><i id="swBar"></i></span><span class="pips" id="swPips"></span>');
  mk("swayV",'<div class="h"><span id="swRole"></span><span class="cop"><i id="swOp"></i></span></div><div class="du"><span id="swMove"></span><span class="pp" id="swConv"></span><span class="pp me" id="swComp"></span></div><div class="claim" id="swClaim"></div><div class="q" id="swQ"></div><div class="cards" id="swCards"></div><div class="out" id="swOut"></div><button class="close" id="swClose">Walk on</button>');
  mk("swFlash","");document.getElementById("swFlash").className="";mk("swWin","");document.getElementById("swWin").className="";
  mk("trialV",'<h2 id="trT"></h2><div class="sub" id="trS"></div><div class="urns"><div class="urn a"><b id="trA">0</b><span id="trAl"></span></div><div class="urn b"><b id="trB">0</b><span id="trBl"></span></div></div><div class="v" id="trV"></div><div class="txt" id="trX"></div><div class="hist" id="trH"></div><div id="trBtns"></div>');
  document.getElementById("sway").onclick=()=>{if(mode==="walk"&&SW&&!SW.verdict)swayTrial(true)};
})();
function swayVotes(){const C=ERA.crisis,m=CITS.reduce((a,c)=>a+c.op,0)/Math.max(1,CITS.length);return Math.round((C.total||501)*Math.max(0.04,Math.min(0.96,0.5+0.3*m)))}
// ?redo=1: live this turning point again (your ideas, coins and school of thought stay; the crowd, the clock and what you did here start over)
let swRedo=/[?&]redo=1/.test(location.search);
function swayInit(){const C=ERA.crisis;if(!C||!CITS.length)return;if(swRedo){swRedo=false;st.deeds={};st.rem={};st.met={};st.fame=null;st.blown=0;st.hood=0;if(PROFILE.flags)delete PROFILE.flags[ERA.key];save();try{history.replaceState(null,"",location.pathname)}catch(e){}setTimeout(()=>flash("↺ The same day, again. Nothing is decided yet."),1500)}
  // a traveller from a timeline where arguments won is listened to a little more readily
  const tl=(()=>{let n=0;const F=PROFILE.flags||{};for(const k in F)if(k!==ERA.key)n+=F[k].good?0.05:-0.02;return n})();if(!st.sway)st.sway={clock:C.clock,ops:{},used:{},verdict:null,seed:(PROFILE.runs=PROFILE.runs||{})[ERA.key]||0};if(st.sway.seed&&st.sway.seed===((PROFILE.runs||{})[ERA.key]||0)){}SW=st.sway;
  CITS.forEach(c=>{if(SW.ops[c.i]==null)SW.ops[c.i]=+((c.i%4===1?rnd(0.3,0.6):rnd(-0.9,-0.3))+tl).toFixed(2);c.op=SW.ops[c.i];c.claim=C.claims[(c.i+(SW.seed||0)*5)%C.claims.length];c.role=C.roles[c.i%C.roles.length];c.name=C.names&&C.names[c.i%C.names.length];c.used=!!SW.used[c.i]});swayHud()}
// the other side is talking to people too: every second conversation they win a few back
function swayFoe(){const F=ERA.crisis.foe;if(!F||SW.verdict||SW.clock<1||SW.clock%2)return;const L=CITS.filter(c=>!(c.used&&c.op>.25)&&c!==swT);if(!L.length)return;const b=swayVotes();L.forEach(c=>{c.op=Math.max(-1,c.op-(F.k||.12));SW.ops[c.i]=c.op});const g=b-swayVotes();SW.lastV=swayVotes();if(DU)DU.before=swayVotes();const line=F.say[(SW.foeN=(SW.foeN||0)+1)%F.say.length];SW.foeMsg="<b>"+F.name+"</b> “"+line+"” <em>−"+g+" "+ERA.crisis.noun+"</em>"}
function swayOn(){return SW&&!SW.verdict&&(st.storyDone||!SW.tut)&&st.cards.some(k=>ERA.crisis.use[k])}
function swayHud(){const C=ERA.crisis,h=$("sway");if(!SW){h.classList.add("hidden");return}const v=swayVotes(),tot=C.total||501;$("swN").textContent=v;{const maj=Math.floor(tot/2)+1;if(SW.lastV!=null&&st.storyDone&&!SW.verdict){if(SW.lastV<maj&&v>=maj&&!SW.maj){SW.maj=1;setTimeout(()=>{flash("⚖ "+maj+". That would be enough, if they still think so at the trial.");Snd.sting("card")},1400)}else if(SW.lastV>=maj&&v<maj&&SW.maj){SW.maj=0;setTimeout(()=>flash("⚖ The majority is gone again."),900)}else if(v<SW.lastV-1&&mode==="walk"){const d=SW.lastV-v;setTimeout(()=>flash("−"+d+" "+C.noun+". People saw that."),500)}}SW.lastV=v}$("swOf").textContent=" of "+tot;$("swBar").style.width=(v/tot*100)+"%";
  $("swPips").innerHTML=Array.from({length:C.clock},(_,i)=>`<i class="${i<SW.clock?"":"off"}"></i>`).join("");Snd.tension(SW.verdict?0:SW.clock<=C.clock/2?(1-SW.clock/C.clock)*0.7:0)}
function copStyle(el,op){el.style.width=((op+1)/2*100).toFixed(0)+"%";el.style.background=op>0.2?"#9fc07a":op>-0.3?"#e9c070":"#d0603f"}
// ---------- the duel ----------
// A conversation is a short duel. The citizen makes moves; the move they are about to make shows over their head.
// Tactics (digging in, playing to the crowd, changing the subject, getting personal, wavering) are met with a stance:
// ask, hold the point, give room. The claim itself is met with an idea from your hand. Conviction 3, your composure 3.
const TACT={
 dig:{i:"🛡",n:"Digs in",say:["I’ve said what I’ve said.","It’s true because it’s true.","You won’t move me an inch."],fit:"ask",ok:"…I don’t know what would. That is an odd thing not to know.",why:"When someone digs in, a real question opens more than a push."},
 crowd:{i:"👥",n:"Plays to the crowd",say:["Ask anyone here! They all agree with me.","Everybody knows it. Look around you."],fit:"hold",ok:"…Fine. Leave them out of it.",why:"When someone hides in the crowd, bring it back to the point."},
 dodge:{i:"↩",n:"Changes the subject",say:["And what about the price of bread, eh?","Anyway, that isn’t the real problem.","You people never talk about what matters."],fit:"hold",ok:"You don’t let go, do you. All right.",why:"When someone slips away, hold the point."},
 personal:{i:"😠",n:"Gets personal",say:["And who are you to ask? A stranger!","You talk like one of them.","Easy for you to say.","Take that hood off and say it to my face."],fit:"room",ok:"…That was unfair of me. Go on.",why:"When it gets personal, don’t bite. Give it room and it passes."},
 waver:{i:"…",n:"Wavers",say:["I… hm. Let me think.","That’s not— wait.","Give me a moment."],fit:"room",ok:"All right. I see it.",why:"When someone is thinking, let them. Pushing now hardens them."}};
const STANCE={ask:{i:"❓",n:"Ask",d:"a real question",you:"What would it take to change your mind?",bad:"Another question? Answer mine first."},
 hold:{i:"✊",n:"Hold the point",d:"stay on what was said",you:"We’ll get to that. First: what you just said.",bad:"Stop pushing me!"},
 room:{i:"🤲",n:"Give room",d:"wait, let it pass",you:"(You say nothing, and wait.)",bad:"Nothing to say? Thought so."}};
let DU=null,swD=2.6;let swS=null;
function swSide(fp,rx,rz){if(swS&&swS.c===swT)return swS.v;const ax=(fp.x-st.px),az=(fp.z-st.pz),l=Math.hypot(ax,az)||1;let best=null,bv=1e9;for(const v of[.75,-.75,.35,-.35]){const x=fp.x-ax/l*swD+rx*swD*v,z=fp.z-az/l*swD+rz*swD*v;let b=Math.abs(v)<.5?1.6:0;for(let t=.12;t<=1;t+=.11){const X=x+(fp.x-x)*t*.8,Z=z+(fp.z-z)*t*.8;if(blocked(X,Z))b+=2}if(blocked(x,z))b+=3;for(const o of CITS)if(o!==swT){for(let t=0;t<.8;t+=.2)if(Math.hypot(o.x-x-(fp.x-x)*t,o.z-z-(fp.z-z)*t)<.62)b+=1}if(b<bv){bv=b;best=v}}swS={c:swT,v:best};return best}

function duPick(a){return a[Math.floor(Math.random()*a.length)]}
const SAID=[];function duLine(k){const P=TACT[k].say,f=P.filter(x=>!SAID.includes(x)),l=duPick(f.length?f:P);SAID.push(l);if(SAID.length>9)SAID.shift();return l}
function duTactic(c,not){let pool=c.op<-0.6?["dig","personal","crowd","dodge"]:["dodge","crowd","dig","personal"];if(st.local&&!lifeHooded())pool=pool.filter(k=>k!=="personal");let k;do{k=duPick(pool)}while(k===not);return k}
function swayOpen(c){const C=ERA.crisis;if(!swayOn()||SW.clock<=0)return;
  if(c.op>0.25&&!c.used){c.used=true;SW.used[c.i]=1;save();citSay(c,C.ally||"I’m already on your side. Go and talk to the others.","pro",4);citAct(c,"talk");return}
  mode="sway";swT=c;swD=2.6;if(innerWidth<innerHeight)camera.setViewOffset(innerWidth,innerHeight,0,innerHeight*0.2,innerWidth,innerHeight);$("buildBtn").classList.add("hidden");$("stickBase").classList.add("hidden");$("act").classList.add("hidden");$("hint").style.opacity=0;input.mx=input.mz=0;walkTo=null;
  c.state="greet";c.prev="stand";c.gT=999;if(c.mate){c.mate.mate=null;c.mate.state="stand";c.mate=null}citAct(c,"talk");if(c.bub)c.bub.classList.remove("on");swayGather(c);
  const mem=(st.cit||{})[c.i]||{};DU={c,conv:Math.min(3,(mem.gift?2:3)-(waySchool().k==="fist"?1:0)-(lifeNotice()>50&&lifeStanding()>0.3?1:0)+(lifeHooded()?1:0)),comp:waySchool().k==="stead"?4:3,move:"claim",line:"",log:"",done:0,hit:0,okS:0,before:swayVotes()};{const ev=evFor(c.claim);if(ev&&(st.seenS||{})[ev.id]){DU.ev=ev;DU.conv=Math.max(2,DU.conv-1)}else if(ev)DU.need=ev}DU.line=c.claim.t;
  $("swRole").innerHTML=c.name?"<b>"+c.name+"</b> <small>· "+c.role.replace(/^An? /,"").toLowerCase()+(TEMPER[(c.i+(SW.seed||0))%5]?" · "+TEMPER[(c.i+(SW.seed||0))%5].h:"")+"</small>":c.role;$("swClose").textContent="Walk away";$("swClose").classList.remove("big2");$("swayV").classList.remove("hidden");Snd.click();save();swayHud();duRender()}
// people are not all alike: the same move can need a different answer, depending on who makes it
const TEMPER=[null,{n:"proud",h:"proud: hates to be pushed",fit:{dig:"room",crowd:"ask"},why:"A proud person digs in deeper when pushed. Give them room, or let them explain."},null,{n:"anxious",h:"anxious: needs to be heard",fit:{personal:"ask",dodge:"ask"},why:"This is fear talking. Ask what they are afraid of."},{n:"weary",h:"weary: short of patience",fit:{dodge:"room",waver:"hold"},why:"They are tired. Don’t chase them, and when they hesitate, help them to the point."}];
function duPaid(){if(DU&&!DU.paid){DU.paid=1;if(st.storyDone){SW.clock--;swayFoe()}else SW.tut=1;save();swayHud()}}
function duRender(){uiShown();copStyle($("swOp"),DU.c.op);const C=ERA.crisis,D=DU,c=D.c,claim=D.move==="claim",T=TACT[D.move];
  $("swConv").innerHTML="🛡".repeat(Math.max(0,D.conv))+'<i>'+"🛡".repeat(3-Math.max(0,D.conv))+'</i>';$("swComp").innerHTML="♥".repeat(Math.max(0,D.comp))+'<i>'+"♥".repeat(Math.max(0,3-Math.max(0,D.comp)))+'</i>';
  $("swMove").innerHTML=claim?"⚔ Makes the claim":T.i+" "+T.n;$("swClaim").textContent="“"+D.line+"”";$("swOut").innerHTML=D.done?D.log:"";
  citSay(c,claim?"⚔":T.i,"emo intent",999);
  if(D.done){$("swCards").innerHTML="";$("swQ").textContent="";return}
  const hand=st.cards.filter(k=>C.use[k]);
  if(claim){$("swQ").innerHTML="Their claim. Which idea answers it?"+(D.ev?"<br><b class=\"ev\">✦ You have seen it yourself: "+D.ev.ev+"</b>":D.need?"<br><small>You would argue this better if you had seen "+D.need.the+".</small>":"");$("swCards").className="cards ideas";$("swCards").innerHTML=hand.map(k=>`<button data-k="${k}" ><b>${CARDS[k].title}</b><small>${C.use[k].fits}${(st.own||{})[k]?"":" · untried"}</small></button>`).join("")+clueCards(D)}
  else{$("swQ").innerHTML="<b>"+T.n+".</b> That is a move, not an argument. How do you meet it?";$("swCards").className="cards stances";$("swCards").innerHTML=Object.keys(STANCE).map(k=>`<button data-s="${k}"><span>${STANCE[k].i}</span><b>${STANCE[k].n}</b><small>${STANCE[k].d}</small></button>`).join("")}
  $("swCards").querySelectorAll("button").forEach(b=>b.onclick=()=>b.dataset.cl!=null?cluePlay(+b.dataset.cl):duPlay(b.dataset.k,b.dataset.s))}
// the idea is only the direction: now say it. One line really answers the claim; the others are the replies people reach for first
function duSay(){const D=DU,cl=D.c.claim,k=D.say,L=[cl.you].concat(cl.alt.filter(x=>!(D.bad||{})[x])).sort(()=>Math.random()-.5);$("swQ").innerHTML="✦ "+CARDS[k].title+". <b>What do you say?</b>"+(D.ev?"<br><b class=\"ev\">You have seen it yourself: "+D.ev.ev+"</b>":"");$("swCards").className="cards";
  $("swCards").innerHTML=L.map((t,i)=>`<button data-i="${i}">“${t}”</button>`).join("");$("swCards").querySelectorAll("button").forEach(b=>b.onclick=()=>{const t=L[+b.dataset.i];if(t===cl.you){duPlay(k);return}(D.bad=D.bad||{})[t]=1;D.comp--;D.say=null;duFx(false);Snd.thud();citAct(D.c,"angry");swayCrowd(D.c,false);D.log=`<p class="you"><b>You</b>${t}</p><p class="them"><b>${D.c.name||D.c.role}</b>${duPick(["That is not what I said.","And how does that answer me?","You are only saying the opposite."])}</p><p class="no">Right idea, wrong words. Does your line touch the exact thing this claim leans on?</p>`;$("swOut").innerHTML=D.log;$("swQ").textContent="";if(D.comp<=0)return duEnd(false);duGo(D)})}
// what you say depends on what they just did, and so does the answer
const YOUS={ask:{dig:"What would it take to change your mind?",crowd:"Which of them have you asked?",dodge:"What is it you would rather not talk about?",personal:"What are you afraid will happen?",waver:"What just crossed your mind?"},hold:{crowd:"I’m not asking them. I’m asking you.",dodge:"We’ll come to that. First: what you just said.",waver:"You were about to say something true. Go on."},room:{dig:"(You nod, and wait.)",personal:"(You let it pass, and wait.)",dodge:"(You let the silence do the work.)",waver:"(You say nothing, and wait.)"}};
const OKS={dig:{ask:"…I don’t know what would. That is an odd thing not to know.",room:"…You’re not going to push? Hm. Then I’ll say it myself: I may have spoken too fast."},crowd:{hold:"…Fine. Leave them out of it.",ask:"Which of them? Well… none, now that you ask."},dodge:{hold:"You don’t let go, do you. All right.",ask:"…My son. He listens to that old man more than to me.",room:"…All right, all right. That wasn’t an answer. I know."},personal:{room:"…That was unfair of me. Go on.",ask:"…That it all comes back. The war. The informers. That is what I’m afraid of."},waver:{room:"All right. I see it.",hold:"…Yes. That it doesn’t quite follow. There, I’ve said it."}};
function duGo(D){$("swCards").innerHTML="";$("swOut").insertAdjacentHTML("beforeend",'<button class="go">Go on ▸</button>');uiShown();$("swOut").querySelector(".go").onclick=()=>{if(DU===D&&!D.done)duRender()}}
function duFx(good){const v=$("swayV");v.classList.remove("hitG","hitB");void v.offsetWidth;v.classList.add(good?"hitG":"hitB");const f=$("swFlash");f.className=good?"g":"b";void f.offsetWidth;f.classList.add("on")}
function duPlay(k,sk){const C=ERA.crisis,D=DU;if(!D||D.done)return;const c=D.c,cl=c.claim;let good;
  if(D.move==="claim"){good=k===cl.weak||k===cl.also;duPaid();if(good&&cl.alt&&!D.say){D.say=k;Snd.click();duSay();return}D.say=null;
    if(good){wayAdd("quest",2);questOwn(k);D.hit=1;D.conv-=D.okS?2:1;D.log=`<p class="you"><b>You · ${CARDS[k].title}</b>${cl.you}</p>`;citSay(c,"💡","emo",2)}
    else{if(waySchool().k==="quest"&&!D.free){D.free=1}else D.comp--;(D.tried=D.tried||{})[k]=1;D.log=`<p class="you"><b>You · ${CARDS[k].title}</b>${C.use[k].ask}</p><p class="them"><b>${c.name||c.role}</b>${cl.miss||C.miss||"That doesn’t answer what I said."}</p><p class="no">That idea works ${C.use[k].fits}. Listen again: what is this claim leaning on?</p>`}
    if(good&&D.conv>0){D.move=Math.random()<.4?"waver":duTactic(c);D.line=duLine(D.move)}else if(!good){D.back=1;D.move=duTactic(c);D.line=duLine(D.move)}}
  else{const T=TACT[D.move],S=STANCE[sk],TM=TEMPER[(c.i+(SW.seed||0))%5];good=((TM&&TM.fit[D.move])||T.fit)===sk;duPaid();
    if(good){wayAdd(sk==="ask"?"quest":"stead",1);D.okS=1;if(D.hit||D.conv>1)D.conv--;D.log=`<p class="you"><b>You · ${S.n}</b>${(YOUS[sk]||{})[D.move]||S.you}</p><p class="them"><b>${c.name||c.role}</b>${(OKS[D.move]||{})[sk]||T.ok}</p>`}
    else{D.okS=0;D.comp--;D.conv=Math.min(3,D.conv+1);D.log=`<p class="you"><b>You · ${S.n}</b>${(YOUS[sk]||{})[D.move]||S.you}</p><p class="them"><b>${c.name||c.role}</b>${S.bad}</p><p class="no">${TM&&TM.fit[D.move]?TM.why:T.why}</p>`}
    if(D.conv>0){if(D.hit){D.move=duTactic(c,D.move);D.line=duLine(D.move)}else{D.move="claim";D.line=cl.t}}}
  duFx(good);swayCrowd(c,good);if(good){Snd.chime(1);citAct(c,"talk")}else{Snd.thud();citAct(c,"angry");citSay(c,"😠","emo",1.5)}
  if(D.conv<=0)return duEnd(true);if(D.comp<=0)return duEnd(false);
  $("swOut").innerHTML=D.log;$("swQ").textContent="";duGo(D);
  $("swConv").innerHTML="🛡".repeat(Math.max(0,D.conv))+'<i>'+"🛡".repeat(3-Math.max(0,D.conv))+'</i>';$("swComp").innerHTML="♥".repeat(Math.max(0,D.comp))+'<i>'+"♥".repeat(Math.max(0,3-Math.max(0,D.comp)))+'</i>'}
function duEnd(won){const C=ERA.crisis,D=DU,c=D.c,cl=c.claim;D.done=1;c.used=true;SW.used[c.i]=1;
  if(won){c.op=Math.min(0.85,Math.max(c.op+0.7,.34));let n=0;CITS.forEach(x=>{if(x!==c&&!x.used&&Math.hypot(x.x-c.x,x.z-c.z)<7+(lifeStanding()>0.2?lifeNotice()*0.06:0)){x.op=Math.min(0.6,x.op+(D.ev?.2:.09));SW.ops[x.i]=x.op;n++}});SW.ops[c.i]=c.op;const gain=swayVotes()-D.before;
    D.line=cl.win;D.log+=`<p class="ok">✦ +${gain} ${C.noun} ${C.cause}${n?" · "+n+" nearby overheard":""}</p>`;swD=1.9;lifeFame(7,true,1);citAct(c,"cheer");citSay(c,"💡","emo",4);Snd.sting("card");try{Snd.crowd(1)}catch(e){}
    const w=$("swWin");w.innerHTML=`<b>${c.name||c.role} changes ${/w$/.test(c.model||"")?"her":"their"} mind</b><span>+${gain} ${C.noun}</span>`;w.className="";void w.offsetWidth;w.className="on";CITS.forEach((x,j)=>{if(x.state==="watch"&&x.op>-0.5)setTimeout(()=>{citAct(x,"cheer");citSay(x,"👏","emo",2.5)},200+j*150)});$("swClose").textContent="Walk on";$("swClose").classList.add("big2")}
  else{c.op=Math.max(-1,c.op-0.4);SW.ops[c.i]=c.op;D.line=duPick(["We’re done here.","Enough. I know what I know.","Go and bother someone else."]);D.log+=`<p class="no">You lost your footing. ${c.name||"They"} walks away surer than before.</p>`;Snd.sting("lose");$("swClose").textContent="Walk away"}
  $("swMove").innerHTML=won?"💡 Changes mind":"🚶 Has had enough";$("swClaim").textContent="“"+D.line+"”";$("swOut").innerHTML=D.log;$("swCards").innerHTML="";$("swQ").textContent="";copStyle($("swOp"),c.op);
  $("swConv").innerHTML='<i>🛡🛡🛡</i>'.slice(0,won?99:0)||"🛡".repeat(D.conv);if(c.bub)c.bubT=won?3:0.1;if(SW.clock<=0)$("swClose").textContent=C.callBtn||"Time is up…";save();swayHud()}
function swayGather(c){let n=0;const base=Math.atan2(st.px-c.x,st.pz-c.z);CITS.filter(x=>x!==c&&x.state!=="watch"&&Math.hypot(x.x-c.x,x.z-c.z)<9).sort((a,b)=>Math.hypot(a.x-c.x,a.z-c.z)-Math.hypot(b.x-c.x,b.z-c.z)).slice(0,3).forEach(x=>{
    const a=base+[1.9,-1.9,2.7][n++],tx=c.x+Math.sin(a)*1.7,tz=c.z+Math.cos(a)*1.7;if(blocked(tx,tz))return;if(x.mate){x.mate.mate=null;x.mate.state="stand";x.mate=null}x.state="watch";x.tx=tx;x.tz=tz;x.wT=6})}
function swayCrowd(c,good){CITS.forEach((x,j)=>{if(x.state!=="watch")return;const agree=good?x.op>-0.5:x.op<0;setTimeout(()=>{if(x.state!=="watch")return;citSay(x,good?(agree?["👏","🤔","💡"][j%3]:"😒"):(agree?"😏":"😬"),"emo",2.4);citAct(x,good&&agree?"cheer":"talk")},300+j*180)})}
function swayClose(){swS=null;if(SW&&SW.tut&&!st.storyDone&&!SW.tutSaid){SW.tutSaid=1;setTimeout(()=>flash("One mind at a time. The rest must wait: "+(ERA.goalText(st)||"follow the arrow")+"."),900)}const c=swT;swT=null;DU=null;$("swWin").className="";if(c&&c.bub)c.bubT=0;if(player)player.g.visible=true;camera.clearViewOffset();$("swayV").classList.add("hidden");if(c){c.gT=1.3}mode="walk";$("buildBtn").classList.remove("hidden");$("stickBase").classList.remove("hidden");updateGoal();if(SW&&SW.clock<=0&&!SW.verdict)setTimeout(()=>swayTrial(false),500);else if(SW&&SW.foeMsg){const m=SW.foeMsg;SW.foeMsg=null;setTimeout(()=>{const v=$("voice");v.innerHTML=m;v.style.top="30%";v.classList.add("on");Snd.thud();clearTimeout(voiceT);voiceT=setTimeout(()=>v.classList.remove("on"),6500);swayHud()},900)}}
document.getElementById("swClose").onclick=swayClose;
function swayTrial(ask){const C=ERA.crisis;if(!SW||SW.verdict||mode!=="walk")return;
  if(!st.storyDone){flash(C.wait||"Time is up out here, but the story is not done. Follow the arrow first.");return}
  if(ask){$("court").classList.remove("hidden");mode="court";$("court").innerHTML='<div class="sheet card"><h2>'+C.title+'</h2><p class="q">'+(C.early||"Call it now?")+' You still have '+SW.clock+' '+(SW.clock===1?"conversation":"conversations")+' left.</p><button class="big" id="coY">'+(C.callBtn||"Call it now")+'</button><button class="ghost" id="coN">Not yet</button></div>';$("coY").onclick=courtOpen;$("coN").onclick=()=>{$("court").classList.add("hidden");mode="walk"};return}
  courtOpen()}
let swZero=0,swGoal=null;
function swayTick(){if(!ERA.crisis||!CITS.length)return;if(st.sway!==SW||!SW){SW=null;swayInit();if(!SW)return}
  const on=swayOn(),walking=mode==="walk";$("sway").classList.toggle("hidden",!(on&&walking));document.body.classList.toggle("swayOn",!!on);
  if(on&&!swTold&&walking&&!SW.told&&!(plOn()&&plText())){swTold=true;SW.told=1;swayHud();setTimeout(()=>flash(window.__old||CLASSROOM?(ERA.crisis.intro||"New: change minds."):"Ask people what they think. Then step onto the idea that answers them."),1200)}
  if(walking&&st.storyDone&&SW.clock<=0&&!SW.verdict&&!st.ended){swZero=(swZero||0)+1;if(swZero>40){swZero=0;swayTrial(false);return}}else swZero=0;
  if(SW&&swGoal!==SW){swGoal=SW;setTimeout(updateGoal,60)}
  nearCit=null;let best=2.3;
  for(const c of CITS){const dp=Math.hypot(c.x-st.px,c.z-st.pz);if(walking&&dp<best){best=dp;nearCit=c}
    const show=on&&walking&&dp<11;if(show||c.cop){if(!c.cop){c.cop=document.createElement("div");c.cop.className="cop";c.cop.innerHTML="<i></i>";document.body.appendChild(c.cop)}
      if(show){_cv.set(c.x,c.g.position.y+1.5,c.z).project(camera);if(_cv.z<1){c.cop.style.display="block";c.cop.style.transform=`translate(${((_cv.x+1)/2*innerWidth-17).toFixed(0)}px,${((1-_cv.y)/2*innerHeight).toFixed(0)}px)`;if(c.copV!==c.op){c.copV=c.op;copStyle(c.cop.firstChild,c.op);c.cop.classList.toggle("won",c.used&&c.op>0.25)}}else c.cop.style.display="none"}else c.cop.style.display="none"}}}
