// ---- cars built from real dimensions (VW Golf Mk7 2017: 4258 x 1799 x 1452, wheelbase 2620, 225/45 R17; Peugeot 403: 4470 x 1670 x 1510, wheelbase 2660) ----
// The body is a finely resampled side profile, extruded in slices and then bent in plan (narrower nose and tail) and in section (tumblehome), with smoothed normals.
function smoothNormals(g,deg){g=g.index?g.toNonIndexed():g;const P=g.attributes.position,n=P.count;const fn=new Float32Array(n*3);const a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3(),e=new THREE.Vector3(),f=new THREE.Vector3();
  for(let i=0;i<n;i+=3){a.fromBufferAttribute(P,i);b.fromBufferAttribute(P,i+1);c.fromBufferAttribute(P,i+2);e.subVectors(b,a);f.subVectors(c,a);e.cross(f);const l=e.length()||1;e.divideScalar(l);for(let k=0;k<3;k++){fn[(i+k)*3]=e.x;fn[(i+k)*3+1]=e.y;fn[(i+k)*3+2]=e.z}}
  const key=i=>Math.round(P.getX(i)*2000)+","+Math.round(P.getY(i)*2000)+","+Math.round(P.getZ(i)*2000);const M=new Map();for(let i=0;i<n;i++){const k=key(i);if(!M.has(k))M.set(k,[]);M.get(k).push(i)}
  const cos=Math.cos(deg*Math.PI/180);const N=new Float32Array(n*3);for(const L of M.values())for(const i of L){let x=0,y=0,z=0;for(const j of L){const d=fn[i*3]*fn[j*3]+fn[i*3+1]*fn[j*3+1]+fn[i*3+2]*fn[j*3+2];if(d>=cos){x+=fn[j*3];y+=fn[j*3+1];z+=fn[j*3+2]}}const l=Math.hypot(x,y,z)||1;N[i*3]=x/l;N[i*3+1]=y/l;N[i*3+2]=z/l}
  g.setAttribute("normal",new THREE.BufferAttribute(N,3));return g}
function profileShape(pts,res){const s=new THREE.Shape();s.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++){const p=pts[i];if(p.arc)s.absarc(p.arc[0],p.arc[1],p.arc[2],0,Math.PI,false);else if(p.q)s.quadraticCurveTo(p.q[0],p.q[1],p.q[2],p.q[3]);else s.lineTo(p[0],p[1])}
  const sp=s.getSpacedPoints(res||220);const o=new THREE.Shape(sp);return o}
function bodyExtrude(pts,W,opt){const bev=opt.bev||0.08;const g=new THREE.ExtrudeGeometry(profileShape(pts,opt.res),{depth:W-2*bev,steps:opt.steps||10,bevelEnabled:true,bevelThickness:bev,bevelSize:bev*0.85,bevelSegments:5,curveSegments:24});g.translate(0,0,-(W-2*bev)/2);
  const P=g.attributes.position;const L2=opt.half;for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i);const t=Math.min(1,Math.abs(x-opt.cx)/L2);const plan=1-opt.taper*Math.pow(t,3.2);const sec=1-opt.tumble*Math.pow((y-opt.shoulder)/opt.hspan,2);P.setZ(i,z*plan*Math.max(0.55,sec))}
  return smoothNormals(g,opt.smooth||38)}
