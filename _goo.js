// ======================= WHAT RUNS HAS A BODY =======================
// The columns of the flow are not drawn as tiles. They are poured together into one skin: sheets that round off at the rim, tongues that hang over an edge, ropes that fall.
// F says how far inside the stuff a point is; where it is nought, there the skin is laid. Lava is thick and heavy, water the same but thin.
const GO={G:.2,B:[new Map(),new Map()],pool:[],job:[null,null],R:.56,nx:0},GOB=8;
const goKey=(a,b,c)=>((a+2048)*4096+(c+2048))*256+(b+128);
function goBlk(M,a,b,c){const k=goKey(a,b,c);let q=M.get(k);if(!q){q=GO.pool.pop()||{F:new Float32Array(512),V:new Float32Array(1536),E:new Float32Array(512)};q.F.fill(-.6);q.V.fill(0);q.E.fill(0);q.a=a;q.b=b;q.c=c;M.set(k,q)}return q}
let _gB=null,_gM=null;
// one more piece of stuff at a node, melted together with what is there
function goPut(M,i,j,k,f,vx,vy,vz,e,s){const a=i>>3,b=j>>3,c=k>>3;let q=_gB;if(!q||_gM!==M||q.a!==a||q.b!==b||q.c!==c){q=_gB=goBlk(M,a,b,c);_gM=M}const n=(i&7)+8*(j&7)+64*(k&7),o=q.F[n],h=Math.max(0,s-Math.abs(o-f))/s,w=f>o?1-h*.5:h*.5;q.F[n]=Math.max(o,f)+h*h*s*.25;const V=q.V;V[n*3]+=(vx-V[n*3])*w;V[n*3+1]+=(vy-V[n*3+1])*w;V[n*3+2]+=(vz-V[n*3+2])*w;q.E[n]+=(e-q.E[n])*w}
function goRope(M,ax,ay,az,bx,by,bz,r,r2,v,e,s){const G=GO.G,p=Math.max(r,r2)+.26,X=bx-ax,Y=by-ay,Z=bz-az,l2=X*X+Y*Y+Z*Z||1e-6,l=Math.sqrt(l2),x0=Math.floor((Math.min(ax,bx)-p)/G),x1=Math.ceil((Math.max(ax,bx)+p)/G),y0=Math.floor((Math.min(ay,by)-p)/G),y1=Math.ceil((Math.max(ay,by)+p)/G),z0=Math.floor((Math.min(az,bz)-p)/G),z1=Math.ceil((Math.max(az,bz)+p)/G);
 for(let k=z0;k<=z1;k++)for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++){const x=i*G-ax,y=j*G-ay,z=k*G-az,t=Math.max(0,Math.min(1,(x*X+y*Y+z*Z)/l2)),f=r+(r2-r)*t-Math.hypot(x-X*t,y-Y*t,z-Z*t);if(f>-.26)goPut(M,i,j,k,f,X/l*v,Y/l*v,Z/l*v,e,s)}}
