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
 paris:    {gh:3.7,fh:3.0,bay:2.35,winW:1.0,winH:1.95,sill:0.85,doorW:1.3,doorH:2.9,doorArch:1,surround:0.14,band:1,cornice:"small",roof:"slate",shutter:[0x4f7a5e,0x56708c,0x6f5a44,0x5d6f52],shopP:0.55,balconette:1},
 haussmann:{gh:4.4,fh:3.1,bay:2.4,winW:1.15,winH:2.35,sill:0.12,doorW:2.4,doorH:3.7,doorArch:1,surround:0.16,band:1,cornice:"big",roof:"zinc",balcony:[2,5],rust:1,hood:[1,2],gardecorps:1,shopP:0.7},
 jerusalem:{gh:3.4,fh:3.1,bay:2.6,winW:1.3,winH:1.45,sill:0.95,doorW:1.4,doorH:2.5,surround:0.1,band:1,cornice:"flat",roof:"flat",trisim:1,balconyP:0.45},
 greek:    {gh:3.3,fh:2.9,bay:3.2,winW:0.6,winH:0.75,sill:1.7,doorW:1.1,doorH:2.1,surround:0.08,cornice:"none",roof:"gable",shutter:[0x3e6fa0,0x5a4632]},
 modern:   {gh:4.4,fh:3.3,bay:1.6,roof:"flat",cornice:"flat"}
};
const MOLD_SMALL=[[-PEN,0],[0.07,0],[0.09,0.04],[0.09,0.12],[0.05,0.15],[-PEN,0.15]];
const MOLD_BIG=[[-PEN,0],[0.06,0],[0.06,0.12],[0.16,0.18],[0.16,0.3],[0.42,0.4],[0.52,0.55],[0.52,0.66],[-PEN,0.66]];
const MOLD_HOOD=[[-PEN,0],[0.05,0],[0.09,0.05],[0.2,0.12],[0.2,0.2],[-PEN,0.2]];
function holeShape(hl,pad){const s=new THREE.Path();const x0=hl.x-hl.w/2-pad,x1=hl.x+hl.w/2+pad,y0=hl.y-pad,y1=hl.y+hl.h+pad;
  if(hl.arch){const r=hl.w/2+pad;s.moveTo(x0,y0);s.lineTo(x1,y0);s.lineTo(x1,y1-r);s.absarc(hl.x,y1-r,r,0,Math.PI,false);s.lineTo(x0,y0)}else{s.moveTo(x0,y0);s.lineTo(x1,y0);s.lineTo(x1,y1);s.lineTo(x0,y1);s.lineTo(x0,y0)}return s}
function wallPanel(w,h,TH,holes,m,sb,zf){const s=new THREE.Shape();s.moveTo(-w/2,0);s.lineTo(w/2,0);s.lineTo(w/2,h);s.lineTo(-w/2,h);s.lineTo(-w/2,0);
  for(const hl of holes)s.holes.push(holeShape(hl,0));const g=new THREE.ExtrudeGeometry(s,{depth:TH,bevelEnabled:false,curveSegments:10});g.translate(0,0,zf-TH);B(g,m,0,0,0,0,0,0,1,1,1,sb)}
