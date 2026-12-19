// strikes a citizen three times and reports the body reactions (take several shots with --shots)
(async()=>{const D=window.__dbg,w=ms=>new Promise(r=>setTimeout(r,ms));for(let i=0;i<8&&D.mode()!=="walk";i++){D.advance();await w(200)}await w(3000);const c=D.CITS[2],st=D.st();st.cloak=1;
 D.tp(c.x+1.0,c.z+0.5,Math.PI*0.25);await w(2500);const log=[];for(let i=0;i<(window.__N||1);i++){D.lifeHit(c);await w(i<(window.__N||1)-1?700:350);log.push("tilt="+(c.tilt||0).toFixed(2)+" state="+c.state+" k="+(c.kx||0).toFixed(1))}return log.join(" | ")})()
