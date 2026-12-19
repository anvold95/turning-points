// ======================= LIFE =======================
// Everything you can do to a person besides argue: chat, buy, sit down for a drink, give, slip them coins, push, steal,
// hit, apologise. Each deed changes what that person thinks of you, what those who saw it think, and so the crisis.
// The person remembers it (st.cit), the era counts it (st.deeds), your profile carries it on (PROFILE.deeds),
// and the idea of the era speaks up as an inner voice. Era config: life:{coin, goods:[[name,price,kind]], voice:{…}, voiceName, local}
(function(){const css=document.createElement("style");css.textContent=`
#purse{position:fixed;left:12px;top:calc(env(safe-area-inset-top) + 96px);z-index:5;background:#120d0bcc;border:1px solid #e9c07044;border-radius:14px;padding:4px 10px;font-size:13.5px;color:var(--bone);pointer-events:none}
#purse.hidden,#verbV.hidden{display:none}
#verbV{position:fixed;left:10px;right:10px;bottom:calc(env(safe-area-inset-bottom) + 10px);z-index:60;background:#17100cf5;border:1px solid #d0703f77;border-radius:18px;padding:12px;color:var(--bone);font-family:Georgia,serif;box-shadow:0 10px 40px #000a}
#verbV .h{display:flex;align-items:center;gap:10px;font-family:Marcellus,serif;font-size:17px;color:var(--clay2);margin-bottom:4px}#verbV .h small{color:var(--dim);font-family:Georgia,serif;font-size:14px}#verbV .h .cop{position:static;display:block;width:70px;margin-left:auto}
#verbV .say{font-size:15px;color:#e9d9c0;min-height:20px;margin:4px 0 8px;font-style:italic}
#verbV .g{display:grid;grid-template-columns:1fr 1fr;gap:7px}
#verbV .g button{min-height:48px;padding:7px 9px;border-radius:12px;background:#2a1d16;border:1px solid #d0703f55;color:var(--bone);font-size:15px;text-align:left;line-height:1.15}
#verbV .g button.main{grid-column:1/3;background:var(--clay);color:#1a0f0a;font-size:17px;text-align:center}#verbV .g button.dark{border-color:#a0403055;color:#e8b0a0}#verbV .g button small{display:block;font-size:11.5px;opacity:.7}
#verbV .x{margin-top:8px;width:100%;min-height:42px;border-radius:22px;background:#0000;border:1px solid #fff2;color:var(--dim);font-size:15px}
#voice{position:fixed;left:8%;right:8%;top:30%;z-index:62;text-align:center;pointer-events:none;opacity:0;transition:opacity .6s;font:italic 18px/1.4 Georgia,serif;color:#f4ead8;text-shadow:0 2px 10px #000,0 0 22px #000}#voice b{display:block;font:normal 12px Marcellus,serif;letter-spacing:2px;text-transform:uppercase;color:#e9c070;margin-bottom:5px}#voice.on{opacity:1}
#sitV{position:fixed;inset:0;z-index:58;background:#000;opacity:0;pointer-events:none;transition:opacity .8s}#sitV.on{opacity:.82}`;document.head.appendChild(css);
  const mk=(id,html,cls)=>{const e=document.createElement("div");e.id=id;e.className=cls||"";e.innerHTML=html;document.body.appendChild(e)};
  mk("purse","","hidden");mk("verbV",'<div class="h"><span id="vbWho"></span><span class="cop"><i id="vbOp"></i></span></div><div class="say" id="vbSay"></div><div class="g" id="vbG"></div><button class="x" id="vbX">Walk on</button>',"hidden");mk("voice","");mk("sitV","")})();
