// start a conversation with an NPC (window.__NPC or the era's first) and play an emote; reports how each figure was skinned
(async()=>{const D=window.__dbg,w=ms=>new Promise(r=>setTimeout(r,ms));for(let i=0;i<8&&D.mode()!=="walk";i++){D.advance();await w(200)}
 await w(3000);const id=window.__NPC||Object.keys(D.NPC)[0],n=D.NPC[id],r=n.g.rotation.y;D.tp(n.g.position.x+Math.sin(r)*2.2,n.g.position.z+Math.cos(r)*2.2,r);await w(1500);D.startTalk(n);await w(2500);
 D.emote(id,window.__EMO||"no",3);await w(500);
 return JSON.stringify(Object.keys(D.NPC).map(k=>[k,D.NPC[k].pup?{neck:+D.NPC[k].pup.neck.toFixed(2),leg:D.NPC[k].pup.legTop}:null]))})()