function*goJob(t){const M=GO.B[t],G=GO.G,R=GO.R,R2=R*R,L=[],S=t?.20:.13,lift=t?.07:.025,mn=t?.02:.022;for(const q of M.values())GO.pool.push(q);M.clear();if(GO.pool.length>500)GO.pool.length=500;_gB=null;
 // who lies still in a sheet, and who is on his way down
 for(const c of FW.L){if(c.t!==t)continue;c.dh=c.dh===undefined?c.h*.6:c.dh+(c.h-c.dh)*.55;c.st=0;c.sh=c.h>=mn||c.dh>=mn*1.5;c.wd=!t&&Math.abs(c.f+c.h-LAND.wl)<.08&&landH(c.x,c.z)<LAND.wl-.06&&fwPlane(c.x,c.z);if(c.sh)L.push(c)}
 for(const c of L)for(let d=0;d<4;d++){const n=c.n[d],m=n&&!n.b&&n.c;if(m&&m.on&&m.t===t&&m.sh&&c.f+c.dh-m.f-m.dh>.27&&(c.q[d]>3e-4||c.f-m.f>.27&&c.h<.5)){m.st=Math.max(m.st,1);if(c.f-m.f>.27&&c.h<.6)c.st=2}}
 yield;
 // sheets: the height is shared between neighbours, so there are no steps in it
 const H=new Map(),dab=(x,z,s,c,w0)=>{const i0=Math.ceil((x-R)/G),i1=Math.floor((x+R)/G),k0=Math.ceil((z-R)/G),k1=Math.floor((z+R)/G);for(let i=i0;i<=i1;i++)for(let k=k0;k<=k1;k++){const X=i*G-x,Z=k*G-z,r=1-(X*X+Z*Z)/R2;if(r<=0)continue;const u=Math.max(-.5,Math.min(.5,X*2))+.5,v=Math.max(-.5,Math.min(.5,Z*2))+.5,g=(c.cf[0]*(1-u)+c.cf[1]*u)*(1-v)+(c.cf[2]*(1-u)+c.cf[3]*u)*v,y=Math.max(s,Math.min(g+.03,s+.16)),w=r*r*w0,K=(i+16384)*32768+k+16384;let A=H.get(K);if(!A)H.set(K,A=[]);let a=null;for(const q of A)if(Math.abs(q[1]/q[0]-y)<.32){a=q;break}if(!a)A.push(a=[0,0,0,0,0,i,k]);a[0]+=w;a[1]+=w*y;a[2]+=w*c.vx;a[3]+=w*c.vz;a[4]+=w*Math.min(1,c.ag*.02)}};
 let n=0;for(const c of L){if(!c.wd&&c.st<2){const s=c.f+c.dh+lift;dab(c.x,c.z,s,c,1);for(let d=0;d<4;d++){const q=c.n[d];if(q&&q.b&&q.b.t===t&&Math.abs(q.b.y-c.f-c.dh)<.5)dab(c.x+FWX[d]*.5,c.z+FWZ[d]*.5,q.b.y+.01,c,1);else if(q&&!q.b&&q.c&&q.c.wd)dab(c.x+FWX[d]*.5,c.z+FWZ[d]*.5,LAND.wl+.01,c,1)}}if(++n%90===0)yield}
 n=0;for(const A of H.values()){for(const a of A){const y=a[1]/a[0],co=(a[0]/1.13-.40)*.62;if(co<-.25)continue;const vx=a[2]/a[0],vz=a[3]/a[0],e=a[4]/a[0],j1=Math.ceil((y+.26)/G);for(let j=Math.floor((y-.55)/G);j<=j1;j++){const f0=y-j*G,k=.16,h=Math.max(0,k-Math.abs(f0-co))/k,f=Math.min(f0,co)-h*h*k*.25;if(f>-.26)goPut(M,a[5],j,a[6],Math.min(f,.5),vx,0,vz,e,.08)}}if(++n%700===0)yield}
 // tongues and ropes
 n=0;for(const c of L){if(c.wd)continue;const rO=q=>(t?.20+.42*Math.min(q.dh,.32):.16+.28*Math.min(q.dh,.3))*(.80+.42*lnz(q.x*.8+7,q.z*.8-T*(t?.05:.4))),r=rO(c),y=c.f+Math.max(c.dh-r,-r*(t?.30:.12)),v=t?.55:2.4;if(c.st===2)goRope(M,c.x,y,c.z,c.x,y-.01,c.z,r*1.08,r*1.08,.1,0,S);
  for(let d=0;d<4;d++){const q=c.n[d],m=q&&!q.b&&q.c;if(!m||!m.on||m.t!==t||!m.sh||m.wd)continue;const D=c.f+c.dh-m.f-m.dh;if(D<-.27||D<=.27&&(!(c.st===2||m.st===2)||d%2&&Math.abs(D)<1e-6))continue;if(D<=.27){if(D<0)continue;const b=rO(m);goRope(M,c.x,y,c.z,m.x,m.f+Math.max(m.dh-b,-b*.30),m.z,r,b,v*.3,0,S);continue}
   if(c.q[d]<3e-4&&c.st<2)continue;const b=rO(m),my=m.f+Math.max(m.dh-b,-b*.3),fl=Math.min(1,c.q[d]*(t?14:9)),w=r*(.72+.40*fl),X=FWX[d],Z=FWZ[d];
   if(D>.85){const lx=c.x+X*.40,lz=c.z+Z*.40,ly=c.f+Math.min(c.dh,.5)-w*.75;goRope(M,c.x,y,c.z,lx,ly,lz,w,w,v*.6,0,S);const lo=Math.max(my,ly-14);goRope(M,lx,ly,lz,m.x-X*.03,lo,m.z-Z*.03,w,Math.max(t?.14:.12,w*(t?.80:.88)),v*(t?1.1:1.6),0,S);goRope(M,m.x,my,m.z,m.x,my-.01,m.z,b*1.25,b*1.25,.2,0,S)}
   else goRope(M,c.x,y+.03,c.z,m.x,my+.03,m.z,w,Math.max(w*.92,b*.9),v,0,S)}
  if(c.st===2)for(const e of[-1,1]){const K=FW.C.get(fwKey(c.i+1,c.j+e));if(K)for(const m of K)if(m.t===t&&m.sh&&!m.wd&&Math.abs(m.f-c.f)<1.7){const b=rO(m),u=m.f>c.f?-1:1;goRope(M,c.x,y,c.z,m.x,m.f+Math.max(m.dh-b,-b*.3),m.z,r*.92,b*.92,v*u,0,S);break}}
  if(c.src&&c.src.y-c.f-c.dh>.4)goRope(M,c.x,Math.min(c.src.y+.1,c.f+14),c.z,c.x,c.f+c.dh-.05,c.z,r*1.15,r,v*1.5,0,S);if(++n%28===0)yield}
 // the skin
 let e=GO.nx?null:0;const T_=FW.t[t],P=T_.P,N=T_.N,V=T_.V,E=T_.E,I=T_.I;let nv=0,ni=0;const W=10,f=new Float32Array(1000),id=new Int32Array(1000),bl=new Array(27),mv=P.length/3-8,mi=I.length-8;n=0;
 for(const q of[...M.values()]){let any=0,neg=0;for(let i=0;i<512;i++)q.F[i]>0?any=1:neg=1;
  for(let z=-1;z<2;z++)for(let y=-1;y<2;y++)for(let x=-1;x<2;x++)bl[(x+1)+3*(y+1)+9*(z+1)]=x||y||z?M.get(goKey(q.a+x,q.b+y,q.c+z)):q;if(!any){let g=0;for(const b of bl)if(b&&b!==q){g=1;break}if(!g)continue}
  let at=0;for(let z=-1;z<9;z++)for(let y=-1;y<9;y++)for(let x=-1;x<9;x++){const b=bl[((x>>3)+1)+3*((y>>3)+1)+9*((z>>3)+1)];f[at++]=b?b.F[(x&7)+8*(y&7)+64*(z&7)]:-.6}
  id.fill(-1);const v0=nv;for(let z=0;z<9;z++)for(let y=0;y<9;y++)for(let x=0;x<9;x++){const o=x+W*y+100*z;let mk=0,sx=0,sy=0,sz=0,c=0;for(let k=0;k<8;k++)if(f[o+(k&1)+W*(k>>1&1)+100*(k>>2)]>0)mk|=1<<k;if(!mk||mk===255)continue;for(let k=0;k<8;k++)for(let a=0;a<3;a++){if(k>>a&1)continue;const k2=k|1<<a;if((mk>>k&1)===(mk>>k2&1))continue;const g0=f[o+(k&1)+W*(k>>1&1)+100*(k>>2)],g1=f[o+(k2&1)+W*(k2>>1&1)+100*(k2>>2)],u=g0/(g0-g1);sx+=(k&1)+(a===0?u:0);sy+=(k>>1&1)+(a===1?u:0);sz+=(k>>2)+(a===2?u:0);c++}
    if(nv>=mv)continue;sx/=c;sy/=c;sz/=c;let gx=0,gy=0,gz=0,vx=0,vy=0,vz=0,ee=0;for(let k=0;k<8;k++){const a=k&1,b=k>>1&1,d=k>>2,F_=f[o+a+W*b+100*d],wx=a?sx:1-sx,wy=b?sy:1-sy,wz=d?sz:1-sz;gx-=(a?1:-1)*F_*wy*wz;gy-=(b?1:-1)*F_*wx*wz;gz-=(d?1:-1)*F_*wx*wy;const X=x-1+a,Y=y-1+b,Z=z-1+d,B=bl[((X>>3)+1)+3*((Y>>3)+1)+9*((Z>>3)+1)];if(B){const n_=(X&7)+8*(Y&7)+64*(Z&7),w=wx*wy*wz;vx+=B.V[n_*3]*w;vy+=B.V[n_*3+1]*w;vz+=B.V[n_*3+2]*w;ee+=B.E[n_]*w}}
    const gl=Math.hypot(gx,gy,gz)||1,i=nv*3;P[i]=(q.a*8+x-1+sx)*G;P[i+1]=(q.b*8+y-1+sy)*G;P[i+2]=(q.c*8+z-1+sz)*G;N[i]=gx/gl;N[i+1]=gy/gl;N[i+2]=gz/gl;V[i]=vx;V[i+1]=vy;V[i+2]=vz;E[nv]=ee;id[o]=nv++}
  for(let z=1;z<9;z++)for(let y=1;y<9;y++)for(let x=1;x<9;x++){const o=x+W*y+100*z,a=f[o]>0;const face=(o2,A,B,up)=>{const b=f[o2]>0;if(a===b||ni>=mi)return;const p=id[o],q1=id[o-A],r=id[o-A-B],s=id[o-B];if(p<0||q1<0||r<0||s<0)return;if(a){I[ni++]=p;I[ni++]=q1;I[ni++]=r;I[ni++]=p;I[ni++]=r;I[ni++]=s}else{I[ni++]=p;I[ni++]=r;I[ni++]=q1;I[ni++]=p;I[ni++]=s;I[ni++]=r}};if(x<9)face(o+1,W,100,0);if(y<9)face(o+W,100,1,1);if(z<9)face(o+100,1,W,0)}
  if(++n%5===0)yield}
 T_.nv=nv;T_.ni=ni}