// ---- materials: clearcoat paint over metallic flake, see-through tinted glass, chrome, rubber with tread ----
let FLAKE=null;function flakeN(){if(FLAKE)return FLAKE;const c=cvs(256,(g,S)=>{const im=g.createImageData(S,S);for(let i=0;i<S*S;i++){const a=Math.random()*6.28,r=Math.random()*0.5;im.data[i*4]=128+Math.cos(a)*r*127;im.data[i*4+1]=128+Math.sin(a)*r*127;im.data[i*4+2]=255;im.data[i*4+3]=255}g.putImageData(im,0,0)});FLAKE=new THREE.CanvasTexture(c);FLAKE.wrapS=FLAKE.wrapT=THREE.RepeatWrapping;FLAKE.repeat.set(30,30);return FLAKE}
const PAINTM={};function paintMat(c,solid){const k=c+"|"+(solid?1:0);if(PAINTM[k])return PAINTM[k];return PAINTM[k]=new THREE.MeshPhysicalMaterial({color:c,metalness:solid?0.1:0.55,roughness:solid?0.25:0.3,normalMap:solid?null:flakeN(),normalScale:new THREE.Vector2(0.25,0.25),clearcoat:1,clearcoatRoughness:0.02,envMapIntensity:1.9,sheen:0})}
const CHROME=new THREE.MeshStandardMaterial({color:0xe8ecf0,metalness:1,roughness:0.07,envMapIntensity:1.7});
const BLACKTRIM=new THREE.MeshStandardMaterial({color:0x101113,roughness:0.35,metalness:0.2,envMapIntensity:0.9});
const MATBLK=new THREE.MeshStandardMaterial({color:0x151517,roughness:0.85});
const CARGLASS=new THREE.MeshPhysicalMaterial({color:0x22313d,metalness:0.1,roughness:0.0,transparent:true,opacity:0.5,clearcoat:1,clearcoatRoughness:0.0,envMapIntensity:2.4,depthWrite:false,side:THREE.DoubleSide});
const LENS=new THREE.MeshPhysicalMaterial({color:0xffffff,roughness:0.02,transparent:true,opacity:0.22,clearcoat:1,envMapIntensity:2,depthWrite:false});
const LAMPIN=new THREE.MeshStandardMaterial({color:0xffffff,metalness:1,roughness:0.15,emissive:0xfff2dc,emissiveIntensity:0.35});
const TAILM=new THREE.MeshPhysicalMaterial({color:0xa01010,roughness:0.08,transmission:0,transparent:true,opacity:0.92,emissive:0x5a0303,emissiveIntensity:0.8,clearcoat:1});
const SEATM=new THREE.MeshStandardMaterial({color:0x2a2a2e,roughness:0.9});const SEAT403=new THREE.MeshStandardMaterial({color:0x7a5a40,roughness:0.8});
let TREAD=null;function tyreMat(){if(TREAD)return TREAD;const c=cvs(256,(g,S)=>{g.fillStyle="#1a1a1c";g.fillRect(0,0,S,S);g.fillStyle="#0c0c0d";for(let i=0;i<32;i++){const y=i*S/32;g.fillRect(S*0.36,y,S*0.28,3);g.save();g.translate(S*0.2,y);g.rotate(0.6);g.fillRect(0,0,S*0.14,3);g.restore();g.save();g.translate(S*0.8,y);g.rotate(-0.6);g.fillRect(-S*0.14,0,S*0.14,3);g.restore()}
  g.fillRect(S*0.33,0,4,S);g.fillRect(S*0.66,0,4,S)});const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(1,4);TREAD=new THREE.MeshStandardMaterial({color:0xffffff,map:t,roughness:0.95});TREAD.normalMap=nmFrom(ctex(c,[1,4],false),3);TREAD.normalScale=new THREE.Vector2(1.2,1.2);return TREAD}