function pane(hl,m,z,sb,pad){const s=new THREE.Shape();const p=holeShape(hl,pad);s.curves=p.curves;s.currentPoint=p.currentPoint;const g=new THREE.ExtrudeGeometry(s,{depth:0.02,bevelEnabled:false,curveSegments:10});g.translate(0,0,z-0.01);B(g,m,0,0,0,0,0,0,1,1,1,sb)}
// moulding run along x
function mold(prof,len,m,x,y,z,sb){B(prism(prof,len),m,x,y,z,0,0,0,1,1,1,sb)}
function bldg(o){const st=o.style||"paris",P=STY[st];const w=o.w,d=o.d||8,fl=o.floors||4,gh=P.gh,fh=P.fh,h=gh+(fl-1)*fh,TH=0.38;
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
        if(f===0&&side===0&&P.shopP&&o.shop!==false&&Math.random()<P.shopP){holes.push({x,y:0.55,w:bay-0.55,h:gh-1.45,kind:"shop",f,b});continue}
        if(st==="greek"&&f===0&&b!==mid&&Math.random()<0.5)continue;
        let wh=P.winH,wy=y0+P.sill;if(f===0&&st==="haussmann"){wh=gh-1.6;wy=0.9}
        if(st==="haussmann"&&f===fl-1)wh=P.winH-0.35;
        holes.push({x,y:wy,w:P.winW,h:wh,arch:(st==="haussmann"&&f===0)||(st==="jerusalem"&&o.arched&&f===0),kind:"win",f,lit:Math.random()<lit})}}
    wallPanel(w,h,TH,holes,W,sb,zf);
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
  if(st==="paris"||st==="jerusalem")for(const sx of[-1,1])for(let y=0.2;y<h-0.4;y+=0.62){const big=Math.round(y/0.62)%2===0;bbox(big?0.62:0.4,0.56,0.08,smat(st,"base"),sx*(w/2-(big?0.31:0.2)),y+0.28,d/2+0.04-PEN,0,base)}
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
  if(hl.kind==="shop"){const cols=st==="paris"?[0x2f4f3f,0x6a2a2a,0x2a3a5a,0x5a4632]:[0x1f2f2a,0x4a1a22,0x1a2440,0x2a2a2a];const c=cols[(hl.b||0)%4];const wm=SMAT["wp"+c]||(SMAT["wp"+c]=woodPaint(c));const zr=zf-0.14;
    bbox(hw+0.04,hh+0.04,0.03,GLASS,hx,hy+hh/2,zr-0.03,0,sb);bbox(hw+0.03,0.12,0.12,wm,hx,hy+0.06,zr,0,sb);bbox(hw+0.03,0.12,0.12,wm,hx,hy+hh-0.06,zr,0,sb);for(let k=0;k<=3;k++)bbox(0.09,hh,0.12,wm,hx-hw/2+0.03+k*(hw-0.06)/3,hy+hh/2,zr,0,sb);
    bbox(hw+0.03,0.06,0.1,wm,hx,hy+hh*0.72,zr,0,sb);
    // projecting wooden shopfront (devanture) with a painted sign
    const names=st==="paris"?["LIBRAIRIE","IMPRIMEUR","PERRUQUIER","ÉPICERIE","CHAPELIER","DRAPIER"]:["BOULANGERIE","PHARMACIE","TABAC","LIBRAIRIE","MERCERIE","BOUCHERIE","HORLOGERIE"];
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
  if(P.shutter){const sm=SMAT["sh"+shutC]||(SMAT["sh"+shutC]=louvre(shutC));const lw=hw/2+0.04;for(const sx of[-1,1])bbox(lw,rect+0.06,0.045,sm,hx+sx*(hw/2+(sw||0)+0.04+lw/2),hy+rect/2,zf+0.022-PEN,0,sb)}}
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
  else if(P.roof==="gable"){const R=smat(st,"roofM");B(prism([[-d/2-0.55,-0.12],[0,1.85],[d/2+0.55,-0.12],[d/2+0.55,-0.3],[0,1.67],[-d/2-0.55,-0.3]],w+0.6),R,0,h+0.05,0,0,0,0,1,1,1,base);
    B(prism([[-d/2+0.01,0],[0,1.7],[d/2-0.01,0]],w-0.02),smat(st,"wall"),0,h,0,0,0,0,1,1,1,base);
    B(new THREE.CylinderGeometry(0.13,0.13,w+0.7,10),CLAY,0,h+1.9,0,0,0,Math.PI/2,1,1,1,base);
    for(const side of sides){const sb=new THREE.Matrix4().makeRotationY(side).premultiply(base);for(let x=-w/2;x<=w/2;x+=0.5)bbox(0.09,0.1,0.6,smat("x","wood"),x,h-0.07,d/2+0.28,0,sb);for(let x=-w/2-0.25;x<=w/2+0.25;x+=0.34)bbox(0.16,0.2,0.04,CLAY,x,h-0.1,d/2+0.56,0,sb)}}
  else{// flat roof with a parapet
    const T=smat(st,"trim");for(const sz of[-1,1])bbox(w,0.8,0.25,T,0,h+0.55,sz*(d/2-0.12),0,base);for(const sx of[-1,1])bbox(0.25,0.8,d-0.5,T,sx*(w/2-0.12),h+0.55,0,0,base);
    bbox(w-0.4,0.1,d-0.4,smat(st,"base"),0,h+0.2,0,0,base);
    if(st==="jerusalem"){for(let k=0;k<1+Math.floor(Math.random()*2);k++){const tx=rnd(-w/3,w/3),tz=rnd(-1.2,1.2);B(new THREE.CylinderGeometry(0.45,0.45,1.5,14),SMAT.xtank,tx,h+1.25,tz,0,0,Math.PI/2,1,1,1,base);for(const sx of[-0.6,0.6])bbox(0.06,0.8,0.8,IRON,tx+sx,h+0.6,tz,0,base);
        bbox(1.0,0.05,1.7,SMAT.xsolar,tx+1.3,h+0.95,tz,0,base).rotateX&&0;B(new THREE.BoxGeometry(1.0,0.05,1.7),SMAT.xsolar,tx+1.4,h+0.9,tz,0,-0.6,0,1,1,1,base)}
      if(Math.random()<0.6){B(new THREE.CylinderGeometry(0.02,0.02,2.5,5),IRON,rnd(-w/3,w/3),h+1.5,rnd(-1,1),0,0,0,1,1,1,base)}}
    if(st==="modern"){bbox(w*0.35,2.4,d*0.35,T,rnd(-w/5,w/5),h+1.4,0,0,base);for(let k=0;k<3;k++)bbox(1.2,1.0,1.0,SMAT.xtank,rnd(-w/3,w/3),h+0.7,rnd(-d/4,d/4),0,base)}}}
SMAT.xwood=woodPaint(0x6a4a30);SMAT.xframe=woodPaint(0xefe8da);SMAT.xsteel=mat(0x3c4a40,0.5,{metalness:0.4});SMAT.xsolar=mat(0x1c2a44,0.15,{metalness:0.5});
