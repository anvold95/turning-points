// ======================= THE DEBATE DUEL (elenchus) =======================
// Your opponent states a claim. Ask questions to draw out what else they believe (each answer becomes a card on the table).
// Win a round by linking two of THEIR OWN cards that contradict each other. A wrong link costs you standing with the crowd.
(function(){const css=document.createElement("style");css.textContent=`
#duel{position:fixed;inset:0;z-index:200;display:flex;flex-direction:column;gap:10px;padding:calc(env(safe-area-inset-top) + 12px) 14px calc(env(safe-area-inset-bottom) + 14px);background:radial-gradient(ellipse at 50% 30%,#1d1410e8,#070504f5);color:var(--bone);font-family:Georgia,serif;overflow:auto}
#duel.hidden{display:none}
#duel .dh{display:flex;align-items:center;gap:12px}
#duel .df{width:58px;height:58px;border-radius:50%;background:#2a1d16 center/cover;border:2px solid var(--clay);flex:none}
#duel .dn{font-family:Marcellus,serif;font-size:18px;color:var(--clay2)}
#duel .bar{display:flex;gap:4px;margin-top:4px}#duel .bar i{width:34px;height:7px;border-radius:4px;background:#d0703f}#duel .bar i.off{background:#3a2a22}
#duel .lau{margin-left:auto;text-align:right;font-size:12px;color:var(--dim)}#duel .lau b{font-size:20px;color:#9fc07a;letter-spacing:2px;display:block}
#duel .claim{background:#f1e6d2;color:#2a1d16;border-radius:14px;padding:12px 14px;font-size:17px;line-height:1.35;position:relative;box-shadow:0 6px 20px #0008}
#duel .claim small{display:block;font-family:Marcellus,serif;font-size:12px;color:#8a5a3a;letter-spacing:.06em;margin-bottom:4px}
#duel .say{font-style:italic;color:var(--dim);min-height:20px;font-size:15px}
#duel .cards{display:grid;grid-template-columns:1fr 1fr;gap:8px}
#duel .card{background:#241a15;border:1.5px solid #5a4030;border-radius:12px;padding:10px;font-size:14px;line-height:1.3;cursor:pointer;transition:transform .15s,border-color .15s,background .15s;animation:din .35s ease}
#duel .card.sel{border-color:#e9a070;background:#3a2516;transform:translateY(-3px)}#duel .card.thesis{border-color:#d0703f}
#duel .card .k{font-family:Marcellus,serif;font-size:11px;color:var(--dim);display:block;margin-bottom:3px;letter-spacing:.05em}
#duel .card.crack{animation:crack .6s ease}#duel .card.bad{animation:shake .4s ease}
#duel .qs{display:flex;flex-direction:column;gap:6px}#duel .qs button{background:#120d0b;border:1px solid #d0703f66;color:var(--bone);border-radius:22px;padding:10px 14px;font:15px Georgia,serif;text-align:left}
#duel .qs .lbl,#duel .lbl{font-family:Marcellus,serif;font-size:12px;color:var(--dim);letter-spacing:.06em}
#duel .go{background:linear-gradient(#e08a55,#c25f2e);border:0;color:#fff;border-radius:26px;padding:14px;font:600 16px Georgia,serif;box-shadow:0 6px 18px #c25f2e55}#duel .go:disabled{opacity:.35;box-shadow:none}
#duel .tip{background:#1a2a14;border:1px solid #9fc07a66;color:#dfeccd;border-radius:12px;padding:10px 12px;font-size:14px}#duel .tip.hidden{display:none}
#duel .learn{position:fixed;left:50%;top:40%;transform:translate(-50%,-50%) scale(.9);background:#f1e6d2;color:#2a1d16;border-radius:16px;padding:16px 18px;max-width:84vw;text-align:center;box-shadow:0 10px 40px #000a;opacity:0;pointer-events:none;transition:all .35s}
#duel .learn.on{opacity:1;pointer-events:auto;transform:translate(-50%,-50%) scale(1)}#duel .learn b{display:block;font-family:Marcellus,serif;color:#a04a20;margin-bottom:4px}
@keyframes din{from{opacity:0;transform:translateY(8px)}to{opacity:1}}@keyframes shake{25%{transform:translateX(-6px)}50%{transform:translateX(6px)}75%{transform:translateX(-4px)}}
@keyframes crack{0%{transform:scale(1)}40%{transform:scale(1.06) rotate(-1deg);background:#5a2a16}100%{transform:scale(.96);opacity:.5}}`;document.head.appendChild(css);
 const el=document.createElement("div");el.id="duel";el.className="hidden";document.body.appendChild(el)})();
