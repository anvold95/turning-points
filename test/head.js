// the player and the citizens must not accumulate head rotation: samples head yaw over time while standing still
(async()=>{const D=window.__dbg,w=ms=>new Promise(r=>setTimeout(r,ms));for(let i=0;i<8&&D.mode()!=="walk";i++){D.advance();await w(200)}
 await w(4000);const hb=D.pl().c.getObjectByName("Head"),out=[],cz=[];for(let i=0;i<14;i++){await w(1500);out.push(+hb.rotation.y.toFixed(2));cz.push(Math.max(...D.CITS.map(c=>Math.abs(c.head?c.head.rotation.y:0))).toFixed(2))}
 return "player head yaw: "+out.join(" ")+" | max citizen head yaw: "+cz.join(" ")})()
