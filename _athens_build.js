{const g=new THREE.Mesh(new THREE.PlaneGeometry(300,300),M.grass);g.rotation.x=-Math.PI/2;g.receiveShadow=true;scene.add(g);
 const p=new THREE.Mesh(new THREE.CircleGeometry(31,64),M.plaza);p.rotation.x=-Math.PI/2;p.position.y=0.01;p.receiveShadow=true;scene.add(p);
 const road=new THREE.Mesh(new THREE.PlaneGeometry(5,120),M.path);road.rotation.x=-Math.PI/2;road.rotation.z=-0.72;road.position.set(6,0.02,6);road.receiveShadow=true;scene.add(road)}
stoa({x:-14,z:-14,len:14,depth:6,n:6});                      // the King's porch
stoa({x:15,z:-20,len:26,depth:7,n:11,wall:M.sky});           // the Painted Stoa
// a cheerful mural inside the Painted Stoa
{const c=document.createElement("canvas");c.width=1024;c.height=256;const g=c.getContext("2d");g.fillStyle="#fff4dc";g.fillRect(0,0,1024,256);
 for(let i=0;i<26;i++){const x=20+i*39,y=150+Math.sin(i)*20;g.fillStyle=["#e8826a","#4c8fd6","#f2c14e","#5fb548"][i%4];g.beginPath();g.arc(x,y-40,14,0,6.3);g.fill();g.fillRect(x-10,y-26,20,40)}
 g.strokeStyle="#f2c14e";g.lineWidth=10;g.strokeRect(5,5,1014,246);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;
 mesh(new THREE.PlaneGeometry(22,3.2),mat(0xffffff,0.9,{map:t}),15,3.1,-26.72,false,true)}
// Tholos: round council house with a cone roof
{const x=-24,z=8;mesh(new THREE.CylinderGeometry(6,6,4.4,40),M.cream,x,2.2,z);mesh(new THREE.CylinderGeometry(6.4,6.4,0.4,40),M.marble,x,4.6,z);mesh(new THREE.ConeGeometry(7.2,3,40),M.tile,x,6.3,z);mesh(new THREE.SphereGeometry(0.5,16,12),M.gold,x,7.9,z);
 const d=mesh(rbox(1.8,2.8,0.3,0.25),M.sky,x+3.7,1.4,z-4.6);d.lookAt(x+3.7*2,1.4,z-4.6*2);colliders.circ.push([x,z,6.4])}
// Fountain house with sparkling water
{const x=19,z=12,len=8;mesh(new THREE.BoxGeometry(len,4.2,0.5),M.cream,x,2.1,z-3.2);addBox(x-len/2,x+len/2,z-3.5,z-2.9);
 for(const sx of[-1,1]){mesh(new THREE.BoxGeometry(0.5,4.2,3.6),M.cream,x+sx*len/2,2.1,z-1.4);addBox(x+sx*len/2-0.3,x+sx*len/2+0.3,z-3.2,z+0.4)}
 for(let i=0;i<4;i++){const cx=x-len/2+1+i*(len-2)/3;mesh(new THREE.CylinderGeometry(0.32,0.36,3.6,16),M.column,cx,1.8,z+0.2);colliders.circ.push([cx,z+0.2,0.4])}
 mesh(rbox(len+0.4,0.5,4.2,0.1),M.marble,x,4.1,z-1.3);const rf=mesh(new THREE.BoxGeometry(len+0.8,0.24,4.8),M.tile,x,4.55,z-1.4);rf.rotation.x=0.18;
 mesh(rbox(len-1.2,0.7,1.4,0.12),M.marble,x,0.35,z-2.1);const w=mesh(new THREE.PlaneGeometry(len-1.6,1.1),M.water,x,0.66,z-2.1,false,true);w.rotation.x=-Math.PI/2;addBox(x-len/2+0.6,x+len/2-0.6,z-2.9,z-1.3);
 for(let i=0;i<3;i++){const sx=x-2.2+i*2.2;mesh(new THREE.SphereGeometry(0.18,12,10),M.gold,sx,1.9,z-2.85);const st=new THREE.Mesh(new THREE.CylinderGeometry(0.04,0.06,1.2,8),mat(0xbfe9ff,0.1,{transparent:true,opacity:0.7}));st.position.set(sx,1.25,z-2.7);scene.add(st)}}
