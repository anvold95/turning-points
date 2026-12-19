(async()=>{const D=window.__dbg,w=ms=>new Promise(r=>setTimeout(r,ms));for(let i=0;i<8&&D.mode()!=="walk";i++){D.advance();await w(200)}D.tp(0,12,Number(window.__YAW||0));await w(1500);
 const cam=D.camera;const f=new THREE.Vector3();cam.getWorldDirection(f);f.y=0;f.normalize();const r=new THREE.Vector3(-f.z,0,f.x);const p=cam.position.clone();
 const a=D.carModel(0xa8b0b8,"modern");a.position.copy(p).addScaledVector(f,6.5).addScaledVector(r,-1.6);a.position.y=0;a.rotation.y=Math.atan2(f.x,f.z)+2.3;D.scene.add(a);
 const b=D.carModel(0x1d2a3c,"classic");b.position.copy(p).addScaledVector(f,7.5).addScaledVector(r,2.0);b.position.y=0;b.rotation.y=Math.atan2(f.x,f.z)-2.5;D.scene.add(b);
 D.R.compile(D.scene,cam);await w(3000);return 'ok'})()
