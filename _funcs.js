function startNode(id){
  const F=st.followers||[];
  if(id==="guard")return F.includes("guard")?"g30":!st.seen.guard?"g1":st.cards.includes("dilemma")?"g20":"g9";
  if(id==="woman")return F.includes("woman")?"w30":!st.seen.woman?"w1":st.cards.includes("ignorance")?"w20":"w9";
  if(id==="socrates")return st.stage===0?"a3":st.stage===1?"s9":F.includes("socrates")?"s30":"s20";
  if(id==="euthyphro")return st.stage===1&&!NPC.euthyphro.walk?"c2":null;
}
let nearNpc=null,speaking=null;
function startTalk(n){const s=startNode(n.id);if(!s||mode!=="walk")return;walkTo=null;$("buildBtn").classList.add("hidden");$("stickBase").classList.add("hidden");st.seen[n.id]=true;mode="talk";talkNpc=n;focus=n;
  input.mx=input.mz=0;stick.id=null;$("stick").classList.add("hidden");$("act").classList.add("hidden");
  $("box").classList.remove("hidden");setMeter();show(s)}
function endTalk(){mode="walk";$("buildBtn").classList.remove("hidden");$("stickBase").classList.remove("hidden");$("box").classList.add("hidden");speaking=null;focus=null;talkNpc=null;setMeter();updateGoal();save()}
$("act").onclick=()=>{if(nearNpc)startTalk(nearNpc)};
function doAct(a){
  if(a==="euthArrive"){st.stage=1;const e=NPC.euthyphro;e.g.visible=true;e.g.position.set(12,0,-13);e.walk={pts:[[4,-10.5],[-8.4,-10.8]],i:0}}
  if(a==="euthLeave"){const e=NPC.euthyphro;e.walk={pts:[[0,-8],[14,-6],[30,-4]],i:0,hide:true}}
  if(a.startsWith("follow:")){const id=a.slice(7);st.followers=st.followers||[];if(!st.followers.includes(id)){st.followers.push(id);setTimeout(()=>{Snd.chime(0);flash("✦ "+({woman:"The water-carrier",guard:"The guard",socrates:"Socrates"})[id]+" joined your school")},600);regroup(false)}}
}
// your school: followers gather around what you've built (or the empty plot)
const PLOT={x:-3,z:26};
function schoolCentre(){if(!placed.length)return PLOT;let x=0,z=0;placed.forEach(p=>{x+=p.x;z+=p.z});return{x:x/placed.length,z:z/placed.length}}
function regroup(instant){const c=schoolCentre(),F=st.followers||[];F.forEach((id,i)=>{const n=NPC[id];if(!n||plNeeds(id))return;const a=i/Math.max(3,F.length)*Math.PI*2+0.6,r=3;const tx=c.x+Math.cos(a)*r,tz=c.z+Math.sin(a)*r;
  if(instant){n.walk=null;n.g.position.set(tx,floorAt(tx,tz),tz);n.g.rotation.y=Math.atan2(c.x-tx,c.z-tz)}else n.walk={pts:[[tx,tz]],i:0}});$("fol").textContent=F.length?"· school "+F.length:""}
function goalText(){if(st.stage<2)return GOALS[st.stage];const F=st.followers||[];if(F.length>=3)return"";return"Win people over to your school ("+F.length+"/3)"}
function updateGoal(){$("goalT").textContent=goalText()||"";setMeter();if(st.stage===2&&(st.followers||[]).length>=3&&!st.toldTravel){st.toldTravel=true;save();setTimeout(()=>$("travelV").classList.remove("hidden"),900)}}
function goalTarget(){if(st.stage===0)return NPC.socrates;if(st.stage===1)return NPC.euthyphro;const F=st.followers||[];
  const want=["socrates","woman","guard"].filter(id=>!F.includes(id)&&NPC[id]&&(id!=="woman"||st.cards.includes("ignorance"))&&(id!=="guard"||st.cards.includes("dilemma")));
  let best=null,bd=1e9;want.forEach(id=>{const n=NPC[id],d=Math.hypot(n.g.position.x-st.px,n.g.position.z-st.pz);if(d<bd){bd=d;best=n}});return best}
function endGame(){st.stage=2;st.ended=true;save();mode="end";$("buildBtn").classList.add("hidden");$("stickBase").classList.add("hidden");$("box").classList.add("hidden");$("top").classList.add("hidden");$("goal").classList.add("hidden");$("meter").classList.add("hidden");
  $("endIdeas").innerHTML=ideasHTML();$("endV").classList.remove("hidden");$("endV").scrollTop=0;Snd.chime(0)}