let voiceT=null;
function lifeMem(c){st.cit=st.cit||{};return st.cit[c.i]=st.cit[c.i]||{}}
function lifePurse(){const L=ERA.life;if(!L)return;if(st.coins==null){st.coins=8;st.items=[]}const p=$("purse");p.classList.toggle("hidden",mode!=="walk"&&mode!=="sway");const w=waySchool();p.innerHTML="🪙 "+st.coins+(st.items.length?"  🎒 "+st.items.length:"")+(st.local?"  👕":"")+(w.k?"<br><b>"+WAYS[w.k].i+" "+WAYS[w.k].n.replace("The ","")+" "+w.lv+"</b>":"")}
function lifeVoice(kind){const L=ERA.life;if(!L||!L.voice[kind])return;const v=$("voice");v.innerHTML="<b>"+L.voiceName+"</b>"+L.voice[kind];v.classList.add("on");clearTimeout(voiceT);voiceT=setTimeout(()=>v.classList.remove("on"),5200)}
// what you did becomes what people say: the next few gossip bubbles are about you
const TALK={hit:["Did you see? The stranger struck {n}.","{n} was beaten in broad daylight. By the newcomer.","Keep away from the stranger. Quick with the fists."],steal:["Purses are going missing since that stranger came.","Count your coins when the newcomer is near."],bribe:["I saw coins change hands. {n} can be bought, it seems.","The stranger is paying for voices."],give:["The stranger gave {n} a gift. For nothing.","Generous, that newcomer."],sorry:["The stranger went back and begged {n}’s pardon. Imagine.","It takes something to say sorry in front of everyone."],push:["Shoving people about, that one."],play:["{n} lost at the table to the stranger.","The newcomer plays. Sit down with them if you dare."]};
function lifeTalk(k,c){const t=TALK[k];if(!t||!CITCFG)return;const line=t[Math.floor(Math.random()*t.length)].replace("{n}",(c&&c.name)||"someone");CITCFG.gossip.unshift([line,k==="give"||k==="sorry"?1:k==="play"?0:-1]);CITCFG.hot=2;st.talk=(st.talk||[]).concat([line]).slice(-4)}
function lifeDeed(k,c){try{lifeTalk(k,c)}catch(e){}st.deeds=st.deeds||{};st.deeds[k]=(st.deeds[k]||0)+1;PROFILE.deeds=PROFILE.deeds||{};PROFILE.deeds[k]=(PROFILE.deeds[k]||0)+1}
function lifeOp(c,d,cap){c.op=Math.max(-1,Math.min(cap==null?0.85:Math.max(cap,c.op),c.op+d));if(SW)SW.ops[c.i]=c.op}
function lifeSeen(c,d,r,emo){let n=0;CITS.forEach((x,j)=>{if(x===c||Math.hypot(x.x-c.x,x.z-c.z)>r)return;n++;lifeOp(x,d);if(emo)setTimeout(()=>{citSay(x,emo,"emo",2.6);citFace(x,c.x,c.z,1,9)},150+j*90)});return n}
function lifeGoods(c){const g=ERA.life.goods;return g[c.i%g.length]}
function verbOpen(c){if(!ERA.life)return swayOpen(c);lifePurse();mode="sway";swT=c;swD=2.9;if(innerWidth<innerHeight)camera.setViewOffset(innerWidth,innerHeight,0,innerHeight*0.2,innerWidth,innerHeight);
  $("buildBtn").classList.add("hidden");$("stickBase").classList.add("hidden");$("act").classList.add("hidden");$("hint").style.opacity=0;input.mx=input.mz=0;walkTo=null;
  c.state="greet";c.prev="stand";c.gT=999;if(c.mate){c.mate.mate=null;c.mate.state="stand";c.mate=null}if(c.bub)c.bub.classList.remove("on");
  $("vbWho").innerHTML=(c.name?"<b>"+c.name+"</b> <small>· "+c.role.replace(/^An? /,"").toLowerCase()+"</small>":c.role||"");$("vbSay").textContent="";verbDraw(c);$("verbV").classList.remove("hidden");Snd.click()}
