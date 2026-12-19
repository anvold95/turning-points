(async()=>{const D=window.__dbg,w=ms=>new Promise(r=>setTimeout(r,ms));for(let i=0;i<8&&D.mode()!=="walk";i++){D.advance();await w(200)}
 D.tp(0,-7.5,Math.PI);await w(2000);const act=document.getElementById('act');const t=act.textContent;act.click();await w(1500);return t})()
