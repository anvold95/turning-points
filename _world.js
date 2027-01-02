/* ======================= WORLD: realistic geometry, surfaces, vegetation ======================= */
// ---- tiny noise ----
function hash3(x,y,z){const s=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453;return s-Math.floor(s)}
function vnoise(x,y,z){const ix=Math.floor(x),iy=Math.floor(y),iz=Math.floor(z),fx=x-ix,fy=y-iy,fz=z-iz;const u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy),w=fz*fz*(3-2*fz);
  const L=(a,b,t)=>a+(b-a)*t;const h=(i,j,k)=>hash3(ix+i,iy+j,iz+k);
  return L(L(L(h(0,0,0),h(1,0,0),u),L(h(0,1,0),h(1,1,0),u),v),L(L(h(0,0,1),h(1,0,1),u),L(h(0,1,1),h(1,1,1),u),v),w)*2-1}
function fbm(x,y,z){return vnoise(x,y,z)*0.6+vnoise(x*2.1,y*2.1,z*2.1)*0.28+vnoise(x*4.3,y*4.3,z*4.3)*0.12}

// ---- canvas helpers ----
function cvs(S,draw){const c=document.createElement("canvas");c.width=c.height=S;draw(c.getContext("2d"),S);return c}
function ctex(c,rep,srgb=true){const t=new THREE.CanvasTexture(c);if(srgb)t.encoding=THREE.sRGBEncoding;t.wrapS=t.wrapT=THREE.RepeatWrapping;if(rep)t.repeat.set(rep[0],rep[1]);t.anisotropy=8;t.userData.cv=c;return t}
// height (luminance) -> normal map, so painted grooves and stones catch the light
const NMCACHE=new Map();
function nmFrom(t,strength){if(NMCACHE.has(t))return NMCACHE.get(t);const c=t.userData.cv;const S=c.width,H=c.height;const d=c.getContext("2d").getImageData(0,0,S,H).data;
  const L=new Float32Array(S*H);for(let i=0;i<S*H;i++)L[i]=(d[i*4]*0.3+d[i*4+1]*0.59+d[i*4+2]*0.11)/255;
  const o=document.createElement("canvas");o.width=S;o.height=H;const og=o.getContext("2d");const im=og.createImageData(S,H);const k=strength||2.2;
  for(let y=0;y<H;y++)for(let x=0;x<S;x++){const xl=L[y*S+(x-1+S)%S],xr=L[y*S+(x+1)%S],yu=L[((y-1+H)%H)*S+x],yd=L[((y+1)%H)*S+x];
    let nx=(xl-xr)*k,ny=(yd-yu)*k,nz=1;const l=Math.hypot(nx,ny,nz);const i=(y*S+x)*4;im.data[i]=(nx/l*0.5+0.5)*255;im.data[i+1]=(ny/l*0.5+0.5)*255;im.data[i+2]=(nz/l*0.5+0.5)*255;im.data[i+3]=255}
  og.putImageData(im,0,0);const n=new THREE.CanvasTexture(o);n.wrapS=n.wrapT=THREE.RepeatWrapping;n.repeat.copy(t.repeat);n.anisotropy=8;NMCACHE.set(t,n);return n}
let _NOISEN=null;
function noiseN(){if(_NOISEN)return _NOISEN;const c=cvs(256,(g,S)=>{const im=g.createImageData(S,S);for(let y=0;y<S;y++)for(let x=0;x<S;x++){const v=(fbm(x/22,y/22,0.5)*0.5+0.5)*0.7+(fbm(x/5,y/5,3.1)*0.5+0.5)*0.3;const i=(y*S+x)*4;im.data[i]=im.data[i+1]=im.data[i+2]=v*255;im.data[i+3]=255}g.putImageData(im,0,0)});
  _NOISEN=nmFrom(ctex(c,null,false),1.6);return _NOISEN}

// ---- realistic surface materials ----
function plaster(col,opt){opt=opt||{};const c=new THREE.Color(col);const hx="#"+c.getHexString();
  const cv=cvs(256,(g,S)=>{g.fillStyle=hx;g.fillRect(0,0,S,S);const im=g.getImageData(0,0,S,S);for(let y=0;y<S;y++)for(let x=0;x<S;x++){const n=fbm(x/40,y/40,1.7)*0.09+fbm(x/6,y/6,7.3)*0.035+(opt.streak?Math.max(0,fbm(x/9,y/90,2))*-0.08:0);const i=(y*S+x)*4;for(let k=0;k<3;k++)im.data[i+k]=Math.max(0,Math.min(255,im.data[i+k]*(1+n)))}g.putImageData(im,0,0)});
  const m=mat(0xffffff,0.92,{map:ctex(cv)});m.normalScale=new THREE.Vector2(0.5,0.5);m.userData.tile=opt.tile||4;return m}
function ashlar(col,opt){opt=opt||{};const c=new THREE.Color(col);const rows=opt.rows||6,cols=opt.cols||3;
  const cv=cvs(512,(g,S)=>{g.fillStyle="#"+c.clone().multiplyScalar(0.62).getHexString();g.fillRect(0,0,S,S);const rh=S/rows,cw=S/cols;
    for(let r=0;r<rows;r++)for(let k=-1;k<=cols;k++){const ox=(r%2)*cw/2;const cc=c.clone().offsetHSL(0,rnd(-0.03,0.03),rnd(-0.06,0.05));g.fillStyle="#"+cc.getHexString();const x=k*cw+ox+3,y=r*rh+3,w=cw-6,h=rh-6;g.fillRect(x,y,w,h);
      const gr=g.createLinearGradient(x,y,x,y+h);gr.addColorStop(0,"rgba(255,255,255,.10)");gr.addColorStop(1,"rgba(0,0,0,.10)");g.fillStyle=gr;g.fillRect(x,y,w,h)}
    const im=g.getImageData(0,0,S,S);for(let y=0;y<S;y++)for(let x=0;x<S;x++){const n=fbm(x/14,y/14,4.4)*0.07;const i=(y*S+x)*4;for(let k=0;k<3;k++)im.data[i+k]=Math.max(0,Math.min(255,im.data[i+k]*(1+n)))}g.putImageData(im,0,0)});
  const m=mat(0xffffff,0.9,{map:ctex(cv)});m.normalScale=new THREE.Vector2(1,1);m.userData.tile=opt.tile||3.2;return m}
function shingles(col,opt){opt=opt||{};const c=new THREE.Color(col);
  const cv=cvs(256,(g,S)=>{g.fillStyle="#"+c.clone().multiplyScalar(0.55).getHexString();g.fillRect(0,0,S,S);const rows=opt.rows||10,cols=opt.cols||8,rh=S/rows,cw=S/cols;
    for(let r=0;r<rows;r++)for(let k=-1;k<=cols;k++){const ox=(r%2)*cw/2;const cc=c.clone().offsetHSL(0,0,rnd(-0.06,0.05));const gr=g.createLinearGradient(0,r*rh,0,r*rh+rh);gr.addColorStop(0,"#"+cc.clone().multiplyScalar(0.8).getHexString());gr.addColorStop(1,"#"+cc.getHexString());g.fillStyle=gr;
      if(opt.round){g.beginPath();g.ellipse(k*cw+ox+cw/2,r*rh+rh*0.55,cw/2-1,rh*0.6,0,0,6.3);g.fill()}else g.fillRect(k*cw+ox+1,r*rh+1,cw-2,rh-2)}});
  const m=mat(0xffffff,opt.r||0.75,{map:ctex(cv)});m.normalScale=new THREE.Vector2(1.2,1.2);m.userData.tile=opt.tile||2.4;m.name=c.r>c.b*1.25?"roof_tile":"slate";return m}
function brick(col){const c=new THREE.Color(col);const cv=cvs(256,(g,S)=>{g.fillStyle="#cfc4b4";g.fillRect(0,0,S,S);const rh=S/12,cw=S/4;for(let r=0;r<12;r++)for(let k=-1;k<=4;k++){g.fillStyle="#"+c.clone().offsetHSL(rnd(-.02,.02),0,rnd(-.08,.06)).getHexString();g.fillRect(k*cw+(r%2)*cw/2+2,r*rh+2,cw-4,rh-4)}});
  const m=mat(0xffffff,0.9,{map:ctex(cv)});m.userData.tile=1.2;m.name="brick";return m}
const GLASS=new THREE.MeshPhysicalMaterial({color:0x131c26,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-3,roughness:0.03,metalness:0.0,clearcoat:1,clearcoatRoughness:0.02,reflectivity:0.9,envMapIntensity:1.25});
const GLASS_LIT=new THREE.MeshStandardMaterial({color:0xffd590,roughness:0.3,metalness:0,emissive:0xffb24a,emissiveIntensity:1.3});
const IRON=mat(0x26282c,0.45,{metalness:0.6});GLASS.userData.noCast=GLASS.userData.noReceive=true;GLASS_LIT.userData.noCast=GLASS_LIT.userData.noReceive=true;
function railMat(){const cv=cvs(128,(g,S)=>{g.clearRect(0,0,S,S);g.fillStyle="#fff";g.fillRect(0,0,S,10);g.fillRect(0,S-10,S,10);for(let i=0;i<8;i++){g.fillRect(i*16+6,0,4,S)}g.lineWidth=4;g.strokeStyle="#fff";for(let i=0;i<4;i++){g.beginPath();g.arc(i*32+16,S/2,10,0,6.3);g.stroke()}});
  const t=ctex(cv,null,false);return new THREE.MeshStandardMaterial({color:0x24262a,metalness:0.6,roughness:0.45,alphaMap:t,alphaTest:0.5,side:THREE.DoubleSide,transparent:false})}
const RAIL=railMat();RAIL.userData.keepUV=true;

// ---- geometry batching: hundreds of details, a handful of draw calls ----
const BATCH=new Map();const _bm=new THREE.Matrix4(),_bq=new THREE.Quaternion(),_be=new THREE.Euler(),_bv=new THREE.Vector3(),_bs=new THREE.Vector3();
// the rounded edge is for what you can walk up to: high up, or beyond where you can go, the plain shape does
let _bN=0;const bNear=(x,y,z)=>{const W=ERA.walkBox;return y<6.5&&(W?x>W[0]-6&&x<W[1]+6&&z>W[2]-6&&z<W[3]+6:Math.hypot(x,z)<70)};
function B(geo,m,x,y,z,ry,rx,rz,sx,sy,sz,base){if(geo.userData.plain&&(_bN>4500||!bNear(x||0,y||0,z||0)))geo=geo.userData.plain();else if(geo.userData.plain)_bN++;let g=geo.index?geo.toNonIndexed():geo.clone();
  _be.set(rx||0,ry||0,rz||0,"YXZ");_bq.setFromEuler(_be);_bm.compose(_bv.set(x,y,z),_bq,_bs.set(sx||1,sy||sx||1,sz||sx||1));if(base)_bm.premultiply(base);g.applyMatrix4(_bm);
  if(!BATCH.has(m))BATCH.set(m,{list:[],cast:true});BATCH.get(m).list.push(g);return g}
