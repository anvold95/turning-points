(async()=>{const D=window.__dbg,w=ms=>new Promise(r=>setTimeout(r,ms));for(let i=0;i<8&&D.mode()!=="walk";i++){D.advance();await w(200)}
D.st().stage=1;const e=D.NPC.euthyphro;e.walk=null;e.g.visible=true;D.startTalk(e);await w(300);for(let k=0;k<20&&!document.querySelector('#duel:not(.hidden)');k++){D.advance();await w(250)}
const q=[...document.querySelectorAll('#duel .qs button')];if(q[0])q[0].click();await w(300);const q2=[...document.querySelectorAll('#duel .qs button')];if(q2[0])q2[0].click();await w(300);
const cs=[...document.querySelectorAll('#duel .card')];cs[0].click();await w(200);document.querySelectorAll('#duel .card')[1].click();await w(400);return 'duel '+!!document.querySelector('#duel:not(.hidden)')})()