// Altar of the Twelve Gods
{const x=3,z=-4;for(const [dx,dz,w,d] of [[0,-3,6,0.3],[-3,0,0.3,6],[3,0,0.3,6]]){mesh(rbox(w,0.9,d,0.1),M.marble,x+dx,0.45,z+dz);addBox(x+dx-w/2,x+dx+w/2,z+dz-d/2-0.1,z+dz+d/2+0.1)}
 for(const sx of[-1.9,1.9]){mesh(rbox(2.2,0.9,0.3,0.1),M.marble,x+sx,0.45,z+3);addBox(x+sx-1.1,x+sx+1.1,z+2.8,z+3.2)}
 mesh(rbox(1.6,1.1,1.1,0.12),M.marble,x,0.55,z-0.6);addBox(x-0.9,x+0.9,z-1.2,z)}
for(let i=0;i<26;i++){const a=i/26*Math.PI*2;const r=36+Math.random()*3;const x=Math.cos(a)*r,z=Math.sin(a)*r*0.95;if(z<-18&&Math.abs(x)<30)continue;house(x,z,rnd(5,7),rnd(4.5,6),rnd(3,4.2),-a-Math.PI/2)}
stall(-6,16,0.2,"#e8826a","#fff4dc");stall(-1,19,0.05,"#4c8fd6","#fff4dc");stall(10,22,-0.3,"#5fb548","#fff4dc");stall(-12,13,0.5,"#f2c14e","#fff4dc");
[[-5,17.2],[-5.4,17],[-4.7,16.6],[-1.4,20.1],[-0.6,20.3],[10.6,23.1],[11.1,22.6],[20.4,14.8],[17.6,14.4],[-11,14],[-17.8,-12.2],[-18.4,-12.5]].forEach(([x,z],i)=>{const m=mesh(ampG,i%4===3?M.blackclay:M.clay,x,0,z);m.scale.setScalar(rnd(1,1.4))});
[[-30,-6,6],[-28,-12,5.5],[29,-6,6],[31,0,5],[-6,30,5.5],[-20,24,6],[26,24,5.5],[-31,20,5]].forEach(a=>cypress(...a));
[[-26,-18,1.2],[26,-14,1.1],[-30,10,1.3],[30,14,1.2],[12,30,1.1],[-14,30,1.2],[22,-28,1.3],[-22,-26,1.1]].forEach(a=>tree(...a));
{const fl=new THREE.InstancedMesh(new THREE.SphereGeometry(0.09,8,6),mat(0xffffff,0.6),500);const m4=new THREE.Matrix4(),col=new THREE.Color();let k=0;
 for(let i=0;i<500;i++){const a=Math.random()*6.28,r=rnd(31.5,35);m4.makeTranslation(Math.cos(a)*r,0.12,Math.sin(a)*r);fl.setMatrixAt(k,m4);fl.setColorAt(k,col.set([0xffffff,0xf2c14e,0xe8826a,0xc05a9e,0x7aa8f0][i%5]));k++}scene.add(fl)}
{const g=new THREE.Group();g.position.set(85,0,95);scene.add(g);
 const rock=new THREE.IcosahedronGeometry(1,3);const p=rock.attributes.position;for(let i=0;i<p.count;i++){const v=new THREE.Vector3().fromBufferAttribute(p,i);if(v.y>0.35)v.y=0.35+(v.y-0.35)*0.15;p.setXYZ(i,v.x,v.y,v.z)}rock.computeVertexNormals();
 const r=new THREE.Mesh(rock,mat(0xd4b98c,0.95,{flatShading:true}));r.scale.set(48,34,28);r.position.y=2;g.add(r);
 const gr=new THREE.Mesh(new THREE.CylinderGeometry(30,34,1,24),M.leaf2);gr.scale.z=0.58;gr.position.y=13.6;g.add(gr);
 const P=new THREE.Group();P.position.set(-4,14.4,-2);P.rotation.y=0.6;g.add(P);
 const pm=M.marble;const b=new THREE.Mesh(new THREE.BoxGeometry(21,1.1,9.5),pm);b.position.y=0.55;P.add(b);
 const cg=new THREE.CylinderGeometry(0.5,0.55,6,12);for(let i=0;i<8;i++)for(const z of[-4.1,4.1]){const c=new THREE.Mesh(cg,pm);c.position.set(-9.2+i*2.63,4.1,z);P.add(c)}
 const en=new THREE.Mesh(new THREE.BoxGeometry(21,1.4,9.5),pm);en.position.y=7.8;P.add(en);
 const pd=new THREE.Mesh(new THREE.CylinderGeometry(0.01,5.2,21,3,1),M.tile);pd.rotation.z=Math.PI/2;pd.rotation.x=Math.PI/2;pd.scale.set(1,1,0.33);pd.position.y=9.2;P.add(pd)}
fire(-17,-10);fire(-10.6,-9.4);fire(3,-0.3);fire(15.6,14.6,0,"torch");fire(8,-14.5,0,"torch");fire(22,-14.5,0,"torch");fire(-22,3,0,"torch");fire(9,6,0,"torch");