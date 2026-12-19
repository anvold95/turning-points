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
#trialV{position:fixed;inset:0;z-index:210;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:24px;background:radial-gradient(ellipse at 50% 35%,#241812f2,#070504fa);color:var(--bone);font-family:Georgia,serif;text-align:center}
#trialV h2{font-family:Marcellus,serif;color:var(--clay2);font-size:26px;margin:0}#trialV .sub{color:var(--dim);font-size:15px;max-width:330px;line-height:1.4}
#trialV .urns{display:flex;gap:26px;margin:8px 0}#trialV .urn{width:120px}#trialV .urn b{display:block;font-size:44px;font-family:Marcellus,serif}#trialV .urn.a b{color:#9fc07a}#trialV .urn.b b{color:#e08a6a}#trialV .urn span{font-size:13px;color:var(--dim)}
#trialV .v{font-family:Marcellus,serif;font-size:22px;color:#f2c14e;min-height:28px}#trialV .txt{max-width:340px;font-size:16px;line-height:1.45}#trialV .hist{max-width:340px;font-size:13px;color:var(--dim);font-style:italic}
#trialV button{min-height:48px;padding:10px 28px;border-radius:26px;background:var(--clay);color:#1a0f0a;font-size:17px}#trialV button.alt{background:#2a1d16;color:var(--bone);border:1px solid #d0703f66}`;document.head.appendChild(css);
  const mk=(id,html)=>{const e=document.createElement("div");e.id=id;e.className="hidden";e.innerHTML=html;document.body.appendChild(e);return e};
  mk("sway",'<span>⚖</span><span><b id="swN">0</b><span id="swOf"></span></span><span class="bar"><i id="swBar"></i></span><span class="pips" id="swPips"></span>');
  mk("swayV",'<div class="h"><span id="swRole"></span><span class="cop"><i id="swOp"></i></span></div><div class="claim" id="swClaim"></div><div class="q" id="swQ"></div><div class="cards" id="swCards"></div><div class="out" id="swOut"></div><button class="close" id="swClose">Walk on</button>');
  mk("trialV",'<h2 id="trT"></h2><div class="sub" id="trS"></div><div class="urns"><div class="urn a"><b id="trA">0</b><span id="trAl"></span></div><div class="urn b"><b id="trB">0</b><span id="trBl"></span></div></div><div class="v" id="trV"></div><div class="txt" id="trX"></div><div class="hist" id="trH"></div><div id="trBtns"></div>');
  document.getElementById("sway").onclick=()=>{if(mode==="walk"&&SW&&!SW.verdict)swayTrial(true)};
})();
function swayVotes(){const C=ERA.crisis,m=CITS.reduce((a,c)=>a+c.op,0)/Math.max(1,CITS.length);return Math.round((C.total||501)*Math.max(0.04,Math.min(0.96,0.5+0.3*m)))}
function swayInit(){const C=ERA.crisis;if(!C||!CITS.length)return;if(!st.sway)st.sway={clock:C.clock,ops:{},used:{},verdict:null};SW=st.sway;
  CITS.forEach(c=>{if(SW.ops[c.i]==null)SW.ops[c.i]=+(c.i%4===1?rnd(0.3,0.6):rnd(-0.9,-0.3)).toFixed(2);c.op=SW.ops[c.i];c.claim=C.claims[c.i%C.claims.length];c.role=C.roles[c.i%C.roles.length];c.name=C.names&&C.names[c.i%C.names.length];c.used=!!SW.used[c.i]});swayHud()}
function swayOn(){return SW&&!SW.verdict&&st.cards.some(k=>ERA.crisis.use[k])}
function swayHud(){const C=ERA.crisis,h=$("sway");if(!SW){h.classList.add("hidden");return}const v=swayVotes(),tot=C.total||501;$("swN").textContent=v;$("swOf").textContent=" / "+tot+" "+C.noun+" "+C.cause;$("swBar").style.width=(v/tot*100)+"%";
  $("swPips").innerHTML=Array.from({length:C.clock},(_,i)=>`<i class="${i<SW.clock?"":"off"}"></i>`).join("");Snd.tension(SW.verdict?0:SW.clock<=C.clock/2?(1-SW.clock/C.clock)*0.7:0)}