let DUEL=null;
function startDuel(def,win,lose){const el=document.getElementById("duel");$("box").classList.add("hidden");$("meter").classList.add("hidden");
  DUEL={def,round:Math.min((st.duRound||{})[def.name]||0,def.rounds.length-1),cards:[],sel:[],asked:new Set(),win,lose,why:false};el.classList.remove("hidden");document.body.classList.add("duelOn");camera.setViewOffset(innerWidth,innerHeight,0,innerHeight*0.25,innerWidth,innerHeight);duelRound()}
function duelNpc(){const D=DUEL,id=D&&NPCOF[D.def.who];return id&&NPC[id]}
function duelReact(k){try{const n=duelNpc();if(n)emote(n,k)}catch(e){}}
function duelDone(){document.body.classList.remove("duelOn");camera.clearViewOffset()}
function duelRound(){const D=DUEL,r=D.def.rounds[D.round];D.cards=[{id:r.claim.id,t:r.claim.t,k:"Their claim",thesis:1},...(r.given||[]).map(g=>({id:g.id,t:g.t,k:"They agreed"}))];D.sel=[];D.asked=new Set();D.say=r.open||"";D.tip="";D.pat=D.def.patience||(r.qs.length+2);D.patMax=D.pat;D.why=false;duelDraw()}
function duelDraw(){if(!DUEL||DUEL.cr===DUEL.round+1&&document.querySelector('#duel .learn.on'))return;if(!DUEL)return;uiShown();{const n=duelNpc();if(n)focus=n}const D=DUEL,def=D.def,r=def.rounds[D.round],el=document.getElementById("duel");const face=FACE[def.who]||"";
  el.innerHTML=`<div class="dh"><div class="df" style="background-image:url('${face}')"></div><div><div class="dn">${def.name}</div><div class="bar">${def.rounds.map((_,i)=>`<i class="${i<D.round?"off":""}"></i>`).join("")}</div></div>
   <div class="lau">${def.who==="none"?"The crowd’s":def.name.split(" ")[0]+"’s"} patience<b>${"●".repeat(Math.max(0,D.pat))}<span style="opacity:.25">${"●".repeat(Math.max(0,D.patMax-D.pat))}</span></b></div></div>
   <div class="claim"><small>ROUND ${D.round+1} OF ${def.rounds.length} · ${def.name.toUpperCase()} CLAIMS</small>“${r.claim.t}”</div>
   <div class="say">${D.say||""}</div>
   <div class="lbl">${D.why?"":!r.pairs.some(p=>p.every(id=>D.cards.some(c=>c.id===id)))?(D.round?"Ask, or tap two that can’t both be true":"Nothing clashes yet. Ask more."):(D.round?"Ask, or tap two that can’t both be true":"Tap the two that can’t both be true")}</div>
   <div class="cards">${D.cards.map(c=>`<div class="card ${c.thesis?"thesis":""} ${D.sel.includes(c.id)?"sel":""}" data-id="${c.id}"><span class="k">${c.k}</span>${c.t}</div>`).join("")}</div>
   <button class="go" ${D.sel.length===2?"":"disabled"}>⚡ Expose the contradiction</button>
   <div class="tip ${D.tip?"":"hidden"}"><b>Socrates:</b> ${D.tip}</div>
   <div class="qs"><span class="lbl">ASK</span>${r.qs.filter((q,i)=>!D.asked.has(i)).map(q=>`<button data-q="${r.qs.indexOf(q)}">${q.q}</button>`).join("")||`<span class="say">You’ve asked everything. Find the two that clash.</span>`}</div>
   <div class="learn"></div>`;
  el.classList.toggle('ask',!D.why&&!r.pairs.some(p=>p.every(id=>D.cards.some(c=>c.id===id))));el.querySelectorAll(".card").forEach(c=>c.onclick=()=>{if(D.why)return;const id=c.dataset.id;const i=D.sel.indexOf(id);if(i>=0)D.sel.splice(i,1);else{if(D.sel.length>=2)D.sel.shift();D.sel.push(id)}Snd.click();duelDraw()});
  if(D.why){const W=D.why;el.querySelector(".qs").innerHTML=`<span class="lbl">WHY CAN’T BOTH BE TRUE?</span>`+W.opts.map((o,i)=>`<button data-w="${i}" ${(W.no||[]).includes(o)?"disabled":""}>${o}</button>`).join("");el.querySelector(".go").style.display="none";el.querySelectorAll(".cards .card:not(.sel)").forEach(c=>c.style.display="none");{const cl=el.querySelector(".claim");if(cl)cl.style.display="none"}el.scrollTop=0;
    el.querySelectorAll("[data-w]").forEach(b=>b.onclick=()=>{if(W.opts[+b.dataset.w]===W.right){duelCrack()}else{if(DUEL!==D)return;D.pat--;(W.no=W.no||[]).push(W.opts[+b.dataset.w]);Snd.thud();b.disabled=true;b.style.opacity=.35;D.tip="Not quite. Look at exactly what each card says.";if(D.pat<=0)return duelLose();duelDraw()}});return}
  el.querySelectorAll(".qs button").forEach(b=>b.onclick=()=>{const qi=+b.dataset.q,q=r.qs[qi];D.asked.add(qi);D.pat--;if(D.pat<=0&&!(r.pairs.some(p=>p.every(id=>D.cards.some(c=>c.id===id)||id===q.a.id)))){D.cards.push({id:q.a.id,t:q.a.t,k:"They admit"});return duelLose()}D.cards.push({id:q.a.id,t:q.a.t,k:"They admit"});D.say=q.say?`${def.name}: “${q.say}”`:"";Snd.tick();duelDraw()});
  el.querySelector(".go").onclick=()=>duelExpose()}
