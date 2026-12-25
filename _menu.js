// ======================= THE MENU =======================
// One button, one sheet: where you are, what you are doing, what you have, and everything else as tiles.
const MNT={msBtn:["❗","Things to do",1],ideasBtn:["💡","Ideas & clues",2],erasBtn:["🌍","Travel",3],homeBtn:["🏠","Your school",4],lkBtn:["🎨","Your look",5],mpBtn:["👥","Play together",6],copyBtn:["💾","Keep a copy",7],snd:["🔊","Sound",8],artBtn:["🖌","Painted",9]};
function menuTiles(){const m=$("menuL");if(!m)return;let h=$("mnH");if(!h){h=document.createElement("div");h.id="mnH";m.insertBefore(h,m.firstChild);const x=document.createElement("button");x.id="mnX";x.textContent="✕";x.setAttribute("aria-label","Close");x.onclick=()=>m.classList.add("hidden");m.appendChild(x)}
  const w=$("top").querySelector(".where"),pl=w?(w.firstChild&&w.firstChild.textContent||"").trim():"",al=$("also")?$("also").textContent.replace(/^Also here: /,""):"",g=$("goalT")?($("goalT").querySelector("b")||$("goalT")).textContent:"";
  h.innerHTML=`<h2>${pl}</h2>${g?`<p class="g">${g}</p>`:""}${al?`<p class="a">Also here: ${al}</p>`:""}<div class="n"><span>✦ <b>${PROFILE.insight||0}</b> insight</span>${ERA.life?`<span>🪙 <b>${st.coins==null?8:st.coins}</b> ${ERA.life.coin}</span>`:""}<span>💡 <b>${st.cards.length}</b> ${st.cards.length===1?"idea":"ideas"}</span><span>🏛 <b>${placeSets()}</b>/10 places</span><span>🧰 <b>${Object.keys(PROFILE.rel||{}).length}</b>/9 finds</span>${st.keys>0?`<span>🗝 <b>${st.keys}</b></span>`:""}</div>`;
  for(const b of m.querySelectorAll("button")){if(b.id==="mnX")continue;const d=MNT[b.id],t=b.textContent;let ic,lb;if(d){ic=d[0];lb=d[1];b.style.order=d[2]}else{const q=/^(\p{Extended_Pictographic}\uFE0F?)\s*(.*)$/u.exec(t);ic=q?q[1]:"•";lb=q?q[2]:t;b.style.order=20}
    if(b.id==="snd"){const off=/off/i.test(t);ic=off?"🔇":"🔊";lb=off?"Sound off":"Sound on"}if(b.id==="artBtn"){lb=/real/i.test(t)?"Real look":"Painted look"}
    b.innerHTML=b.id==="ideasBtn"?`<i>${ic}</i><span>${lb} <em id="ideaCount">${st.cards.length}</em></span>`:`<i>${ic}</i><span>${lb}</span>`}}
setTimeout(function go(){const b=$("menuB"),m=$("menuL"),i=$("ideasBtn");if(!b||!m||!i){setTimeout(go,300);return}if(!$("menuBg")){const g=document.createElement("div");g.id="menuBg";document.body.appendChild(g)}m.parentNode===document.body||document.body.appendChild(m);m.appendChild(i);
  new MutationObserver(()=>{const on=!m.classList.contains("hidden");document.body.classList.toggle("menuOn",on);if(on)menuTiles()}).observe(m,{attributes:true,attributeFilter:["class"]});
  m.addEventListener("click",e=>{const t=e.target.closest("button");if(!t)return;if(t.id==="ideasBtn"||t.id==="erasBtn")m.classList.add("hidden");else setTimeout(menuTiles,0)})},600);
// the controls are explained once, the very first time
{let seen=0;try{seen=+localStorage.getItem("tp-hint")||0;localStorage.setItem("tp-hint",seen+1)}catch(e){}if(seen>1)document.body.classList.add("nohint")}

// ideas as a hand of cards; the ones still to be found here are face down, with a word about where
function ideasDraw(){const L=st.cards.filter(k=>CARDS[k]),own=Object.keys((ERA&&ERA.cards)||{}).filter(k=>CARDS[k]&&!st.cards.includes(k)).length,use=ERA.crisis&&ERA.crisis.use||{};
  $("ideasList").innerHTML=clueHTML()+(L.length?L.map(k=>`<div class="ic"><h3>${CARDS[k].title}</h3><p>${CARDS[k].body}</p>${use[k]&&use[k].fits?`<small>Good ${use[k].fits}</small>`:""}</div>`).join(""):`<p class="ie">No ideas yet. Talk to the thinkers: follow the arrow. An idea is what you argue with when the others have only opinions.</p>`)+Array.from({length:own},()=>'<div class="ic dn"><b>?</b><small>Still to be found here</small></div>').join("");$("ideasV").classList.remove("hidden");$("ideasV").scrollTop=0}
setTimeout(()=>{$("ideasBtn").onclick=ideasDraw;$("closeIdeas").textContent="✕"},0);

// loading: models and pictures as they arrive
{const M=THREE.DefaultLoadingManager,o=M.onProgress;let hi=0;M.onProgress=(u,a,b)=>{o&&o(u,a,b);if(window.__ld&&b){hi=Math.max(hi,a/Math.max(b,24));__ld(36+58*hi)}}}

// the page itself never zooms: phones overlook "user-scalable=no", so two fingers belong to the game, and a page that has been zoomed anyway goes back
{const no=e=>e.preventDefault(),two=e=>{if(e.touches&&e.touches.length>1&&e.cancelable)e.preventDefault()},O={passive:false,capture:true};for(const n of["gesturestart","gesturechange","gestureend"])document.addEventListener(n,no,O);document.addEventListener("touchstart",two,O);document.addEventListener("touchmove",two,O);document.addEventListener("dblclick",no,O);
const M=document.querySelector("meta[name=viewport]"),V=window.visualViewport;if(M&&V){const C="width=device-width,initial-scale=1,viewport-fit=cover,user-scalable=no";let t=0;const back=()=>{clearTimeout(t);t=setTimeout(()=>{if(V.scale>1.02){M.content=C+",minimum-scale=1,maximum-scale=1.001";setTimeout(()=>{M.content=C+",minimum-scale=1,maximum-scale=1";window.scrollTo(0,0)},60)}},180)};V.addEventListener("resize",back);document.addEventListener("touchend",back,{passive:true})}}