function copStyle(el,op){el.style.width=((op+1)/2*100).toFixed(0)+"%";el.style.background=op>0.2?"#9fc07a":op>-0.3?"#e9c070":"#d0603f"}
function swayOpen(c){const C=ERA.crisis;if(!swayOn())return;
  if(c.op>0.25&&!c.used){c.used=true;SW.used[c.i]=1;save();citSay(c,C.ally||"I’m already on your side. Go and talk to the others.","pro",4);citAct(c,"talk");return}
  mode="sway";swT=c;if(innerWidth<innerHeight)camera.setViewOffset(innerWidth,innerHeight,0,innerHeight*0.22,innerWidth,innerHeight);$("buildBtn").classList.add("hidden");$("stickBase").classList.add("hidden");$("act").classList.add("hidden");$("hint").style.opacity=0;input.mx=input.mz=0;walkTo=null;
  c.state="greet";c.prev="stand";c.gT=999;if(c.mate){c.mate.mate=null;c.mate.state="stand";c.mate=null}citAct(c,"talk");if(c.bub)c.bub.classList.remove("on");
  $("swRole").innerHTML=c.name?"<b>"+c.name+"</b> <small>· "+c.role.replace(/^An? /,"").toLowerCase()+"</small>":c.role;swayGather(c);copStyle($("swOp"),c.op);$("swClaim").textContent="“"+c.claim.t+"”";$("swOut").innerHTML="";$("swClose").textContent="Walk away";
  const hand=st.cards.filter(k=>C.use[k]),all=Object.keys(C.use).length;$("swQ").textContent="Which idea do you use?"+(hand.length<all?"  (You hold "+hand.length+" of "+all+". There is more to learn here.)":"");
  $("swCards").innerHTML=hand.map(k=>`<button data-k="${k}">${CARDS[k].title}<small>${C.use[k].fits}</small></button>`).join("");
  $("swCards").querySelectorAll("button").forEach(b=>b.onclick=()=>swayPick(b.dataset.k,b));$("swayV").classList.remove("hidden");Snd.click()}
function swayGather(c){let n=0;const base=Math.atan2(st.px-c.x,st.pz-c.z);CITS.filter(x=>x!==c&&x.state!=="watch"&&Math.hypot(x.x-c.x,x.z-c.z)<9).sort((a,b)=>Math.hypot(a.x-c.x,a.z-c.z)-Math.hypot(b.x-c.x,b.z-c.z)).slice(0,3).forEach(x=>{
    const a=base+[1.9,-1.9,2.7][n++],tx=c.x+Math.sin(a)*1.7,tz=c.z+Math.cos(a)*1.7;if(blocked(tx,tz))return;if(x.mate){x.mate.mate=null;x.mate.state="stand";x.mate=null}x.state="watch";x.tx=tx;x.tz=tz;x.wT=6})}
function swayCrowd(c,good){CITS.forEach((x,j)=>{if(x.state!=="watch")return;const agree=good?x.op>-0.5:x.op<0;setTimeout(()=>{if(x.state!=="watch")return;citSay(x,good?(agree?["👏","🤔","💡"][j%3]:"😒"):(agree?"😏":"😬"),"emo",2.4);citAct(x,good&&agree?"cheer":"talk")},300+j*180)})}
function swayPick(k,btn){const C=ERA.crisis,c=swT,cl=c.claim,o=$("swOut");if(!c||SW.clock<=0)return;SW.clock--;const before=swayVotes();
  if(k===cl.weak){c.op=Math.min(0.85,c.op+1.15);c.used=true;SW.used[c.i]=1;let n=0;CITS.forEach(x=>{if(x!==c&&!x.used&&Math.hypot(x.x-c.x,x.z-c.z)<7){x.op=Math.min(0.6,x.op+0.12);SW.ops[x.i]=x.op;n++}});
    o.innerHTML=`<p class="you"><b>You · ${CARDS[k].title}</b>${cl.you}</p><p class="them"><b>${c.name||c.role}</b>${cl.win}</p><p class="ok">✦ +${swayVotes()-before} ${C.noun} ${C.cause}${n?" · "+n+" nearby overheard":""}</p>`;
    $("swCards").innerHTML="";$("swQ").textContent="";citAct(c,"cheer");citSay(c,"💡","emo",3);swayCrowd(c,true);Snd.sting("card");$("swClose").textContent="Walk on"}
  else{c.op=Math.max(-1,c.op-0.2);btn.disabled=true;
    o.innerHTML=`<p class="you"><b>You · ${CARDS[k].title}</b>${C.use[k].ask}</p><p class="them"><b>${c.name||c.role}</b>${cl.miss||C.miss||"That doesn’t answer what I said."}</p><p class="no">That idea works ${C.use[k].fits}. Listen again: what is this claim leaning on?</p>`;
    citAct(c,"angry");citSay(c,"😠","emo",3);swayCrowd(c,false);Snd.thud();if(SW.clock<=0){$("swCards").innerHTML="";$("swQ").textContent=""}}
  SW.ops[c.i]=c.op;copStyle($("swOp"),c.op);if(SW.clock<=0)$("swClose").textContent=C.callBtn||"Time is up…";save();swayHud()}