function goShow(t){const e=FW.t[t],g=e.m.geometry;for(const[k,a]of[["position",e.P],["normal",e.N],["fv",e.V],["ed",e.E]]){const b=g.attributes[k];b.array.set(a.subarray(0,e.nv*b.itemSize));b.updateRange.count=e.nv*b.itemSize;b.needsUpdate=true}g.index.array.set(e.I.subarray(0,e.ni));g.index.updateRange.count=e.ni;g.index.needsUpdate=true;g.setDrawRange(0,e.ni);e.m.visible=e.ni>0}
if(ILLU>1){
 fwMesh=function(t){const n=LITE?22000:42000,g=new THREE.BufferGeometry(),e={P:new Float32Array(n*3),N:new Float32Array(n*3),V:new Float32Array(n*3),E:new Float32Array(n),I:new Uint32Array(n*6),nv:0,ni:0};for(const[k,z]of[["position",3],["normal",3],["fv",3],["ed",1]]){const a=new THREE.BufferAttribute(new Float32Array(n*z),z);a.usage=THREE.DynamicDrawUsage;g.setAttribute(k,a)}const I=new THREE.BufferAttribute(new Uint32Array(n*6),1);I.usage=THREE.DynamicDrawUsage;g.setIndex(I);g.setDrawRange(0,0);const m=e.m=new THREE.Mesh(g,fwMat(t));m.frustumCulled=false;m.castShadow=false;m.raycast=()=>{};m.userData.noBatch=m.userData.noMap=1;m.renderOrder=t?1:3;m.visible=false;scene.add(m);return FW.t[t]=e};
 fwDraw=function(){for(let t=0;t<2;t++){if(!FW.L.some(c=>c.t===t)){GO.job[t]=null;if(FW.t[t])FW.t[t].m.visible=false;continue}if(!FW.t[t])fwMesh(t);if(GO.job[t]){GO.nx|=1<<t;continue}_fwW.clear();GO.job[t]=goJob(t)}};
 const o=fwTick;fwTick=function(dt){o(dt);const t0=performance.now(),mx=LITE?2.2:3;for(let t=0;t<2;t++){const j=GO.job[t];if(!j)continue;_gB=null;let d=false;while(!d&&performance.now()-t0<mx)d=j.next().done;if(d){GO.job[t]=null;goShow(t);if(GO.nx&1<<t){GO.nx&=~(1<<t);FW.dw=1}}}};
}
const GOV=`
#ifndef POOL
attribute vec3 fv;attribute float ed;
#endif
uniform float wT;varying vec3 vW;varying vec3 vN;varying vec3 vF;varying float vE;varying float vB;
#include <fog_pars_vertex>
void main(){
#ifdef POOL
 vec3 fv=vec3(.07,0.,.045);float ed=.62;vec4 w4=vec4(position,1.);vec3 nn=normal;
#ifdef USE_INSTANCING
 w4=instanceMatrix*w4;
#endif
 vec3 p=(modelMatrix*w4).xyz;
#else
 vec3 p=position,nn=normal;
#endif
 float v=length(fv);vec3 d=fv/max(v,.001);
 // lumps that travel with it
 float w=sin(p.y*3.7+wT*GOS+sin(p.x*2.1+1.)*1.7+sin(p.z*2.4)*1.7)*.6+sin(p.y*6.9+wT*GOS*1.7+p.x*3.3-p.z*2.9)*.4,fall=abs(d.y)*min(1.,v*3.);vB=w;p+=nn*(w*(GOA*(.35+fall)));
 
#ifdef POOL
 nn=vec3(0.,1.,0.);
#endif
 vW=p;vN=nn;vF=fv;vE=ed;vec4 mvPosition=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mvPosition;
#include <fog_vertex>
}`,GON=`float h3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
// the pattern goes with the stuff and is drawn out the way it runs
vec3 along(vec3 p){return p*vec3(1.,.42,1.);}
`,GOP="#include <common>\n#include <fog_pars_fragment>\nvarying vec3 vW;varying vec3 vN;varying vec3 vF;varying float vE;varying float vB;\n";
if(ILLU>1)fwMat=function(t){
 const lava=GOP+LQN+GON+`uniform float wT;uniform vec3 sD,sC,sK,ho,mi;vec3 hot(float t){t=clamp(t,0.,1.2);return vec3(2.6,.10,.0)*smoothstep(.0,.50,t)+vec3(1.7,1.25,.0)*smoothstep(.34,.95,t)+vec3(.5,1.1,.42)*smoothstep(.74,1.2,t);}
void main(){vec3 n=normalize(vN),V=normalize(cameraPosition-vW);float v=length(vF);vec3 d=vF/max(v,.001),F=d*min(v,1.6);
 float P=3.2,f0=fract(wT/P),f1=fract(wT/P+.5),k=abs(1.-2.*f0);vec3 a=along(vW-F*(f0-.5)*P),b=along(vW-F*(f1-.5)*P+3.7);
 float b1=mix(n3(a*1.9),n3(b*1.9),k),b2=mix(n3(a*4.6+b1*1.5),n3(b*4.6+b1*1.5),k),h=b1*.68+b2*.32;
 float nr=1.-smoothstep(5.,17.,length(cameraPosition-vW)),b3=nr>.01?mix(n3(a*13.+b2*3.),n3(b*13.+b2*3.),k):.5,wr=(1.-abs(2.*b3-1.))*nr;// close to, the skin is wrinkled
 h+=(b3-.5)*.07*nr;
 // it cools where it lies still: a soft dark skin, in folds, never sharp
 float cool=smoothstep(.0,1.,vE)*.20+.10*(1.-smoothstep(.0,.5,v)),sk=smoothstep(.50,.74,h+cool-.05*vB);
 vec3 dx=dFdx(vW),dy=dFdy(vW);float hh=h*.055+sk*(.018+wr*.010)+wr*.004;vec3 r1=cross(dy,n),r2=cross(n,dx);float dt=dot(dx,r1);vec3 g=(dFdx(hh)*r1+dFdy(hh)*r2)*sign(dt)/max(abs(dt),1e-7);float gn_=length(g);n=normalize(n-g*min(1.,1.1/max(gn_,1e-4)));if(dot(n,V)<0.)n=normalize(n-V*dot(n,V)*1.05);
 float nv=max(dot(n,V),0.),T_=mix(.30,.98,smoothstep(.28,.78,1.-h+.16*vB+.10*(1.-abs(2.*b2-1.))))*mix(.42,1.,pow(nv,.8));T_-=.09*wr*wr*(1.-sk);T_=mix(T_,.10+.10*b2+.30*pow(1.-wr,6.)*nr,sk);
 vec3 col=hot(T_)*(.94+.06*sin(wT*1.3+b1*9.));vec3 rock=vec3(.030,.018,.016);col=mix(col,col*.55+rock*(sC*max(dot(n,sD),0.)+sK),sk);
 // wet and heavy: the light slides on it
 vec3 r=reflect(-V,n);float s=max(dot(r,sD),0.);col+=sC*(pow(s,90.)*1.1+pow(s,14.)*.10)+mix(ho,mi,clamp(r.y,0.,1.))*(.03+.34*pow(1.-nv,4.));gl_FragColor=vec4(col,1.);`+lqEnd,
 wat=GOP+"uniform vec4 rg[12];\n"+LQN+LQG+GON+LQR+`void main(){vec3 n=normalize(vN),V=normalize(cameraPosition-vW);float v=length(vF),D=length(cameraPosition-vW);vec3 d=vF/max(v,.001),F=d*min(v,3.5);float up=smoothstep(.55,.95,n.y);
 float P=1.5,f0=fract(wT/P),f1=fract(wT/P+.5),k=abs(1.-2.*f0);vec3 a=along(vW-F*(f0-.5)*P),b=along(vW-F*(f1-.5)*P+3.7);
 float b1=mix(n3(a*3.1),n3(b*3.1),k),b2=mix(n3(a*8.3),n3(b*8.3),k),b3=mix(n3(a*19.),n3(b*19.),k)*(1.-smoothstep(12.,26.,D)),f=0.;vec2 rr=rings(vW.xz,f)*up;
 float hh=(b1*.050+b2*.022+b3*.005)*(.45+.55*min(1.,v));vec3 dx=dFdx(vW),dy=dFdy(vW),r1=cross(dy,n),r2=cross(n,dx);float dt=dot(dx,r1);vec3 g=(dFdx(hh)*r1+dFdy(hh)*r2)*sign(dt)/max(abs(dt),1e-7);float gn_=length(g);n=normalize(n-g*min(1.,.9/max(gn_,1e-4))-vec3(rr.x,0.,rr.y));if(dot(n,V)<0.)n=normalize(n-V*dot(n,V)*1.05);
 float nv=max(dot(n,V),.001),Fz=.025+.75*pow(1.-nv,4.);vec3 ti=vec3(.10,.42,.55),light=sC*.30+sK*.75,deep=(ti*vec3(.10,.30,.40)+vec3(.003,.018,.034))*light,back=deep;float th=.5,al=1.;vec2 uv=gl_FragCoord.xy/scS;
 // clear, and it bends what lies behind it as a lens does
 if(scOn>.5){float z=-(viewMatrix*vec4(vW,1.)).z,z0=lz(texture2D(scD,uv).r);vec3 vn=mat3(viewMatrix)*n;vec2 u=clamp(uv-vn.xy*min(.10,.055*min(z0-z,1.)/max(z*.16,.5)),.001,.999);float z1=lz(texture2D(scD,u).r);if(z1<z){u=uv;z1=z0;}th=clamp((z1-z)*D/max(z,.01),0.,mix(.40,6.,up))+.16*(1.-up);back=min(texture2D(scC,u).rgb,vec3(6.))*mix(.70,.90,up);}else al=.7;
 vec3 T_=exp(-th*mix(vec3(3.4,1.05,.62),vec3(1.15,.34,.22),up));vec3 col=back*T_+deep*2.2*(1.-T_);vec3 r=reflect(-V,n);vec3 re=mirr(vW+n*.04,r,h2(gl_FragCoord.xy)*.8,0.);col=mix(col,re,Fz);
 float s=max(dot(r,sD),0.);col+=sC*(pow(s,260.)*2.6+pow(s,30.)*.10)*(1.-nt);
 // white where it is torn: in the fall and where it hurries
 float ti_=b1*.40+b2*.38+b3*.22,fo=smoothstep(.54-.10*min(1.,v*.4),.66,ti_)*smoothstep(.4,2.,v)*mix(.88,.55,up);fo=max(fo,clamp(f*.7,0.,1.));col=mix(col,vec3(.88,.95,.98)*(light*.9+.10),fo);gl_FragColor=vec4(col,max(al,fo));`+lqEnd;
 const m=new THREE.ShaderMaterial({fog:true,transparent:!t,uniforms:lqU({rg:WATU.rg,mx:{value:1}}),vertexShader:"#define GOS "+(t?"1.5":"4.0")+"\n#define GOA "+(t?".062":".022")+"\n"+GOV,fragmentShader:t?lava:wat});m.name=t?"lava_run":"water_run";m.userData.wat=1;if(t)m.userData.emit=[3.4,.85,.10];else m.userData.lq=1;return m};
// what stands in the crater and down in the caves is the same stuff, lying still
if(ILLU>1){const o=lvMake;lvMake=function(){o();const m=fwMat(1);m.vertexShader="#define POOL\n"+m.vertexShader;m.name="lava_pool";LV.m=m;for(const d of LV.D.concat([LV.B]))d.material=m}}