function verbDraw(c,keep){const L=ERA.life,m=lifeMem(c),g=lifeGoods(c),B=[],can=typeof swayOn==="function"&&swayOn()&&!c.used&&SW.clock>0;copStyle($("vbOp"),c.op);lifePurse();
  const want=lifeWant(c);if(want&&!m.fav&&!m.hit){const have=st.items.indexOf(want);B.push(["fav",have>=0?"🤝 “You found "+want+"!”":"🙋 “Could you find me "+want+"?”",have>=0?"hand it over":"a favour"])}
  if(m.hit&&!m.sorry){B.push(["sorry","🙏 Apologise","","main"])}
  else{if(can)B.push(["argue","⚔ Argue with "+(c.name||"them"),"","main"]);
    B.push(["chat","💬 Chat","what’s the talk?"]);if(L.game&&c.i%2===0)B.push(["game","🎲 Play "+L.game,"stake 2 "+L.coin]);
    if(g[2]==="d")B.push(["sit","☕ Sit down together",g[0]+" · "+g[1]+" "+L.coin]);else B.push(["buy","🛒 Buy "+g[0],g[1]+" "+L.coin+(g[2]==="w"?" · wear it":"")]);
    if(st.items.length)B.push(["give","🎁 Give "+st.items[st.items.length-1],"a gift"]);
    if(st.coins>=3)B.push(["bribe","🪙 Slip them 3 "+L.coin,"…for their voice","dark"]);
    if(m.wrong&&!m.sorry)B.push(["sorry","🙏 Apologise",""]);
    B.push(["push","✋ Push","","dark"]);B.push(["steal","🫳 Pick their purse","","dark"]);B.push(["hit","👊 Hit","","dark"])}
  $("vbG").innerHTML=B.map(b=>`<button data-v="${b[0]}" class="${b[3]||""}">${b[1]}${b[2]?"<small>"+b[2]+"</small>":""}</button>`).join("");
  $("vbG").querySelectorAll("button").forEach(b=>b.onclick=()=>verbDo(c,b.dataset.v))}
