// ======================= DRESS: the named people wear their own time =======================
// custom:{id:{file:"cit_*",rig:true,h,who,hue}}
function rigCustom(id,c){return getModel(c.file).then(g=>{const a=NPC[id];if(!a)return;const o=THREE.SkeletonUtils.clone(g.scene);if(c.hue)o.traverse(m=>{if(m.isMesh&&m.material&&m.material.map){m.material=m.material.clone();m.material.map=redye(m.material.map,c.hue,1)}});
  attachRig(a,{scene:o,animations:g.animations},c.scale||1);a.mixer.update(.01);cullN=0;
  {const pr=THREE.SkeletonUtils.clone(o);const f=portraitOf(pr,1.42);if(f)FACE[c.who]=f}}).catch(e=>console.warn("rig custom",id,e))}
