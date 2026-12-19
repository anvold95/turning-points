(async()=>{const D=window.__dbg,w=ms=>new Promise(r=>setTimeout(r,ms));for(let i=0;i<8&&D.mode()!=="walk";i++){D.advance();await w(200)}
 const id='condorcet';const n=D.NPC[id];D.tp(n.g.position.x+Math.sin(n.g.rotation.y)*2.6,n.g.position.z+Math.cos(n.g.rotation.y)*2.6,n.g.rotation.y);await w(2500);
 D.startTalk(n);await w(1500);return 'mode '+D.mode()+' '+document.getElementById('line').textContent.slice(0,60)})()
