(async()=>{const D=window.__dbg,w=ms=>new Promise(r=>setTimeout(r,ms));for(let i=0;i<8&&D.mode()!=="walk";i++){D.advance();await w(200)}
 const a=window.ERA.activities[0];D.tp(a.x+0.5,a.z+0.5,0);await w(2000);const act=document.getElementById('act');const t=act.textContent;act.click();await w(1200);
 if(a.type==="pick"){const bs=[...document.querySelectorAll('#act2 [data-k]')];bs.slice(0,3).forEach(b=>b.click&&0);let k=0;for(const b of document.querySelectorAll('#act2 [data-k]')){if(k<2){b.click();k++}}await w(500)}
 else{document.querySelector('#act2 .l1').click();await w(600)}
 return t})()
