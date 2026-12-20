// Check that every moving car drives forward: dot of movement and facing must be ~1 (it was -1 when they drove backwards).
(async()=>{const D=window.__dbg,w=ms=>new Promise(r=>setTimeout(r,ms));for(let i=0;i<8&&D.mode()!=="walk";i++){D.advance();await w(200)}await w(4000);
 // compare each car's facing (+z of its group) with the direction it actually moved
 const cars=[];D.scene.traverse(o=>{if(o.isGroup&&o.children[0]&&o.children[0].isGroup&&Math.abs(o.children[0].rotation.y+Math.PI/2)<1e-6&&o.position.length()>30)cars.push(o)});
 const p0=cars.map(c=>c.position.clone());await w(2500);const V=THREE.Vector3;
 return "cars="+cars.length+" dots="+cars.map((c,i)=>{const mv=c.position.clone().sub(p0[i]);const f=new V(0,0,1).applyQuaternion(c.quaternion);return (mv.length()<1e-3?"still":(mv.normalize().dot(f)).toFixed(2))}).join(",")})()
