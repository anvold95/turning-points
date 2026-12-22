const CHDIM=({athens:.74,rome:.8,cordoba:.78,liang:.8,jerusalem:.78,paris1791:.82,konigsberg:.84})[ERA.key]||.86;   // white cloth and beards burn out in full sun
// ---- draw less: skip what is too small on screen to see, and let only things near the player cast shadows ----
let CULL=[],cullT=-1e9,cullN=0,cullF=0;const CULLK=matchMedia("(pointer:coarse)").matches?0.011:0.007,CULLV=new THREE.Vector3();
function cullTick(){R.shadowMap.autoUpdate=false;if(cullF++%2===0)R.shadowMap.needsUpdate=true;
  const now=performance.now();if(now-cullT<350)return;cullT=now;
  if(cullN--<=0){cullN=14;CULL.length=0;scene.traverse(o=>{if(o.isSkinnedMesh&&o.material&&o.material.color&&!o.material.userData.dim){o.material.userData.dim=1;o.material.color.multiplyScalar(CHDIM)}if(!o.isMesh||o.isSkinnedMesh||!o.geometry||(o.isInstancedMesh&&!o.frustumCulled)||o.renderOrder)return;const m=o.material;if(m&&m.depthTest===false)return;if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere();if(o.userData.cs===undefined)o.userData.cs=o.castShadow;CULL.push(o)})}
  const cp=camera.position;for(const o of CULL){const s=o.geometry.boundingSphere;if(!s)continue;const r=s.radius*o.matrixWorld.getMaxScaleOnAxis(),d=CULLV.copy(s.center).applyMatrix4(o.matrixWorld).distanceTo(cp);
    if(r<d*CULLK)o.layers.disable(0);else o.layers.enable(0);if(o.userData.cs)o.castShadow=d-r<34&&r>d*0.012}}
