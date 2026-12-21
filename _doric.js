// ---- a Doric stoa built from the order's real parts (crepidoma, fluted shafts with entasis, echinus, abacus, architrave with taenia/regulae/guttae, triglyph-metope frieze, geison with mutules, tiled roof with antefixes), painted as the Greeks painted them ----
let DORIC_COL=null;
function doricShaft(h){if(DORIC_COL&&DORIC_COL.h===h)return DORIC_COL.g;const g=new THREE.CylinderGeometry(1,1,h,80,18,true);const p=g.attributes.position;
  for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);const t=(y+h/2)/h;const a=Math.atan2(z,x);const ent=0.5*(1-0.22*t+0.04*Math.sin(t*Math.PI));const f=(a/(Math.PI*2)*20)%1;const fl=f<0?f+1:f;const flute=1-0.045*Math.sin(Math.PI*fl);
    const r=ent*flute;p.setXYZ(i,Math.cos(a)*r,y,Math.sin(a)*r)}g.computeVertexNormals();DORIC_COL={h,g};return g}
const PAINT={blue:mat(0x2a4f8a,0.6),red:mat(0xa8322a,0.6),ochre:mat(0xc99a4a,0.7)};
function stoa(o){const GB=o.glb?()=>{}:B,GBB=o.glb?()=>{}:bbox;if(o.glb)placeGLB(o.glb,o.x,0,o.z,o.rot||0,1);const {x,z,len,depth,n}=o,h=o.h||4.6,base=0.45;const wallM=o.wall||M.coral;const RY=o.rot||0;const bm=new THREE.Matrix4().makeTranslation(x,0,z).multiply(new THREE.Matrix4().makeRotationY(RY));
  const cR=Math.cos(RY),sR=Math.sin(RY),W=(lx,lz)=>[x+lx*cR+lz*sR,z-lx*sR+lz*cR];
  const lbox=(x0,x1,z0,z1)=>{const P=[W(x0,z0),W(x1,z0),W(x0,z1),W(x1,z1)];return[Math.min(...P.map(p=>p[0])),Math.max(...P.map(p=>p[0])),Math.min(...P.map(p=>p[1])),Math.max(...P.map(p=>p[1]))]};const st=M.marble,stc=M.column;
  const fz=0.35;// column line
  // crepidoma: three steps
  [[len+1.6,depth+1.6,0],[len+1.0,depth+1.0,0.15],[len+0.4,depth+0.4,0.3]].forEach(s=>GBB(s[0],0.15,s[1],st,0,s[2]+0.075,-depth/2+fz,0,bm));
  {const b=lbox(-len/2-0.8,len/2+0.8,-depth-0.5,1.1);floors.push({minx:b[0],maxx:b[1],minz:b[2],maxz:b[3],h:base})}
  const span=(len-1.4)/(n-1);const shaft=doricShaft(h);
  for(let i=0;i<n;i++){const cx=-len/2+0.7+i*span;GB(shaft,stc,cx,base+h/2,fz,0,0,0,1,1,1,bm);
    GB(lathe([[0.39,0],[0.41,0.03],[0.41,0.05],[0.42,0.06],[0.55,0.16],[0.64,0.25],[0.0,0.25]],40),st,cx,base+h,fz,0,0,0,1,1,1,bm);
    GBB(1.32,0.2,1.32,st,cx,base+h+0.35,fz,0,bm);colliders.circ.push([...W(cx,fz),0.55])}
  const top=base+h+0.45;
  // architrave + taenia, with regulae and guttae under every triglyph
  GBB(len+0.6,0.72,1.0,st,0,top+0.36,fz,0,bm);GBB(len+0.66,0.08,1.06,PAINT.red,0,top+0.76,fz,0,bm);
  const tri=[];for(let i=0;i<n;i++){tri.push(-len/2+0.7+i*span);if(i<n-1)tri.push(-len/2+0.7+(i+0.5)*span)}
  for(const tx of tri){GBB(0.48,0.06,0.06,PAINT.blue,tx,top+0.69,fz+0.52,0,bm);for(let k=0;k<6;k++)GB(new THREE.CylinderGeometry(0.025,0.03,0.07,8),st,tx-0.2+k*0.08,top+0.63,fz+0.53,0,0,0,1,1,1,bm)}
  // frieze: metopes set back, triglyphs proud with two glyphs and two half-glyphs
  GBB(len+0.6,0.82,0.92,PAINT.ochre,0,top+1.21,fz-0.02,0,bm);
  for(const tx of tri){for(let k=0;k<3;k++)GBB(0.12,0.82,0.1,PAINT.blue,tx-0.17+k*0.17,top+1.21,fz+0.47,0,bm);GBB(0.5,0.08,0.1,PAINT.blue,tx,top+1.58,fz+0.47,0,bm);for(const sx of[-1,1])GBB(0.04,0.82,0.06,PAINT.blue,tx+sx*0.23,top+1.21,fz+0.46,0,bm)}
  // metope panels (painted reliefs simplified as framed slabs)
  for(let i=0;i<tri.length-1;i++){const mx=(tri[i]+tri[i+1])/2;GBB(Math.abs(tri[i+1]-tri[i])-0.62,0.66,0.06,PAINT.red,mx,top+1.21,fz+0.44,0,bm)}
  // geison (cornice) with mutules and guttae underneath
  GBB(len+1.2,0.32,1.9,st,0,top+1.78,fz+0.1,0,bm);
  for(const tx of tri){GBB(0.48,0.06,0.5,PAINT.blue,tx,top+1.6,fz+0.78,0,bm);for(let r=0;r<3;r++)for(let k=0;k<6;k++)GB(new THREE.CylinderGeometry(0.02,0.025,0.05,6),st,tx-0.2+k*0.08,top+1.55,fz+0.6+r*0.15,0,0,0,1,1,1,bm)}
  GBB(len+1.3,0.2,0.12,PAINT.red,0,top+2.0,fz+1.07,0,bm);
  // tiled shed roof sloping back to the rear wall, cover tiles and antefixes
  const rd=depth+1.6,rise=1.4,ang=Math.atan2(rise,rd);const R=smat("greek","roofM");
  GB(new THREE.BoxGeometry(len+1.3,0.14,Math.hypot(rd,rise)),R,0,top+2.15+rise/2,fz+1.05-rd/2,0,ang,0,1,1,1,bm);
  for(let k=-len/2-0.5;k<=len/2+0.5;k+=0.42){GB(new THREE.CylinderGeometry(0.08,0.08,Math.hypot(rd,rise),8,1,false,0,Math.PI),CLAY,k,top+2.24+rise/2,fz+1.05-rd/2,0,ang+Math.PI/2,0,1,1,1,bm);
    GB(new THREE.CylinderGeometry(0.17,0.17,0.05,10,1,false,0,Math.PI),CLAY,k,top+2.2,fz+1.12,0,Math.PI/2,-Math.PI/2,1,1,1,bm)}
  // back and side walls (painted inside), interior ceiling beams
  GBB(len,h+2.2,0.55,wallM,0,base+(h+2.2)/2,-depth,0,bm);addBox(...lbox(-len/2,len/2,-depth-0.3,-depth+0.3));
  for(const sx of[-1,1]){GBB(0.55,h+2.2,depth+0.3,wallM,sx*len/2,base+(h+2.2)/2,-depth/2+0.1,0,bm);addBox(...lbox(sx*len/2-0.3,sx*len/2+0.3,-depth,0.2))}
  GBB(len-0.6,0.5,0.06,PAINT.red,0,base+0.25,-depth+0.31,0,bm);GBB(len-0.6,0.25,0.06,PAINT.blue,0,base+h+1.4,-depth+0.31,0,bm);
  for(let k=-len/2+1;k<len/2;k+=1.2)GBB(0.22,0.28,depth+0.3,M.wood,k,top+1.2,-depth/2,0,bm);
  GBB(len,0.08,depth,M.cream,0,top+1.0,-depth/2,0,bm)}