function plateMat(txt,eu){const c=document.createElement("canvas");c.width=256;c.height=56;const g=c.getContext("2d");g.fillStyle=eu?"#f4f4f0":"#f2d34a";g.fillRect(0,0,256,56);if(eu){g.fillStyle="#1f3fa0";g.fillRect(0,0,26,56)}g.strokeStyle="#111";g.lineWidth=3;g.strokeRect(2,2,252,52);g.fillStyle="#111";g.font="bold 36px Arial, sans-serif";g.textAlign="center";g.fillText(txt,eu?140:128,42);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;return new THREE.MeshStandardMaterial({map:t,roughness:0.4})}
// ---- the two cars as drawings: side profiles in metres, x = forward ----
const CARSPEC={
 modern:{L:4.258,W:1.799,H:1.452,wb:2.62,R:0.317,fo:0.88,ride:0.15,taper:0.22,tumble:0.16,shoulder:0.86,
  body:[[-2.12,0.34],[-2.15,0.52],[-2.14,0.86],{q:[-2.13,0.98,-2.02,1.02]},[0.62,1.06],{q:[1.3,1.02,1.86,0.92]},{q:[2.12,0.86,2.13,0.62]},[2.12,0.4],[1.92,0.27],[1.67,0.27],{arc:[1.31,0.317,0.37]},[-0.94,0.27],{arc:[-1.31,0.317,0.37]},[-1.94,0.27],[-2.12,0.34]],
  cab:[[-2.0,0.98],{q:[-1.95,1.32,-1.66,1.43]},[-0.1,1.455],{q:[0.42,1.43,0.74,1.24]},[1.02,0.98]],cabW:1.6,
  win:[[-1.72,1.06],{q:[-1.68,1.3,-1.5,1.37]},[-0.12,1.4],{q:[0.36,1.38,0.62,1.2]},[0.86,1.06]],bpil:-0.44,cpil:[-1.72,-1.25]},
 classic:{L:4.47,W:1.67,H:1.51,wb:2.66,R:0.325,fo:0.86,ride:0.18,taper:0.18,tumble:0.2,shoulder:0.82,chrome:1,
  body:[[-2.24,0.4],[-2.27,0.62],[-2.2,0.92],{q:[-2.0,0.98,-1.25,1.0]},[0.65,1.0],{q:[1.6,0.99,2.02,0.92]},{q:[2.24,0.86,2.25,0.6]},[2.2,0.4],[1.98,0.3],[1.73,0.3],{arc:[1.33,0.325,0.4]},[-0.93,0.3],{arc:[-1.33,0.325,0.4]},[-1.95,0.3],[-2.24,0.4]],
  cab:[[-1.38,0.97],{q:[-1.2,1.44,-0.86,1.5]},[0.14,1.51],{q:[0.5,1.48,0.78,0.97]}],cabW:1.42,
  win:[[-1.2,1.04],{q:[-1.06,1.4,-0.86,1.44]},[0.12,1.45],{q:[0.42,1.43,0.6,1.04]}],bpil:-0.36,cpil:[-1.2,-0.86]}};
const CARG={};
function carGeo(style){if(CARG[style])return CARG[style];const S=CARSPEC[style];
  const body=bodyExtrude(S.body,S.W,{bev:0.1,taper:S.taper,tumble:S.tumble,shoulder:S.shoulder,hspan:0.65,cx:0,half:S.L/2,steps:12});
  const cab=bodyExtrude(S.cab,S.cabW,{bev:0.13,taper:0.32,tumble:0.5,shoulder:1.0,hspan:0.8,cx:-0.4,half:1.6,steps:10});
  const win=new THREE.ExtrudeGeometry(profileShape(S.win,120),{depth:0.012,bevelEnabled:false});
  const tyre=lathe([[S.R-0.12,-0.112],[S.R-0.04,-0.115],[S.R-0.012,-0.1],[S.R,-0.07],[S.R,0.07],[S.R-0.012,0.1],[S.R-0.04,0.115],[S.R-0.12,0.112]],40).rotateX(Math.PI/2);
  const sidewall=lathe([[S.R-0.12,0.112],[S.R-0.04,0.118],[S.R-0.04,0.119],[S.R-0.12,0.113]],40).rotateX(Math.PI/2);
  const split=(geo)=>{const P=geo.attributes.position,Nn=geo.attributes.normal;const out={g:[],p:[],b:[]};const belt=S.cab[0][1]+0.05;const roofY=Math.max(...S.cab.map(p=>Array.isArray(p)?p[1]:p.q[3]))-0.05;
    for(let i=0;i<P.count;i+=3){let y=0,x=0,ny=0,nz=0;for(let k=0;k<3;k++){y+=P.getY(i+k)/3;x+=P.getX(i+k)/3;ny+=Nn.getY(i+k)/3;nz+=Nn.getZ(i+k)/3}
      let c="p";if(y>belt&&y<roofY&&ny<0.75){c="g";if(Math.abs(x-S.bpil)<0.05&&Math.abs(nz)>0.5)c="b";if(style==="modern"&&x<S.cpil[1]&&x>S.cpil[0]-0.4&&Math.abs(nz)>0.45)c="p";if(style==="classic"&&x<S.cpil[0]+0.12&&Math.abs(nz)>0.45)c="p"}
      out[c].push(i)}
    const mk=(L)=>{const g=new THREE.BufferGeometry();for(const k of["position","normal","uv"]){const a=geo.attributes[k];if(!a)continue;const arr=new Float32Array(L.length*3*a.itemSize);L.forEach((v,n)=>arr.set(a.array.subarray(v*a.itemSize,(v+3)*a.itemSize),n*3*a.itemSize));g.setAttribute(k,new THREE.BufferAttribute(arr,a.itemSize))}return g};
    return {glass:mk(out.g),paint:mk(out.p),black:mk(out.b)}};
  const cs=split(cab);
  return CARG[style]={body,cab,cs,win,tyre}}
