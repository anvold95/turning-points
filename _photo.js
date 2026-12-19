// ---- photo textures: generated photographs (t/*.jpg) swapped in for the procedural canvases once they load ----
// photo(m,"name",{k,tint,n}) replaces m.map with t/name.jpg (k scales the repeat, n is the normal strength). The normal map is
// derived from the photo itself (nmFrom), and parallax occlusion keeps reading the new map, so joints sink and stones stand up.
// plaster() and ashlar() materials take a photo automatically when the era lists them in ERA.photoWalls.
var PHOTO_IMG={};
function photoLoad(f){if(!PHOTO_IMG[f])PHOTO_IMG[f]=new Promise((ok,no)=>{const im=new Image();im.onload=()=>ok(im);im.onerror=no;im.src="t/"+f+".jpg"});return PHOTO_IMG[f]}
function photo(m,f,o){o=o||{};if(!m)return;photoLoad(f).then(im=>{const S=Math.min(1024,im.width),cv=document.createElement("canvas");cv.width=cv.height=S;cv.getContext("2d").drawImage(im,0,0,S,S);
  const t=new THREE.CanvasTexture(cv);t.userData.cv=cv;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.encoding=THREE.sRGBEncoding;
  try{t.anisotropy=Math.min(8,R.capabilities.getMaxAnisotropy())}catch(e){}
  const old=m.map;if(old){t.repeat.copy(old.repeat);t.offset.copy(old.offset);t.rotation=old.rotation;t.center.copy(old.center)}t.repeat.multiplyScalar(o.k||1);if(o.rep)t.repeat.set(o.rep,o.rep);
  m.map=t;if(o.tint!=null)m.color.set(o.tint);
  if(typeof nmFrom==="function"){const n=nmFrom(t,o.n||2.6);n.wrapS=n.wrapT=THREE.RepeatWrapping;n.repeat.copy(t.repeat);n.offset.copy(t.offset);n.rotation=t.rotation;n.center.copy(t.center);m.normalMap=n;if(!m.normalScale||m.normalScale.x<0.6)m.normalScale=new THREE.Vector2(0.8,0.8)}
  if(o.rough!=null)m.roughness=o.rough;m.needsUpdate=true}).catch(e=>console.warn("photo "+f,e))}
function photoWall(kind,m,col){const W=ERA.photoWalls;if(!W||!W.includes(kind))return m;
  const c=new THREE.Color(col);photo(m,kind,{k:kind==="ashlar"?0.7:0.55,tint:c.clone().multiplyScalar(kind==="plaster"?1.12:1.05),n:kind==="plaster"?1.8:2.6});return m}
