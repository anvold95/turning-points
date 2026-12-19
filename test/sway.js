// plays the crisis: takes the era's idea cards, persuades citizens (window.__WRONG = how many times to pick a wrong idea), then watches the verdict
(async()=>{const D=window.__dbg,w=ms=>new Promise(r=>setTimeout(r,ms)),log=[];for(let i=0;i<8&&D.mode()!=="walk";i++){D.advance();await w(200)}
 await w(3000);const use=Object.keys(ERA.crisis.use);use.forEach(k=>{if(!D.st().cards.includes(k))D.st().cards.push(k)});await w(800);let wrong=window.__WRONG||0;
 const shot=window.__STOP||99;let n=0;
 for(let pass=0;pass<3;pass++)for(const c of D.CITS.slice().sort((a,b)=>a.op-b.op)){if(D.sw().clock<=0||c.used)continue;D.tp(c.x+0.2,c.z+1.6,Math.PI);await w(900);const a=document.getElementById("act");if(a.textContent!=="Talk to "+(c.name||"")||a.classList.contains("hidden")){log.push("no button for "+c.role+": "+a.textContent);continue}
  a.click();await w(500);if(document.getElementById("swayV").classList.contains("hidden")){log.push(c.role+" ally");continue}
  if(++n===shot)return "stopped at panel "+log.join(" | ");
  let k=c.claim.weak;if(wrong>0){wrong--;k=use.find(x=>x!==k)}document.querySelector('#swCards button[data-k="'+k+'"]').click();await w(600);
  if(n===shot-0.5)return "x";if(window.__STOPOUT===n)return "stopped at outcome "+log.join(" | ");
  log.push(c.name+":"+k+"→"+D.swayVotes()+" watch="+D.CITS.filter(x=>x.state==="watch").length);document.getElementById("swClose").click();await w(700)}
 await w(1500);const go=document.getElementById("trGo");if(go){go.click();await w(4500)}
 return log.join(" | ")+" || clock="+D.sw().clock+" verdict="+D.sw().verdict+" votes="+D.sw().votes+" title="+document.getElementById("trV").textContent+" mode="+D.mode()})()