function swayClose(){const c=swT;swT=null;if(player)player.g.visible=true;camera.clearViewOffset();$("swayV").classList.add("hidden");if(c){c.gT=1.3}mode="walk";$("buildBtn").classList.remove("hidden");$("stickBase").classList.remove("hidden");updateGoal();if(SW&&SW.clock<=0&&!SW.verdict)setTimeout(()=>swayTrial(false),500)}
document.getElementById("swClose").onclick=swayClose;
function swayTrial(ask){const C=ERA.crisis,V=$("trialV"),tot=C.total||501;if(!SW||SW.verdict||mode!=="walk")return;mode="sway";$("act").classList.add("hidden");$("buildBtn").classList.add("hidden");$("stickBase").classList.add("hidden");$("sway").classList.add("hidden");
  $("trT").textContent=C.title;$("trV").textContent="";$("trX").textContent="";$("trH").textContent="";$("trA").textContent="0";$("trB").textContent="0";$("trAl").textContent=C.cause;$("trBl").textContent=C.against||"against";V.classList.remove("hidden");
  const run=()=>{$("trS").textContent=C.count;$("trBtns").innerHTML="";const a=swayVotes(),b=tot-a,t0=performance.now(),iv=setInterval(()=>{const u=Math.min(1,(performance.now()-t0)/2600),e=u*u*(3-2*u);$("trA").textContent=Math.round(a*e);$("trB").textContent=Math.round(b*e);Snd.tick();
      if(u>=1){clearInterval(iv);const r=C.verdicts.find(x=>a/tot>=x.min)||C.verdicts[C.verdicts.length-1];SW.verdict=r.flag;SW.votes=a;PROFILE.flags=PROFILE.flags||{};PROFILE.flags[ERA.key]={flag:r.flag,good:r.good?1:0,votes:a,total:tot};
        const gain=r.insight==null?1:r.insight;if(gain){PROFILE.insight=(PROFILE.insight||0)+gain;try{updInsight()}catch(e){}}save();Snd.tension(0);Snd.sting(r.good?"win":"lose");CITS.forEach(c=>{c.state="greet";c.prev="stand";c.gT=7;citAct(c,(c.op>0)===!!r.good?"cheer":"angry")});
        $("trV").textContent=r.title;$("trX").textContent=r.text.replace("{a}",a).replace("{b}",b);$("trH").textContent=C.history||"";$("trBtns").innerHTML='<button id="trOk">Continue</button>';
        $("trOk").onclick=()=>{V.classList.add("hidden");mode="walk";$("buildBtn").classList.remove("hidden");$("stickBase").classList.remove("hidden");updateGoal();flash(gain?"✦ +"+gain+" insight":"✦")}}},60)};
  if(ask){$("trS").textContent=(C.early||"Call it now?")+" You still have "+SW.clock+" "+(SW.clock===1?"conversation":"conversations")+" left.";$("trBtns").innerHTML='<button id="trGo">'+(C.callBtn||"Call it now")+'</button> <button class="alt" id="trNo">Not yet</button>';
    $("trGo").onclick=run;$("trNo").onclick=()=>{V.classList.add("hidden");mode="walk";$("buildBtn").classList.remove("hidden");$("stickBase").classList.remove("hidden");updateGoal()}}
  else{$("trS").textContent=C.call;$("trBtns").innerHTML='<button id="trGo">Watch</button>';$("trGo").onclick=run}}
function swayTick(){if(!ERA.crisis||!CITS.length)return;if(st.sway!==SW||!SW){SW=null;swayInit();if(!SW)return}
  const on=swayOn(),walking=mode==="walk";$("sway").classList.toggle("hidden",!(on&&walking));
  if(on&&!swTold&&walking&&!SW.told){swTold=true;SW.told=1;swayHud();setTimeout(()=>flash(ERA.crisis.intro||"New: change minds. Walk up to someone and use an idea."),1200)}
  nearCit=null;let best=2.3;
  for(const c of CITS){const dp=Math.hypot(c.x-st.px,c.z-st.pz);if(on&&walking&&!c.used&&dp<best){best=dp;nearCit=c}
    const show=on&&walking&&dp<11;if(show||c.cop){if(!c.cop){c.cop=document.createElement("div");c.cop.className="cop";c.cop.innerHTML="<i></i>";document.body.appendChild(c.cop)}
      if(show){_cv.set(c.x,c.g.position.y+1.5,c.z).project(camera);if(_cv.z<1){c.cop.style.display="block";c.cop.style.transform=`translate(${((_cv.x+1)/2*innerWidth-17).toFixed(0)}px,${((1-_cv.y)/2*innerHeight).toFixed(0)}px)`;if(c.copV!==c.op){c.copV=c.op;copStyle(c.cop.firstChild,c.op);c.cop.classList.toggle("won",c.used&&c.op>0.25)}}else c.cop.style.display="none"}else c.cop.style.display="none"}}}