function bbox(w,h,d,m,x,y,z,ry,base){return B(new THREE.BoxGeometry(w,h,d),m,x,y,z,ry,0,0,1,1,1,base)}
function worldUV(g,tile){const p=g.attributes.position,n=g.attributes.normal;const uv=new Float32Array(p.count*2);
  for(let i=0;i<p.count;i++){const ax=Math.abs(n.getX(i)),ay=Math.abs(n.getY(i)),az=Math.abs(n.getZ(i));let u,v;
    if(ay>=ax&&ay>=az){u=p.getX(i);v=p.getZ(i)}else if(ax>=az){u=p.getZ(i)*Math.sign(n.getX(i));v=p.getY(i)}else{u=-p.getX(i)*Math.sign(n.getZ(i));v=p.getY(i)}uv[i*2]=u/tile;uv[i*2+1]=v/tile}
  g.setAttribute("uv",new THREE.BufferAttribute(uv,2))}
function bflush(){for(const [m,b] of BATCH){if(!b.list.length)continue;/* in plots, so that what is behind you or far off need not be drawn */const PL=new Map();for(const g of b.list){const a=g.attributes.position,c=b.list.length<4?0:Math.floor(a.getX(0)/38)+"_"+Math.floor(a.getZ(0)/38);let q=PL.get(c);if(!q)PL.set(c,q=[]);q.push(g)}for(const list of PL.values()){let n=0;for(const g of list)n+=g.attributes.position.count;
    const P=new Float32Array(n*3),N=new Float32Array(n*3),U=new Float32Array(n*2);let o=0;
    for(const g of list){if(!m.userData.keepUV)worldUV(g,m.userData.tile||2);else if(!g.attributes.uv)g.setAttribute("uv",new THREE.BufferAttribute(new Float32Array(g.attributes.position.count*2),2));
      P.set(g.attributes.position.array,o*3);N.set(g.attributes.normal.array,o*3);U.set(g.attributes.uv.array,o*2);o+=g.attributes.position.count;g.dispose()}
    const G=new THREE.BufferGeometry();G.setAttribute("position",new THREE.BufferAttribute(P,3));G.setAttribute("normal",new THREE.BufferAttribute(N,3));G.setAttribute("uv",new THREE.BufferAttribute(U,2));G.computeBoundingSphere();
    const me=new THREE.Mesh(G,m);me.castShadow=!m.userData.noCast;me.receiveShadow=!m.userData.noReceive;scene.add(me)}}BATCH.clear()}
// lathe helper (profile [[r,y],...])
function lathe(pts,seg){return new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(p[0],p[1])),seg||16)}
// prism along x from a (z,y) profile, used for roofs and cornices
function prism(profile,len){const s=new THREE.Shape();profile.forEach((p,i)=>i?s.lineTo(p[0],p[1]):s.moveTo(p[0],p[1]));const g=new THREE.ExtrudeGeometry(s,{depth:len,bevelEnabled:false});g.translate(0,0,-len/2);g.rotateY(-Math.PI/2);return g}

// ---- the facade builder ----
const STYLE={
 paris:{wall:()=>plaster(0xeee0c8,{streak:1}),trim:()=>plaster(0xf6eedc),base:()=>ashlar(0xcfc3ad,{rows:4}),roof:"mansard",roofM:()=>shingles(0x5f6d80,{rows:14,cols:10,tile:1.6}),shutter:0x4f7a5e,winW:1.0,winH:1.7,bay:2.3,fh:3.0,gh:3.6,dormer:1},
 haussmann:{wall:()=>ashlar(0xe6dcc6,{rows:7,cols:2,tile:3.6}),trim:()=>plaster(0xf0e8d6),base:()=>ashlar(0xd2c6ae,{rows:4}),roof:"mansard",roofM:()=>shingles(0x6c7888,{rows:16,cols:6,tile:1.4,r:0.45}),balcony:[2,5],winW:1.1,winH:2.0,bay:2.4,fh:3.1,gh:4.2,dormer:1,shops:1},
 jerusalem:{wall:()=>ashlar(0xe8d9b8,{rows:6,cols:3}),trim:()=>ashlar(0xf0e4c8,{rows:3,cols:2}),base:()=>ashlar(0xd8c69e,{rows:3}),roof:"flat",winW:0.9,winH:1.5,bay:2.6,fh:3.2,gh:3.4,arch:1,shutter:0x5f7f96},
 andalus:{wall:()=>plaster(0xf6f1e8,{streak:1,tile:3}),trim:()=>plaster(0xe9dcc6),base:()=>ashlar(0xc9a878,{rows:2,cols:3,tile:1.6}),roofM:()=>shingles(0xb85a36,{rows:8,cols:6,round:1,tile:1.2})},
 hansa:{wall:()=>brick(0x9a4a32),trim:()=>plaster(0xefe6d6),base:()=>ashlar(0x9a958c,{rows:3}),roofM:()=>shingles(0xa8452e,{rows:12,cols:8,round:1,tile:1.3})},
 greek:{wall:()=>plaster(0xf3ece0,{streak:1,tile:3}),trim:()=>plaster(0xe7dccb),base:()=>ashlar(0xc9b89a,{rows:3}),roof:"gable",roofM:()=>shingles(0xc8653e,{rows:8,cols:6,round:1,tile:1.2}),winW:0.7,winH:0.9,bay:2.6,fh:3.0,gh:3.2,shutter:0x3e6fa0},
 modern:{wall:()=>plaster(0xe9e6df,{tile:6}),trim:()=>mat(0x8a9096,0.4,{metalness:0.5}),base:()=>mat(0x4a4e55,0.6),roof:"flat",winW:1.9,winH:2.2,bay:2.2,fh:3.3,gh:4.2,band:1}
};
const SMAT={};function smat(style,k){const key=style+k;if(!SMAT[key])SMAT[key]=STYLE[style][k]();return SMAT[key]}
function wallFor(style,col){const key=style+"w"+col;if(!SMAT[key])SMAT[key]=style==="haussmann"||style==="jerusalem"?ashlar(col,{rows:style==="haussmann"?7:6,cols:style==="haussmann"?2:3,tile:style==="haussmann"?3.6:3.2}):plaster(col,{streak:style!=="modern",tile:style==="modern"?6:4});return SMAT[key]}
SMAT.xbrick=brick(0xa8553a);STYLE.greek.base=()=>ashlar(0xb8a888,{rows:2,cols:3,tile:1.6});SMAT.xtank=mat(0xd8dcdf,0.5,{metalness:0.4});const CLAY=mat(0xb6623e,0.8);
function louvre(col){const c=new THREE.Color(col);const cv=cvs(64,(g,S)=>{for(let i=0;i<8;i++){const gr=g.createLinearGradient(0,i*8,0,i*8+8);gr.addColorStop(0,"#"+c.clone().multiplyScalar(1.15).getHexString());gr.addColorStop(1,"#"+c.clone().multiplyScalar(0.7).getHexString());g.fillStyle=gr;g.fillRect(0,i*8,S,8)}});const m=mat(0xffffff,0.7,{map:ctex(cv)});m.userData.keepUV=true;return m}
const DOORM=[0x3c5a48,0x6a3b2a,0x2e3e5c,0x5a4632].map(c=>{const cv=cvs(128,(g,S)=>{const cc=new THREE.Color(c);g.fillStyle="#"+cc.getHexString();g.fillRect(0,0,S,S);g.strokeStyle="#"+cc.clone().multiplyScalar(0.6).getHexString();g.lineWidth=6;for(const [x,y,w,h] of [[14,12,40,46],[74,12,40,46],[14,70,40,46],[74,70,40,46]])g.strokeRect(x,y,w,h)});const m=mat(0xffffff,0.55,{map:ctex(cv)});m.userData.keepUV=true;m.userData.noReceive=true;return m});
const SIGNS={};
// ---- the facade builder: real openings cut through thick walls, every piece sunk into the wall (no coplanar faces) ----
const PEN=0.015; // how far attached pieces sink into the wall
const SIGNM={};
function signMat(text,bg,fg,font){const k=text+bg+fg;if(SIGNM[k])return SIGNM[k];const c=document.createElement("canvas");c.width=512;c.height=96;const g=c.getContext("2d");g.fillStyle=bg;g.fillRect(0,0,512,96);g.strokeStyle=fg;g.lineWidth=3;g.strokeRect(8,8,496,80);g.fillStyle=fg;g.font=font||"bold 46px Georgia, serif";g.textAlign="center";g.textBaseline="middle";g.fillText(text,256,52);
  const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=8;const m=mat(0xffffff,0.6,{map:t});m.userData.keepUV=true;return SIGNM[k]=m}
function zincMat(){const cv=cvs(256,(g,S)=>{for(let i=0;i<4;i++){const x=i*64;const gr=g.createLinearGradient(x,0,x+64,0);gr.addColorStop(0,"#6f7986");gr.addColorStop(0.5,"#8a94a0");gr.addColorStop(0.93,"#78828e");gr.addColorStop(0.97,"#d0d6dc");gr.addColorStop(1,"#5e6772");g.fillStyle=gr;g.fillRect(x,0,64,S)}
  const im=g.getImageData(0,0,S,S);for(let y=0;y<S;y++)for(let x=0;x<S;x++){const n=fbm(x/30,y/30,8)*0.07;const i=(y*S+x)*4;for(let k=0;k<3;k++)im.data[i+k]*=1+n}g.putImageData(im,0,0)});
  const m=mat(0xffffff,0.42,{map:ctex(cv),metalness:0.35});m.userData.tile=2;return m}
