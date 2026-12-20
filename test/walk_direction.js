// Check that walking citizens face the way they walk: dot of movement and facing (+z of the figure) should be near 1.
(async()=>{const D=window.__dbg,w=ms=>new Promise(r=>setTimeout(r,ms));for(let i=0;i<8&&D.mode()!=="walk";i++){D.advance();await w(200)}await w(6000);
 const C=D.CITS.filter(c=>c.state==="walk");const p0=C.map(c=>[c.x,c.z]);await w(1500);const V=THREE.Vector3;
 const r=C.map((c,i)=>{const dx=c.x-p0[i][0],dz=c.z-p0[i][1],L=Math.hypot(dx,dz);if(L<0.05)return "still";const f=new V(0,0,1).applyQuaternion(c.g.quaternion);return ((dx*f.x+dz*f.z)/L).toFixed(2)});
 return "walkers="+C.length+" dots="+r.join(",")})()
