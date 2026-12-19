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
function lifePurse(){const L=ERA.life;if(!L)return;if(st.coins==null){st.coins=8;st.items=[]}const p=$("purse");p.classList.toggle("hidden",mode!=="walk"&&mode!=="sway");p.textContent="🪙 "+st.coins+(st.items.length?"  🎒 "+st.items.length:"")+(st.local?"  👕":"")}
function lifeVoice(kind){const L=ERA.life;if(!L||!L.voice[kind])return;const v=$("voice");v.innerHTML="<b>"+L.voiceName+"</b>"+L.voice[kind];v.classList.add("on");clearTimeout(voiceT);voiceT=setTimeout(()=>v.classList.remove("on"),5200)}
function lifeDeed(k){st.deeds=st.deeds||{};st.deeds[k]=(st.deeds[k]||0)+1;PROFILE.deeds=PROFILE.deeds||{};PROFILE.deeds[k]=(PROFILE.deeds[k]||0)+1}
function lifeOp(c,d,cap){c.op=Math.max(-1,Math.min(cap==null?0.85:Math.max(cap,c.op),c.op+d));if(SW)SW.ops[c.i]=c.op}
function lifeSeen(c,d,r,emo){let n=0;CITS.forEach((x,j)=>{if(x===c||Math.hypot(x.x-c.x,x.z-c.z)>r)return;n++;lifeOp(x,d);if(emo)setTimeout(()=>{citSay(x,emo,"emo",2.6);citFace(x,c.x,c.z,1,9)},150+j*90)});return n}
function lifeGoods(c){const g=ERA.life.goods;return g[c.i%g.length]}
function verbOpen(c){if(!ERA.life)return swayOpen(c);lifePurse();mode="sway";swT=c;swD=2.9;if(innerWidth<innerHeight)camera.setViewOffset(innerWidth,innerHeight,0,innerHeight*0.2,innerWidth,innerHeight);
  $("buildBtn").classList.add("hidden");$("stickBase").classList.add("hidden");$("act").classList.add("hidden");$("hint").style.opacity=0;input.mx=input.mz=0;walkTo=null;
  c.state="greet";c.prev="stand";c.gT=999;if(c.mate){c.mate.mate=null;c.mate.state="stand";c.mate=null}if(c.bub)c.bub.classList.remove("on");
  $("vbWho").innerHTML=(c.name?"<b>"+c.name+"</b> <small>· "+c.role.replace(/^An? /,"").toLowerCase()+"</small>":c.role||"");$("vbSay").textContent="";verbDraw(c);$("verbV").classList.remove("hidden");Snd.click()}
function verbDraw(c){const L=ERA.life,m=lifeMem(c),g=lifeGoods(c),B=[],can=typeof swayOn==="function"&&swayOn()&&!c.used&&SW.clock>0;copStyle($("vbOp"),c.op);lifePurse();
  if(m.hit&&!m.sorry){B.push(["sorry","🙏 Apologise","","main"])}
  else{if(can)B.push(["argue","⚔ Argue with "+(c.name||"them"),"","main"]);
    B.push(["chat","💬 Chat","what’s the talk?"]);
    if(g[2]==="d")B.push(["sit","☕ Sit down together",g[0]+" · "+g[1]+" "+L.coin]);else B.push(["buy","🛒 Buy "+g[0],g[1]+" "+L.coin+(g[2]==="w"?" · wear it":"")]);
    if(st.items.length)B.push(["give","🎁 Give "+st.items[st.items.length-1],"a gift"]);
    if(st.coins>=3)B.push(["bribe","🪙 Slip them 3 "+L.coin,"…for their voice","dark"]);
    if(m.wrong&&!m.sorry)B.push(["sorry","🙏 Apologise",""]);
    B.push(["push","✋ Push","","dark"]);B.push(["steal","🫳 Pick their purse","","dark"]);B.push(["hit","👊 Hit","","dark"])}
  $("vbG").innerHTML=B.map(b=>`<button data-v="${b[0]}" class="${b[3]||""}">${b[1]}${b[2]?"<small>"+b[2]+"</small>":""}</button>`).join("");
  $("vbG").querySelectorAll("button").forEach(b=>b.onclick=()=>verbDo(c,b.dataset.v))}