function rimGeo(style,R){const g=[];if(style==="classic"){g.push(lathe([[0.0,0.11],[0.12,0.11],[0.2,0.09],[R-0.13,0.05],[R-0.11,0.03],[R-0.11,-0.02]],32).rotateX(Math.PI/2))}
  else{g.push(lathe([[R-0.115,0.1],[R-0.1,0.085],[R-0.1,-0.04],[R-0.115,-0.05]],40).rotateX(Math.PI/2));g.push(lathe([[0,0.1],[0.06,0.1],[0.075,0.08],[0.075,0.02]],24).rotateX(Math.PI/2));
    for(let k=0;k<5;k++)for(const o of[-0.13,0.13]){const sp=new THREE.Shape();sp.moveTo(-0.022,0.06);sp.lineTo(0.022,0.06);sp.lineTo(0.03,R-0.11);sp.lineTo(-0.03,R-0.11);sp.lineTo(-0.022,0.06);const s=new THREE.ExtrudeGeometry(sp,{depth:0.04,bevelEnabled:true,bevelSize:0.008,bevelThickness:0.008,bevelSegments:2});s.translate(0,0,0.045);s.rotateZ(k*1.2566+o);g.push(s)}}
  return g}
function carModel(color,style){style=style||"modern";const S=CARSPEC[style],G=carGeo(style),pm=paintMat(color,style==="classic");const car=new THREE.Group();const g=new THREE.Group();g.rotation.y=-Math.PI/2;car.add(g);
  const add=(geo,m,x,y,z,rx,ry,rz,sx,sy,sz,noShadow)=>{const o=new THREE.Mesh(geo,m);o.position.set(x||0,y||0,z||0);o.rotation.set(rx||0,ry||0,rz||0);if(sx)o.scale.set(sx,sy||sx,sz||sx);o.castShadow=!noShadow;o.receiveShadow=true;g.add(o);return o};
  const hw=S.W/2,cw=S.cabW/2;add(G.body,pm);add(G.cs.paint,pm);add(G.cs.black,BLACKTRIM);const gl=add(G.cs.glass,CARGLASS,0,0,0,0,0,0,1,1,1,true);gl.renderOrder=3;
  const pBot=style==="modern"?[1.0,1.0]:[0.76,0.99];
  // interior: seats with headrests, dash, steering wheel
  const sm=style==="classic"?SEAT403:SEATM;for(const sx of[-0.95,0.1])for(const sz of(sx>0?[-0.4,0.4]:[0])){const w=sx>0?0.5:1.3;add(rbox(0.55,0.14,w,0.06),sm,sx,0.62,sz,0,0,0,1,1,1,true);add(rbox(0.14,0.62,w*0.95,0.06),sm,sx-0.3,0.92,sz,0,0,-0.18,1,1,1,true);if(style==="modern")add(rbox(0.1,0.17,0.26,0.05),sm,sx-0.38,1.28,sz,0,0,0,1,1,1,true)}
  add(new THREE.BoxGeometry(0.45,0.22,S.cabW-0.2),MATBLK,0.78,0.92,0,0,0,0,1,1,1,true);add(new THREE.TorusGeometry(0.17,0.022,8,24),MATBLK,0.55,1.0,0.38,0,Math.PI/2,0.45,1,1,1,true);
  // lights: housings, chrome reflectors behind clear lenses
  const fx=S.L/2-0.06,rx=-S.L/2+0.05;
  for(const sz of[-1,1]){if(style==="classic"){add(new THREE.CylinderGeometry(0.1,0.1,0.06,24),CHROME,fx-0.02,0.74,sz*0.58,0,0,Math.PI/2);add(new THREE.SphereGeometry(0.085,20,10,0,Math.PI*2,0,Math.PI/2),LAMPIN,fx+0.0,0.74,sz*0.58,0,0,-Math.PI/2);add(new THREE.SphereGeometry(0.09,20,10,0,Math.PI*2,0,Math.PI/3),LENS,fx+0.02,0.74,sz*0.58,0,0,-Math.PI/2,1,1,1,true);
      add(new THREE.BoxGeometry(0.04,0.14,0.07),TAILM,rx,0.86,sz*0.68)}
    else{const hl=add(new THREE.BoxGeometry(0.22,0.11,0.42),BLACKTRIM,fx-0.1,0.79,sz*0.6,0,sz*0.22,0.1);add(new THREE.SphereGeometry(0.05,16,8),LAMPIN,fx-0.02,0.79,sz*0.52,0,0,0,1,1,1,true);add(new THREE.SphereGeometry(0.045,16,8),LAMPIN,fx-0.05,0.79,sz*0.68,0,0,0,1,1,1,true);
      add(new THREE.BoxGeometry(0.02,0.015,0.36),new THREE.MeshStandardMaterial({color:0xffffff,emissive:0xdfe8ff,emissiveIntensity:1.6}),fx+0.015,0.75,sz*0.6,0,sz*0.22,0,1,1,1,true);add(new THREE.BoxGeometry(0.24,0.13,0.44),LENS,fx-0.08,0.795,sz*0.6,0,sz*0.22,0.1,1,1,1,true);
      add(new THREE.BoxGeometry(0.1,0.13,0.38),TAILM,rx+0.02,0.9,sz*0.6,0,-sz*0.15,0);add(new THREE.BoxGeometry(0.02,0.03,0.3),new THREE.MeshStandardMaterial({color:0xff3030,emissive:0xff1010,emissiveIntensity:1.2}),rx-0.02,0.9,sz*0.6)}}
  // grille, bumpers, plates, badge, mirrors, handles, wipers, wheel-arch liners, side skirts
  if(style==="classic"){for(let k=-6;k<=6;k++)add(new THREE.BoxGeometry(0.03,0.2,0.012),CHROME,fx+0.01,0.62,k*0.04);add(new THREE.TorusGeometry(0.29,0.015,6,24,Math.PI),CHROME,fx+0.01,0.52,0,0,Math.PI/2,0);
    for(const bx of[fx+0.06,rx-0.05]){add(new THREE.CapsuleGeometry(0.055,S.W-0.2,6,12),CHROME,bx,0.42,0,Math.PI/2,0,0);for(const sz of[-0.4,0.4])add(new THREE.CapsuleGeometry(0.04,0.14,4,10),CHROME,bx+(bx>0?0.04:-0.04),0.48,sz)}
    for(const sz of[-1,1])add(new THREE.BoxGeometry(3.2,0.025,0.015),CHROME,0.1,0.86,sz*(hw*0.92+0.01));add(new THREE.BoxGeometry(0.02,0.11,0.44),plateMat("12-345",false),rx-0.11,0.55,0)}
  else{add(new THREE.BoxGeometry(0.06,0.12,1.0),BLACKTRIM,fx+0.03,0.52,0);for(let k=0;k<5;k++)add(new THREE.BoxGeometry(0.03,0.012,0.96),CHROME,fx+0.05,0.48+k*0.022,0);add(new THREE.BoxGeometry(0.02,0.11,0.52),plateMat("WOB GF 217",true),fx+0.08,0.45,0);
    add(new THREE.TorusGeometry(0.055,0.01,6,20),CHROME,fx+0.07,0.73,0,0,Math.PI/2,0);add(new THREE.BoxGeometry(0.02,0.11,0.52),plateMat("WOB GF 217",true),rx-0.05,0.68,0);add(new THREE.BoxGeometry(0.12,0.16,S.W-0.15),BLACKTRIM,rx+0.04,0.36,0);
    for(const sz of[-1,1])add(new THREE.BoxGeometry(2.0,0.08,0.05),BLACKTRIM,0,0.3,sz*(hw*0.93));add(new THREE.CylinderGeometry(0.035,0.035,0.08,12),CHROME,rx,0.3,0.5,0,0,Math.PI/2)}
  for(const sz of[-1,1]){const mx=style==="classic"?0.75:0.82;add(new THREE.BoxGeometry(0.1,0.04,0.16),BLACKTRIM,mx,1.03,sz*(cw*0.86+0.06));add(new THREE.SphereGeometry(0.09,16,10),style==="classic"?CHROME:pm,mx-0.02,1.1,sz*(cw*0.86+0.17),0,0,0,0.55,0.75,1.2);
    for(const dx of[S.bpil+0.55,S.bpil-0.85])add(new THREE.BoxGeometry(0.15,0.028,0.02),style==="classic"?CHROME:pm,dx,0.9,sz*(hw*0.9+0.04));add(new THREE.BoxGeometry(0.006,0.62,0.01),BLACKTRIM,S.bpil+0.03,0.64,sz*(hw*0.9+0.03));}
  for(const sz of[-0.3,0.3])add(new THREE.BoxGeometry(0.02,0.015,0.55),BLACKTRIM,pBot[0]-0.06,pBot[1]+0.03,sz,0,0.25*Math.sign(sz),0);
  // wheel-arch liners so you can't see sky through the arches, then wheels with tread, rims and brakes
  const wx=style==="classic"?[1.33,-1.33]:[1.31,-1.31];for(const x of wx)add(new THREE.CylinderGeometry(S.R+0.05,S.R+0.05,S.W-0.12,24,1,true,-Math.PI/2,Math.PI),MATBLK,x,S.R,0,Math.PI/2,0,0,1,1,1,true).material.side=THREE.BackSide;
  const tm=tyreMat();const rg=rimGeo(style,S.R);const rimM=style==="classic"?CHROME:RIM;
  for(const x of wx)for(const sz of[-1,1]){const wz=sz*(hw-0.13);add(G.tyre,tm,x,S.R,wz);
    if(style==="classic")add(new THREE.TorusGeometry(S.R-0.07,0.028,6,32),new THREE.MeshStandardMaterial({color:0xf3f2ec,roughness:0.6}),x,S.R,wz+sz*0.112);
    for(const r of rg){const m=add(r,rimM,x,S.R,wz);if(sz<0)m.rotation.y=Math.PI}
    add(new THREE.CylinderGeometry(S.R-0.13,S.R-0.13,0.025,28),new THREE.MeshStandardMaterial({color:0x6a6d70,metalness:0.85,roughness:0.35}),x,S.R,wz-sz*0.02,Math.PI/2);
    if(style!=="classic")add(new THREE.BoxGeometry(0.1,0.12,0.06),new THREE.MeshStandardMaterial({color:0x2a2c30,metalness:0.4,roughness:0.5}),x+0.12,S.R+0.1,wz-sz*0.01)}
  add(new THREE.BoxGeometry(S.L-0.5,0.1,S.W-0.35),MATBLK,0,S.ride+0.12,0,0,0,0,1,1,1,true);
  const sh=new THREE.Mesh(new THREE.PlaneGeometry(4.9,2.2),CONTACT);sh.rotation.x=-Math.PI/2;sh.rotation.z=Math.PI/2;sh.position.y=0.02;car.add(sh);return car}
const RIM=new THREE.MeshStandardMaterial({color:0xb9bdc2,metalness:0.92,roughness:0.22,envMapIntensity:1.5});
