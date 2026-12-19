// ======================= ERA ACTIVITIES =======================
// "sort": items arrive one by one; swipe/tap them into the right lane before the timer runs out (Rome: what is in your power?)
// "pick": choose the N strongest arguments; weak ones (fallacies) are punished by the crowd (Paris 1791: the pamphlet)
(function(){const css=document.createElement("style");css.textContent=`
#act2{position:fixed;inset:0;z-index:210;display:flex;flex-direction:column;gap:12px;padding:calc(env(safe-area-inset-top) + 14px) 14px calc(env(safe-area-inset-bottom) + 16px);background:radial-gradient(ellipse at 50% 30%,#1d1410f0,#070504f8);color:#f1e6d2;font-family:Georgia,serif;overflow:auto}
#act2.hidden{display:none}#act2 h2{font-family:Marcellus,serif;color:#e9a070;margin:0;font-size:22px}#act2 .sub{color:#b9a88f;font-size:14px;margin:0}
#act2 .item{background:#f1e6d2;color:#2a1d16;border-radius:16px;padding:18px;font-size:19px;line-height:1.35;text-align:center;min-height:90px;display:flex;align-items:center;justify-content:center;box-shadow:0 8px 24px #000a;transition:transform .25s,opacity .25s}
#act2 .timer{height:6px;border-radius:3px;background:#3a2a22;overflow:hidden}#act2 .timer i{display:block;height:100%;background:#d0703f;width:100%}
#act2 .lanes{display:grid;grid-template-columns:1fr 1fr;gap:10px}#act2 .lanes button{padding:18px 10px;border-radius:16px;font:600 16px Georgia,serif;border:0;color:#fff}
#act2 .l1{background:linear-gradient(#7fa35a,#5a7f3a)}#act2 .l2{background:linear-gradient(#6a6f8a,#4a4f6a)}
#act2 .fb{min-height:44px;font-size:15px;color:#dfeccd;text-align:center}#act2 .score{font-family:Marcellus,serif;color:#b9a88f;text-align:center}
#act2 .opts{display:flex;flex-direction:column;gap:8px}#act2 .opts button{background:#241a15;border:1.5px solid #5a4030;border-radius:14px;padding:12px;color:#f1e6d2;font:15px Georgia,serif;text-align:left}
#act2 .opts button.on{border-color:#e9a070;background:#3a2516}#act2 .go{background:linear-gradient(#e08a55,#c25f2e);border:0;color:#fff;border-radius:26px;padding:14px;font:600 16px Georgia,serif}#act2 .go:disabled{opacity:.35}
#act2 .crowd{display:flex;gap:3px;flex-wrap:wrap;justify-content:center;font-size:22px;min-height:30px}`;document.head.appendChild(css);
 const el=document.createElement("div");el.id="act2";el.className="hidden";document.body.appendChild(el)})();