// every third person is short of something that somebody else here sells
function lifeWant(c){if(c.i%3!==1)return null;const g=ERA.life.goods.filter(x=>x[2]===""),own=lifeGoods(c)[0];const w=g[(c.i*7+3)%g.length][0];return w===own?g[(c.i*7+4)%g.length][0]:w}
function verbClose(){const c=swT;$("verbV").classList.add("hidden");if(DU)return;swT=null;camera.clearViewOffset();if(player)player.g.visible=true;if(c&&c.state==="greet")c.gT=1;mode="walk";$("buildBtn").classList.remove("hidden");$("stickBase").classList.remove("hidden");save();if(SW)swayHud();updateGoal()}
function verbSay(c,t,cls){$("vbSay").textContent=(c.name||"They")+": “"+t+"”";citAct(c,cls==="con"?"angry":"talk")}
function lifeWear(){if(!player||!st.local)return;player.g.traverse(m=>{if(m.isMesh&&m.material&&m.material.map&&m.material.map.image&&!m.userData.worn){m.userData.worn=1;m.material=m.material.clone();m.material.map=redye(m.material.map,({athens:25,liang:-40,rome:-10,cordoba:150,konigsberg:200,paris1791:-25,paris1943:210,jerusalem:60,today:110})[ERA.key]||40,0.9)}})}
function verbDo(c,v){const L=ERA.life,m=lifeMem(c),g=lifeGoods(c),pick=a=>a[Math.floor(Math.random()*a.length)];let close=false;
  if(v==="game"){gameOpen(c);return}
  if(v==="fav"){const want=lifeWant(c),k=st.items.indexOf(want);if(k<0){verbSay(c,"If you come across "+want+", think of me. I’d be in your debt.");m.asked=1;save();return}
    st.items.splice(k,1);m.fav=1;m.gift=1;lifeOp(c,0.45,0.5);lifeDeed("give",c);wayAdd("bene",3);st.coins+=2;verbSay(c,"You remembered! Here, take this for your trouble. And if anyone asks, I’ll speak for you.");citSay(c,"💛","emo",3);Snd.sting("card");lifeVoice("give");save();if(SW)swayHud();verbDraw(c);return}
  if(v==="argue"){$("verbV").classList.add("hidden");mode="walk";swayOpen(c);return}
  if(v==="chat"){const pool=CITCFG.gossip.filter(l=>l[1]===0||(l[1]>0)===(c.op>0)),l=pick(pool);verbSay(c,l?l[0]:"Nothing new.");if(l)(st.heard=st.heard||{})[l[0]]=1;if(!m.chat){m.chat=1;lifeOp(c,0.05)}}
  else if(v==="buy"||v==="sit"){if(st.coins<g[1]){verbSay(c,"You can’t pay for that, friend.");return}st.coins-=g[1];if(!m.cust){m.cust=1;lifeOp(c,0.05)}Snd.chime(0);
    if(v==="sit"){wayAdd("bene",1);const s=$("sitV");s.classList.add("on");setTimeout(()=>s.classList.remove("on"),2600);const l=pick(CITCFG.gossip);(st.heard=st.heard||{})[l[0]]=1;m.gift=1;lifeOp(c,0.12,0.2);
      $("vbSay").textContent="You sit down with "+(c.name||"them")+" over "+g[0]+". No hurry. After a while: “"+l[0]+"”";flash("☕ "+(c.name||"They")+" will hear you out next time")}
    else if(g[2]==="w"){st.local=1;lifeWear();verbSay(c,"It suits you. Now you look like you belong here.");flash("👕 Dressed like a local: nobody calls you a stranger")}
    else{st.items.push(g[0]);verbSay(c,pick(["A pleasure.","Good choice.","Come again."]))}}
  else if(v==="give"){const it=st.items.pop();m.gift=1;lifeOp(c,waySchool().k==="bene"?0.3:0.15,0.3);lifeDeed("give",c);wayAdd("bene",2);verbSay(c,"For me? "+it[0].toUpperCase()+it.slice(1)+"… thank you.");citSay(c,"💛","emo",3);Snd.chime(1);lifeVoice("give")}
  else if(v==="bribe"){st.coins-=3;lifeDeed("bribe",c);wayAdd("merch",2);lifeOp(c,0.5,0.5);const n=lifeSeen(c,-0.15,7,"🤨");verbSay(c,"…I didn’t see you, and you didn’t see me.");lifeVoice("bribe");if(n)flash(n+" saw the coins change hands")}
  else if(v==="sorry"){wayAdd("bene",2);m.sorry=1;m.hit=0;m.hits=0;m.wrong=0;lifeOp(c,0.3,0);lifeDeed("sorry",c);verbSay(c,"…All right. It took something to say that.");lifeVoice("sorry");Snd.chime(0)}
  else if(v==="push"){wayAdd("fist",1);m.wrong=1;lifeDeed("push",c);lifeOp(c,-0.25);lifeSeen(c,-0.05,6,"😯");const a=Math.atan2(c.x-st.px,c.z-st.pz),nx=c.x+Math.sin(a)*1.1,nz=c.z+Math.cos(a)*1.1;if(!blocked(nx,nz)){c.x=nx;c.z=nz}citSay(c,"Hey!","con",2.5);citAct(c,"angry");Snd.thud();lifeVoice("push");close=true}
  else if(v==="steal"){if(m.robbed){$("vbSay").textContent="Their purse is already light.";return}let d=Math.atan2(st.px-c.x,st.pz-c.z)-c.g.rotation.y;d=Math.abs(Math.atan2(Math.sin(d),Math.cos(d)));const seen=CITS.some(x=>x!==c&&Math.hypot(x.x-c.x,x.z-c.z)<5);
    lifeDeed("steal",null);wayAdd("shadow",1);if(Math.random()<(seen?0.6:0.3)){m.wrong=1;lifeOp(c,-0.6);lifeSeen(c,-0.2,8,"😠");citSay(c,"Thief! My purse!","con",3);citAct(c,"angry");Snd.thud();flash("Caught.")}
    else{m.robbed=1;st.coins+=3;flash("+3 "+L.coin+". Nobody saw.")}lifeVoice("steal");close=true}
  else if(v==="hit"){verbClose();lifeHit(c);return}
  save();if(SW)swayHud();if(close)setTimeout(verbClose,350);else verbDraw(c)}
