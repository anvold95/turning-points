// stands next to the first Meshy prop and reports how many were placed
(async()=>{const D=window.__dbg,w=ms=>new Promise(r=>setTimeout(r,ms));for(let i=0;i<8&&D.mode()!=="walk";i++){D.advance();await w(200)}await w(6000);
 const P=D.PROPS,k=window.__P||0,p=P[k];if(p){const a=Math.atan2(p.x,p.z),d=p.r*2+5;D.tp(p.x-Math.sin(a)*d,p.z-Math.cos(a)*d,a+Math.PI)}await w(2500);
 return P.length+" props: "+P.map(p=>p.m.slice(2)+"@"+p.x.toFixed(0)+","+p.z.toFixed(0)).join(" ")})()
