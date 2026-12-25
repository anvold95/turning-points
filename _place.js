// ======================= PLACES =======================
const myPl=()=>window.__land?placed.filter(p=>!p.vil):placed;
// What you build matters when it adds up: pieces that stand together become a place, and a place does something.
const PLK=[["house","A house","🏠",[["wall",2],["door",1],["roof",2]],"Four walls of your own. The neighbours have already been round to look at them.",5],
 ["stoa","A stoa","🏛",[["column",2],["roof",1]],"People stop here to argue in the shade. +2 talks before the trial.",5],
 ["school","A schoolroom","🏫",[["board",1],["bench",2]],"Somebody always sits down to listen, and goes home less certain.",5],
 ["library","A reading room","📚",[["shelf",2],["table",1]],"It is quiet here, and there is a page you have not read.",4.5],
 ["star","An observatory","🔭",[["telescope",1],["dome",1]],"From here the city looks small, and so do its quarrels.",4.5],
 ["garden","A garden to think in","🌳",[["tree",1],["bench",1],["flowers",1]],"Whoever sits here for a while begins to doubt what they were sure of.",4.5],
 ["symp","A symposium","🔥",[["brazier",1],["bench",1],["amphora",1]],"Guests bring something. A few coins now and then.",4.5],
 ["feast","A feast","🍇",[["longtable",1],["bench",2],["lanterns",1]],"Nobody leaves a table like this without having said what they really think.",5],
 ["play","A playground","🎪",[["swing",1],["blanket",1]],"Very serious people come here when they think nobody is looking.",6],
 ["square","A square","⛲",[["fountain",1],["statue",1]],"Everybody meets by the water. You are well known here, and well spoken of.",5.5]];
const PL={t:0,on:[]};
function placeFind(){const out=[];for(const k of PLK){if(out.some(o=>o.k[0]===k[0]))continue;for(const p of myPl()){if(p.t!==k[3][0][0])continue;const near=myPl().filter(q=>Math.hypot(q.x-p.x,q.z-p.z)<k[5]);if(k[3].every(([t,n])=>near.filter(q=>q.t===t).length>=n)){const L=near.filter(q=>k[3].some(e=>e[0]===q.t));out.push({k,x:L.reduce((a,q)=>a+q.x,0)/L.length,z:L.reduce((a,q)=>a+q.z,0)/L.length});break}}}return out}
function placeTick(dt){PL.t+=dt;if(PL.t<1||MS.cur)return;const h=PL.t;PL.t=0;const on=placeFind();st.pl=st.pl||{};
  for(const o of on){const id=o.k[0];if(!PL.on.some(q=>q.k[0]===id)){const s=msFree(o.x+1.2,o.z+1.2,.4);if(CITCFG&&CITCFG.spots)for(let i=0;i<3;i++){const q=[s[0],s[1]];q.pl=id;CITCFG.spots.push(q)}
      if(!st.pl[id]){st.pl[id]=1;PROFILE.insight=(PROFILE.insight||0)+2;try{updInsight()}catch(e){}Snd.chime(2);buzz(40);const v=$("sight");v.innerHTML="<b>"+o.k[2]+" "+o.k[1]+"</b><span>"+o.k[4]+"</span><em>Built by you · "+Object.keys(st.pl).length+" of 10 places · ✦ +2 insight</em>";v.classList.add("on");clearTimeout(sightShow.t);sightShow.t=setTimeout(()=>v.classList.remove("on"),8000);if(id==="stoa"&&SW&&!SW.verdict){SW.clock+=2;swayHud()}if(id==="square"&&ERA.life)lifeFame(14,true,1);save()}}}
  if(CITCFG&&CITCFG.spots)for(const o of PL.on)if(!on.some(q=>q.k[0]===o.k[0]))CITCFG.spots=CITCFG.spots.filter(s=>s.pl!==o.k[0]);PL.on=on;
  // a bench on its own is already a reason to sit down
  if(!PL.b||PL.bn!==myPl().length){PL.bn=myPl().length;PL.b=1;if(CITCFG&&CITCFG.spots){CITCFG.spots=CITCFG.spots.filter(s=>s.pl!=="b");myPl().filter(p=>p.t==="bench"||p.t==="brazier"||p.t==="fountain"||["shelf","board","table","longtable","chess","stage","drum","pond"].includes(p.t)).slice(0,8).forEach(p=>{const s=msFree(p.x+.9,p.z+.9,.35);s.pl="b";CITCFG.spots.push(s)})}}
  for(const o of on){const id=o.k[0],L=CITS.filter(c=>Math.hypot(c.x-o.x,c.z-o.z)<4.6&&c.state!=="held"&&c.state!=="down");if(id==="garden"||id==="school"||id==="feast")for(const c of L)if(c.op<.3){const b=c.op;c.op=Math.min(.3,c.op+.011*h);if(SW&&SW.ops)SW.ops[c.i]=c.op;if(b<0&&c.op>=0||b<.29&&c.op>=.29){citSay(c,c.op>=.29?"I have changed my mind, I think. Nobody told me to.":"Hm. Perhaps it is not so simple.","pro",3.5);swayHud();save()}}
    if(id==="symp"&&L.length&&ERA.life){PL.c=(PL.c||0)+h*L.length;if(PL.c>70){PL.c=0;st.coins=(st.coins||0)+1;flash("🪙 Somebody left a coin by the fire");lifePurse();save()}}
    if(id==="stoa")for(const c of L)if(c.state==="stand"&&Math.random()<.05)citSay(c,["If that is so, then what about…","No, no. Start again from the beginning.","You did not answer what I asked!","Who built this? It’s pleasant here."][Math.random()*4|0],"",3)}}
const placeSets=()=>PLK.filter(k=>(st.pl||{})[k[0]]).length;
// the line above the tools while you build: the place that is nearest to being finished
function placeTip(){const n=myPl().reduce((a,p)=>(a[p.t]=(a[p.t]||0)+1,a),{}),L=PLK.filter(k=>!(st.pl||{})[k[0]]).map(k=>{const all=k[3].reduce((a,e)=>a+e[1],0),got=k[3].reduce((a,[t,c])=>a+Math.min(c,n[t]||0),0);return[got/all,k]}).sort((a,b)=>b[0]-a[0])[0];if(!L)return"<b>All ten places are built.</b> The rest is up to you.";
  const k=L[1];return"<b>"+k[2]+" "+k[1]+"</b> "+k[3].map(([t,c])=>{const h=Math.min(c,n[t]||0);return"<s class='"+(h>=c?"k":"")+"'>"+PIECES[t].label+(c>1?" "+h+"/"+c:h>=c?" ✓":"")+"</s>"}).join(" ")+" <small>"+placeSets()+"/10</small>"}
function placeHint(){}