function woodPaint(col){const c=new THREE.Color(col);const cv=cvs(128,(g,S)=>{g.fillStyle="#"+c.getHexString();g.fillRect(0,0,S,S);for(let i=0;i<40;i++){g.fillStyle="rgba(0,0,0,"+rnd(0.02,0.07)+")";g.fillRect(0,Math.random()*S,S,rnd(1,3))}});const m=mat(0xffffff,0.55,{map:ctex(cv)});m.userData.tile=1;return m}
const STY={
 paris:    {gh:4.0,fh:3.05,bay:2.3,winW:1.05,winH:2.3,sill:0.3,doorW:1.4,doorH:3.1,doorArch:1,surround:0.15,band:1,cornice:"small",roof:"slate",shopP:0.6,balconette:1,gardecorps:1,shopArch:1},
 haussmann:{gh:4.4,fh:3.1,bay:2.4,winW:1.15,winH:2.35,sill:0.12,doorW:2.4,doorH:3.7,doorArch:1,surround:0.16,band:1,cornice:"big",roof:"zinc",balcony:[2,5],rust:1,hood:[1,2],gardecorps:1,shopP:0.7},
 jerusalem:{gh:3.4,fh:3.1,bay:2.7,winW:1.8,winH:1.25,sill:1.0,doorW:1.4,doorH:2.5,surround:0.1,band:1,cornice:"flat",roof:"flat",trisim:1,balconyP:0.3,stair:1,roundBalc:1},
 andalus:  {gh:3.4,fh:3.0,bay:3.0,winW:0.6,winH:0.95,sill:1.5,doorW:1.2,doorH:2.4,doorArch:1,surround:0.12,cornice:"none",roof:"gable",shutter:[0x6a4a2a,0x2f5a7a],lintel:0},
 hansa:    {gh:3.6,fh:3.0,bay:1.9,winW:0.9,winH:1.6,sill:0.9,doorW:1.2,doorH:2.6,doorArch:1,surround:0.12,band:0,cornice:"none",roof:"stepped",shopP:0.35},
 greek:    {gh:3.4,fh:2.9,bay:3.6,winW:0.45,winH:0.55,sill:2.2,doorW:1.1,doorH:2.1,surround:0.0,cornice:"none",roof:"gable",lintel:1},
 modern:   {gh:4.4,fh:3.3,bay:1.6,roof:"flat",cornice:"flat"}
};
const MOLD_SMALL=[[-PEN,0],[0.07,0],[0.09,0.04],[0.09,0.12],[0.05,0.15],[-PEN,0.15]];
const MOLD_BIG=[[-PEN,0],[0.06,0],[0.06,0.12],[0.16,0.18],[0.16,0.3],[0.42,0.4],[0.52,0.55],[0.52,0.66],[-PEN,0.66]];
const MOLD_HOOD=[[-PEN,0],[0.05,0],[0.09,0.05],[0.2,0.12],[0.2,0.2],[-PEN,0.2]];
function holeShape(hl,pad){const s=new THREE.Shape();const x0=hl.x-hl.w/2-pad,x1=hl.x+hl.w/2+pad,y0=hl.y-pad,y1=hl.y+hl.h+pad;
  if(hl.arch){const r=hl.w/2+pad;s.moveTo(x0,y0);s.lineTo(x1,y0);s.lineTo(x1,y1-r);s.absarc(hl.x,y1-r,r,0,Math.PI,false);s.lineTo(x0,y0)}else{s.moveTo(x0,y0);s.lineTo(x1,y0);s.lineTo(x1,y1);s.lineTo(x0,y1);s.lineTo(x0,y0)}return s}
function wallPanel(w,h,TH,holes,m,sb,zf){const s=new THREE.Shape();s.moveTo(-w/2,0);s.lineTo(w/2,0);s.lineTo(w/2,h);s.lineTo(-w/2,h);s.lineTo(-w/2,0);
  for(const hl of holes)s.holes.push(holeShape(hl,0));const g=new THREE.ExtrudeGeometry(s,{depth:TH,bevelEnabled:false,curveSegments:10});g.translate(0,0,zf-TH);B(g,m,0,0,0,0,0,0,1,1,1,sb)}
function pane(hl,m,z,sb,pad){const s=holeShape(hl,pad);const g=new THREE.ExtrudeGeometry(s,{depth:0.02,bevelEnabled:false,curveSegments:10});g.translate(0,0,z-0.01);B(g,m,0,0,0,0,0,0,1,1,1,sb)}
// moulding run along x
function mold(prof,len,m,x,y,z,sb){B(prism(prof,len),m,x,y,z,0,0,0,1,1,1,sb)}
function bldg(o){if(o.style==="hansa"&&ERA.key==="konigsberg")return kbHouse(o);const st=o.style||"paris",P=STY[st];const w=o.w,d=o.d||8,fl=o.floors||4,gh=P.gh,fh=P.fh,h=gh+(fl-1)*fh,TH=0.38;
  const base=new THREE.Matrix4().compose(new THREE.Vector3(o.x,0,o.z),new THREE.Quaternion().setFromEuler(new THREE.Euler(0,o.rot||0,0)),new THREE.Vector3(1,1,1));
  const W=o.col?wallFor(st,o.col):smat(st,"wall"),T=smat(st,"trim"),BS=smat(st,"base");
  const sides=o.sides===false?[0]:[0,Math.PI];const lit=o.lit||0;
  // the core of the building (its side walls show between neighbours)
  bbox(w,h,d-2*TH+0.02,W,0,h/2,0,0,base);
  const nb=Math.max(1,Math.round(w/P.bay)),bay=w/nb,mid=Math.floor(nb/2);
  for(const side of sides){const sb=new THREE.Matrix4().makeRotationY(side).premultiply(base);const zf=d/2;
    if(st==="modern"){modernFace(o,w,h,fl,gh,fh,zf,sb,side);continue}
    const holes=[];const shutC=P.shutter?P.shutter[Math.floor(Math.random()*P.shutter.length)]:0;
    for(let f=0;f<fl;f++){const y0=f===0?0:gh+(f-1)*fh;
      for(let b=0;b<nb;b++){const x=-w/2+bay*(b+0.5);
        if(f===0&&side===0&&o.door!==false&&b===mid){holes.push({x,y:0.3,w:P.doorW,h:P.doorH,arch:P.doorArch,kind:"door",f});continue}
        if(f===0&&side===0&&P.shopP&&o.shop!==false&&Math.random()<P.shopP){holes.push({x,y:0.55,w:bay-0.55,h:gh-(P.shopArch?0.95:1.45),kind:"shop",f,b,arch:P.shopArch});continue}
        if(P.stair&&side===0&&b===mid&&f>0)continue;
        if(st==="greek"&&f===0&&b!==mid&&Math.random()<0.5)continue;
        let wh=P.winH,wy=y0+P.sill;if(f===0&&st==="haussmann"){wh=gh-1.6;wy=0.9}
        if(st==="haussmann"&&f===fl-1)wh=P.winH-0.35;
        holes.push({x,y:wy,w:P.winW,h:wh,arch:(st==="haussmann"&&f===0)||(st==="jerusalem"&&o.arched&&f===0),kind:"win",f,lit:Math.random()<lit})}}
    if(P.stair&&side===0&&fl>1)holes.push({x:-w/2+bay*(mid+0.5),y:gh+0.35,w:0.75,h:(fl-1)*fh-0.8,kind:"win",f:1,strip:1});
    wallPanel(w,h,TH,holes,W,sb,zf);
    if(P.roundBalc)for(let f=1;f<fl;f++){if(Math.random()<0.4)continue;const y0=gh+(f-1)*fh;for(const sx of[-1,1]){if(Math.random()<0.5)continue;const cx=sx*(w/2-1.1);B(new THREE.CylinderGeometry(1.25,1.25,0.16,28,1,false,sx>0?0:-Math.PI/2,Math.PI/2),T,cx,y0+0.02,zf-0.1,0,0,0,1,1,1,sb);B(new THREE.TorusGeometry(1.22,0.025,6,24,Math.PI/2),IRON,cx,y0+1.0,zf-0.1,sx>0?0:Math.PI/2,Math.PI/2,0,1,1,1,sb);for(let k=0;k<=6;k++){const a=k/6*Math.PI/2+(sx>0?0:Math.PI/2);B(new THREE.CylinderGeometry(0.018,0.018,0.98,5),IRON,cx+Math.cos(a)*1.22,y0+0.55,zf-0.1+Math.sin(a)*1.22,0,0,0,1,1,1,sb)}}}
    // horizontal mouldings between floors
    if(P.band)for(let f=1;f<fl;f++){const y=gh+(f-1)*fh-0.08;if(!(P.balcony&&P.balcony.includes(f)))mold(MOLD_SMALL,w,T,0,y,zf,sb)}
    // rusticated ground floor (Haussmann): stone courses with deep joints, split around openings
    if(P.rust){for(let y=0.05;y<gh-0.3;y+=0.5){const segs=freeSegs(-w/2,w/2,y,y+0.44,holes.filter(hl=>hl.f===0),0.22);for(const [a,b2] of segs)if(b2-a>0.12)bbox(b2-a,0.44,0.06,BS,(a+b2)/2,y+0.22,zf+0.03-PEN,0,sb)}}
    for(const hl of holes)fillHole(hl,st,P,sb,zf,TH,shutC,T,BS);
    // continuous balconies on consoles
    if(P.balcony)for(const f of P.balcony){if(f>=fl)continue;const y0=gh+(f-1)*fh;bbox(w-0.12,0.16,0.82,BS,0,y0+0.03,zf+0.41-PEN,0,sb);mold([[0,0],[0.06,0],[0.06,0.06],[0,0.1]],w-0.12,BS,0,y0-0.05,zf+0.8-PEN,sb);
      for(let k=0;k<=nb;k++){const cx=-w/2+0.3+k*(w-0.6)/nb;B(prism([[-PEN,0],[0.78,0],[0.7,-0.14],[0.3,-0.22],[0.1,-0.5],[-PEN,-0.55]],0.22),BS,cx,y0-0.05,zf,0,0,0,1,1,1,sb)}
      B(new THREE.PlaneGeometry(w-0.2,1.0),RAIL,0,y0+0.61,zf+0.8,0,0,0,1,1,1,sb);bbox(w-0.12,0.05,0.07,IRON,0,y0+1.12,zf+0.8,0,sb)}
    // the cornice
    if(P.cornice==="big"){mold(MOLD_BIG,w+0.02,T,0,h-0.05,zf,sb);for(let x=-w/2+0.3;x<w/2-0.2;x+=0.55)bbox(0.12,0.12,0.3,T,x,h+0.29,zf+0.15,0,sb)}
    else if(P.cornice==="small")mold([[-PEN,0],[0.12,0],[0.18,0.08],[0.3,0.16],[0.3,0.3],[-PEN,0.3]],w+0.02,T,0,h-0.05,zf,sb);
    else if(P.cornice==="flat")bbox(w+0.04,0.35,0.5,T,0,h+0.12,zf-0.1,0,sb)}
  // the back of a terrace is plain, but people live behind it: simple windows, a back door
  if(o.sides===false&&st!=="modern"&&st!=="greek"&&!o.blind){const sb=new THREE.Matrix4().makeRotationY(Math.PI).premultiply(base),zb=d/2-TH+0.01,bn=Math.max(1,Math.round(w/2.3)),bb=w/bn;for(let f=0;f<fl;f++){const y0=f===0?0:gh+(f-1)*fh;for(let b=0;b<bn;b++){const x=-w/2+bb*(b+.5);if(f===0&&b===0){bbox(1.15,2.3,.1,T,x,1.15,zb,0,sb);bbox(.9,2.15,.12,smat("x","wood"),x,1.08,zb+.02,0,sb);continue}const wh=Math.min(P.winH,1.5),yy=y0+P.sill+wh/2;bbox(P.winW+.24,wh+.24,.08,T,x,yy,zb,0,sb);bbox(P.winW,wh,.1,GLASS,x,yy,zb+.02,0,sb);bbox(.06,wh,.12,T,x,yy,zb+.02,0,sb);bbox(P.winW,.06,.12,T,x,yy+wh*.12,zb+.02,0,sb)}}}
  // corner pilasters / quoins where neighbours meet
  if(st==="jerusalem")for(const sx of[-1,1])for(let y=0.2;y<h-0.4;y+=0.62){const big=Math.round(y/0.62)%2===0;bbox(big?0.62:0.4,0.56,0.08,smat(st,"base"),sx*(w/2-(big?0.31:0.2)),y+0.28,d/2+0.04-PEN,0,base)}
  roofOf(st,P,o,w,d,h,fl,base,nb,bay,sides);
  colliders.circ.push([o.x,o.z,Math.max(w,d)*0.5]);return h}
