(async()=>{const D=window.__dbg,w=ms=>new Promise(r=>setTimeout(r,ms));for(let i=0;i<8&&D.mode()!=="walk";i++){D.advance();await w(200)}
 const a=window.ERA.activities[1];D.tp(a.x+0.4,a.z+0.6,0);await w(2000);const act=document.getElementById('act');const t=act.textContent;act.click();await w(1000);
 for(const i of [0,6,4,5,2]){const r=document.querySelector('#act2 [data-b="'+i+'"]');if(r)r.dispatchEvent(new MouseEvent('click',{bubbles:true}));await w(300)}
 return t+' | '+document.querySelector('#act2 .fb').textContent})()
