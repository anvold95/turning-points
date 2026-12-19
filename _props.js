// ======================= PROPS =======================
// Meshy-made trees, houses and vehicles, scattered where the hand-built scene leaves room.
// Era config (optional override): props:[[model,height,count,radius,zone]]  zone: "edge" (houses) | "any"
const PROPSETS={athens:[["p_house_greek",5,3,2.6,"edge"],["p_house_greek",8.5,7,2.6,"far"],["p_olive",4.2,4,0.7,"any"],["p_cypress",6.5,3,0.6,"edge"],["p_cart",1.7,1,1.3,"any"]],
 liang:[["p_house_liang",8.84,9,2.8,"far"],["p_pine_cn",5.5,4,0.7,"any"],["p_cart",1.7,1,1.3,"any"]],
 rome:[["p_tent_roman",3.2,4,2.2,"edge"],["p_cypress",6.5,2,0.6,"edge"],["p_oak",5.5,2,0.8,"edge"],["p_cart",1.7,2,1.3,"any"]],
 cordoba:[["p_house_cordoba",9.35,9,2.7,"far"],["p_palm",6.5,4,0.5,"any"],["p_olive",4,2,0.7,"any"],["p_cart",1.7,1,1.3,"any"]],
 konigsberg:[["p_house_konig",11.049999999999999,9,2.7,"far"],["p_oak",5.5,4,0.8,"any"],["p_carriage",2.4,1,1.6,"any"]],
 paris1791:[["p_house_paris",12.75,9,2.4,"far"],["p_oak",5.5,3,0.8,"any"],["p_carriage",2.4,2,1.6,"any"],["p_cart",1.7,1,1.3,"any"]],
 paris1943:[["p_house_paris",12.75,9,2.4,"far"],["p_car_1943",1.6,2,1.7,"any"]],
 jerusalem:[["p_house_jeru",9.35,9,2.7,"far"],["p_palm",6.5,2,0.5,"any"],["p_cypress",6.5,2,0.6,"edge"],["p_olive",4,1,0.7,"any"],["p_car_1961",1.45,2,1.6,"any"]],
 today:[["p_house_today",11.9,9,2.8,"far"],["p_oak",5.5,4,0.8,"any"],["p_car_today",1.5,3,1.6,"any"]]};
const PROPS=[];
function spawnProps(){const list=ERA.props||PROPSETS[ERA.key];if(!list)return;let seed=7+ERA.key.length*131;const R=()=>(seed=(seed*16807)%2147483647)/2147483647;
  const keep=[[ERA.start[0],ERA.start[1],5]];(ERA.npcs||[]).forEach(n=>keep.push([n.x,n.z,3.5]));(ERA.claims||[]).forEach(n=>keep.push([n.x,n.z,3]));(ERA.activities||[]).forEach(n=>keep.push([n.x,n.z,3]));((ERA.citizens||{}).spots||[]).forEach(p=>keep.push([p[0],p[1],2.2]));
  const free=(x,z,r)=>{if(keep.some(k=>Math.hypot(x-k[0],z-k[1])<k[2]+r))return false;if(floorAt(x,z)!==0)return false;for(let a=0;a<6.28;a+=0.52)for(const q of [r,r*0.5])if(blocked(x+Math.cos(a)*q,z+Math.sin(a)*q)||floorAt(x+Math.cos(a)*q,z+Math.sin(a)*q)!==0)return false;return !blocked(x,z)};
  const spots=[];list.forEach(([m,h,n,r,zone])=>{for(let i=0;i<n;i++){let ok=null;for(let t=0;t<60&&!ok;t++){let x,z;if(zone==="far"){const a=(i+R()*0.6)/n*6.283,d=46+R()*16;ok=[Math.cos(a)*d,Math.sin(a)*d];break}if(zone==="edge"){const a=R()*6.283,d=19+R()*7;x=Math.cos(a)*d;z=Math.sin(a)*d*0.95}else{x=(R()*2-1)*17;z=(R()*2-1)*17}if(free(x,z,r))ok=[x,z]}
      if(!ok)continue;if(zone!=="far"){keep.push([ok[0],ok[1],r+0.8]);colliders.circ.push([ok[0],ok[1],r*0.8])}spots.push([m,h,ok[0],ok[1],zone!=="any"?Math.atan2(-ok[0],-ok[1])+(R()-0.5)*0.4:R()*6.283,r])}});
  spots.forEach(([m,h,x,z,ry,r])=>getModel(m).then(g=>{const o=g.scene.clone(true),bb=new THREE.Box3().setFromObject(o),s=h/Math.max(0.01,bb.max.y-bb.min.y),hold=new THREE.Group();
    o.scale.multiplyScalar(s);o.position.set(-(bb.min.x+bb.max.x)/2*s,-bb.min.y*s,-(bb.min.z+bb.max.z)/2*s);o.traverse(q=>{if(q.isMesh){q.castShadow=true;q.receiveShadow=true;if(q.material){q.material.metalness=0;q.material.roughness=0.85}}});
    hold.add(o);hold.position.set(x,0,z);hold.rotation.y=ry;scene.add(hold);PROPS.push({m,g:hold,x,z,r})}).catch(e=>console.warn("prop",m,e)))}
