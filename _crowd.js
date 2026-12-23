// ---- crowds: new people kitbashed from the Meshy figures (head of one, body of another), clothes re-dyed while skin stays skin ----
const KITTEX=new Map();
function redye(tex,hue,sat){const key=tex.uuid+"|"+hue;if(KITTEX.has(key))return KITTEX.get(key);const im=tex.image;const c=document.createElement("canvas");const W=Math.min(im.width,1024),H=Math.min(im.height,1024);c.width=W;c.height=H;const x=c.getContext("2d",{willReadFrequently:true});x.drawImage(im,0,0,W,H);
  const d=x.getImageData(0,0,W,H),p=d.data;const col=new THREE.Color(),hsl={};
  for(let i=0;i<p.length;i+=4){col.setRGB(p[i]/255,p[i+1]/255,p[i+2]/255);col.getHSL(hsl);const hd=hsl.h*360;
    const skin=(hd<58||hd>330)&&hsl.s>0.06&&hsl.l>0.22&&hsl.l<0.95;const grey=hsl.s<0.12;if(skin||grey)continue;
    col.setHSL(((hsl.h+hue/360)%1+1)%1,Math.min(1,hsl.s*(sat||1)),hsl.l);p[i]=col.r*255;p[i+1]=col.g*255;p[i+2]=col.b*255}
  x.putImageData(d,0,0);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.flipY=tex.flipY;KITTEX.set(key,t);return t}
function kitPart(gl,top,neck,hue,h){const o=gl.scene;o.updateMatrixWorld(true);const b=new THREE.Box3().setFromObject(o);const grp=new THREE.Group();
  o.traverse(m=>{if(!m.isMesh)return;let g=m.geometry.clone();g.applyMatrix4(m.matrixWorld);if(g.index)g=g.toNonIndexed();const P=g.attributes.position;const keep=[];
    for(let i=0;i<P.count;i+=3){const y=(P.getY(i)+P.getY(i+1)+P.getY(i+2))/3;const t=(y-b.min.y)/(b.max.y-b.min.y);if(top?t>neck:t<=neck)keep.push(i)}
    const ng=new THREE.BufferGeometry();for(const k in g.attributes){const a=g.attributes[k];const arr=new a.array.constructor(keep.length*3*a.itemSize);keep.forEach((v,n)=>arr.set(a.array.subarray(v*a.itemSize,(v+3)*a.itemSize),n*3*a.itemSize));ng.setAttribute(k,new THREE.BufferAttribute(arr,a.itemSize,a.normalized))}
    let mt=m.material.clone();mt.metalness=0;mt.roughness=Math.max(0.6,mt.roughness||0.6);if(hue&&mt.map&&mt.map.image)mt.map=redye(mt.map,hue,1.05);const me=new THREE.Mesh(ng,mt);me.castShadow=true;grp.add(me)});
  grp.position.y=-b.min.y;const w=new THREE.Group();w.add(grp);w.scale.setScalar(h/(b.max.y-b.min.y));return w}
const CROWD=[];
function spawnCrowd(){const list=ERA.crowd;if(!list)return;list.forEach((r,i)=>{Promise.all([getModel(r[0]),getModel(r[1])]).then(([H,Bd])=>{const h=(r[4]||1.42)*rnd(0.94,1.06);const g=new THREE.Group();
    g.add(kitPart(Bd,false,r[3]||0.55,r[2]||0,h));g.add(kitPart(H,true,r[3]||0.55,0,h));const holder=new THREE.Group();holder.add(g);scene.add(holder);contact(holder,0.8);
    const home=r[5]||[rnd(-20,20),rnd(-20,20)];const p={g:holder,inner:g,x:home[0],z:home[1],home,tx:home[0],tz:home[1],wait:rnd(0,4),t:Math.random()*9,spd:rnd(0.7,1.1),stay:r[6]};holder.position.set(p.x,0,p.z);holder.rotation.y=Math.random()*6;CROWD.push(p)}).catch(e=>console.warn("crowd",r,e))})}
function blocked(x,z){return solAt(x,z,.27)||colliders.circ.some(c=>Math.hypot(x-c[0],z-c[1])<c[2]+0.3)||colliders.box.some(b=>x>b[0]-0.3&&x<b[1]+0.3&&z>b[2]-0.3&&z<b[3]+0.3)}
function crowdTick(dt){for(const p of CROWD){p.t+=dt;const g=p.inner;
    if(p.wait>0){p.wait-=dt;g.position.y=0;g.rotation.z=Math.sin(p.t*0.9)*0.02;g.scale.y=1+Math.sin(p.t*2.1)*0.01;
      if(p.wait<=0&&!p.stay){for(let k=0;k<8;k++){const a=Math.random()*6.28,r=rnd(2,9);const tx=p.home[0]+Math.cos(a)*r,tz=p.home[1]+Math.sin(a)*r;if(!blocked(tx,tz)&&Math.hypot(tx,tz)<30){p.tx=tx;p.tz=tz;break}}}continue}
    const dx=p.tx-p.x,dz=p.tz-p.z,d=Math.hypot(dx,dz);if(d<0.2){p.wait=rnd(2,7);continue}
    const sx=dx/d*p.spd*dt,sz=dz/d*p.spd*dt;if(blocked(p.x+sx,p.z+sz)||Math.hypot(p.x+sx-st.px,p.z+sz-st.pz)<0.8){p.wait=rnd(0.5,2);continue}
    p.x+=sx;p.z+=sz;p.g.position.set(p.x,0,p.z);const yaw=Math.atan2(dx,dz);let dy=yaw-p.g.rotation.y;dy=Math.atan2(Math.sin(dy),Math.cos(dy));p.g.rotation.y+=dy*Math.min(1,dt*6);
    const ph=p.t*p.spd*7;g.position.y=Math.abs(Math.sin(ph))*0.05;g.rotation.z=Math.sin(ph)*0.06;g.rotation.x=0.05}}