function freeSegs(x0,x1,y0,y1,holes,pad){let segs=[[x0,x1]];for(const hl of holes){if(hl.y-pad>y1||hl.y+hl.h+pad<y0)continue;const a=hl.x-hl.w/2-pad,b=hl.x+hl.w/2+pad;const n=[];for(const [s,e] of segs){if(b<=s||a>=e){n.push([s,e]);continue}if(a>s)n.push([s,a]);if(b<e)n.push([b,e])}segs=n}return segs}
function fillHole(hl,st,P,sb,zf,TH,shutC,T,BS){const hw=hl.w,hh=hl.h,hx=hl.x,hy=hl.y;const rect=hl.arch?hh-hw/2:hh;
  if(hl.kind==="door"){const dm=DOORM[Math.floor(Math.random()*4)];const zr=zf-TH*0.6;
    bbox(hw+0.04,rect+0.02,0.1,dm,hx,hy+rect/2,zr,0,sb);bbox(0.06,rect,0.12,smat("x","wood"),hx,hy+rect/2,zr+0.02,0,sb);
    if(hl.arch){pane({x:hx,y:hy+rect-0.02,w:hw,h:hw/2+0.02,arch:1},GLASS,zr,sb,0.02);for(let k=1;k<4;k++){const a=k/4*Math.PI;B(new THREE.BoxGeometry(0.04,hw/2,0.04),IRON,hx+Math.cos(a)*hw/4,hy+rect+Math.sin(a)*hw/4,zr+0.03,0,0,a-Math.PI/2,1,1,1,sb)}
      B(new THREE.TorusGeometry(hw/2+0.12,0.12,6,20,Math.PI),T,hx,hy+rect,zf+0.04,0,0,0,1,1,1,sb);bbox(0.3,0.42,0.16,T,hx,hy+hh+0.12,zf+0.06,0,sb)}
    else{bbox(hw+0.5,0.24,0.16,T,hx,hy+hh+0.14,zf+0.06,0,sb)}
    for(const sx of[-1,1])bbox(0.22,rect+0.02,0.14,T,hx+sx*(hw/2+0.11+0.012),hy+rect/2,zf+0.055,0,sb);
    bbox(hw+0.9,0.15,0.7,BS,hx,0.075,zf+0.35-PEN,0,sb);bbox(hw+0.5,0.14,0.4,BS,hx,0.215,zf+0.2-PEN,0,sb);return}
  if(hl.kind==="shop"&&hl.arch){const zr=zf-0.16;const wm=smat("x","wood");pane(hl,GLASS,zr-0.03,sb,0.02);const rect=hh-hw/2;bbox(hw+0.03,0.16,0.14,wm,hx,hy+rect*0.72,zr,0,sb);for(let k=0;k<=3;k++)bbox(0.08,rect,0.12,wm,hx-hw/2+0.04+k*(hw-0.08)/3,hy+rect/2,zr,0,sb);bbox(hw+0.03,0.1,0.12,wm,hx,hy+0.05,zr,0,sb);
    B(new THREE.TorusGeometry(hw/2+0.1,0.1,6,20,Math.PI),T,hx,hy+rect,zf+0.03,0,0,0,1,1,1,sb);bbox(0.28,0.4,0.16,T,hx,hy+hh+0.1,zf+0.06,0,sb);for(const sx of[-1,1])bbox(0.2,rect,0.12,T,hx+sx*(hw/2+0.1+0.012),hy+rect/2,zf+0.045,0,sb);
    const names=ERA.key==="konigsberg"?["BUCHHANDLUNG","BÄCKEREI","APOTHEKE","TUCHE","HUTMACHER","WEINHANDEL","KOLONIALWAREN","UHRMACHER"]:["LIBRAIRIE","IMPRIMEUR","PERRUQUIER","ÉPICERIE","CHAPELIER","DRAPIER","CAFÉ","BOULANGER"];bbox(hw+0.2,0.42,0.06,signMat(names[Math.floor(Math.random()*names.length)],"#2c2a26","#e2c27a"),hx,hy+hh+0.48,zf+0.03,0,sb);return}
  if(hl.kind==="shop"){const cols=st==="paris"?[0x2f4f3f,0x6a2a2a,0x2a3a5a,0x5a4632]:[0x1f2f2a,0x4a1a22,0x1a2440,0x2a2a2a];const c=cols[(hl.b||0)%4];const wm=SMAT["wp"+c]||(SMAT["wp"+c]=woodPaint(c));const zr=zf-0.14;
    bbox(hw+0.04,hh+0.04,0.03,GLASS,hx,hy+hh/2,zr-0.03,0,sb);bbox(hw+0.03,0.12,0.12,wm,hx,hy+0.06,zr,0,sb);bbox(hw+0.03,0.12,0.12,wm,hx,hy+hh-0.06,zr,0,sb);for(let k=0;k<=3;k++)bbox(0.09,hh,0.12,wm,hx-hw/2+0.03+k*(hw-0.06)/3,hy+hh/2,zr,0,sb);
    bbox(hw+0.03,0.06,0.1,wm,hx,hy+hh*0.72,zr,0,sb);
    // projecting wooden shopfront (devanture) with a painted sign
    const names=ERA.key==="konigsberg"?["BUCHHANDLUNG","BÄCKEREI","APOTHEKE","TUCHE","HUTMACHER","WEINHANDEL","KOLONIALWAREN","UHRMACHER"]:st==="paris"?["LIBRAIRIE","IMPRIMEUR","PERRUQUIER","ÉPICERIE","CHAPELIER","DRAPIER"]:["BOULANGERIE","PHARMACIE","TABAC","LIBRAIRIE","MERCERIE","BOUCHERIE","HORLOGERIE"];
    const nm=names[Math.floor(Math.random()*names.length)];bbox(hw+0.5,0.62,0.14,signMat(nm,"#"+new THREE.Color(c).getHexString(),"#e9d9a8"),hx,hy+hh+0.42,zf+0.07-PEN,0,sb);
    mold([[-PEN,0],[0.18,0],[0.22,0.06],[0.22,0.12],[-PEN,0.12]],hw+0.6,wm,hx,hy+hh+0.73,zf,sb);
    for(const sx of[-1,1]){bbox(0.24,hh+0.5,0.16,wm,hx+sx*(hw/2+0.12+0.012),hy+hh/2-0.25,zf+0.08-PEN,0,sb)}
    bbox(hw+0.5,0.5,0.1,wm,hx,0.25,zf+0.05-PEN,0,sb);
    if(st==="haussmann"&&Math.random()<0.6){const aw=new THREE.PlaneGeometry(hw+0.3,1.5);B(aw,SMAT["aw"+(hl.b%3)]||(SMAT["aw"+(hl.b%3)]=awningMat(["#7a1f1f","#1f4a35","#2a3a6a"][hl.b%3])),hx,hy+hh+0.2,zf+0.62,0,-1.0,0,1,1,1,sb)}
    return}
  // windows: recessed glass with real joinery, a surround, a sill, shutters or railings
  const zr=zf-TH*0.55;const g=hl.lit?GLASS_LIT:GLASS;const fm=st==="jerusalem"?SMAT.xsteel:smat("x","frame");
  if(hl.arch)pane(hl,g,zr-0.03,sb,0.02);else bbox(hw+0.04,hh+0.04,0.02,g,hx,hy+hh/2,zr-0.03,0,sb);
  const fw=st==="jerusalem"?0.05:0.07;
  for(const sx of[-1,1])bbox(fw,rect+2*PEN,0.09,fm,hx+sx*(hw/2-fw/2+PEN),hy+rect/2,zr,0,sb);
  bbox(hw+2*PEN,fw,0.09,fm,hx,hy+fw/2-PEN,zr,0,sb);if(!hl.arch)bbox(hw+2*PEN,fw,0.09,fm,hx,hy+hh-fw/2+PEN,zr,0,sb);
  bbox(0.05,rect,0.07,fm,hx,hy+rect/2,zr+0.01,0,sb);
  const nT=st==="jerusalem"?1:(hh>2?3:2);for(let k=1;k<=nT;k++)bbox(hw,0.03,0.05,fm,hx,hy+rect*k/(nT+1),zr+0.01,0,sb);
  if(hl.arch){B(new THREE.TorusGeometry(hw/2-fw/2,fw/2,6,16,Math.PI),fm,hx,hy+rect,zr,0,0,0,1,1,1,sb)}
  // trisim (Jerusalem): a half-lowered slatted metal shutter inside the opening
  if(P.trisim&&Math.random()<0.7){const dn=rnd(0.2,0.6)*hh;bbox(hw+2*PEN,dn,0.04,SMAT["sh0x5f7f96"]||(SMAT["sh0x5f7f96"]=louvre(0x5f7f96)),hx,hy+hh-dn/2,zf-0.08,0,sb)}
  // surround
  const sw=P.surround;if(sw){if(hl.arch){B(new THREE.TorusGeometry(hw/2+sw/2+0.012,sw/2,6,18,Math.PI),T,hx,hy+rect,zf+0.02,0,0,0,1,1,1,sb);bbox(sw*1.6,sw*2.4,0.14,T,hx,hy+hh+sw*0.9,zf+0.05,0,sb)}
    else bbox(hw+2*sw+0.024,sw,0.1,T,hx,hy+hh+sw/2+0.012,zf+0.035,0,sb);
    for(const sx of[-1,1])bbox(sw,rect+(hl.arch?0:sw)+0.012,0.1,T,hx+sx*(hw/2+sw/2+0.012),hy+(rect+(hl.arch?0:sw))/2,zf+0.035,0,sb)}
  if(P.lintel){bbox(hw+0.5,0.16,0.22,smat("x","wood"),hx,hy+hh+0.08,zf+0.07,0,sb)}
  // sill
  if(P.sill>0.3||st==="paris")bbox(hw+0.44,0.09,0.32,BS,hx,hy-0.05,zf+0.14,0,sb);
  // Haussmann window hoods on consoles
  if(P.hood&&P.hood.includes(hl.f)&&!hl.arch){mold(MOLD_HOOD,hw+0.75,T,hx,hy+hh+sw+0.03,zf,sb);for(const sx of[-1,1])bbox(0.14,0.42,0.2,T,hx+sx*(hw/2+sw+0.12),hy+hh+sw-0.15,zf+0.08,0,sb)}
  // railings across French windows / balconettes
  if(P.gardecorps&&hl.f>0&&!(P.balcony&&P.balcony.includes(hl.f))){B(new THREE.PlaneGeometry(hw+0.12,0.9),RAIL,hx,hy+0.5,zf+0.06,0,0,0,1,1,1,sb);bbox(hw+0.16,0.04,0.06,IRON,hx,hy+0.96,zf+0.06,0,sb)}
  if(P.balconette&&hl.f===1){bbox(hw+0.5,0.1,0.5,BS,hx,hy-0.02,zf+0.25-PEN,0,sb);for(const sx of[-1,1])B(prism([[-PEN,0],[0.45,0],[0.08,-0.35],[-PEN,-0.35]],0.12),BS,hx+sx*(hw/2+0.15),hy-0.07,zf,0,0,0,1,1,1,sb);
    B(new THREE.PlaneGeometry(hw+0.48,0.9),RAIL,hx,hy+0.48,zf+0.49,0,0,0,1,1,1,sb);bbox(hw+0.5,0.04,0.05,IRON,hx,hy+0.94,zf+0.49,0,sb)}
  if(st==="jerusalem"&&hl.f>0&&Math.random()<STY.jerusalem.balconyP){bbox(hw+1.0,0.16,1.1,T,hx,hy-0.1,zf+0.55-PEN,0,sb);for(const sx of[-1,1])bbox(0.04,0.95,1.1,IRON,hx+sx*(hw/2+0.48),hy+0.45,zf+0.56,0,sb);bbox(hw+1.0,0.95,0.03,IRON,hx,hy+0.45,zf+1.08,0,sb)}
  // shutters folded back against the wall
  if(P.shutter){const sm=SMAT["sh"+shutC]||(SMAT["sh"+shutC]=louvre(shutC));const lw=hw/2-0.02;for(const sx of[-1,1])bbox(lw,rect+0.06,0.045,sm,hx+sx*(hw/2+(sw||0)+0.03+lw/2),hy+rect/2,zf+0.022-PEN,0,sb)}}
