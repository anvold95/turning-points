# find surfaces that lie in the same plane and overlap (they flicker): python3 zf.py PAGE
import json,sys,subprocess
js=r"""
for(let i=0;i<30;i++){step(.1);await new Promise(r=>setTimeout(r,150))}
const T=THREE,G=new Map(),out=new Map(),v=[0,1,2].map(()=>new T.Vector3()),e1=new T.Vector3(),e2=new T.Vector3(),n=new T.Vector3(),M=new T.Matrix4(),I=new T.Matrix4();
let nt=0;D.scene.updateMatrixWorld(true);
D.scene.traverse(o=>{if(!o.isMesh||o.isSkinnedMesh||!o.visible||!o.geometry||!o.geometry.attributes.position)return;let q=o,ok=true;while(q){if(!q.visible)ok=false;q=q.parent}if(!ok)return;const m=Array.isArray(o.material)?o.material[0]:o.material;if(!m||m.transparent||m.depthWrite===false||m.polygonOffset)return;const p=o.geometry.attributes.position,ix=o.geometry.index,N=(ix?ix.count:p.count)/3,K=o.isInstancedMesh?o.count:1;if(N*K>400000)return;
for(let k=0;k<K;k++){M.copy(o.matrixWorld);if(o.isInstancedMesh){o.getMatrixAt(k,I);M.multiply(I)}
for(let t=0;t<N;t++){for(let j=0;j<3;j++){const a=ix?ix.getX(t*3+j):t*3+j;v[j].fromBufferAttribute(p,a).applyMatrix4(M)}
e1.subVectors(v[1],v[0]);e2.subVectors(v[2],v[0]);n.crossVectors(e1,e2);const A=n.length()/2;if(A<.6)continue;n.normalize();const ax=Math.abs(n.x)>.999?0:Math.abs(n.y)>.999?1:Math.abs(n.z)>.999?2:-1;if(ax<0)continue;nt++;
const c=v.map(q=>q.toArray()),d=c[0][ax],s=n.getComponent(ax)>0?1:-1,u=(ax+1)%3,w=(ax+2)%3;const key=ax+"|"+s+"|"+Math.round(d*50);
const r={c:c.map(q=>[q[u],q[w]]),d,m:m.uuid,col:m.color?m.color.getHexString():"",nm:(o.name||m.name||"").slice(0,20),id:o.id+":"+k,ax,A};for(const z of[0]){if(!G.has(key))G.set(key,[]);G.get(key).push(r)}}}});
const inside=(P,x,y)=>{const f=(a,b)=>(x-b[0])*(a[1]-b[1])-(a[0]-b[0])*(y-b[1]);const a=f(P[0],P[1]),b=f(P[1],P[2]),c=f(P[2],P[0]);return(a>1e-3&&b>1e-3&&c>1e-3)||(a<-1e-3&&b<-1e-3&&c<-1e-3)};
for(const L of G.values()){if(L.length>3000)continue;for(let i=0;i<L.length;i++)for(let j=0;j<L.length;j++){const a=L[i],b=L[j];if(a.id===b.id&&a.m===b.m||a.A>b.A||Math.abs(a.d-b.d)>.012)continue;let h=0;let px,py;for(let q=0;q<12;q++){let s=((q*7+3)%13)/13,t=((q*5+2)%11)/11;if(s+t>1){s=1-s;t=1-t}const P=a.c,x=P[0][0]*(1-s-t)+P[1][0]*s+P[2][0]*t,y=P[0][1]*(1-s-t)+P[1][1]*s+P[2][1]*t;if(inside(b.c,x,y)){h++;px=x;py=y}}if(!h)continue;const ar=a.A*h/12;if(a.ax===1&&a.d>.3)continue;const pos=[0,0,0];pos[a.ax]=a.d;pos[(a.ax+1)%3]=px;pos[(a.ax+2)%3]=py;const k=[a.nm+"#"+a.col,b.nm+"#"+b.col].sort().join(" / ")+" "+"xyz"[a.ax]+"="+a.d.toFixed(1);const o=out.get(k)||{ar:0,n:0,pos:pos.map(q=>+q.toFixed(1)),same:a.m===b.m};o.ar+=ar;o.n++;out.set(k,o)}}
const R=[...out].sort((a,b)=>b[1].ar-a[1].ar).slice(0,40).map(([k,o])=>Math.round(o.ar)+" m2 n"+o.n+(o.same?" same ":" ")+k+" @"+o.pos);document.title="ZF";console.error("ZFR "+nt+"\n"+R.join("\n"))
"""
json.dump([["z",js,200]],open('/tmp/zf.json','w'))
