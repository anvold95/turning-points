// ---------- the plot for your school ----------
{const g=new THREE.Group();g.position.set(-3,0,26);scene.add(g);
 for(const [x,z,w,d] of [[0,-4,8,0.3],[0,4,8,0.3],[-4,0,0.3,8],[4,0,0.3,8]])mesh(rbox(w,0.16,d,0.06),M.marble,x,0.08,z,false,true,g);
 const c=document.createElement("canvas");c.width=256;c.height=96;const x=c.getContext("2d");x.fillStyle="#fff4dc";x.fillRect(0,0,256,96);x.strokeStyle="#e8826a";x.lineWidth=8;x.strokeRect(4,4,248,88);x.fillStyle="#5a3a22";x.font="bold 30px Marcellus, Georgia, serif";x.textAlign="center";x.fillText("Your school",128,60);
 const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;mesh(new THREE.PlaneGeometry(1.5,0.56),mat(0xffffff,0.8,{map:t,side:THREE.DoubleSide}),0,1.4,-4.2,false,false,g);
 mesh(new THREE.CylinderGeometry(0.06,0.06,1.4,6),M.wood,0,0.7,-4.25,true,true,g)}
