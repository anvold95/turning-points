// ---- ARCH: masonry building parts with real depth, for churches, towers and public buildings ----
// Everything is placed through a parent matrix (a THREE.Matrix4 for position/rotation of the face) and goes into the batches
// with B(), so the stone gets world-space UVs and costs one draw call per material.
// Shapes are in the face's local frame: x along the face, y up, +z out of the wall.
const ARCH=(function(){
  const V=(x,y,z)=>new THREE.Vector3(x,y,z);
  function mtx(x,y,z,ry){return new THREE.Matrix4().compose(V(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(0,ry||0,0)),V(1,1,1))}
  function put(geo,m,bm){B(geo,m,0,0,0,0,0,0,1,1,1,bm)}
  // a round-arched (or flat, or pointed) opening outline, sill at y0, total height h, width w
  function holePath(p,cx,y0,w,h,kind){const r=w/2,spring=y0+h-(kind==="flat"?0:r);p.moveTo(cx-r,y0);p.lineTo(cx-r,spring);
    if(kind==="flat"){p.lineTo(cx+r,spring)}else if(kind==="pointed"){p.quadraticCurveTo(cx-r,spring+r*1.25,cx,spring+r*1.35);p.quadraticCurveTo(cx+r,spring+r*1.25,cx+r,spring)}
    else{for(let i=1;i<=16;i++){const a=Math.PI-i/16*Math.PI;p.lineTo(cx+Math.cos(a)*r,spring+Math.sin(a)*r)}}p.lineTo(cx+r,y0);p.lineTo(cx-r,y0);return p}
  // a wall slab W wide, H high, T thick with openings cut through it; returns the geometry in the face frame (front at z=0, back at z=-T)
  function wall(W,H,T,holes,y0){y0=y0||0;const s=new THREE.Shape();s.moveTo(-W/2,y0);s.lineTo(W/2,y0);s.lineTo(W/2,y0+H);s.lineTo(-W/2,y0+H);s.lineTo(-W/2,y0);
    for(const h of holes||[])s.holes.push(holePath(new THREE.Path(),h.x,h.y,h.w,h.h,h.kind));
    const g=new THREE.ExtrudeGeometry(s,{depth:T,bevelEnabled:false,curveSegments:16});g.translate(0,0,-T);return g}
  // the dark inside of an opening: a recessed back panel (glass or shadow) set d behind the face
  function recess(h,d,m,bm){const p=holePath(new THREE.Shape(),h.x,h.y,h.w,h.h,h.kind);const g=new THREE.ShapeGeometry(p,16);g.translate(0,0,-d);put(g,m,bm)}
  // voussoirs around a round arch: n wedge stones, alternately in two materials, standing out a little from the wall
  function voussoirs(h,o,bm){const r=h.w/2,cx=h.x,cy=h.y+h.h-r,R=r+(o.depth||0.32),n=o.n||13,proud=o.proud||0.08;
    for(let i=0;i<n;i++){const a0=Math.PI*i/n,a1=Math.PI*(i+1)/n,s=new THREE.Shape(),gap=0.012;
      s.moveTo(Math.cos(a0+gap)*r,Math.sin(a0+gap)*r);s.lineTo(Math.cos(a0+gap)*R,Math.sin(a0+gap)*R);s.lineTo(Math.cos(a1-gap)*R,Math.sin(a1-gap)*R);s.lineTo(Math.cos(a1-gap)*r,Math.sin(a1-gap)*r);
      const g=new THREE.ExtrudeGeometry(s,{depth:proud+0.06,bevelEnabled:true,bevelSize:0.012,bevelThickness:0.012,bevelSegments:1});g.translate(cx,cy,-0.06);put(g,(i%2&&o.m2)?o.m2:o.m,bm)}
    // a hood moulding over the arch
    if(o.hood){const t=new THREE.TorusGeometry(R+0.06,0.06,6,24,Math.PI);t.translate(cx,cy,proud);put(t,o.m,bm)}}
  // a colonnette: base, shaft, cushion capital, set in the jamb of an opening
  function colonnette(x,y0,y1,r,m,bm,z){z=z==null?0.05:z;const h=y1-y0;put(new THREE.CylinderGeometry(r*1.5,r*1.7,0.12,12).translate(x,y0+0.06,z),m,bm);
    put(new THREE.CylinderGeometry(r,r*1.05,h-0.36,12).translate(x,y0+0.12+(h-0.36)/2,z),m,bm);
    const cap=new THREE.CylinderGeometry(r*2.2,r*1.1,0.2,4,1);cap.rotateY(Math.PI/4);cap.translate(x,y1-0.14,z);put(cap,m,bm);put(new THREE.BoxGeometry(r*3.4,0.07,r*3.4).translate(x,y1-0.02,z),m,bm)}
  // louvres (abat-sons) inside a belfry opening
  function louvres(h,m,bm){const n=Math.max(3,Math.round((h.h-h.w/2)/0.32));for(let i=0;i<n;i++){const g=new THREE.BoxGeometry(h.w,0.03,0.28);g.rotateX(0.6);g.translate(h.x,h.y+0.2+i*(h.h-h.w/2-0.2)/n,-0.35);put(g,m,bm)}}
  // a moulded string course or cornice: a profile (list of [out,up] points, out from the wall face) run along the face
  function course(W,y,prof,m,bm){const s=new THREE.Shape();s.moveTo(0,0);for(const [o,u] of prof)s.lineTo(o,u);s.lineTo(0,prof[prof.length-1][1]);s.lineTo(0,0);
    const g=new THREE.ExtrudeGeometry(s,{depth:W,bevelEnabled:false});g.rotateY(-Math.PI/2);g.translate(W/2,y,0);
    // ExtrudeGeometry runs along +z; turned by -90° it runs along -x with the profile's "out" along +z
    put(g,m,bm)}
  const P_STRING=[[0.12,0],[0.18,0.06],[0.18,0.14],[0.08,0.22]],P_CORNICE=[[0.08,0],[0.12,0.08],[0.32,0.2],[0.34,0.32],[0,0.38]];
  // a corbel table: little brackets under a cornice
  function corbels(W,y,m,bm,step){step=step||0.55;const n=Math.floor(W/step);for(let i=0;i<n;i++){const x=-W/2+step/2+i*step+(W-n*step)/2;const g=new THREE.BoxGeometry(0.16,0.22,0.2);g.translate(x,y-0.11,0.1);put(g,m,bm)}}
  // a stepped buttress with sloping set-offs, standing out d from the wall, w wide, H tall, stepping back at each level
  function buttress(x,w,d,H,steps,m,bm){let y=0,dd=d;const seg=H/steps;for(let i=0;i<steps;i++){const hh=seg-0.35;put(new THREE.BoxGeometry(w,hh,dd).translate(x,y+hh/2,dd/2),m,bm);
      const s=new THREE.Shape();s.moveTo(0,0);s.lineTo(dd,0);s.lineTo(dd*(i<steps-1?0.7:0),0.35);s.lineTo(0,0.35);const g=new THREE.ExtrudeGeometry(s,{depth:w,bevelEnabled:false});g.rotateY(-Math.PI/2);g.translate(x+w/2,y+hh,0);put(g,m,bm);
      y+=seg;dd*=0.7}}
  // an octagonal spire with ridge rolls, gabled lucarnes on four sides and a finial
  function spire(cx,cy,cz,R,Hs,m,mRidge,mDark,bm0){const bm=bm0||mtx(cx,cy,cz,0);const c=new THREE.ConeGeometry(R,Hs,8,6,true);c.rotateY(Math.PI/8);c.translate(0,Hs/2,0);put(c,m,bm);
    for(let k=0;k<8;k++){const a=Math.PI/8+k*Math.PI/4;const p0=V(Math.cos(a)*R,0,Math.sin(a)*R),p1=V(0,Hs,0);const L=p0.distanceTo(p1);const g=new THREE.CylinderGeometry(0.06,0.08,L,6);
      g.translate(0,L/2,0);const q=new THREE.Quaternion().setFromUnitVectors(V(0,1,0),p1.clone().sub(p0).normalize());g.applyQuaternion(q);g.translate(p0.x,p0.y,p0.z);put(g,mRidge,bm)}
    for(let k=0;k<4;k++){const a=k*Math.PI/2,ry=-a+Math.PI/2;const y=Hs*0.2,r=R*(1-0.2)+0.05;const lm=new THREE.Matrix4().multiplyMatrices(bm,mtx(Math.cos(a)*r,y,Math.sin(a)*r,Math.atan2(Math.cos(a),Math.sin(a))));
      put(new THREE.BoxGeometry(0.9,1.3,0.9).translate(0,0.65,-0.2),m,lm);const roof=new THREE.CylinderGeometry(0.01,0.75,0.7,4,1);roof.rotateY(Math.PI/4);roof.scale(1,1,0.7);roof.translate(0,1.65,-0.2);put(roof,m,lm);
      put(new THREE.PlaneGeometry(0.45,0.8).translate(0,0.6,0.26),mDark,lm)}
    put(new THREE.SphereGeometry(0.22,12,8).translate(0,Hs+0.15,0),mRidge,bm);put(new THREE.CylinderGeometry(0.04,0.04,1.6,6).translate(0,Hs+1.0,0),mDark,bm);put(new THREE.BoxGeometry(0.8,0.06,0.06).translate(0,Hs+1.35,0),mDark,bm)}
  return {mtx,put,wall,recess,voussoirs,colonnette,louvres,course,corbels,buttress,spire,holePath,P_STRING,P_CORNICE}})();
