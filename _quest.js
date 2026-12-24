// ======================= QUEST =======================
// The headline goal is what the systems ask of you (listen, make an idea yours, win the crowd); the story step is the small line.
// An idea you were handed is only half understood until you have used it rightly once on someone: then it is internalised.
// And the era's thinker has heard what you did, and says so when you next meet.
function questRaw(){const C=ERA.crisis;if(!C)return [];st.own=st.own||{};return st.cards.filter(k=>C.use[k]&&!st.own[k])}
function questText(){{const p=plText();if(p)return p}const C=ERA.crisis;if(!C||!CITS.length)return null;if(SW&&SW.verdict)return null;const heard=Object.keys(st.heard||{}).length;
  if(!st.cards.some(k=>C.use[k])){return heard<2?"👂 Listen in on people talking ("+heard+"/2)":null}
  const raw=questRaw();if(raw.length&&SW&&SW.clock>0&&swayOn()){const w=weakFor(raw[0]);return "💭 Try “"+CARDS[raw[0]].title+"” on "+(w&&w.name||"someone")}
  return SW?st.storyDone?"⚖ Win over the "+C.noun+" · "+SW.clock+" talks left":null:null}
function questOwn(k){st.own=st.own||{};if(st.own[k])return;st.own[k]=1;PROFILE.insight=(PROFILE.insight||0)+1;try{updInsight()}catch(e){}if(PLY.ask){save();return}setTimeout(()=>{const v=$("voice");v.innerHTML="<b>Internalised</b>“"+CARDS[k].title+"” is yours now.<br><small>You have used it, not just heard it. +1 insight</small>";v.style.top=mode==="sway"?"7%":"30%";v.classList.add("on");clearTimeout(voiceT);voiceT=setTimeout(()=>v.classList.remove("on"),5000)},2400);save()}
function questRemark(n,s){try{const who=Object.keys(NPCOF)[0];if(NPCOF[who]!==n.id||!NODES[s])return s;st.rem=st.rem||{};const d=st.deeds||{},R=[];
    if(SW&&SW.verdict&&!st.rem.v){const f=(PROFILE.flags||{})[ERA.key]||{};R.push(["v",f.good?"So it went our way. They tell me that was your doing. You changed minds one at a time; there is no other way it is ever done.":"I heard how it ended. You tried to change minds one at a time. That it was not enough does not make it wrong."])}
    if(d.hit&&!st.rem.hit)R.push(["hit","They tell me you struck someone out there. Tell me honestly: did it prove your point?"]);
    if(d.bribe&&!st.rem.bribe)R.push(["bribe","Coins for voices, I hear. Then whose mind did you change? Not theirs."]);
    if(d.steal&&!st.rem.steal)R.push(["steal","A purse went missing near you. I ask nothing. Ask yourself."]);
    if((d.sorry||d.give)&&!st.rem.kind)R.push(["kind",d.sorry?"I heard you went back and asked someone’s pardon. That is rarer than cleverness.":"You have been generous out there, I hear. Good. People listen to those who have fed them."]);
    if((st.fame||0)>=50&&!st.rem.fame)R.push(["fame","They know your name here now. Take care what it comes to mean."]);
    if(!st.rem.past){const P=PROFILE.flags||{},ks=Object.keys(P).filter(k=>k!==ERA.key);if(ks.length){const g=ks.filter(k=>P[k].good).length;R.push(["past",g===ks.length?"You carry yourself like someone who has seen arguments won. Good. You will need that here.":g===0?"You look like someone who has watched things end badly before. Then you know what is at stake.":"You have seen it go both ways before, I think. Then you know nothing here is decided yet."])}}
    if(!R.length)return s;const r=R[0];st.rem[r[0]]=1;NODES.__rem={who,t:r[1],next:s};return "__rem"}catch(e){return s}}