function awningMat(c){const cv=cvs(64,(g,S)=>{for(let i=0;i<8;i++){g.fillStyle=i%2?c:"#efe6d2";g.fillRect(i*S/8,0,S/8,S)}});const t=ctex(cv,[3,1]);const m=mat(0xffffff,0.9,{map:t,side:THREE.DoubleSide});m.userData.keepUV=true;return m}
// glass curtain-wall facade for the modern city
function modernFace(o,w,h,fl,gh,fh,zf,sb,side){const T=smat("modern","trim"),Wm=o.col?wallFor("modern",o.col):smat("modern","wall");const lit=o.lit||0;
  // ground floor: tall shop glazing with a canopy
  bbox(w-0.6,gh-0.8,0.04,GLASS,0,(gh-0.8)/2+0.2,zf+0.03,0,sb);for(let x=-w/2+0.3;x<=w/2-0.3+0.01;x+=(w-0.6)/4)bbox(0.1,gh-0.8,0.14,T,x,(gh-0.8)/2+0.2,zf+0.06-PEN,0,sb);
  bbox(w-0.2,0.2,1.4,T,0,gh-0.4,zf+0.7-PEN,0,sb);if(side===0)bbox(Math.min(5,w*0.5),0.5,0.1,signMat(["CAFÉ","BIKES","BOOKS","MARKET","PHARMACY","BAKERY"][Math.floor(Math.random()*6)],"#20262c","#f2f2f2","bold 52px Helvetica, Arial, sans-serif"),0,gh-0.05,zf+1.4,0,sb);
  const bandy=o.col&&Math.random()<0.5;
  for(let f=1;f<fl;f++){const y0=gh+(f-1)*fh;
    if(bandy){bbox(w+0.02,0.9,0.18,Wm,0,y0+0.45,zf+0.09-PEN,0,sb);}else bbox(w+0.02,0.35,0.18,T,0,y0+0.17,zf+0.09-PEN,0,sb);
    const gy0=y0+(bandy?0.9:0.35),gh2=fh-(bandy?0.9:0.35);const n=Math.max(2,Math.round(w/1.6));
    for(let k=0;k<n;k++){const x=-w/2+(k+0.5)*w/n;bbox(w/n-0.02,gh2,0.03,Math.random()<lit?GLASS_LIT:GLASS,x,gy0+gh2/2,zf+0.03,0,sb)}
    for(let k=0;k<=n;k++)bbox(0.07,gh2,0.16,T,-w/2+k*w/n,gy0+gh2/2,zf+0.08-PEN,0,sb);
    if(Math.random()<0.25){bbox(w*0.5,0.15,1.3,T,rnd(-w/4,w/4),y0+0.05,zf+0.65,0,sb)}}
  bbox(w+0.04,0.8,0.25,T,0,h+0.3,zf+0.1-PEN,0,sb)}
function roofOf(st,P,o,w,d,h,fl,base,nb,bay,sides){
  if(P.roof==="zinc"||P.roof==="slate"){const R=P.roof==="zinc"?(SMAT.zinc||(SMAT.zinc=zincMat())):smat(st,"roofM");const rb=h+(P.cornice==="big"?0.55:0.22);
    bbox(w-0.03,rb-h+0.06,d-0.1,smat(st,"wall"),0,(h+rb+0.06)/2,0,0,base);
    const lo=P.roof==="zinc"?3.0:2.6,hi=P.roof==="zinc"?3.8:4.4,inset=P.roof==="zinc"?0.95:1.1;
    B(prism([[-d/2+0.05,0],[-d/2+inset,lo],[-d/2+inset+1.6,hi],[d/2-inset-1.6,hi],[d/2-inset,lo],[d/2-0.05,0]],w),R,0,rb,0,0,0,0,1,1,1,base);
    if(P.roof==="zinc")for(let x=-w/2+0.5;x<w/2;x+=0.5)B(new THREE.BoxGeometry(0.03,Math.hypot(lo,inset-0.05)+0.02,0.04),R,x,rb+lo/2,d/2-0.05-(inset-0.05)/2+0.02,0,Math.atan2(inset-0.05,lo),0,1,1,1,base);
    B(new THREE.CylinderGeometry(0.09,0.09,w,8,1,true,0,Math.PI),IRON,0,rb+0.02,d/2+0.02,0,0,Math.PI/2,1,1,1,base);
    // dormers
    for(const side of sides){const sb=new THREE.Matrix4().makeRotationY(side).premultiply(base);for(let b=0;b<nb;b++){const x=-w/2+bay*(b+0.5);const dz=d/2-0.4;const T=smat(st,"trim");
      bbox(1.35,2.0,1.6,T,x,rb+1.15,dz-0.8,0,sb);bbox(0.8,1.25,0.02,Math.random()<(o.lit||0)?GLASS_LIT:GLASS,x,rb+1.05,dz-0.05,0,sb);
      for(const sx of[-1,1])bbox(0.12,1.3,0.12,T,x+sx*0.46,rb+1.05,dz+0.02,0,sb);bbox(1.04,0.12,0.12,T,x,rb+1.74,dz+0.02,0,sb);bbox(1.1,0.1,0.25,T,x,rb+0.38,dz+0.06,0,sb);
      bbox(0.05,1.25,0.04,smat("x","frame"),x,rb+1.05,dz-0.02,0,sb);bbox(0.8,0.04,0.04,smat("x","frame"),x,rb+1.25,dz-0.02,0,sb);
      if(b%2===0||P.roof==="slate")B(prism([[-0.82,0],[0,0.62],[0.82,0],[0.82,-0.06],[0,0.52],[-0.82,-0.06]],1.9),R,x,rb+2.15,dz-0.75,Math.PI/2,0,0,1,1,1,sb);
      else B(new THREE.CylinderGeometry(0.78,0.78,1.9,14,1,false,-Math.PI/2,Math.PI),R,x,rb+2.12,dz-0.75,0,Math.PI/2,0,1,1,1,sb)}}
    // chimney stacks on the party walls
    for(const sx of[-1,1]){const cx=sx*(w/2-0.5);bbox(0.95,2.6,2.6,smat("x","brick"),cx,rb+hi+0.6,0,0,base);bbox(1.1,0.14,2.8,smat(st,"trim"),cx,rb+hi+1.95,0,0,base);for(let k=0;k<4;k++)B(lathe([[0.12,0],[0.14,0.05],[0.1,0.4],[0.13,0.5],[0.0,0.5]],8),CLAY,cx,rb+hi+2.0,-0.9+k*0.6,0,0,0,1,1,1,base)}}
  else if(P.roof==="stepped"){const R=smat(st,"roofM"),W=smat(st,"wall"),T=smat(st,"trim");const rh=w*0.85;
    B(prism([[-w/2-0.15,-0.12],[0,rh],[w/2+0.15,-0.12],[w/2+0.15,-0.3],[0,rh-0.18],[-w/2-0.15,-0.3]],d-0.4),R,0,h,0,Math.PI/2,0,0,1,1,1,base);
    for(const side of sides){const sb=new THREE.Matrix4().makeRotationY(side).premultiply(base);const n=5;for(let k=0;k<n;k++){const ww=w*(1-k/n),hh=rh/n;bbox(ww,hh+0.05,0.45,W,0,h+k*hh+hh/2,d/2-0.2,0,sb);bbox(ww+0.12,0.1,0.55,T,0,h+(k+1)*hh,d/2-0.2,0,sb)}
      bbox(0.6,0.9,0.05,GLASS,0,h+rh*0.35,d/2+0.035,0,sb);bbox(0.7,0.08,0.12,T,0,h+rh*0.35-0.5,d/2+0.06,0,sb);B(new THREE.CylinderGeometry(0.06,0.06,0.9,6),IRON,0,h+rh+0.45,d/2-0.2,0,0,0,1,1,1,sb)}
    bbox(0.7,1.6,0.7,smat("x","brick"),w/2-0.6,h+rh*0.6,-d/4,0,base)}
  else if(P.roof==="gable"){const R=smat(st,"roofM");B(prism([[-d/2-0.55,-0.12],[0,1.85],[d/2+0.55,-0.12],[d/2+0.55,-0.3],[0,1.67],[-d/2-0.55,-0.3]],w+0.6),R,0,h+0.05,0,0,0,0,1,1,1,base);
    B(prism([[-d/2+0.01,0],[0,1.7],[d/2-0.01,0]],w-0.02),smat(st,"wall"),0,h,0,0,0,0,1,1,1,base);
    B(new THREE.CylinderGeometry(0.13,0.13,w+0.7,10),CLAY,0,h+1.9,0,0,0,Math.PI/2,1,1,1,base);
    for(const side of sides){const sb=new THREE.Matrix4().makeRotationY(side).premultiply(base);for(let x=-w/2;x<=w/2;x+=0.5)bbox(0.09,0.1,0.6,smat("x","wood"),x,h-0.07,d/2+0.28,0,sb);for(let x=-w/2-0.25;x<=w/2+0.25;x+=0.34)bbox(0.16,0.2,0.04,CLAY,x,h-0.1,d/2+0.56,0,sb)}}
  else{// flat roof with a parapet
    const T=smat(st,"trim");for(const sz of[-1,1])bbox(w,0.8,0.25,T,0,h+0.55,sz*(d/2-0.12),0,base);for(const sx of[-1,1])bbox(0.25,0.8,d-0.5,T,sx*(w/2-0.12),h+0.55,0,0,base);
    bbox(w-0.4,0.1,d-0.4,smat(st,"base"),0,h+0.2,0,0,base);
    if(st==="jerusalem"){for(let k=0;k<1+Math.floor(Math.random()*2);k++){const tx=rnd(-w/3,w/3),tz=rnd(-1.2,1.2);B(new THREE.CylinderGeometry(0.45,0.45,1.5,14),SMAT.xtank,tx,h+1.25,tz,0,0,Math.PI/2,1,1,1,base);for(const sx of[-0.6,0.6])bbox(0.06,0.8,0.8,IRON,tx+sx,h+0.6,tz,0,base);
        B(new THREE.BoxGeometry(1.0,0.05,1.7),SMAT.xsolar,tx+1.4,h+0.9,tz,0,-0.6,0,1,1,1,base)}
      if(Math.random()<0.6){B(new THREE.CylinderGeometry(0.02,0.02,2.5,5),IRON,rnd(-w/3,w/3),h+1.5,rnd(-1,1),0,0,0,1,1,1,base)}}
    if(st==="modern"){bbox(w*0.35,2.4,d*0.35,T,rnd(-w/5,w/5),h+1.4,0,0,base);for(let k=0;k<3;k++)bbox(1.2,1.0,1.0,SMAT.xtank,rnd(-w/3,w/3),h+0.7,rnd(-d/4,d/4),0,base)}}}
