// ---- edges: kerbs where paving meets the street, and soft worn transitions where paving or a path meets grass or earth ----
// curbRect(x0,x1,z0,z1,o): granite kerbstones along the sides of a raised rectangle (o.h top height, o.sides "nsew" to choose sides).
// curbRing(x,z,r,o): kerbstones around a round plaza.
// edgeRing(x,z,r,w,file,o) / edgeRect(x0,x1,z0,z1,w,file,o): a strip of worn ground (earth, gravel) that fades with a ragged edge,
// laid just outside a plaza or path so the grass does not start on a knife edge.
var CURB_M=null;function curbMat(){if(!CURB_M){CURB_M=new THREE.MeshStandardMaterial({color:0xb8b6b0,roughness:0.85});photo(CURB_M,"rock",{k:2.2,tint:0xc8c6c0})}return CURB_M}
function curbStones(len,h){// a run of separate kerbstones 1 m long with chamfered top edges and 6 mm joints
  const out=[];const n=Math.max(1,Math.round(len/1.0)),L=len/n;
  const sh=new THREE.Shape();const w=0.24,c=0.03;sh.moveTo(-w/2,0);sh.lineTo(w/2,0);sh.lineTo(w/2,h-c);sh.lineTo(w/2-c,h);sh.lineTo(-w/2+c,h);sh.lineTo(-w/2,h-c);sh.lineTo(-w/2,0);
  for(let i=0;i<n;i++){const g=new THREE.ExtrudeGeometry(sh,{depth:L-0.006,bevelEnabled:false});g.translate(0,0,-len/2+i*L+0.003);out.push(g)}return out}
function curbRun(x0,z0,x1,z1,h,y){const len=Math.hypot(x1-x0,z1-z0),a=Math.atan2(x1-x0,z1-z0);const m=curbMat();
  for(const g of curbStones(len,h)){g.rotateY(a);g.translate((x0+x1)/2,y||0,(z0+z1)/2);const o=new THREE.Mesh(g,m);o.castShadow=false;o.receiveShadow=true;scene.add(o)}}
function curbRect(x0,x1,z0,z1,o){o=o||{};const h=o.h||0.16,s=o.sides||"nsew",e=0.12;
  if(s.includes("n"))curbRun(x0,z0+e,x1,z0+e,h);if(s.includes("s"))curbRun(x0,z1-e,x1,z1-e,h);
  if(s.includes("w"))curbRun(x0+e,z0,x0+e,z1,h);if(s.includes("e"))curbRun(x1-e,z0,x1-e,z1,h)}
function curbRing(x,z,r,o){o=o||{};const h=o.h||0.12,n=Math.max(12,Math.round(Math.PI*2*r/1.0));
  for(let i=0;i<n;i++){const a0=i/n*Math.PI*2,a1=(i+1)/n*Math.PI*2;curbRun(x+Math.cos(a0)*r,z+Math.sin(a0)*r,x+Math.cos(a1)*r,z+Math.sin(a1)*r,h,-0.02)}}
const EDGE_MS={};function edgeMat(file,tint){const k=file+tint;if(!EDGE_MS[k]){const m=new THREE.MeshStandardMaterial({color:0xffffff,roughness:0.95,transparent:true,depthWrite:false,vertexColors:true,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
  photo(m,file,{rep:1,tint:tint==null?0xffffff:tint});EDGE_MS[k]=m}return EDGE_MS[k]}
// alpha falls from 1 at the inner side to 0 at the outer side, broken up by noise so the edge is ragged like worn ground
function edgeAlpha(g,inner,outer,dist){const P=g.attributes.position,c=new Float32Array(P.count*4);
  for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i);const d=dist(x,y,z);let t=(d-inner)/(outer-inner);
    const n=fbm(x*0.35+z*0.11,z*0.35-x*0.07,3)*0.55+fbm(x*1.3,z*1.3,7)*0.25;t=Math.max(0,Math.min(1,t+n-0.35));const a=1-t*t*(3-2*t);
    c[i*4]=c[i*4+1]=c[i*4+2]=1;c[i*4+3]=a}g.setAttribute("color",new THREE.BufferAttribute(c,4))}
function worldUV(g,s){const P=g.attributes.position,uv=new Float32Array(P.count*2);for(let i=0;i<P.count;i++){uv[i*2]=P.getX(i)/s;uv[i*2+1]=P.getZ(i)/s}g.setAttribute("uv",new THREE.BufferAttribute(uv,2))}
function edgeRing(x,z,r,w,file,o){o=o||{};const g=new THREE.RingGeometry(r-(o.inside||0.3),r+w,Math.max(64,Math.round(r*10)),6);g.rotateX(-Math.PI/2);g.translate(x,o.y||0.02,z);
  edgeAlpha(g,r+(o.solid||0.2),r+w,(px,py,pz)=>Math.hypot(px-x,pz-z));worldUV(g,o.tile||4);const m=new THREE.Mesh(g,edgeMat(file,o.tint));m.receiveShadow=true;m.renderOrder=1;scene.add(m);return m}
function edgeRect(x0,x1,z0,z1,w,file,o){o=o||{};const W=x1-x0+2*w,D=z1-z0+2*w;const g=new THREE.PlaneGeometry(W,D,Math.max(8,Math.round(W*2)),Math.max(8,Math.round(D*2)));g.rotateX(-Math.PI/2);g.translate((x0+x1)/2,o.y||0.02,(z0+z1)/2);
  edgeAlpha(g,o.solid||0,w,(px,py,pz)=>Math.max(x0-px,px-x1,z0-pz,pz-z1));worldUV(g,o.tile||4);const m=new THREE.Mesh(g,edgeMat(file,o.tint));m.receiveShadow=true;m.renderOrder=1;scene.add(m);return m}
