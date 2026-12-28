// ---- photo textures: generated photographs (t/*.webp) swapped in for the procedural canvases once they load ----
// photo(m,"name",{k,tint,n}) replaces m.map with t/name.jpg (k scales the repeat, n is the normal strength). The normal map is
// derived from the photo itself (nmFrom), and parallax occlusion keeps reading the new map, so joints sink and stones stand up.
// plaster() and ashlar() materials take a photo automatically when the era lists them in ERA.photoWalls.
// One texture per file, shared by every material that uses it: clones share the image source, so the GPU holds a single copy.
// (Before, each material made its own canvas and texture; on a phone dozens of 1024px copies crashed the tab.)
// On phones the photos are scaled down to 512 px once, on load.
var PHOTO_IMG={},PHOTO_BASE={};const PHOTO_SMALL=LITE||Math.min(screen.width,screen.height)<900||/iPhone|iPad|Android/i.test(navigator.userAgent);
function photoLoad(f){if(!PHOTO_IMG[f])PHOTO_IMG[f]=new Promise((ok,no)=>{const im=new Image();im.onload=()=>{if(!PHOTO_SMALL||im.width<=512)return ok(im);const c=document.createElement("canvas");c.width=c.height=512;c.getContext("2d").drawImage(im,0,0,512,512);ok(c)};im.onerror=no;im.src=(PHOTO_SMALL?"t/s/":"t/")+f+".webp"});return PHOTO_IMG[f]}
function photoBase(f,srgb){const k=f+(srgb?"|s":"");if(!PHOTO_BASE[k])PHOTO_BASE[k]=photoLoad(f).then(im=>{const t=new THREE.Texture(im);t.wrapS=t.wrapT=THREE.RepeatWrapping;if(srgb)t.encoding=THREE.sRGBEncoding;
    try{t.anisotropy=Math.min(PHOTO_SMALL?4:8,R.capabilities.getMaxAnisotropy())}catch(e){}t.needsUpdate=true;return t}).catch(()=>null);return PHOTO_BASE[k]}
function photoTexLin(f){return photoBase(f,false).then(b=>b?b.clone():null)}
function photo(m,f,o){o=o||{};if(!m)return;/* the painted look needs the colour only: no relief or gloss maps are fetched */Promise.all([photoBase(f,true),o.disp?photoBase(f+"_h",false):null,null]).then(([bt,hb,nb])=>{if(!bt)return;
  const t=bt.clone();t.kind=f;const old=m.map;if(old){t.repeat.copy(old.repeat);t.offset.copy(old.offset);t.rotation=old.rotation;t.center.copy(old.center)}t.repeat.multiplyScalar(o.k||1);
  if(o.rep)Array.isArray(o.rep)?t.repeat.set(o.rep[0],o.rep[1]):t.repeat.set(o.rep,o.rep);
  // free the procedural canvas this photo replaces (a later render re-uploads it if another material still uses it)
  const oldN=m.normalMap;if(old&&old!==t&&!old.isPhoto)old.dispose();if(oldN&&!oldN.isPhoto)oldN.dispose();t.isPhoto=true;
  m.map=t;if(o.tint!=null)m.color.set(o.tint);
  const ht=hb&&hb.clone(),nt=nb&&nb.clone();if(ht)ht.isPhoto=true;if(nt)nt.isPhoto=true;
  if(ht){ht.repeat.copy(t.repeat);ht.offset.copy(t.offset);m.userData.hmap=ht;if(o.disp){m.displacementMap=ht;m.displacementScale=o.disp;m.displacementBias=o.dbias||0}}
  if(nt){nt.repeat.copy(t.repeat);nt.offset.copy(t.offset);nt.rotation=t.rotation;nt.center.copy(t.center);m.normalMap=nt;m.normalScale=new THREE.Vector2(o.ns||1.1,o.ns||1.1)}
  if(o.rough!=null)m.roughness=o.rough;m.needsUpdate=true}).catch(e=>console.warn("photo "+f,e))}
function photoWall(kind,m,col){const W=ERA.photoWalls;if(!W||!W.includes(kind))return m;const c=new THREE.Color(col);
  if(kind==="roof"){const h={};c.getHSL(h);if(!((h.h<0.11||h.h>0.95)&&h.s>0.25)){if(W.includes("slate")&&h.h>0.45&&h.h<0.75&&h.s<0.4)kind="slate";else return m}}
  const file=(ERA.photoAlias||{})[kind]||kind;
  const soft=new THREE.Color(0xffffff).lerp(c,0.35);
  const P={plaster:{k:1.25,tint:c.clone().multiplyScalar(1.12)},ashlar:{k:0.7,tint:c.clone().multiplyScalar(1.05)},brick:{k:0.32,tint:soft},roof:{k:1,tint:soft},slate:{k:1,tint:new THREE.Color(0xffffff).lerp(c,0.2)},zinc:{k:1,tint:0xffffff}}[kind];
  if(P)photo(m,file,P);return m}
// surfaces every era shares: grass ground, marble, wood, gravel paths
function photoGlobals(){if(ERA.noPhotoGlobals)return;photo(M.grass,"lawn",{rep:110});photo(M.marble,"marble",{k:1});photo(M.column,"marble",{k:1});photo(M.wood,"wood",{k:1});photo(M.path,"gravel",{k:1});if(ERA.key!=="athens")photo(M.plaza,"paving",{k:1.6,tint:0xffffff})}

// every flat (untextured) surface left after the build gets the photo that fits its colour: browns become wood, greys rock, creams marble
function photoAuto(){if(ERA.noPhotoGlobals)return;const seen=new Set(),h={};
  scene.traverse(o=>{if(!o.isMesh||o.isSkinnedMesh)return;(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{
    if(!m||seen.has(m)||!m.isMeshStandardMaterial||m.map||m.transparent||m.vertexColors||m.userData.hmap||m.userData.noPhoto)return;seen.add(m);
    if(m.metalness>0.3||m.roughness<0.3||(m.emissive&&m.emissive.getHex()!==0&&m.emissiveIntensity>0.2))return;
    m.color.getHSL(h);const c=m.color.clone();let f=null,k=1;
    const gt=o.geometry&&o.geometry.type,par=o.geometry&&o.geometry.parameters||{};const trunk=(gt==="CylinderGeometry"&&par.height>2.2*Math.max(par.radiusTop||0,par.radiusBottom||0))||gt==="TubeGeometry";
    if(m.userData.photoAs){f=m.userData.photoAs;k=1}
    else if(h.h>0.02&&h.h<0.13&&h.s>0.2&&h.l>0.08&&h.l<0.5){f=trunk&&h.s<0.6?"bark":"wood";k=1}
    else if(h.s<0.14&&h.l>0.2&&h.l<0.75){f="rock";k=1.5}
    else if(h.h>0.06&&h.h<0.17&&h.l>=0.6&&h.s<0.6){f="marble";k=1}
    else if(h.l>=0.75&&h.s<0.25){f="plaster";k=1.2}
    if(!f)return;const avg={wood:0.42,rock:0.55,marble:0.85,bark:0.4,plaster:0.88}[f]||0.5;photo(m,f,{k,tint:c.multiplyScalar(1/avg)})})})}
function photoHills(m,col){const c=new THREE.Color(col),hh={};c.getHSL(hh);const green=hh.h>0.17&&hh.h<0.45&&hh.s>0.15;
  photo(m,green?"lawn":"earth",{rep:70,tint:new THREE.Color(0xffffff).multiplyScalar(green?1.9:1.5),ns:0.8})}