SMAT.xwood=woodPaint(0x6a4a30);SMAT.xframe=woodPaint(0xefe8da);SMAT.xsteel=mat(0x3c4a40,0.5,{metalness:0.4});SMAT.xsolar=mat(0x1c2a44,0.15,{metalness:0.5});

// ---- organic trees ----
const LEAFM={};function leafMat(col){if(LEAFM[col])return LEAFM[col];const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:0.85,metalness:0,envMapIntensity:0.4});if(0)m.normalMap=noiseN();m.normalScale=new THREE.Vector2(1.4,1.4);m.userData.col=col;return LEAFM[col]=m}
const BLOBS=[];const LEAFC={};function leafCore(col){if(LEAFC[col])return LEAFC[col];const m=leafMat(col).clone();m.color.setScalar(0.42);m.normalMap=null;return LEAFC[col]=m}
function blobGeo(seed,col){const g=new THREE.IcosahedronGeometry(1,3);const p=g.attributes.position;const c=new Float32Array(p.count*3);const base=new THREE.Color(col);const v=new THREE.Vector3();
  for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const n=fbm(v.x*1.6+seed,v.y*1.6,v.z*1.6)*0.28+vnoise(v.x*5+seed,v.y*5,v.z*5)*0.07;v.multiplyScalar(1+n);if(v.y<-0.3)v.y=-0.3+(v.y+0.3)*0.45;p.setXYZ(i,v.x,v.y,v.z);
    const shade=0.55+0.45*Math.min(1,Math.max(0,(v.y+0.4)/1.3))+n*0.6;const cc=base.clone().multiplyScalar(shade).offsetHSL(rnd(-0.01,0.01),0,0);c[i*3]=cc.r;c[i*3+1]=cc.g;c[i*3+2]=cc.b}
  g.setAttribute("color",new THREE.BufferAttribute(c,3));g.computeVertexNormals();return g}
const TREES=[];let BARK=null;
function barkMat(){if(BARK)return BARK;const cv=cvs(128,(g,S)=>{g.fillStyle="#6b5038";g.fillRect(0,0,S,S);for(let i=0;i<60;i++){g.fillStyle=["#5a4230","#7a5c40","#4c3826"][i%3];g.fillRect(Math.random()*S,0,rnd(2,6),S)}});BARK=mat(0xffffff,0.95,{map:ctex(cv)});BARK.normalScale=new THREE.Vector2(1.5,1.5);BARK.userData.tile=0.8;return BARK}
// with full graphics: trees with boughs and leaves (blender/ptree.py), set out together when the town is finished
// houses may stand wall to wall but never inside each other: every one that is set down is remembered with its footprint
window.HSF={L:[],hit(x,z,r,w,d){const ax=r=>[[Math.cos(r),-Math.sin(r)],[Math.sin(r),Math.cos(r)]],A=ax(r);let worst=0;for(const o of this.L){if(Math.abs(o.x-x)>13||Math.abs(o.z-z)>13)continue;const B=ax(o.r);let m=9;for(const q of[...A,...B]){const p=(X,w,d)=>w/2*Math.abs(X[0][0]*q[0]+X[0][1]*q[1])+d/2*Math.abs(X[1][0]*q[0]+X[1][1]*q[1]);m=Math.min(m,p(A,w,d)+p(B,o.w,o.d)-Math.abs((o.x-x)*q[0]+(o.z-z)*q[1]));if(m<=0)break}if(m>worst)worst=m}return worst},
 put(x,z,r,w,d,slack){if(this.hit(x,z,r,w,d)>(slack||.1))return false;this.L.push({x,z,r,w,d});return true}};
const TRQ={},STATQ=[];function statSet(...a){STATQ.push(a)}// statues wait here until the figures can move (_anim.js)
function trPro(k,x,z,s,y,r){(TRQ[k]=TRQ[k]||[]).push([x,y||0,z,Math.random()*6.28,s*(.94+Math.random()*.12),s*(.92+Math.random()*.16),s*(.94+Math.random()*.12)]);if(r)colliders.circ.push([x,z,r]);return{position:{x,y:0,z,set(){}},scale:{setScalar(){}},rotation:{},traverse(){},userData:{}}}
function trFlush(){/* small round things (curls and beards of the statues) do not need 1300 triangles each */if(PRO){const v=new THREE.Vector3(),G=new THREE.SphereGeometry(1,14,10);scene.updateMatrixWorld(true);scene.traverse(o=>{const g=o.isMesh&&!o.isInstancedMesh&&o.geometry,q=g&&g.type==="SphereGeometry"&&g.parameters;if(q&&q.radius===1&&q.widthSegments>=24&&(q.phiLength===undefined||q.phiLength>6.2)&&(q.thetaLength===undefined||q.thetaLength>3.1)){o.getWorldScale(v);if(Math.max(v.x,v.y,v.z)<.17)o.geometry=G}})}if(typeof khFlush==="function")khFlush();for(const k in TRQ){const L=TRQ[k];delete TRQ[k];instGLB("m/tr_"+k+".glb",L)}}
function organicTree(x,z,s,opt){opt=opt||{};if(PRO&&!LITE)return trPro(ERA.key==="athens"?"plane":"broad",x,z,s*1.06,0,.45*s);const col=opt.col||ERA.leaf||0x5f9e45;const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);g.rotation.y=Math.random()*6.28;scene.add(g);
  const bm=barkMat();const t=new THREE.Mesh(lathe([[0.34,0],[0.24,0.3],[0.2,1.2],[0.17,2.2],[0.05,2.6]],10),bm);t.castShadow=true;t.receiveShadow=true;g.add(t);
  for(let k=0;k<3;k++){const a=k/3*6.28+rnd(-.3,.3);const br=new THREE.Mesh(new THREE.CylinderGeometry(0.05,0.1,1.3,6),bm);br.position.set(Math.cos(a)*0.35,2.0,Math.sin(a)*0.35);br.rotation.set(Math.sin(a)*0.7,0,-Math.cos(a)*0.7);br.castShadow=true;g.add(br)}
  const lm=leafMat(col);const key=col;if(!BLOBS[key])BLOBS[key]=[0,1,2,3].map(i=>blobGeo(i*13.7,col));
  const crown=new THREE.Group();crown.position.y=2.2;g.add(crown);
  const parts=[[0,0.9,0,1.45],[0.9,0.5,0.3,1.0],[-0.8,0.6,-0.4,1.05],[0.2,0.5,-0.95,0.95],[-0.3,0.45,0.9,0.95],[0.1,1.75,0.1,0.95]];
  const core=leafCore(col);for(const [px,py,pz,r0] of parts){const r=r0*0.56;const b=new THREE.Mesh(BLOBS[key][Math.floor(Math.random()*4)],core);b.position.set(px*rnd(.85,1.15),py,pz*rnd(.85,1.15));b.scale.setScalar(r*rnd(0.85,1.1));b.rotation.set(rnd(0,6),rnd(0,6),rnd(0,6));b.castShadow=true;b.receiveShadow=true;crown.add(b)}
  crown.scale.setScalar(0.82);LEAFQ.push({x,y:(2.2+0.95)*s,z,r:1.95*s,sy:0.82,sz:s,n:Math.round(760*s),col:new THREE.Color(col).multiplyScalar(1.15)});
  TREES.push({c:crown,ph:Math.random()*6});colliders.circ.push([x,z,0.45*s]);return g}
