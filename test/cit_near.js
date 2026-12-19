// walk up to a citizen so they greet you
(async()=>{const D=window.__dbg,w=ms=>new Promise(r=>setTimeout(r,ms));for(let i=0;i<8&&D.mode()!=="walk";i++){D.advance();await w(200)}
 await w(5000);const c=D.CITS[window.__N||1];D.tp(c.x+0.3,c.z+1.9,Math.PI);await w(1800);
 return JSON.stringify([c.state,c.cur])+" bubbles="+[...document.querySelectorAll(".cbub.on")].map(b=>b.textContent).join(" | ")})()