function runActivity(a,done){const el=document.getElementById("act2");el.classList.remove("hidden");const end=(ok,msg)=>{setTimeout(()=>{el.classList.add("hidden");done(ok,msg)},ok?2600:2000)};
  if(a.type==="sort"){const items=a.items.slice().sort(()=>Math.random()-0.5);let i=0,score=0,timer=null,t0=0;const T=a.seconds||7;
    const next=()=>{if(i>=items.length){const ok=score>=a.need;el.innerHTML=`<h2>${ok?a.winTitle:"Not yet"}</h2><p class="sub">${score} of ${items.length} sorted correctly.</p><div class="item">${ok?a.winText:a.loseText}</div>`;Snd.chime(ok?2:0);return end(ok)}
      const it=items[i];el.innerHTML=`<h2>${a.title}</h2><p class="sub">${a.sub}</p><div class="score">${i+1} / ${items.length} · ${score} right</div><div class="timer"><i></i></div><div class="item">${it.t}</div><div class="lanes"><button class="l1">${a.lanes[0]}</button><button class="l2">${a.lanes[1]}</button></div><div class="fb"></div>`;
      const bar=el.querySelector(".timer i");t0=performance.now();clearInterval(timer);timer=setInterval(()=>{const f=1-(performance.now()-t0)/1000/T;bar.style.width=Math.max(0,f*100)+"%";if(f<=0){clearInterval(timer);answer(-1)}},50);
      const answer=(lane)=>{clearInterval(timer);const right=lane===it.lane;if(right){score++;Snd.chime(1)}else Snd.thud();el.querySelectorAll(".lanes button").forEach(b=>b.disabled=true);
        el.querySelector(".fb").innerHTML=(lane<0?"Too slow. ":right?"✓ ":"✗ ")+it.why;el.querySelector(".item").style.transform=`translateX(${(lane===0?-1:1)*30}px)`;el.querySelector(".item").style.opacity=.5;i++;setTimeout(next,lane<0||!right?2600:1500)};
      el.querySelector(".l1").onclick=()=>answer(0);el.querySelector(".l2").onclick=()=>answer(1)};next();return}
  if(a.type==="boss"){let ri=st.bossRound||0,pat=a.patience||6;const owned=()=>Object.keys(CARDS).filter(k=>(PROFILE.cards||[]).includes(k)||(st.cards||[]).includes(k));
    const draw=(msg)=>{const r=a.rounds[ri];const mine=owned();const have=r.accept.filter(k=>mine.includes(k));
      el.innerHTML=`<h2>${a.title}</h2><p class="sub">Round ${ri+1} of ${a.rounds.length} · ${a.foe}’s patience ${"●".repeat(Math.max(0,pat))}</p><div class="item" style="font-size:17px">“${r.claim}”</div><div class="fb">${msg||"Answer with one of the ideas you’ve gathered."}</div>
        <div class="opts">${mine.length?mine.map(k=>`<button data-c="${k}"><b style="font-family:Marcellus,serif;color:#e9a070">${CARDS[k].title}</b><br><span style="font-size:13px;color:#b9a88f">${CARDS[k].tag}</span></button>`).join(""):`<p class="sub">You haven’t gathered any ideas yet. Travel the eras first.</p>`}</div>
        ${have.length?"":`<p class="sub" style="color:#e9c070">None of your ideas answers this yet. ${r.where}</p><button class="go" id="bossLeave">Leave and travel</button>`}`;
      el.querySelectorAll("[data-c]").forEach(b=>b.onclick=()=>{const k=b.dataset.c;if(r.accept.includes(k)){Snd.chime(2);el.innerHTML=`<h2>${a.foe} falters</h2><div class="item" style="font-size:16px">${r.reply[k]||r.replyDefault}</div><div class="fb">${r.learn}</div>`;ri++;st.bossRound=ri;save();
          setTimeout(()=>{if(ri>=a.rounds.length){el.innerHTML=`<h2>${a.winTitle}</h2><div class="item">${a.winText}</div>`;Snd.chime(2);st.bossRound=0;end(true)}else draw()},4200)}
        else{pat--;Snd.thud();if(pat<=0){el.innerHTML=`<h2>${a.foe} laughs you out</h2><div class="item">${a.loseText}</div>`;st.bossRound=ri;save();return end(false)}draw(`${a.foe}: “${r.scoff}” That idea doesn’t answer this claim.`)}});
      const lv=el.querySelector("#bossLeave");if(lv)lv.onclick=()=>{el.classList.add("hidden");done(false)}};draw();return}
  if(a.type==="bridges"){const L={A:[170,40],B:[170,225],C:[150,132],D:[300,132]};const BR=[["A","C",118,100,0],["A","C",182,100,0],["B","C",118,165,0],["B","C",182,165,0],["A","D",300,100,0],["B","D",300,165,0],["C","D",232,132,1]];
    let at=null,used=new Set(),tries=0,path=[];
    const draw=(msg)=>{const svg=`<svg viewBox="0 0 360 260" style="width:100%;max-width:420px;margin:auto;display:block;background:#cfc3a6;border-radius:16px">
      <rect x="0" y="92" width="360" height="80" fill="#6f9fb8"/><ellipse cx="150" cy="132" rx="70" ry="22" fill="#cfc3a6"/><ellipse cx="300" cy="132" rx="40" ry="22" fill="#cfc3a6"/>
      <text x="16" y="30" font-size="13" fill="#4a3a2a">North bank</text><text x="16" y="245" font-size="13" fill="#4a3a2a">South bank</text><text x="120" y="136" font-size="11" fill="#4a3a2a">Kneiphof</text><text x="282" y="136" font-size="11" fill="#4a3a2a">Lomse</text>
      ${BR.map((b,i)=>{const on=used.has(i),can=!on&&(at===null||b[0]===at||b[1]===at);return `<rect data-b="${i}" x="${b[4]?b[2]-22:b[2]-9}" y="${b[4]?b[3]-9:b[3]-14}" width="${b[4]?44:18}" height="${b[4]?18:28}" rx="4" fill="${on?"#6a4a2a":can?"#e9a070":"#a08a6a"}" stroke="#3a2a1a" stroke-width="1.5"/>`}).join("")}
      ${at?`<circle cx="${L[at][0]}" cy="${L[at][1]}" r="9" fill="#c0392b" stroke="#fff" stroke-width="2"/>`:""}</svg>`;
      el.innerHTML=`<h2>${a.title}</h2><p class="sub">${a.sub}</p>${svg}<div class="score">Bridges crossed: ${used.size} / 7 · attempts: ${tries}</div><div class="fb">${msg||(at?"Tap the next bridge from where you stand.":"Tap any bridge to start.")}</div>
        <div class="opts">${tries>=2?`<button id="bQ">Wait. Is this even possible?</button>`:""}<button id="bR">Start again</button></div>`;
      el.querySelectorAll("[data-b]").forEach(r=>r.addEventListener("click",()=>{const i=+r.dataset.b,b=BR[i];if(used.has(i))return;if(at!==null&&b[0]!==at&&b[1]!==at){Snd.thud();return draw("You can only cross a bridge that starts where you are.")}
        if(at===null)at=b[0];used.add(i);at=b[0]===at?b[1]:b[0];Snd.click();if(used.size===7){Snd.chime(2);return draw("…You did it? Check again.")}
        const any=BR.some((x,k)=>!used.has(k)&&(x[0]===at||x[1]===at));if(!any){tries++;Snd.thud();const left=7-used.size;draw(`Stuck! No unused bridge leaves this bank, and ${left} bridge${left>1?"s are":" is"} still uncrossed.`)}else draw()}));
      el.querySelector("#bR").onclick=()=>{if(used.size&&used.size<7)tries++;used.clear();at=null;draw()};const q=el.querySelector("#bQ");if(q)q.onclick=()=>ask()};
    const ask=()=>{const opts=[["No. Each walk enters and leaves a piece of land in pairs, so every land you pass through needs an even number of bridges. Here all four have an odd number, so it can’t be done.",1],["Yes, I just haven’t found the right order yet.",0],["Only if you swim across once.",0]].sort(()=>Math.random()-0.5);
      el.innerHTML=`<h2>Is it possible?</h2><p class="sub">Count the bridges touching each piece of land: North bank 3, South bank 3, Kneiphof 5, Lomse 3.</p><div class="opts">${opts.map((o,i)=>`<button data-o="${i}">${o[0]}</button>`).join("")}</div><div class="fb"></div>`;
      el.querySelectorAll("[data-o]").forEach(b=>b.onclick=()=>{const o=opts[+b.dataset.o];if(o[1]){el.innerHTML=`<h2>${a.winTitle}</h2><div class="item" style="font-size:16px">${a.winText}</div>`;Snd.chime(2);end(true)}else{Snd.thud();b.disabled=true;b.style.opacity=.4;el.querySelector(".fb").textContent="Think about what happens every time you walk through a piece of land: one bridge in, one bridge out."}})};
    draw();return}
  if(a.type==="pick"){const opts=a.opts.slice().sort(()=>Math.random()-0.5);const sel=new Set();
    const draw=()=>{el.innerHTML=`<h2>${a.title}</h2><p class="sub">${a.sub}</p><div class="opts">${opts.map((o,k)=>`<button class="${sel.has(k)?"on":""}" data-k="${k}">${o.t}</button>`).join("")}</div><button class="go" ${sel.size===a.n?"":"disabled"}>${a.goLabel||"Print it"}</button>`;
      el.querySelectorAll("[data-k]").forEach(b=>b.onclick=()=>{const k=+b.dataset.k;if(sel.has(k))sel.delete(k);else if(sel.size<a.n)sel.add(k);Snd.click();draw()});
      el.querySelector(".go").onclick=()=>{const chosen=[...sel].map(k=>opts[k]);const good=chosen.filter(o=>o.good).length;const ok=good===a.n;
        el.innerHTML=`<h2>${ok?a.winTitle:"The crowd isn’t convinced"}</h2><p class="sub">${good} of ${a.n} arguments held up.</p><div class="crowd">${"🙂".repeat(good*4)}${"😠".repeat((a.n-good)*4)}</div><div class="opts">${chosen.map(o=>`<div style="background:${o.good?"#1a2a14":"#2a1414"};border:1px solid ${o.good?"#9fc07a66":"#d0703f66"};border-radius:12px;padding:10px;font-size:14px"><b>${o.good?"✓ Holds up":"✗ "+o.fallacy}</b><br>${o.why}</div>`).join("")}</div>`;
        Snd.chime(ok?2:0);setTimeout(()=>{el.classList.add("hidden");done(ok)},ok?6500:7000)}};draw();return}}
const ACTS=[];let nearAct=null;
function spawnActivities(){if(!ERA.activities)return;st.actsDone=st.actsDone||{};ERA.activities.forEach((a,i)=>{const g=new THREE.Group();g.position.set(a.x,0,a.z);scene.add(g);
    const ring=new THREE.Mesh(new THREE.TorusGeometry(1.1,0.04,8,40),new THREE.MeshBasicMaterial({color:0x9fe07a,transparent:true,opacity:0.75}));ring.rotation.x=Math.PI/2;ring.position.y=0.05;g.add(ring);
    const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:0x9fe07a,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));sp.position.y=2.4;sp.scale.set(0.7,0.7,1);g.add(sp);ACTS.push({i,a,g,ring,sp})})}
function activityTick(T){nearAct=null;let best=2.2;for(const k of ACTS){const done=st.actsDone&&st.actsDone[k.i];k.ring.visible=k.sp.visible=!done;if(!done){k.ring.scale.setScalar(1+Math.sin(T*3)*0.07);k.sp.position.y=2.4+Math.sin(T*2)*0.1}
    if(done||mode!=="walk")continue;const d=Math.hypot(k.a.x-st.px,k.a.z-st.pz);if(d<best){best=d;nearAct=k}}}
function startActivity(k){if(mode!=="walk")return;mode="talk";walkTo=null;$("buildBtn").classList.add("hidden");$("stickBase").classList.add("hidden");$("act").classList.add("hidden");
  runActivity(k.a,(ok)=>{mode="walk";$("buildBtn").classList.remove("hidden");$("stickBase").classList.remove("hidden");if(ok){st.actsDone[k.i]=1;st.insight=(st.insight||0)+2;save();flash("✦ +2 insight · "+k.a.label)}else flash("Try again when you’re ready.")})}
