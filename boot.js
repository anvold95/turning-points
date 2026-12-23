/* ======================= BOOT ======================= */
const ERA_LIST=[["athens","index.html","I · Athens, 399 BC"],["liang","liang.html","II · Daliang, 320 BC"],["rome","rome.html","III · Carnuntum, 171"],["cordoba","cordoba.html","IV · Córdoba, 1180"],["konigsberg","konigsberg.html","V · Königsberg, 1784"],["paris1791","paris1791.html","VI · Paris, 1791"],["paris1943","paris1943.html","VII · Paris, 1943"],["jerusalem","jerusalem.html","VIII · Jerusalem, 1961"],["today","today.html","IX · Today"],["school","school.html","✦ Your School"]];
const PLAYERS=[["pl_boy","Boy"],["pl_girl","Girl"]];
if(PROFILE.char&&!PROFILE.char.startsWith("pl_"))delete PROFILE.char;
let saved=null,choice=Math.max(0,PLAYERS.findIndex(p=>p[0]===PROFILE.char));
// the plot for your school
{const P=ERA.plot,g=new THREE.Group();g.position.set(P.x,0,P.z);scene.add(g);
 for(const [x,z,w,d] of [[0,-4,8,0.3],[0,4,8,0.3],[-4,0,0.3,8],[4,0,0.3,8]])mesh(rbox(w,0.16,d,0.06),M.marble,x,0.08,z,false,true,g);
 const c=document.createElement("canvas");c.width=256;c.height=96;const x=c.getContext("2d");x.fillStyle="#fff4dc";x.fillRect(0,0,256,96);x.strokeStyle="#e8826a";x.lineWidth=8;x.strokeRect(4,4,248,88);x.fillStyle="#5a3a22";x.font="bold 30px Marcellus, Georgia, serif";x.textAlign="center";x.fillText("Your school",128,60);
 const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;mesh(new THREE.PlaneGeometry(1.5,0.56),mat(0xffffff,0.8,{map:t,side:THREE.DoubleSide}),0,1.4,-4.2,false,false,g);
 mesh(new THREE.CylinderGeometry(0.06,0.06,1.4,6),M.wood,0,0.7,-4.25,true,true,g)}
