// ---- chimney smoke: soft grey puffs that rise, drift with the wind, swell and fade (eras with ERA.smoke) ----
var CHIMNEYS=[];const SMOKE=[];let SMOKE_TEX=null;
function smokeInit(){if(!ERA.smoke||!CHIMNEYS.length)return;SMOKE_TEX=gradTex([[0,"rgba(255,255,255,0.55)"],[0.45,"rgba(235,235,240,0.3)"],[1,"rgba(220,220,230,0)"]]);
  const pick=CHIMNEYS.filter((c,i)=>i%3===0).slice(0,14);
  for(const c of pick)for(let k=0;k<7;k++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:SMOKE_TEX,color:0xbfc2c8,transparent:true,depthWrite:false,opacity:0}));s.renderOrder=2;scene.add(s);SMOKE.push({s,c,t:k/7})}}
function smokeTick(dt){if(!SMOKE.length)return;for(const p of SMOKE){p.t+=dt*0.09;if(p.t>1)p.t-=1;const t=p.t;
  p.s.position.set(p.c.x+t*t*5.5,p.c.y+t*6,p.c.z+t*t*1.5);const sc=0.5+t*3.2;p.s.scale.set(sc,sc,1);p.s.material.opacity=Math.min(1,t*6)*(1-t)*0.6}}
