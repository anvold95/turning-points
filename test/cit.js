// stand in the square among the citizens; reports their states. window.__CAM=[x,z,yaw] overrides the viewpoint
(async()=>{const D=window.__dbg,w=ms=>new Promise(r=>setTimeout(r,ms));for(let i=0;i<8&&D.mode()!=="walk";i++){D.advance();await w(200)}
 const c=window.__CAM||[2,9,0];D.tp(c[0],c[1],c[2]);await w(window.__WAIT||9000);
 return JSON.stringify(D.CITS.map(c=>[c.i,c.state,c.cur,+c.x.toFixed(1),+c.z.toFixed(1)]))+" bubbles="+[...document.querySelectorAll(".cbub.on")].map(b=>b.textContent).join(" | ")})()
