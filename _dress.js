// ======================= DRESS: the named people wear their own time =======================
// custom:{id:{file:"cit_*",rig:true,h,who,hue}}
// figures that have a skeleton of their own now: they walk, gesture, can be carried
{const RG={socrates_chibi:"rg_socrates",euthyphro_chibi:"rg_euthyphro",c_marcus:"rg_marcus",c_galen:"rg_galen",c_journalist:"rg_journalist",gouges_chibi:"rg_gouges",beauvoir_chibi:"rg_beauvoir",latour_chibi:"rg_latour",arendt_chibi:"rg_arendt",leguin_chibi:"rg_leguin",c_waiter:"rg_waiter",c_courier:"rg_courier",c_lucius:"rg_lucius",guard_chibi:"rg_guard",woman_chibi:"rg_woman"};for(const id in CUSTOM){const c=CUSTOM[id];if(RG[c.file]&&!c.rig){c.file=RG[c.file];c.rig=true;c.fit=c.h||1.45}}}
const rigFit=(g,h)=>{let t=0,b=0;g.scene.traverse(m=>{if(m.isSkinnedMesh){m.geometry.computeBoundingBox();const q=m.geometry.boundingBox;t=Math.max(t,q.max.y);b=Math.min(b,q.min.y)}});return t>b?h/(t-b):1};
function rigCustom(id,c){return getModel(c.file).then(g=>{const a=NPC[id];if(!a)return;const o=THREE.SkeletonUtils.clone(g.scene);if(c.hue)o.traverse(m=>{if(m.isMesh&&m.material&&m.material.map){m.material=m.material.clone();m.material.map=redye(m.material.map,c.hue,1)}});
  attachRig(a,{scene:o,animations:g.animations},c.fit?rigFit(g,c.fit):c.scale||1);a.mixer.update(.01);cullN=0;
  {const pr=THREE.SkeletonUtils.clone(o);const f=portraitOf(pr,1.42);if(f)FACE[c.who]=f}}).catch(e=>console.warn("rig custom",id,e))}
