// plays the story of an age with the feet: walks the blue way, steps into the rings, starts every mission, wins the crowd
(async()=>{const D=window.__dbg,w=ms=>new Promise(r=>setTimeout(r,ms)),log=[],S=()=>D.st(),P=D.PLY;window.__lazy=1;
for(let i=0;i<30&&D.mode()!=="walk";i++){const c=document.getElementById('cine');if(D.mode()==='cine')c.click();else D.advance();await w(250)}
let T=0,last=-9,t0=0,stuck=0;const seen={},go=(x,z,dt)=>{const s=S(),d=Math.hypot(x-s.px,z-s.pz);if(d<.15)return;const k=Math.min(1,3.2*dt/d);s.px+=(x-s.px)*k;s.pz+=(z-s.pz)*k};
const way=()=>{const g=D.wyGoalT();return g};
for(let n=0;n<9000&&!S().storyDone;n++){const dt=.1;if(n%25===0)await w(0);try{D.step(dt)}catch(e){log.push('STEP '+e.message);break}T+=dt;const s=S();
 if(s.sc!==last){log.push((last<0?'':((T-t0).toFixed(0)+'s '))+'>'+s.sc+':'+((D.plBeat()||[])[0]||'?')+' stage='+s.stage+' cards='+s.cards.length);last=s.sc;t0=T}
 if(T-t0>100){log.push('STUCK at '+s.sc+' mode='+D.mode()+' i='+P.i+' me='+s.px.toFixed(1)+','+s.pz.toFixed(1)+' goal='+JSON.stringify(D.wyGoalT()));break}
 if(D.MS.cur){const m=D.MS.cur;if(!seen[m.id]){seen[m.id]=1;log.push('mission '+m.id+' begins');for(let k=0;k<15;k++)D.step(.1);if(D.MS.cur)D.msEnd(m,{win:true,h:'ok',p:'<p>Well done. It is over.</p>',r:{}})}else D.msEnd(m,{win:true,h:'ok',p:'ok',r:{}});await w(50);continue}
 if(D.mode()!=='walk'){const b=[...document.querySelectorAll('button.big,.sheet button,#cont')].filter(b=>b.offsetParent)[0];if(b&&n%10===0)b.click();if(D.mode()==='cine')document.getElementById('cine').click();await w(20);continue}
 const b=D.plBeat();if(!b)continue;let g=null;if(P.R.length){const r=P.R.find(r=>!r.no&&(!r.l||(window.__wrong&&!r.w0?0:1)&&(P.again>0?0:1)&&(r.l[1]||(r.try=(r.try||0)+1)<0)))||P.R.find(r=>!r.l);g=r&&[r.x,r.z]}else{const q=D.wyGoalT();if(q){const d=Math.hypot(q[0]-s.px,q[1]-s.pz);if(d>2.1){if(!P.tp||P.tp.k!==q[2]||(P.tp.n-=1)<0){const F=D.WY.f;P.tp={k:q[2],n:15,p:D.wyPath(q[0],q[1])}}const p=P.tp.p;while(p.length>1&&Math.hypot(p[0][0]-s.px,p[0][1]-s.pz)<.35)p.shift();g=p[0]||q}}}
 if(g)go(g[0],g[1],dt)}
const s=S();log.push('storyDone='+s.storyDone+' T='+T.toFixed(0)+'s followers='+(s.followers||[]).join('/')+' cards='+s.cards.join('/'));
// the crowd
if(s.storyDone){const C=D.CITS,v0=(s.sway||{}).clock;let k=0;for(const c of C){if(k>=3||!D.plCan(c))continue;k++;s.px=c.x+1.4;s.pz=c.z;for(let i=0;i<4;i++)D.step(.1);D.plDoubt(c);for(let i=0;i<90&&(P.ask||i<3);i++){const r=P.R.find(r=>r.l&&r.l[1])||P.R[0];if(r&&!r.no)go(r.x,r.z,.1);D.step(.1);if(i%20===0)await w(0)}log.push(c.role+' op='+c.op.toFixed(2)+' used='+!!c.used);for(let i=0;i<30;i++)D.step(.1)}log.push('clock '+v0+'>'+s.sway.clock+' tail='+P.tail.length+' mode='+D.mode())}
return log.join(' | ')})()
