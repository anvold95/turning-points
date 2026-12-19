// tries every deed on citizens and reports what changed.  window.__SHOT="menu" stops with the menu open.
(async()=>{const D=window.__dbg,w=ms=>new Promise(r=>setTimeout(r,ms)),log=[],q=s=>document.querySelector(s),el=id=>document.getElementById(id);for(let i=0;i<8&&D.mode()!=="walk";i++){D.advance();await w(200)}
 await w(3000);const use=Object.keys(ERA.crisis.use);use.forEach(k=>{if(!D.st().cards.includes(k))D.st().cards.push(k)});await w(600);
 const open=async c=>{D.tp(c.x+0.2,c.z+1.6,Math.PI);await w(900);el("act").click();await w(500);return !el("verbV").classList.contains("hidden")};
 const C=D.CITS;if(!(await open(C[0])))return "menu did not open: "+el("act").textContent;
 log.push("menu="+[...document.querySelectorAll("#vbG button")].map(b=>b.dataset.v).join(","));if(window.__SHOT==="menu")return log.join(" | ");
 const st=D.st(),v0=D.swayVotes();
 for(const [i,v] of [[0,"chat"],[0,"buy"],[1,"sit"],[2,"buy"],[2,"give"],[3,"buy"],[4,"bribe"],[5,"push"],[6,"steal"],[7,"hit"],[7,"sorry"]]){const c=C[i];if(!c)continue;if(el("verbV").classList.contains("hidden")&&!(await open(c))){log.push(v+": no menu ("+el("act").textContent+")");continue}
  const b=q('#vbG button[data-v="'+v+'"]');if(!b){log.push(v+": no button");el("vbX").click();await w(500);continue}const o=c.op;b.click();await w(700);
  log.push(v+"@"+c.name+" op "+o.toFixed(2)+"→"+c.op.toFixed(2)+" coins="+st.coins+" items="+st.items.length+" votes="+D.swayVotes());if(!el("verbV").classList.contains("hidden")){el("vbX").click()}await w(700)}
 return log.join(" | ")+" || v0="+v0+" deeds="+JSON.stringify(st.deeds)+" local="+st.local+" mode="+D.mode()+" voice="+el("voice").textContent})()