function setTexts(){document.title="The Turning Points · "+ERA.short;
  $("title").querySelector(".ch").textContent=ERA.chapter;$("title").querySelector(".sub").textContent=ERA.sub;
  $("top").querySelector(".where").firstChild.textContent=ERA.where+" ";
  $("endV").querySelector("ol").innerHTML=ERA.endItems.map(([a,b])=>`<li><span>${a}</span><div>${b}</div></li>`).join("");
  $("endV").querySelector(".q").textContent=ERA.endQ;$("endV").querySelector(".next").innerHTML=ERA.nextHTML;$("endV").querySelector(".small").innerHTML=ERA.credits;
  $("travelV").querySelector("h2").textContent=ERA.travelTitle;$("travelV").querySelector("p").textContent=ERA.travelText;if(ERA.next&&!$("goNext")){const n=document.createElement("button");n.id="goNext";n.className="big";n.textContent="Next chapter ▸";n.onclick=()=>location.href=ERA.next;const r=$("roam");r.parentNode.insertBefore(n,r);r.className="ghost"}$("travelOk").textContent=ERA.next?"Travel on":"Keep building";$("meter").firstChild.textContent=(ERA.meterLabel||"Patience")+" ";
  const i=ERA_LIST.findIndex(e=>e[0]===ERA.key);const list=ERA_LIST;
  if(!$("hook")){const h=document.createElement("p");h.id="hook";h.innerHTML=ERA.hook||"";$("title").insertBefore(h,$("title").querySelector(".ch").nextSibling.nextSibling)}
  let ch=$("chapters");if(!ch){ch=document.createElement("div");ch.id="chapters";ch.className="hidden";const o=document.createElement("button");o.id="eraOpen";o.textContent="Choose another era";o.onclick=()=>{ch.classList.toggle("hidden");o.textContent=ch.classList.contains("hidden")?"Choose another era":"Close"};$("title").appendChild(o);$("title").appendChild(ch)}
  ch.innerHTML=list.map(e=>`<a href="${e[1]}" ${e[0]===ERA.key?"data-cur":""}>${PROFILE.done[e[0]]?"✓ ":""}${e[2]}</a>`).join("");
  // in-game travel menu: jump between eras at any time
  if(!$("erasBtn")){const b=document.createElement("button");b.id="erasBtn";b.textContent="Eras";$("top").insertBefore(b,$("snd"));
    const m=document.createElement("div");m.id="eraMenu";m.className="veil hidden";m.style.cssText="z-index:150";m.innerHTML=`<div class="card" style="max-width:420px;margin:auto;background:#1a120e;border:1px solid #d0703f66;border-radius:18px;padding:18px;color:#f1e6d2;font-family:Georgia,serif"><h2 style="font-family:Marcellus,serif;margin:0 0 4px;color:#e9a070">Travel through time</h2><p style="color:#b9a88f;margin:0 0 12px;font-size:14px">Your ideas and your school come with you. Progress in each era is kept.</p><div id="eraList" style="display:flex;flex-direction:column;gap:8px"></div><button id="eraClose" style="margin-top:12px;width:100%;padding:12px;border-radius:22px;border:1px solid #d0703f88;background:#120d0b;color:#f1e6d2;font:15px Georgia,serif">Stay here</button></div>`;document.body.appendChild(m);
    b.onclick=()=>{const FL=PROFILE.flags||{},ch=Object.keys(FL).filter(k=>FL[k].good).length,dn=Object.keys(FL).length;
      m.querySelector("h2").textContent="Your timeline";m.querySelector("p").innerHTML=dn?(ch?"<b style='color:#f2d28a'>"+ch+" of "+dn+"</b> turning points went differently in your telling than in the history books. People in later eras have heard.":"So far your timeline runs as history did. Any era can be played again."):"Your ideas and your school come with you. What you decide in each era is written here.";
      $("eraList").innerHTML=ERA_LIST.map(e=>{const f=FL[e[0]],here=e[0]===ERA.key;return `<div style="border-radius:14px;${here?"background:#d0703f;color:#fff":"background:#241a15;color:#f1e6d2;border:1px solid "+(f&&f.good?"#e9c070":"#5a4030")}"><a href="${e[1]}" style="display:block;padding:11px 14px ${f?"2px":"11px"};text-decoration:none;color:inherit;font:16px Marcellus,serif">${e[2]}${PROFILE.done[e[0]]?" <span style=\"color:#9fc07a\">✓</span>":""}${here?" · you are here":""}</a>${f?`<div style="padding:0 14px 10px;font:13.5px Georgia,serif;color:${here?"#fff":f.good?"#f2d28a":"#b9a88f"}">${f.good?"✦ In your timeline: ":"As it went: "}${f.title||f.flag}${f.votes?" ("+f.votes+" of "+f.total+")":""} · <a href="${e[1]}?redo=1" style="color:inherit">↺ live it again</a></div>`:""}</div>`}).join("");m.classList.remove("hidden")};
    $("eraClose").onclick=()=>m.classList.add("hidden")}}
function ready(){
  for(const n of ERA.npcs){NPC[n.id]=makeActor(n.id,LOOKS[n.id]?n.id:{},n.x,n.z,n.rot||0);if(n.hidden)NPC[n.id].g.visible=false;if(LOOKS[n.id])FACE[n.who]=portrait(LOOKS[n.id])}
  loadCustoms();setTimeout(()=>{try{spawnThrong()}catch(e){console.warn('throng',e)}},600);PLACE_Q.forEach(f=>f());setTexts();
  $("bar").firstElementChild.style.width="100%";$("begin").disabled=false;$("note").textContent=ERA.note;
  try{saved=JSON.parse(localStorage.getItem("tp-"+ERA.key)||"null")}catch(e){}
  if(saved&&/[?&]redo=1/.test(location.search)){const o=saved;saved=Object.assign(freshState(),{started:true,builds:o.builds||[],coins:o.coins,items:o.items});if(PROFILE.flags)delete PROFILE.flags[ERA.key]}
  if(saved&&saved.started){$("cont").classList.remove("hidden");$("cont").className="big";$("begin").className="ghost";$("begin").textContent="Start again";$("begin").parentNode.style.cssText="display:flex;flex-direction:column-reverse;align-items:center"}
  getModel(PROFILE.char||PLAYERS[0][0]).catch(()=>{});
}
function showCreator(){mode="creator";$("title").classList.add("hidden");$("creator").classList.remove("hidden");
  $("creator").querySelector(".cbox").innerHTML=`<h2>Who are you?</h2><p style="text-align:center;margin:0 0 10px;color:#8a6a4a">You’ll carry this person through every era.</p><div class="chips" style="flex-wrap:wrap;justify-content:center">${PLAYERS.map((p,i)=>`<button data-i="${i}" class="${i===choice?"on":""}">${p[1]}</button>`).join("")}</div><div id="cLook"></div><div class="cbtns"><button class="big" id="cGo">${ERA.stepIn}</button></div>`;
  const cl=$("cLook");cl.innerHTML=lookRows();cl.onclick=e=>lookClick(e,()=>{cl.innerHTML=lookRows();if(preview&&preview.rig)lookOn(preview.c,PLAYERS[choice][0],PROFILE.look)});setPreview(choice)}
function setPreview(i){choice=i;[...$("creator").querySelectorAll("button[data-i]")].forEach(b=>b.classList.toggle("on",+b.dataset.i===i));
  if(!preview){preview=makeActor("preview",{},2,ERA.start[1]-0.2,0);preview.g.position.x=ERA.start[0]}
  preview.c.visible=false;getModel(PLAYERS[i][0]).then(g=>{if(choice!==i||!preview)return;attachRig(preview,{scene:THREE.SkeletonUtils.clone(g.scene),animations:g.animations},1);lookOn(preview.c,PLAYERS[i][0],PROFILE.look)}).catch(()=>{})}
$("creator").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;if(b.dataset.i!==undefined){setPreview(+b.dataset.i);Snd.click()}
  if(b.id==="cGo"){PROFILE.char=PLAYERS[choice][0];st=freshState();$("creator").classList.add("hidden");start()}});
function start(){
  Snd.start();visited.clear();
  if(preview){scene.remove(preview.g);preview=null}
  if(player)scene.remove(player.g);player=makeActor("player",{},st.px,st.pz,0);player.c.visible=false;
  getModel(PROFILE.char||PLAYERS[0][0]).then(g=>{attachRig(player,{scene:THREE.SkeletonUtils.clone(g.scene),animations:g.animations},1);lookMine(player)}).catch(()=>{player.c.visible=true});
  facing=Math.PI+(st.yaw||0);
  placed.slice().forEach(removePiece);(st.builds||[]).forEach(b=>{if(PROP[b[0]])addPiece(b[0],b[1],b[2],b[3],b[4],true)});
  if(ERA.restore)ERA.restore(st,NPC);
  st.followers=st.followers||[];regroup(true);
  $("title").classList.add("hidden");$("endV").classList.add("hidden");$("top").classList.remove("hidden");$("buildBtn").classList.remove("hidden");$("stickBase").classList.remove("hidden");$("hint").classList.remove("hidden");$("hint").style.opacity=1;$("ideaCount").textContent=st.cards.length;
  st.claimsDone=st.claimsDone||{};st.actsDone=st.actsDone||{};st.meter=false;pitch=-0.2;mode="walk";updateGoal();save();if(!st.ended&&st.storyDone)setTimeout(()=>{if(mode!=="walk"||!SW)return;if(SW.verdict)endGame();else if(SW.clock<=0||st.closed)courtOpen()},1500);
  if(ERA.prologue&&!st.seen.__pro){st.seen.__pro=true;save();cine(ERA.prologue,()=>{if(ERA.intro&&!st.seen.__intro){st.seen.__intro=true;startScript(ERA.intro)}})}else if(ERA.intro&&!st.seen.__intro){st.seen.__intro=true;setTimeout(()=>{mode="walk";startScript(ERA.intro)},700)}}
function startScript(id){mode="talk";talkNpc=null;focus=null;$("buildBtn").classList.add("hidden");$("stickBase").classList.add("hidden");$("act").classList.add("hidden");$("box").classList.remove("hidden");setMeter();show(id)}
$("begin").onclick=()=>{Snd.start();if(saved&&saved.started&&!$("begin").dataset.sure){if($("sureV"))return;const v=document.createElement("div");v.id="sureV";v.className="veil";v.style.zIndex=160;v.innerHTML='<div class="card"><h2>Start this chapter again?</h2><p>What you did in '+(ERA.place||"this era")+' is erased. Your ideas and your school stay.</p><button class="big" id="sureN">Keep my progress</button><button class="ghost" id="sureY">Erase and start again</button></div>';document.body.appendChild(v);$("sureN").onclick=()=>v.remove();setTimeout(()=>{const y=$("sureY");if(y)y.onclick=()=>{v.remove();$("begin").dataset.sure=1;$("begin").click()}},500);return}if(PROFILE.char){st=freshState();start()}else showCreator()};
$("cont").onclick=()=>{Snd.start();st=Object.assign(freshState(),saved);start()};
$("again").onclick=()=>{const b=st.builds;st=freshState();st.builds=b;start()};
$("travelOk").onclick=()=>{$("travelV").classList.add("hidden");if(ERA.next)location.href=ERA.next};
$("roam").onclick=()=>{$("endV").classList.add("hidden");$("top").classList.remove("hidden");$("buildBtn").classList.remove("hidden");$("stickBase").classList.remove("hidden");mode="walk";updateGoal()};
if(hot&&hot.ready)hot.ready(()=>{});
ready();
