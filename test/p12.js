(async()=>{const D=window.__dbg,w=ms=>new Promise(r=>setTimeout(r,ms));for(let i=0;i<8&&D.mode()!=="walk";i++){D.advance();await w(200)}
 const c=window.ERA.claims[0];const fx=c.x+Math.sin(c.rot)*2.6,fz=c.z+Math.cos(c.rot)*2.6;D.tp(fx,fz,c.rot);await w(2500);
 const act=document.getElementById('act');const txt=act.textContent+' visible='+!act.classList.contains('hidden');window.__SHOT1=1;return txt})()