function organicCypress(x,z,h){if(PRO&&!LITE)return trPro("cypress",x,z,h/6.1,0,.5);const col=0x3f6b3a;const lm=leafMat(col);if(!BLOBS["c"])BLOBS["c"]=[0,1].map(i=>blobGeo(i*7.1+40,col));
  const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);const t=new THREE.Mesh(new THREE.CylinderGeometry(0.1,0.16,0.8,6),barkMat());t.position.y=0.4;g.add(t);
  const crown=new THREE.Group();g.add(crown);const n=Math.max(3,Math.round(h/1.3));for(let k=0;k<n;k++){const f=k/(n-1);const r=0.95*(1-f*0.75);const b=new THREE.Mesh(BLOBS["c"][k%2],lm);b.position.y=0.9+f*(h-1.4);b.scale.set(r,r*1.25,r);b.rotation.y=k;b.castShadow=true;crown.add(b)}
  crown.scale.set(0.8,1,0.8);LEAFQ.push({x,y:h/2+0.4,z,r:0.95,sy:(h-1)/2/0.95,sz:0.75,n:Math.round(h*95),col:0x46703e});
  TREES.push({c:crown,ph:Math.random()*6,stiff:1});colliders.circ.push([x,z,0.7])}
function bareTree(x,z,s){const bm=barkMat();const base=new THREE.Matrix4().compose(new THREE.Vector3(x,0,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(0,Math.random()*6,0)),new THREE.Vector3(s,s,s));
  function branch(m,len,r,depth){const g=new THREE.CylinderGeometry(r*0.65,r,len,6);g.translate(0,len/2,0);g.applyMatrix4(m);B(g,bm,0,0,0,0,0,0,1,1,1,base);
    if(depth===0)return;const top=new THREE.Matrix4().makeTranslation(0,len,0).premultiply(m);const n=depth>1?3:2;
    for(let i=0;i<n;i++){const a=i/n*6.28+rnd(-.4,.4);const rot=new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(Math.sin(a)*rnd(0.4,0.75),0,Math.cos(a)*rnd(0.4,0.75)));branch(rot.premultiply(top),len*rnd(0.6,0.75),r*0.6,depth-1)}}
  branch(new THREE.Matrix4(),2.4,0.26,4);colliders.circ.push([x,z,0.4*s])}
// classic street lamp
const LAMPGLOW=new THREE.MeshStandardMaterial({color:0xfff0c8,emissive:0xffc070,emissiveIntensity:2.2,roughness:0.3});
const LAMPS=[];
// a street lantern: a cast post, a ladder bar, a frame of thin iron round four panes of glass, a roof with a vent, an oil burner inside
const BRASSM=()=>BRASSM.m||(BRASSM.m=new THREE.MeshStandardMaterial({color:0x9a7434,roughness:.42,metalness:.6}));
function lampGeo(){if(lampGeo.g)return lampGeo.g;const cat=L=>{const P=[],N=[],U=[];for(let g of L){g=g.index?g.toNonIndexed():g;const p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv;for(let i=0;i<p.count;i++){P.push(p.getX(i),p.getY(i),p.getZ(i));N.push(n.getX(i),n.getY(i),n.getZ(i));U.push(u?u.getX(i):0,u?u.getY(i):0)}}const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(P,3));g.setAttribute("normal",new THREE.Float32BufferAttribute(N,3));g.setAttribute("uv",new THREE.Float32BufferAttribute(U,2));return g},
  bar=(a,b,r,k)=>{const A=new THREE.Vector3(...a),d=new THREE.Vector3(...b).sub(A),l=d.length(),g=new THREE.CylinderGeometry(r,r,l,k||6);g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize()));g.translate(A.x+d.x*l/2,A.y+d.y*l/2,A.z+d.z*l/2);return g},cyl=(r1,r0,h,y,k,q)=>{const g=new THREE.CylinderGeometry(r1,r0,h,k||12);if(q)g.rotateY(Math.PI/4);g.translate(0,y,0);return g},bx=(w,h,d,x,y,z)=>{const g=new THREE.BoxGeometry(w,h,d);g.translate(x,y,z);return g};
  const I=[lathe([[.23,0],[.23,.07],[.19,.11],[.18,.34],[.20,.37],[.14,.44],[.095,.50],[.085,.92],[.115,.95],[.115,1.0],[.07,1.05],[.058,2.9],[.085,2.93],[.085,2.98],[.05,3.03],[.045,3.22],[.09,3.30],[.09,3.33],[0,3.33]],16),bar([-.30,2.96,0],[.30,2.96,0],.018),cyl(.028,.028,.05,2.96,8)];for(const s of[-1,1]){const e=new THREE.SphereGeometry(.032,8,6);e.translate(s*.30,2.96,0);I.push(e)}
  const y0=3.42,y1=3.94,a=.125,b=.20;for(let k=0;k<8;k++){const t=k*Math.PI/4;I.push(bar([Math.cos(t)*.085,1.02,Math.sin(t)*.085].map((v,i)=>i===1?v:v*.72),[Math.cos(t)*.056,2.88,Math.sin(t)*.056],.009,4))}
  for(const[x,z]of[[1,1],[1,-1],[-1,-1],[-1,1]]){I.push(bar([x*a,y0,z*a],[x*b,y1,z*b],.013),bar([x*.03,3.30,z*.03],[x*a,y0,z*a],.012))}
  for(const[y,w,t]of[[y0,a,.026],[y1,b,.034]])for(const s of[-1,1])I.push(bx(w*2+t,t,t,0,y,s*w),bx(t,t,w*2+t,s*w,y,0));
  for(const s of[-1,1]){const m=(a+b)/2,y=(y0+y1)/2;I.push(bar([0,y0,s*a],[0,y1,s*b],.007,4),bar([s*a,y0,0],[s*b,y1,0],.007,4))}
  I.push(cyl(.10,.33,.16,4.03,4,1),cyl(.075,.075,.09,4.14,10),cyl(.02,.13,.09,4.22,10));{const e=new THREE.SphereGeometry(.035,10,8);e.translate(0,4.29,0);I.push(e)}
  const gl=new THREE.CylinderGeometry(b*1.414-.008,a*1.414-.008,y1-y0,4,1,true);gl.rotateY(Math.PI/4);gl.translate(0,(y0+y1)/2,0);const fl=new THREE.SphereGeometry(.028,10,8);fl.scale(1,2.1,1);fl.translate(0,3.645,0);
  return lampGeo.g={iron:cat(I),brass:cat([cyl(.05,.06,.07,3.475,12),cyl(.022,.03,.06,3.54,10),cyl(.034,.034,.012,3.565,12)]),glass:gl.toNonIndexed(),flame:fl,gm:new THREE.MeshStandardMaterial({color:0xcfe0e2,transparent:true,opacity:.20,roughness:.06,metalness:0,side:THREE.DoubleSide,depthWrite:false})}}
function lamp(x,z,style){LAMPS.push([x,z,style==="modern"?5.3:3.4]);const base=new THREE.Matrix4().makeTranslation(x,0,z);let fl;
  if(style==="modern"){B(new THREE.CylinderGeometry(0.06,0.09,5.5,10),IRON,0,2.75,0,0,0,0,1,1,1,base);bbox(0.9,0.08,0.25,IRON,0.4,5.5,0,0,base);bbox(0.6,0.03,0.18,LAMPGLOW,0.5,5.45,0,0,base)}
  else{const L=lampGeo();B(L.iron,IRON,0,0,0,0,0,0,1,1,1,base);B(L.brass,BRASSM(),0,0,0,0,0,0,1,1,1,base);const g=new THREE.Mesh(L.glass,L.gm);g.position.set(x,0,z);g.userData.noBatch=g.userData.noMap=1;g.renderOrder=2;g.raycast=()=>{};scene.add(g);fl=new THREE.Mesh(L.flame,LAMPGLOW);fl.position.set(x,0,z);fl.userData.noBatch=1;fl.visible=false;scene.add(fl)}
  const gl=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:0xffb060,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,opacity:0.35}));gl.position.set(x+(style==="modern"?0.5:0),style==="modern"?5.4:3.75,z);gl.scale.set(1.6,1.6,1);scene.add(gl);
  gl.visible=false;setTimeout(()=>{const on=LP.sun[1]<1.6;gl.visible=on;if(fl)fl.visible=on},0);// by day nobody has lit it
  colliders.circ.push([x,z,0.3])}

// ---- distant terrain so the world doesn't end in a flat edge ----
function hills(col,inner){const g=new THREE.RingGeometry(inner||75,420,96,24);const p=g.attributes.position;const c=new Float32Array(p.count*3);const base=new THREE.Color(col);
  for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i);const r=Math.hypot(x,y),t=Math.max(0,Math.min(1,(r-(inner||75))/120));const hgt=Math.pow(t,1.4)*(28+fbm(x/60,y/60,2)*26)+fbm(x/18,y/18,5)*3*t;p.setZ(i,hgt);
    const cc=base.clone().multiplyScalar(0.8+0.3*fbm(x/25,y/25,9)+0.15*t);c[i*3]=cc.r;c[i*3+1]=cc.g;c[i*3+2]=cc.b}
  g.setAttribute("color",new THREE.BufferAttribute(c,3));g.computeVertexNormals();const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:0.95,normalScale:new THREE.Vector2(0.6,0.6)}));m.rotation.x=-Math.PI/2;m.position.y=-0.05;m.receiveShadow=true;scene.add(m)}

// ---- grass: curved tapered blades with a root-to-tip gradient, wind, and blades that part around the player ----
const WIND={value:0};const PPOS={value:new THREE.Vector3(0,-99,0)};
function bladeTuft(){const P=[],C=[],I=[];let v=0;const nb=8;
  for(let k=0;k<nb;k++){const a=Math.random()*6.283,ox=Math.cos(a)*rnd(0,0.11),oz=Math.sin(a)*rnd(0,0.11),fa=Math.random()*6.283;const h=rnd(0.14,0.32),w0=rnd(0.012,0.02),lean=rnd(0.03,0.1);
    const dx=Math.cos(fa),dz=Math.sin(fa),px=-dz,pz=dx;const S=2;
    for(let s=0;s<=S;s++){const t=s/S;const w=w0*Math.pow(1-t,0.75);const cx=ox+dx*lean*t*t,cz=oz+dz*lean*t*t,cy=h*t*(1-0.08*t);
      const c=[0.10+0.32*t,0.22+0.45*t,0.06+0.16*t];
      if(s<S){P.push(cx-px*w,cy,cz-pz*w,cx+px*w,cy,cz+pz*w);C.push(...c,...c)}else{P.push(cx,cy,cz);C.push(...c)}}
    for(let s=0;s<S-1;s++){const b=v+s*2;I.push(b,b+1,b+2,b+1,b+3,b+2)}const b=v+(S-1)*2;I.push(b,b+1,b+2);v+=S*2+1}
  const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(P,3));g.setAttribute("color",new THREE.Float32BufferAttribute(C,3));g.setIndex(I);
  const n=new Float32Array(P.length);for(let i=0;i<n.length;i+=3){n[i]=0;n[i+1]=1;n[i+2]=0}g.setAttribute("normal",new THREE.BufferAttribute(n,3));return g}