document.getElementById("vbX").onclick=verbClose;
function lifeTick(){if(!ERA.life||!CITS.length)return;{const d=Math.hypot(st.px-lpx,st.pz-lpz);plMove+=((d>0.0005?plSp:0)-plMove)*0.2;lpx=st.px;lpz=st.pz}bumpT-=0.016;
  sneakCit=null;if(mode==="walk")for(const c of CITS){const dp=Math.hypot(c.x-st.px,c.z-st.pz);
    // walk into someone and they give way; run into them and it is a shove
    if(dp<0.62&&dp>0.01&&plMove>0.5){const nx=st.px+(c.x-st.px)/dp*0.64,nz=st.pz+(c.z-st.pz)/dp*0.64;if(!blocked(nx,nz)){c.x=nx;c.z=nz}
      if(bumpT<=0&&c.state!=="greet"){bumpT=1.6;if(plMove>3.5){const m=lifeMem(c);m.wrong=1;lifeDeed("push",c);wayAdd("fist",1);lifeOp(c,-0.15);lifeSeen(c,-0.04,6,"😯");citSay(c,["Hey! Watch it!","Oof!","Are you blind?"][c.i%3],"con",2.2);citAct(c,"angry");Snd.thud();c.state="greet";c.prev="stand";c.gT=1.6;if(!st.toldBump){st.toldBump=1;lifeVoice("push")}save();if(SW)swayHud()}else citSay(c,["Careful.","Mind yourself.","Easy, friend."][c.i%3],"",1.6)}}
    if(dp<1.7&&c.state!=="greet"&&lifeSneak(c)&&!lifeMem(c).robbed&&(!sneakCit||dp<sneakCit._d)){c._d=dp;sneakCit=c}}
  {const b=$("act2");b.classList.toggle("hidden",!sneakCit);if(sneakCit)b.textContent="🫳 Pick "+(sneakCit.name||"their")+(sneakCit.name?"’s":"")+" pocket"}if(st.coins==null)lifePurse();const p=$("purse"),show=mode==="walk"||mode==="sway";if(p.classList.contains("hidden")===show)lifePurse();if(st.local&&player&&!player.worn){player.worn=1;lifeWear()}}
// ---------- touch: bump, double-tap, sneak ----------
let plSp=0,plVx=0,plVz=0,lifeTapT=0,lifeTapC=null,lifeTapTimer=null,sneakCit=null,bumpT=0,lpx=0,lpz=0,plMove=0;
(function(){const b=document.createElement("button");b.id="act2";b.className="hidden";b.style.cssText="position:fixed;left:50%;bottom:calc(env(safe-area-inset-bottom) + 222px);transform:translateX(-50%);z-index:6;min-height:44px;padding:8px 20px;border-radius:24px;background:#2a1d16;border:1px solid #e9c07088;color:#f2d28a;font-size:16px";document.body.appendChild(b);
  const c=document.createElement("style");c.textContent="#act2.hidden,#gameV.hidden{display:none}#purse b{color:#f2d28a;font-weight:normal}";document.head.appendChild(c);
  b.onclick=()=>{if(sneakCit&&mode==="walk")lifePick(sneakCit)}})();
function lifeBehind(c){let d=Math.atan2(st.px-c.x,st.pz-c.z)-c.g.rotation.y;return Math.abs(Math.atan2(Math.sin(d),Math.cos(d)))>2.0}
function lifeSneak(c){return lifeBehind(c)&&plMove<2.6}
function lifePick(c){const L=ERA.life,m=lifeMem(c);if(m.robbed){flash("Their purse is already light.");return}const seen=CITS.some(x=>x!==c&&Math.hypot(x.x-c.x,x.z-c.z)<4&&!lifeBehind(x));lifeDeed("steal",null);wayAdd("shadow",1);
  if(Math.random()<(waySchool().k==="shadow"?0.05:0.12)+(seen?0.3:0)){m.wrong=1;lifeOp(c,-0.6);lifeSeen(c,-0.2,8,"😠");c.state="greet";c.prev="stand";c.gT=3;citSay(c,"Thief! My purse!","con",3);citAct(c,"angry");Snd.thud();flash(seen?"Someone saw your hand.":"Caught.")}
  else{m.robbed=1;const n=2+Math.floor(Math.random()*4);st.coins+=n;Snd.chime(0);flash("+"+n+" "+L.coin+". They never felt it.")}lifeVoice("steal");save();if(SW)swayHud();lifePurse()}
