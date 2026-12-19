(async()=>{const D=window.__dbg,w=ms=>new Promise(r=>setTimeout(r,ms)),out=[];for(let i=0;i<8&&D.mode()!=="walk";i++){D.advance();await w(200)}
D.startTalk(D.NPC.socrates);await w(200);for(let k=0;k<40&&D.mode()==="talk";k++){const bs=[...document.querySelectorAll('#choices button')].filter(b=>b.offsetParent);if(bs.length)bs[0].click();else D.advance();await w(200)}
for(let i=0;i<10;i++){const e=D.NPC.euthyphro;out.push([e.g.position.x.toFixed(1),e.g.position.z.toFixed(1),!!e.walk,e.walk&&e.walk.i,D.mode()].join(','));await w(3000)}return out.join(' | ')})()
