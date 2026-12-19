// touch deeds: a dice game, a double tap (two blows), sneaking up for a pocket, a bridge deck under your feet
(async()=>{const D=window.__dbg,w=ms=>new Promise(r=>setTimeout(r,ms)),log=[],q=s=>document.querySelector(s),el=id=>document.getElementById(id);for(let i=0;i<8&&D.mode()!=="walk";i++){D.advance();await w(200)}
 await w(3000);const C=D.CITS,st=D.st();
 // game with citizen 0
 let c=C[0];D.tp(c.x+0.2,c.z+1.6,Math.PI);await w(900);el("act").click();await w(500);let b=q('#vbG button[data-v="game"]');
 if(b){b.click();await w(300);for(let i=0;i<8&&q('#vbG button[data-g]');i++){q('#vbG button[data-g]').click();await w(300)}log.push("game: coins="+st.coins+" say="+el("vbSay").textContent.slice(0,90))}else log.push("no game button: "+[...document.querySelectorAll("#vbG button")].map(x=>x.dataset.v));
 if(window.__SHOT==="game")return log.join(" | ");el("vbX").click();await w(600);
 // double tap citizen 1
 c=C[1];D.tp(c.x+0.2,c.z+1.5,Math.PI);await w(1500);const o=c.op,tap=()=>{const v=new THREE.Vector3(c.x,c.g.position.y+0.75,c.z).project(D.camera);return D.lifeTap((v.x+1)/2*innerWidth,(1-v.y)/2*innerHeight)};
 const r1=tap(),r2=tap();await w(300);tap();tap();await w(1200);if(D.mode()==="sway"){el("vbX").click();await w(500)}
 log.push("tap "+r1+","+r2+" op "+o.toFixed(2)+"→"+c.op.toFixed(2)+" hits="+((st.cit||{})[c.i]||{}).hits+" mode="+D.mode());
 // sneak behind citizen 2
 c=C.find(x=>x.state==="stand"&&x.i>1)||C[2];const a=c.g.rotation.y;D.tp(c.x-Math.sin(a)*1.2,c.z-Math.cos(a)*1.2,a+Math.PI);await w(1200);const a2=el("act2");log.push("sneak btn="+(!a2.classList.contains("hidden"))+" '"+a2.textContent+"' state="+c.state);
 if(!a2.classList.contains("hidden")){const k=st.coins;a2.click();await w(500);log.push("pick coins "+k+"→"+st.coins)}
 log.push("floors: "+(window.__F||[]).map(p=>D.floorAt(p[0],p[1]).toFixed(2)).join(","));
 return log.join(" | ")+" || school="+JSON.stringify(D.waySchool())+" deeds="+JSON.stringify(st.deeds)})()
