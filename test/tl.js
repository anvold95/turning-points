// plays a crisis to its verdict, then opens the timeline
(async()=>{const D=window.__dbg,w=ms=>new Promise(r=>setTimeout(r,ms)),log=[],q=s=>document.querySelector(s),el=id=>document.getElementById(id);for(let i=0;i<8&&D.mode()!=="walk";i++){D.advance();await w(200)}
 await w(3000);const use=Object.keys(ERA.crisis.use);use.forEach(k=>{if(!D.st().cards.includes(k))D.st().cards.push(k)});await w(800);let wrong=window.__WRONG||0,n=0;
 for(let pass=0;pass<3;pass++)for(const c of D.CITS.slice().sort((a,b)=>a.op-b.op)){if(D.sw().clock<=0||c.used)continue;D.tp(c.x+0.2,c.z+1.6,Math.PI);await w(900);const a=el("act");
  if(a.textContent!=="Talk to "+(c.name||"")||a.classList.contains("hidden")){log.push("no button for "+c.name+": "+a.textContent);continue}
  a.click();await w(400);const ar=q('#vbG button[data-v="argue"]');if(!ar){log.push(c.name+" no argue");el("vbX").click();await w(300);continue}ar.click();await w(500);
  if(el("swayV").classList.contains("hidden")){log.push(c.name+" ally");continue}n++;let steps="";
  for(let t=0;t<12&&D.du()&&!D.du().done;t++){const du=D.du();let b;
   if(du.move==="claim"){let k=c.claim.weak;if(wrong>0){wrong--;k=use.find(x=>x!==k)}b=q('#swCards button[data-k="'+k+'"]')}
   else{let s=D.TACT[du.move].fit;if(wrong>0){wrong--;s=["ask","hold","room"].find(x=>x!==s)}b=q('#swCards button[data-s="'+s+'"]')}
   if(!b){await w(500);continue}steps+=du.move[0];b.click();await w(2600)}
  log.push(c.name+":"+steps+"→"+D.swayVotes()+" w="+D.CITS.filter(x=>x.state==="watch").length);
  if(window.__STOPOUT===n){await w(1500);return "stopped at outcome "+log.join(" | ")}
  el("swClose").click();await w(700)}
 await w(1500);if(D.sw().clock>0){el("sway").click();await w(600)}const go=el("trGo");if(go){go.click();await w(5500)}
 const v=D.sw().verdict;await w(800);const ok=el("trOk");if(ok)ok.click();await w(900);el("erasBtn").click();await w(700);return "verdict="+v+" menu="+el("eraList").textContent.slice(0,260);
 return log.join(" | ")+" || clock="+D.sw().clock+" verdict="+D.sw().verdict+" votes="+D.sw().votes+" title="+el("trV").textContent+" mode="+D.mode()})()