function grassField(){if(typeof ILLU!=="undefined"&&ILLU>1&&R.capabilities.isWebGL2){M.grass.color.setRGB(0.5,0.66,0.36);return}const ground=[];scene.traverse(o=>{if(o.isMesh&&o.material===M.grass)ground.push(o)});if(!ground.length)return;scene.updateMatrixWorld(true);
  const flat=[];scene.traverse(o=>{if(o.isMesh&&!o.isInstancedMesh&&o.geometry){if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();const bb=o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld);if(bb.max.y<0.25&&bb.max.y-bb.min.y<0.2)flat.push(o)}});
  const mob=matchMedia("(pointer:coarse)").matches;const N=mob?20000:36000;const blade=bladeTuft();
  const gm=new THREE.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:0.75,side:THREE.DoubleSide,emissive:0x2a3a08,emissiveIntensity:0.0});
  gm.onBeforeCompile=sh=>{sh.uniforms.wind=WIND;sh.uniforms.ppos=PPOS;sh.vertexShader="uniform float wind;uniform vec3 ppos;varying float vTip;\n"+sh.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
 float hh=clamp(position.y/0.32,0.,1.);vTip=hh;vec4 wp=instanceMatrix*vec4(0.,0.,0.,1.);
 float gust=sin(wind*0.6+wp.x*0.05+wp.z*0.04)*0.5+0.5;
 vec2 sway=vec2(sin(wind*2.1+wp.x*0.7+wp.z*0.3+position.x*4.),cos(wind*1.7+wp.z*0.6+position.z*4.))*(0.03+0.07*gust);
 vec2 dp=wp.xz-ppos.xz;float dd=length(dp);float push=(1.-smoothstep(0.25,1.25,dd));vec2 away=dd>0.001?dp/dd:vec2(0.);
 mat3 im=mat3(instanceMatrix);vec3 wo=vec3(sway.x*0.5+away.x*push*0.3,-push*0.12,sway.y*0.5+away.y*push*0.3)*hh*hh;transformed+=inverse(im)*wo;`);
   sh.fragmentShader="varying float vTip;\n"+sh.fragmentShader.replace("#include <emissivemap_fragment>","#include <emissivemap_fragment>\n totalEmissiveRadiance+=vec3(0.16,0.2,0.04)*vTip*vTip*0.5;")};
  const im=scene.userData.grass=new THREE.InstancedMesh(blade,gm,N);im.receiveShadow=true;im.castShadow=false;im.frustumCulled=false;const ray=new THREE.Raycaster(),dn=new THREE.Vector3(0,-1,0),m4=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),col=new THREE.Color();let k=0,tries=0;
  while(k<N&&tries<N*3){tries++;const r=Math.pow(Math.random(),0.8)*50,a=Math.random()*6.28;const x=Math.cos(a)*r,z=Math.sin(a)*r;
    if(colliders.circ.some(c=>Math.hypot(x-c[0],z-c[1])<c[2]*0.8)||colliders.box.some(b=>x>b[0]&&x<b[1]&&z>b[2]&&z<b[3]))continue;
    ray.set(new THREE.Vector3(x,2,z),dn);const hit=ray.intersectObjects(flat,false)[0];if(!hit||hit.object.material!==M.grass)continue;
    const patch=fbm(x/6,z/6,1);const s=rnd(0.75,1.2)*(0.8+0.5*Math.max(0,patch));const gh=ERA.grassH||1;m4.compose(new THREE.Vector3(x,hit.point.y,z),q.setFromEuler(e.set(0,Math.random()*6.28,0)),new THREE.Vector3(s,s*rnd(0.85,1.25)*gh,s));im.setMatrixAt(k,m4);
    im.setColorAt(k,col.setRGB(0.95+patch*0.2,1.0+patch*0.1,0.85+rnd(-0.1,0.1)));k++}
  im.count=k;scene.add(im);GRASS=im;M.grass.color.setRGB(0.5,0.66,0.36)}
let GRASS=null;

// ---- contact shadows under people ----
const CONTACT=new THREE.MeshBasicMaterial({map:softTex,transparent:true,depthWrite:false,opacity:0.7,color:0x000000});
function contact(g,r){if(g.userData.blob)return;const p=new THREE.Mesh(new THREE.PlaneGeometry(1,1),CONTACT);p.rotation.x=-Math.PI/2;p.position.y=0.025;p.scale.set(r,r,1);p.renderOrder=1;g.add(p);g.userData.blob=p}
// normal maps for every painted surface, noise relief for plain ones
function surfacePass(){const seen=new Set();const doM=m=>{if(!m||seen.has(m)||!m.isMeshStandardMaterial)return;seen.add(m);if(m.normalMap||m.transparent||m.vertexColors||m.alphaMap)return;if(m.emissive&&m.emissive.getHex()!==0)return;
  if(0){m.normalMap=nmFrom(m.map,2.4);if(m.normalScale.x===1)m.normalScale.set(0.85,0.85);m.needsUpdate=true}
};
  scene.traverse(o=>{if(o.isMesh)(Array.isArray(o.material)?o.material:[o.material]).forEach(doM)});Object.values(M).forEach(doM);
  const wn=noiseN().clone();wn.needsUpdate=true;wn.repeat.set(4,4);M.water.normalMap=wn;M.water.normalScale=new THREE.Vector2(0.6,0.6);M.water.roughness=0.04;M.water.envMapIntensity=1.6;M.water.needsUpdate=true;WATERN=wn}
let WATERN=null;
function worldTick(T){WIND.value=T;for(const t of TREES){t.c.rotation.z=Math.sin(T*0.9+t.ph)*(t.stiff?0.012:0.03);t.c.rotation.x=Math.cos(T*0.7+t.ph)*(t.stiff?0.008:0.02)}if(WATERN){WATERN.offset.set(T*0.01,T*0.006)}}
// ---- foliage: one leaf-cluster card, scattered by the hundreds through every crown (same trick as the grass) ----
const LEAFQ=[];
function leafTex(){const c=cvs(256,(g,S)=>{g.clearRect(0,0,S,S);const leaf=(x,y,a,l,w,sh)=>{g.save();g.translate(x,y);g.rotate(a);const gr=g.createLinearGradient(-w,0,w,0);gr.addColorStop(0,`rgb(${Math.round(150*sh)},${Math.round(205*sh)},${Math.round(120*sh)})`);gr.addColorStop(0.5,`rgb(${Math.round(205*sh)},${Math.round(240*sh)},${Math.round(165*sh)})`);gr.addColorStop(1,`rgb(${Math.round(170*sh)},${Math.round(220*sh)},${Math.round(135*sh)})`);
      g.fillStyle=gr;g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(w,-l*0.45,0,-l);g.quadraticCurveTo(-w,-l*0.45,0,0);g.fill();g.strokeStyle="rgba(90,130,70,.55)";g.lineWidth=1;g.beginPath();g.moveTo(0,0);g.lineTo(0,-l*0.92);g.stroke();g.restore()};
    for(let t=0;t<6;t++){const a=t/6*6.283+rnd(-.25,.25),len=rnd(70,108);g.strokeStyle="rgba(96,78,50,.9)";g.lineWidth=2.2;g.beginPath();g.moveTo(S/2,S/2);g.lineTo(S/2+Math.cos(a)*len,S/2+Math.sin(a)*len);g.stroke();
      for(let k=1;k<=6;k++){const f=k/6,x=S/2+Math.cos(a)*len*f,y=S/2+Math.sin(a)*len*f;for(const sd of[-1,1])leaf(x,y,a+Math.PI/2+sd*rnd(0.75,1.2),rnd(26,38)*(1.1-f*0.35),rnd(7,10),rnd(0.72,1))}leaf(S/2+Math.cos(a)*len,S/2+Math.sin(a)*len,a+Math.PI/2,rnd(28,36),9,1)}});
  const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=4;return t}
function leafPass(){trFlush();if(!LEAFQ.length)return;let N=0;for(const q of LEAFQ)N+=q.n;const geo=new THREE.PlaneGeometry(1,1);const ac=new Float32Array(N*3);
  const m=new THREE.MeshStandardMaterial({map:leafTex(),alphaTest:0.5,side:THREE.DoubleSide,roughness:0.62,envMapIntensity:0.35});
  m.onBeforeCompile=sh=>{sh.uniforms.wind=WIND;sh.vertexShader="attribute vec3 aCenter;uniform float wind;\n"+sh.vertexShader.replace("#include <beginnormal_vertex>",`vec3 wpos0=(instanceMatrix*vec4(position,1.)).xyz;vec3 wn=normalize(wpos0-aCenter+vec3(0.,0.25,0.));vec3 objectNormal=inverse(mat3(instanceMatrix))*wn;`)
     .replace("#include <begin_vertex>",`#include <begin_vertex>
 float sw=sin(wind*1.4+aCenter.x*0.4+aCenter.z*0.3+wpos0.y*1.7);transformed+=inverse(mat3(instanceMatrix))*vec3(sw*0.05,sw*0.015,cos(wind*1.1+aCenter.z+wpos0.x*1.3)*0.04);`);
    sh.fragmentShader=sh.fragmentShader.replace("#include <normal_fragment_begin>","#include <normal_fragment_begin>\n normal=normalize(vNormal);geometryNormal=normal;")};
  const im=new THREE.InstancedMesh(geo,m,N);im.castShadow=true;im.receiveShadow=true;const m4=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),v=new THREE.Vector3(),col=new THREE.Color();let k=0;
  for(const L of LEAFQ){const base=new THREE.Color(L.col);for(let i=0;i<L.n;i++){v.set(rnd(-1,1),rnd(-1,1),rnd(-1,1));if(v.lengthSq()>1||v.lengthSq()<0.01){i--;continue}v.normalize();
      const d=L.r*(0.3+0.72*Math.pow(Math.random(),0.4));const x=L.x+v.x*d,y=L.y+v.y*d*L.sy,z=L.z+v.z*d;const s=rnd(0.8,1.3)*L.sz;
      m4.compose(new THREE.Vector3(x,y,z),q.setFromEuler(e.set(rnd(-1.2,1.2),Math.random()*6.28,rnd(-1.2,1.2))),new THREE.Vector3(s,s,s));im.setMatrixAt(k,m4);
      const sh=(0.42+0.62*(v.y*0.5+0.5))*(0.62+0.38*Math.min(1,d/L.r));col.copy(base).multiplyScalar(sh*rnd(0.85,1.12)).offsetHSL(rnd(-.015,.015),0,0);im.setColorAt(k,col);ac[k*3]=L.x;ac[k*3+1]=L.y;ac[k*3+2]=L.z;k++}}
  geo.setAttribute("aCenter",new THREE.InstancedBufferAttribute(ac,3));im.count=k;scene.add(im)}
