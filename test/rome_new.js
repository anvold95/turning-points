  // leather panels with stitched seams (contubernium tents were sewn from goatskin panels)
  function hideMat(base,dark){const c=new THREE.Color(base);const cv=cvs(256,(g2,S)=>{const rows=4,cols=3,rh=S/rows,cw=S/cols;for(let r=0;r<rows;r++)for(let k=0;k<cols;k++){g2.fillStyle="#"+c.clone().offsetHSL(rnd(-.01,.01),rnd(-.05,.05),rnd(-.07,.05)).getHexString();g2.fillRect(k*cw+(r%2)*cw/2-cw,r*rh,cw*2,rh)}
      g2.strokeStyle="#"+new THREE.Color(dark).getHexString();g2.lineWidth=2;g2.setLineDash([5,4]);for(let r=0;r<=rows;r++){g2.beginPath();g2.moveTo(0,r*rh+2);g2.lineTo(S,r*rh+2);g2.stroke()}for(let r=0;r<rows;r++)for(let k=0;k<=cols;k++){const x=k*cw+(r%2)*cw/2;g2.beginPath();g2.moveTo(x,r*rh);g2.lineTo(x,r*rh+rh);g2.stroke()}
      const im=g2.getImageData(0,0,S,S);for(let y=0;y<S;y++)for(let x=0;x<S;x++){const n=fbm(x/18,y/18,3)*0.12;const i=(y*S+x)*4;for(let q=0;q<3;q++)im.data[i+q]*=1+n}g2.putImageData(im,0,0)});
    const m=mat(0xffffff,0.8,{map:ctex(cv),side:THREE.DoubleSide});m.userData.tile=1.6;return m}
  const hide=hideMat(0x8a5f3c,0x3a2414),hide2=hideMat(0x7a5236,0x2e1c10),linen=hideMat(0xe6dcc4,0x9a8a6a),redL=hideMat(0xa8352a,0x5a1a12),rope=mat(0xc9b48a,0.9),peg=mat(0x6a4a30,0.9),snowM=mat(0xf4f7fb,0.95);
  function tent(x,z,r,s,m){s=s||1;m=m||(Math.random()<0.5?hide:hide2);const bm=new THREE.Matrix4().compose(new THREE.Vector3(x,0,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(0,r||0,0)),new THREE.Vector3(s,s,s));
    const L=3.0,hw=1.45,wh=0.55,rh=1.85;
    // walls + roof as one sewn skin (ridge tent with low side walls), end walls with door flaps
    B(prism([[-hw,0],[-hw,wh],[0,rh],[hw,wh],[hw,0],[hw-0.04,0],[hw-0.04,wh-0.02],[0,rh-0.05],[-hw+0.04,wh-0.02],[-hw+0.04,0]],L),m,0,0,0,Math.PI/2,0,0,1,1,1,bm);
    B(prism([[-hw,0],[-hw,wh],[0,rh],[hw,wh],[hw,0]],0.04),m,0,0,-L/2,Math.PI/2+Math.PI/2,0,0,1,1,1,bm);
    for(const sx of[-1,1]){const fl=prism([[0,0],[0,wh],[hw*0.98*sx<0?-0.0:0,rh-0.02],[0,0]],0.04);B(prism([[-hw*0.5,0],[-hw*0.5,wh+0.55*(0.5)],[0,rh-0.05],[0,0]],0.03),m,sx*0.42,0,L/2+0.05,(sx<0?0:Math.PI),0,sx*0.25,1,1,1,bm)}
    B(new THREE.CylinderGeometry(0.035,0.035,L+0.5,6),peg,0,rh+0.02,0,0,Math.PI/2,0,1,1,1,bm);
    for(const sz of[-1,1])B(new THREE.CylinderGeometry(0.04,0.045,rh+0.1,6),peg,0,(rh+0.1)/2,sz*(L/2+0.2),0,0,0,1,1,1,bm);
    // guy ropes and pegs along both eaves
    for(const sx of[-1,1])for(const zz of[-L/2+0.2,0,L/2-0.2]){const ax=sx*hw,ay=wh,bx=sx*(hw+0.9),by=0.05;const len=Math.hypot(bx-ax,by-ay);const g=new THREE.CylinderGeometry(0.008,0.008,len,4);
      B(g,rope,(ax+bx)/2,(ay+by)/2,zz,0,0,Math.atan2(bx-ax,ay-by)*-1,1,1,1,bm);B(new THREE.BoxGeometry(0.05,0.25,0.05),peg,bx,0.08,zz,0,0,-sx*0.4,1,1,1,bm)}
    // snow lying on the roof slopes
    for(const sx of[-1,1])B(new THREE.BoxGeometry(0.85,0.07,L+0.05),snowM,sx*0.5,(wh+rh)/2+0.17,0,0,0,-sx*Math.atan2(rh-wh,hw),1,1,1,bm);
    colliders.circ.push([x,z,1.7*s])}
  function praetorium(x,z){const bm=new THREE.Matrix4().makeTranslation(x,0,z);const W2=5.2,D2=4.2,wh=2.6,rh=2.4;
    B(new THREE.BoxGeometry(W2*2,wh,D2*2),redL,0,wh/2,0,0,0,0,1,1,1,bm);
    // hipped roof
    const rg=new THREE.BufferGeometry();const p=[-W2-0.3,0,-D2-0.3, W2+0.3,0,-D2-0.3, W2+0.3,0,D2+0.3, -W2-0.3,0,D2+0.3, -W2+D2,rh,0, W2-D2,rh,0];
    const idx=[0,4,1, 1,4,5, 1,5,2, 2,5,4, 2,4,3, 3,4,0];const pos=[];for(const i of idx)pos.push(p[i*3],p[i*3+1],p[i*3+2]);rg.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));rg.computeVertexNormals();B(rg,redL,0,wh,0,0,0,0,1,1,1,bm);
    // gold border and porch canopy on four poles
    bbox(W2*2+0.7,0.22,0.06,goldM,0,wh-0.05,D2+0.32,0,bm);bbox(W2*2+0.7,0.22,0.06,goldM,0,wh-0.05,-D2-0.32,0,bm);
    B(new THREE.PlaneGeometry(4.4,2.6),linen,0,wh+0.25,D2+1.3,0,-Math.PI/2+0.15,0,1,1,1,bm);
    for(const sx of[-2.1,2.1]){B(new THREE.CylinderGeometry(0.07,0.08,wh+0.45,8),peg,sx,(wh+0.45)/2,D2+2.55,0,0,0,1,1,1,bm);B(new THREE.SphereGeometry(0.12,10,8),goldM,sx,wh+0.5,D2+2.55,0,0,0,1,1,1,bm)}
    bbox(2.4,2.4,0.06,mat(0x2a120c,0.9),0,1.2,D2+0.02,0,bm);for(const sx of[-1,1])B(new THREE.PlaneGeometry(0.9,2.5),redL,sx*1.3,1.25,D2+0.25,sx*0.6,0,0,1,1,1,bm);
    for(const sx of[-1,1])for(const sz of[-1,1]){const ax=sx*(W2+0.3),az=sz*(D2+0.3),bx=sx*(W2+1.3),bz=sz*(D2+1.0);B(new THREE.CylinderGeometry(0.01,0.01,Math.hypot(1,wh),4),rope,(ax+bx)/2,wh/2,(az+bz)/2,Math.atan2(bx-ax,bz-az),Math.atan2(Math.hypot(bx-ax,bz-az),wh),0,1,1,1,bm)}
    for(const sx of[-1,1])B(new THREE.BoxGeometry(2.0,0.08,Math.hypot(D2,rh)+0.2),snowM,sx*1.2,wh+rh/2+0.06,0,0,0,0,1,1,1,bm);
    colliders.circ.push([x,z,5.8])}