function lifeHit(c){const m=lifeMem(c),first=!m.hit;m.hit=(m.hits=(m.hits||0)+1);m.wrong=1;m.sorry=0;lifeDeed("hit",c);wayAdd("fist",2);c.op=Math.max(-1,c.op-0.5);if(SW){SW.ops[c.i]=c.op;if(first&&swayOn()&&SW.clock>0)SW.clock--}
  const a=Math.atan2(c.x-st.px,c.z-st.pz),nx=c.x+Math.sin(a)*0.7,nz=c.z+Math.cos(a)*0.7;if(!blocked(nx,nz)){c.x=nx;c.z=nz}facing=a;if(player)emotePl();
  const n=lifeSeen(c,m.hits>=3?-0.25:-0.15,m.hits>=3?14:9,"😱");c.state="greet";c.prev="stand";c.gT=1.2;citSay(c,["Aah!","Stop it!","Help! Help!"][Math.min(2,m.hits-1)],"con",2);citAct(c,"angry");Snd.thud();const f=$("swFlash");f.className="b";void f.offsetWidth;f.classList.add("on");
  if(first)lifeVoice("hit");if(m.hits===3)flash("The whole square saw it.");else if(first)flash(n?n+" people saw you do it":"Nobody saw. You did.");
  if(m.hits>=2)setTimeout(()=>{c.state="stand";c.wait=0;c.spd=2.2;if(c.acts.walk)c.acts.walk.timeScale=2;citTarget(c)},500);save();if(SW)swayHud();updateGoal()}
function emotePl(){try{player.g.position.y+=0.0}catch(e){}}
// a tap on someone beside you: once = turn to them (menu), twice quickly = strike
function lifeTap(x,y){if(!ERA.life||!CITS.length)return false;let best=null,bd=46;for(const c of CITS){const dp=Math.hypot(c.x-st.px,c.z-st.pz);if(dp>2.6)continue;_cv.set(c.x,c.g.position.y+0.75,c.z).project(camera);if(_cv.z>1)continue;const d=Math.hypot((_cv.x+1)/2*innerWidth-x,(1-_cv.y)/2*innerHeight-y);if(d<bd){bd=d;best=c}}
  if(!best)return false;const now=performance.now();clearTimeout(lifeTapTimer);
  if(lifeTapC===best&&now-lifeTapT<420){lifeTapC=best;lifeTapT=now;lifeHit(best);return true}
  lifeTapC=best;lifeTapT=now;lifeTapTimer=setTimeout(()=>{if(mode==="walk"&&performance.now()-lifeTapT>=400&&Math.hypot(best.x-st.px,best.z-st.pz)<3)verbOpen(best)},430);return true}
// ---------- school of thought: what you do most is who you become ----------
const WAYS={quest:{n:"The Questioner",i:"❓",perk:"your first wrong idea in a duel costs nothing"},stead:{n:"The Steadfast",i:"🗿",perk:"a fourth heart in every duel"},bene:{n:"The Benefactor",i:"💛",perk:"gifts open people twice as far"},
 merch:{n:"The Merchant",i:"⚖",perk:"you win one coin more at the table"},fist:{n:"The Fist",i:"👊",perk:"people start afraid: one shield less, and fewer listen"},shadow:{n:"The Shadow",i:"🫳",perk:"from behind, your hand is almost never felt"}};