function duelExpose(){if(!DUEL)return;if(performance.now()-(DUEL.xT||0)<700)return;DUEL.xT=performance.now();const D=DUEL,r=D.def.rounds[D.round],el=document.getElementById("duel");const ok=r.pairs.some(p=>p.includes(D.sel[0])&&p.includes(D.sel[1]));
  const sels=[...el.querySelectorAll(".card.sel")];
  if(ok){sels.forEach(c=>c.classList.add("crack"));duelReact("jump");buzz(30);try{Snd.crowd(1)}catch(e){}Snd.chime(1);const why=r.why||[r.learn[1],"Because one of the two statements is simply a lie.","Because the two cards are about different topics."];const opts=why.slice().sort(()=>Math.random()-0.5);D.why={right:why[0],opts,no:[]};D.tip="";D.say="Those two don’t fit. Why not?";setTimeout(()=>{const k=D.sel.slice();duelDraw();D.sel=k},500)}
  else{sels.forEach(c=>c.classList.add("bad"));duelReact("no");buzz(90);Snd.thud();D.pat-=2;D.sel=[];
    const hasBoth=r.pairs.some(p=>p.every(id=>D.cards.some(c=>c.id===id)));D.tip=hasBoth?r.hint:(r.hint0||"You don’t have both pieces yet. Ask more questions.");D.say=`${D.def.name}: “${r.scoff||"Those don’t contradict each other at all."}”`;
    if(D.pat<=0)return setTimeout(duelLose,500);setTimeout(duelDraw,420)}}
function duelCrack(){if(!DUEL||DUEL.cr===DUEL.round+1&&document.querySelector('#duel .learn.on'))return;DUEL.cr=DUEL.round+1;const D=DUEL,r=D.def.rounds[D.round],el=document.getElementById("duel");const L=el.querySelector(".learn");L.innerHTML=`<b>${r.learn[0]}</b>${r.learn[1]}`;L.innerHTML+='<button class="go">Go on ▸</button>';L.classList.add("on");Snd.chime(2);duelReact("tilt");
  let nx=0;const next=()=>{if(nx||DUEL!==D)return;nx=1;L.classList.remove("on");D.round++;st.duRound=st.duRound||{};st.duRound[D.def.name]=D.round>=D.def.rounds.length?0:D.round;save();if(D.round>=D.def.rounds.length){el.classList.add("hidden");duelDone();$("box").classList.remove("hidden");$("meter").classList.remove("hidden");DUEL=null;D.win();return}
    duelRound();DUEL.say=r.crack?`${D.def.name}: “${r.crack}”`:"";duelDraw()};L.querySelector('.go').onclick=e=>{e.stopPropagation();next()}}
function duelLose(){if(!DUEL||DUEL.lost)return;DUEL.lost=1;const D=DUEL,el=document.getElementById("duel");D.say=`${D.def.name} has lost patience with you.`;D.tip="";duelDraw();setTimeout(()=>{el.classList.add("hidden");duelDone();$("box").classList.remove("hidden");$("meter").classList.remove("hidden");const l=D.lose;DUEL=null;l()},1400)}