function verbClose(){const c=swT;$("verbV").classList.add("hidden");if(DU)return;swT=null;camera.clearViewOffset();if(player)player.g.visible=true;if(c&&c.state==="greet")c.gT=1;mode="walk";$("buildBtn").classList.remove("hidden");$("stickBase").classList.remove("hidden");save();if(SW)swayHud();updateGoal()}
function verbSay(c,t,cls){$("vbSay").textContent=(c.name||"They")+": “"+t+"”";citAct(c,cls==="con"?"angry":"talk")}
function lifeWear(){if(!player||!st.local)return;player.g.traverse(m=>{if(m.isMesh&&m.material&&m.material.map&&m.material.map.image&&!m.userData.worn){m.userData.worn=1;m.material=m.material.clone();m.material.map=redye(m.material.map,({athens:25,liang:-40,rome:-10,cordoba:150,konigsberg:200,paris1791:-25,paris1943:210,jerusalem:60,today:110})[ERA.key]||40,0.9)}})}
function verbDo(c,v){const L=ERA.life,m=lifeMem(c),g=lifeGoods(c),pick=a=>a[Math.floor(Math.random()*a.length)];let close=false;
  if(v==="argue"){$("verbV").classList.add("hidden");mode="walk";swayOpen(c);return}
  if(v==="chat"){const pool=CITCFG.gossip.filter(l=>l[1]===0||(l[1]>0)===(c.op>0)),l=pick(pool);verbSay(c,l?l[0]:"Nothing new.");if(l)(st.heard=st.heard||{})[l[0]]=1;if(!m.chat){m.chat=1;lifeOp(c,0.05)}}
  else if(v==="buy"||v==="sit"){if(st.coins<g[1]){verbSay(c,"You can’t pay for that, friend.");return}st.coins-=g[1];if(!m.cust){m.cust=1;lifeOp(c,0.05)}Snd.chime(0);
    if(v==="sit"){const s=$("sitV");s.classList.add("on");setTimeout(()=>s.classList.remove("on"),2600);const l=pick(CITCFG.gossip);(st.heard=st.heard||{})[l[0]]=1;m.gift=1;lifeOp(c,0.12,0.2);
      $("vbSay").textContent="You sit down with "+(c.name||"them")+" over "+g[0]+". No hurry. After a while: “"+l[0]+"”";flash("☕ "+(c.name||"They")+" will hear you out next time")}
    else if(g[2]==="w"){st.local=1;lifeWear();verbSay(c,"It suits you. Now you look like you belong here.");flash("👕 Dressed like a local: nobody calls you a stranger")}
    else{st.items.push(g[0]);verbSay(c,pick(["A pleasure.","Good choice.","Come again."]))}}
  else if(v==="give"){const it=st.items.pop();m.gift=1;lifeOp(c,0.15,0.2);lifeDeed("give");verbSay(c,"For me? "+it[0].toUpperCase()+it.slice(1)+"… thank you.");citSay(c,"💛","emo",3);Snd.chime(1);lifeVoice("give")}
  else if(v==="bribe"){st.coins-=3;lifeDeed("bribe");lifeOp(c,0.5,0.5);const n=lifeSeen(c,-0.15,7,"🤨");verbSay(c,"…I didn’t see you, and you didn’t see me.");lifeVoice("bribe");if(n)flash(n+" saw the coins change hands")}
  else if(v==="sorry"){m.sorry=1;m.hit=0;m.wrong=0;lifeOp(c,0.3,0);lifeDeed("sorry");verbSay(c,"…All right. It took something to say that.");lifeVoice("sorry");Snd.chime(0)}
  else if(v==="push"){m.wrong=1;lifeDeed("push");lifeOp(c,-0.25);lifeSeen(c,-0.05,6,"😯");const a=Math.atan2(c.x-st.px,c.z-st.pz),nx=c.x+Math.sin(a)*1.1,nz=c.z+Math.cos(a)*1.1;if(!blocked(nx,nz)){c.x=nx;c.z=nz}citSay(c,"Hey!","con",2.5);citAct(c,"angry");Snd.thud();lifeVoice("push");close=true}
  else if(v==="steal"){if(m.robbed){$("vbSay").textContent="Their purse is already light.";return}let d=Math.atan2(st.px-c.x,st.pz-c.z)-c.g.rotation.y;d=Math.abs(Math.atan2(Math.sin(d),Math.cos(d)));const seen=CITS.some(x=>x!==c&&Math.hypot(x.x-c.x,x.z-c.z)<5);
    lifeDeed("steal");if(Math.random()<(seen?0.6:0.3)){m.wrong=1;lifeOp(c,-0.6);lifeSeen(c,-0.2,8,"😠");citSay(c,"Thief! My purse!","con",3);citAct(c,"angry");Snd.thud();flash("Caught.")}
    else{m.robbed=1;st.coins+=3;flash("+3 "+L.coin+". Nobody saw.")}lifeVoice("steal");close=true}
  else if(v==="hit"){m.hit=1;m.wrong=1;m.sorry=0;lifeDeed("hit");c.op=-1;if(SW){SW.ops[c.i]=-1;if(swayOn()&&SW.clock>0)SW.clock--}const n=lifeSeen(c,-0.3,10,"😱");citSay(c,"Aah!","con",2);citAct(c,"angry");Snd.thud();const f=$("swFlash");f.className="b";void f.offsetWidth;f.classList.add("on");
    lifeVoice("hit");flash(n?n+" people saw you do it":"Nobody saw. You did.");close=true;setTimeout(()=>{c.state="stand";c.wait=0;c.spd=1.9;citTarget(c)},600)}
  save();if(SW)swayHud();if(close)setTimeout(verbClose,350);else verbDraw(c)}
document.getElementById("vbX").onclick=verbClose;
function lifeTick(){if(!ERA.life||!CITS.length)return;if(st.coins==null)lifePurse();const p=$("purse"),show=mode==="walk"||mode==="sway";if(p.classList.contains("hidden")===show)lifePurse();if(st.local&&player&&!player.worn){player.worn=1;lifeWear()}}