function waySchool(){const w=PROFILE.ways||{};let k=null,v=0;for(const q in WAYS)if((w[q]||0)>v){v=w[q];k=q}const lv=Math.floor(Math.sqrt(v/2));return {k:lv>=1?k:null,lv,v}}
function wayAdd(k,n){const b=waySchool();PROFILE.ways=PROFILE.ways||{};PROFILE.ways[k]=(PROFILE.ways[k]||0)+(n||1);const a=waySchool();if(a.k&&(a.k!==b.k||a.lv>b.lv)){const W=WAYS[a.k];setTimeout(()=>{const v=$("voice");v.innerHTML="<b>Your school of thought</b>"+W.i+" "+W.n+" · level "+a.lv+"<br><small>"+W.perk+"</small>";v.classList.add("on");clearTimeout(voiceT);voiceT=setTimeout(()=>v.classList.remove("on"),5200);Snd.sting("card")},1800)}try{lifePurse()}catch(e){}}
// ---------- a game of the time, for money ----------
// Three rounds of two dice. You may throw again once per round (and must keep the second throw). Best of three takes the pot.
let GM=null;
function gameOpen(c){const L=ERA.life,stake=2;if(st.coins<stake){verbSay(c,"Come back when you have "+stake+" "+L.coin+" to put down.");return}st.coins-=stake;GM={c,stake,me:0,them:0,r:0,roll:null,re:0};lifePurse();gameRound()}
function gameDice(){return [1+Math.floor(Math.random()*6),1+Math.floor(Math.random()*6)]}
function gameFace(d){return d.map(n=>"⚀⚁⚂⚃⚄⚅"[n-1]).join(" ")}
function gameRound(){const G=GM,L=ERA.life;G.r++;G.roll=gameDice();G.re=0;G.th=gameDice();if(G.th[0]+G.th[1]<7)G.th=gameDice();Snd.tick();gameDraw()}
function gameDraw(msg){const G=GM,L=ERA.life,c=G.c,sum=G.roll[0]+G.roll[1];$("vbSay").innerHTML="<b style='font-style:normal;color:#f2d28a'>"+L.game+"</b> · round "+G.r+" of 3 · you "+G.me+" – "+G.them+" "+(c.name||"them")+"<br><span style='font-size:30px;font-style:normal;line-height:1.5'>"+gameFace(G.roll)+"</span> = "+sum+(msg?"<br>"+msg:"");
  $("vbG").innerHTML=`<button data-g="keep" class="main">Keep ${sum}</button>`+(G.re?"":`<button data-g="re" style="grid-column:1/3;text-align:center">🎲 Throw again<small>you must keep the new throw</small></button>`);
  $("vbG").querySelectorAll("button").forEach(b=>b.onclick=()=>{if(b.dataset.g==="re"){G.re=1;G.roll=gameDice();Snd.tick();gameDraw()}else gameKeep()})}
function gameKeep(){const G=GM,L=ERA.life,c=G.c,a=G.roll[0]+G.roll[1],b=G.th[0]+G.th[1];if(a>b)G.me++;else if(b>a)G.them++;const res=(c.name||"They")+" throws "+gameFace(G.th)+" = "+b+". "+(a>b?"Your round.":b>a?"Their round.":"A tie.");
  if(G.me>=2||G.them>=2||G.r>=3){const won=G.me>G.them,tie=G.me===G.them,m=lifeMem(c);let gain=0;if(won){gain=G.stake*2+(waySchool().k==="merch"?1:0);st.coins+=gain;wayAdd("merch",2);Snd.sting("card");citAct(c,"angry")}else if(tie){st.coins+=G.stake}else{Snd.thud();citAct(c,"cheer")}
    if(!m.played){m.played=1;lifeOp(c,0.08,0.2)}lifeDeed("play",c);GM=null;lifePurse();save();
    $("vbSay").innerHTML=res+"<br><b style='font-style:normal;color:"+(won?"#b8e08a":"#e9c9a0")+"'>"+(won?"You win "+gain+" "+L.coin+".":tie?"Honours even. You take your stake back.":"You lose your "+G.stake+" "+L.coin+".")+"</b> “"+(won?"Beginner’s luck. Again sometime.":"Ha! Sit down again whenever you like.")+"”";verbDraw(c,1);return}
  $("vbSay").innerHTML=res;$("vbG").innerHTML='<button data-g="n" class="main">Next round</button>';$("vbG").querySelector("button").onclick=gameRound}
