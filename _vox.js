// ======================= DIGGING IN THREE DIMENSIONS =======================
// Where you dig with pick or shovel, the hill turns from a surface into a solid: a field of densities on a grid of one metre (plus = earth, minus = air),
// drawn as a smooth skin (surface nets) in blocks of 16 x 16 x 16. Everything else stays a plain height map. Only what you dug is kept.
const VMT=["soil","stone","sand","clay","lime","marble"];
const VX={mt:new Map(),ed:new Map(),ch:new Map(),col:new Set(),cv:new Set(),q:new Set(),by:new Map()};
const vk=(i,y,j)=>((i+1024)*2048+j+1024)*256+y+100,vc=(a,b)=>(a+64)*128+b+64;
// caves: chains of rooms, found by digging into them. Three have a mouth that can be seen from outside
const VMOUTH=[[0,0,[[-262,20.5,-149,3],[-262,19,-166,3.4],[-258,16,-182,6],[-246,10,-198,4],[-230,4,-214,8],[-214,-4,-232,5]]],[0,0,[[-243,3.4,30,2.8],[-256,4,30,3.2],[-270,2,30,6.5],[-284,-4,24,4],[-292,-9,10,6.5]]],[0,0,[[233.5,7,-139,2.7],[236,8,-152,3.2],[240,5,-168,6],[236,-1,-184,4.5],[226,-7,-198,7]]]];
const _cvs=new Map();
function caveOf(a,b){const k=a*1000+b;let c=_cvs.get(k);if(c!==undefined)return c;let s=((a*92821)^(b*68917)^51)>>>0;s=s%2147483646+1;const r=()=>(s=(s*16807)%2147483647)/2147483647;r();r();c=null;const x=(a+.2+.6*r())*48,z=(b+.2+.6*r())*48,h=landBase(x,z);if(r()<.5&&Math.hypot(x,z)>70&&h>1&&Math.max(Math.abs(x),Math.abs(z))<440){let y=h-8-r()*8,X=x,Z=z,A=r()*6.28;const L=[],n=2+(r()*4|0);for(let i=0;i<n;i++){const R=2.6+r()*3.4;y=Math.min(y,landBase(X,Z)-R-3.5);L.push([X,y,Z,R]);A+=(r()-.5)*1.8;X+=Math.cos(A)*11;Z+=Math.sin(A)*11;y-=1+r()*3}c={id:"c"+k,L}}_cvs.set(k,c);return c}
const caveAll=()=>VX.list||(VX.list=(()=>{const L=[];VMOUTH.forEach((m,i)=>L.push({id:"m"+i,L:m[2]}));return L})());
function caveD(L,x,y,z){let b=1e9;for(let i=0;i<L.length;i++){const p=L[i];let d=Math.hypot(x-p[0],(y-p[1])*1.25,z-p[2])-p[3];if(d<b)b=d;if(i){const q=L[i-1],dx=q[0]-p[0],dy=q[1]-p[1],dz=q[2]-p[2],t=Math.max(0,Math.min(1,((x-p[0])*dx+(y-p[1])*dy+(z-p[2])*dz)/(dx*dx+dy*dy+dz*dz)));d=Math.hypot(x-p[0]-dx*t,y-p[1]-dy*t,z-p[2]-dz*t)-1.75;if(d<b)b=d}}return b+(lnz(x*.35+y*.21,z*.35-y*.17)-.5)*1.1}
function caveOpen(c,quiet){if(VX.cv.has(c.id))return;VX.cv.add(c.id);(VX.open=VX.open||[]).push(c);let bb=[1e9,-1e9,1e9,-1e9,1e9,-1e9];for(const p of c.L){const R=p[3]+2;bb=[Math.min(bb[0],p[0]-R),Math.max(bb[1],p[0]+R),Math.min(bb[2],p[1]-R),Math.max(bb[3],p[1]+R),Math.min(bb[4],p[2]-R),Math.max(bb[5],p[2]+R)]}c.b=bb;
  for(let a=Math.floor(bb[0]/16);a<=Math.floor(bb[1]/16);a++)for(let b=Math.floor(bb[4]/16);b<=Math.floor(bb[5]/16);b++)for(let y=Math.floor(bb[2]/16);y<=Math.floor(bb[3]/16);y++){let m=1e9;for(let u=0;u<=16;u+=4)for(let v=0;v<=16;v+=4)for(let w=0;w<=16;w+=4)m=Math.min(m,caveD(c.L,a*16+u,y*16+v,b*16+w));if(m<3)vxAct(a,y,b)}
  if(!quiet){LAND.sv=1;setTimeout(()=>{usSight("🕳 A cave","The wall gives way. Cool air comes out. Nobody has stood here before you.","",6);Snd.chime&&Snd.chime(1)},350)}}
const _vh=[0,0];
function vxD(i,y,j){let d=lhAt(i,j)-y;d=d>4?4:d<-4?-4:d;const e=VX.ed.get(vk(i,y,j));if(e!==undefined)d=e/20;if(VX.open)for(const c of VX.open){const b=c.b;if(i>=b[0]&&i<=b[1]&&y>=b[2]&&y<=b[3]&&j>=b[4]&&j<=b[5]&&(e===undefined||e<=0)){const q=caveD(c.L,i,y,j);if(q<d)d=q<-1?-1:q}}return d}
function vxAt(x,y,z){const i=Math.floor(x),k=Math.floor(y),j=Math.floor(z),u=x-i,v=y-k,w=z-j,L=(a,b,t)=>a+(b-a)*t;return L(L(L(vxD(i,k,j),vxD(i+1,k,j),u),L(vxD(i,k+1,j),vxD(i+1,k+1,j),u),v),L(L(vxD(i,k,j+1),vxD(i+1,k,j+1),u),L(vxD(i,k+1,j+1),vxD(i+1,k+1,j+1),u),v),w)}
const vxIn=(x,z)=>VX.col.size>0&&VX.col.has(vc(Math.floor(x/16),Math.floor(z/16)));
// is this spot inside the earth?
let landSolid=(x,y,z)=>vxIn(x,z)?vxAt(x,y,z)>0:landH(x,z)>y;
// the ground under (or just above) height Y
function vxFloor(x,z,Y){let y=Y+.62;if(vxAt(x,y,z)>0){for(let k=0;k<60;k++){y+=.4;if(vxAt(x,y,z)<=0)break}}let p=y;for(let k=0;k<220;k++){y-=.35;if(vxAt(x,y,z)>0){let a=y,b=p;for(let q=0;q<6;q++){const m=(a+b)/2;if(vxAt(x,m,z)>0)a=m;else b=m}return b}p=y}return y}
const landTop=(x,z)=>vxIn(x,z)?vxFloor(x,z,landH(x,z)+1.5):landH(x,z);
// ---------- which blocks are solids now ----------
function vxAct(a,y,b){const k=vc(a,b);if(!VX.col.has(k)){VX.col.add(k);const s=new Set();VX.by.set(k,s);let lo=1e9,hi=-1e9;for(let u=-1;u<=17;u+=1)for(let v=-1;v<=17;v+=1){const h=lhAt(a*16+u,b*16+v);if(h<lo)lo=h;if(h>hi)hi=h}for(let q=Math.floor((lo-1)/16);q<=Math.floor((hi+1)/16);q++){s.add(q);VX.q.add(a+","+q+","+b)}VX.holes=1}const s=VX.by.get(k);if(!s.has(y)){s.add(y)}VX.q.add(a+","+y+","+b)}
function vxTouch(x0,x1,y0,y1,z0,z1){for(let a=Math.floor((x0-1)/16);a<=Math.floor((x1+1)/16);a++)for(let b=Math.floor((z0-1)/16);b<=Math.floor((z1+1)/16);b++)for(let y=Math.floor((y0-1)/16);y<=Math.floor((y1+1)/16);y++)vxAct(a,y,b)}
// take a ball out of the ground, or put one in. Returns how much and of what
function vxBall(x,y,z,r,add,mt){landTell(["b",+x.toFixed(2),+y.toFixed(2),+z.toFixed(2),+r.toFixed(2),add?1:0,mt?VMT.indexOf(mt):-1]);const R=r+1,x0=Math.floor(x-R),x1=Math.ceil(x+R),y0=Math.floor(y-R),y1=Math.ceil(y+R),z0=Math.floor(z-R),z1=Math.ceil(z+R);let vol=0;const got={};
  if(!add)for(let a=Math.floor((x-14)/48);a<=Math.floor((x+14)/48);a++)for(let b=Math.floor((z-14)/48);b<=Math.floor((z+14)/48);b++)for(let u=-1;u<=1;u++)for(let v=-1;v<=1;v++){const c=caveOf(a+u,b+v);if(c&&!VX.cv.has(c.id)&&caveD(c.L,x,y,z)<r+.6)caveOpen(c)}
  for(let i=x0;i<=x1;i++)for(let j=z0;j<=z1;j++){if(Math.hypot(i,j)<48)continue;for(let k=y0;k<=y1;k++){if(k<-60||k>120)continue;const s=Math.hypot(i-x,k-y,j-z)-r,o=vxD(i,k,j);let n=add?Math.max(o,Math.min(1,-s)):Math.min(o,Math.max(-1,s));if(Math.abs(n-o)<.03)continue;if(o>0&&n<=0){vol++;const t=vxMat(i,k,j);got[t]=(got[t]||0)+1}if(VX.rec&&!VX.rec.has(vk(i,k,j)))VX.rec.set(vk(i,k,j),[VX.ed.get(vk(i,k,j)),VX.mt.get(vk(i,k,j))]);if(o<=0&&n>0&&add)vol++;VX.ed.set(vk(i,k,j),Math.round(Math.max(-1,Math.min(1,n))*20));if(add&&n>-.9&&o<=.2&&mt)VX.mt.set(vk(i,k,j),VMT.indexOf(mt));else if(!add&&n<=0)VX.mt.delete(vk(i,k,j))}}
  vxTouch(x0,x1,y0,y1,z0,z1);LAND.sv=1.4;grMark(x,y,z,r,1);return{vol,got}}
// what the earth is made of, down there
function vxMat(x,y,z){if(VX.mt.size){const q=VX.mt.get(vk(Math.round(x),Math.round(y),Math.round(z)));if(q!==undefined)return VMT[q]||"soil"}const h=lhAt(Math.round(x),Math.round(z)),d=h-y;const T=landType(Math.round(x),Math.round(z),h,0);if(d<.9&&T!==3&&T!==7)return T===4?"clay":T===2?"sand":T===5?"lime":"soil";
  const v=lnz(x*.27+y*.61+31,z*.27-y*.43+17),w=lnz(x*.021+7,z*.021+3);if(d>2&&v>.80){const g=lnz(x*.09-y*.05,z*.09+90);return d>16&&g>.62?"gold":w>.58?"copper":w>.40?"coal":"ore"}if(T===5)return v<.22?"marble":"lime";if(T===4)return d<9?"clay":"stone";if(d<2.4&&h<28)return lnz(x*.1,z*.1)>.55?"clay":"soil";return"stone"}
// ground that fell keeps its turf (6 in the list of what is what)
const vxTurf=(x,y,z)=>VX.mt.get(vk(Math.round(x),Math.round(y),Math.round(z)))===6;
const VCOL={soil:[.33,.21,.11],clay:[.52,.24,.13],sand:[.66,.53,.32],stone:[.36,.35,.35],lime:[.80,.76,.65],marble:[.90,.89,.88],coal:[.05,.05,.06],ore:[.62,.27,.12],copper:[.10,.50,.40],gold:[.95,.66,.12]};
// ---------- the skin ----------
const VN=19,_vd=new Float32Array(VN*VN*VN),_vi=new Int32Array(VN*VN*VN);
function vxMesh(key){const[a,yy,b]=key.split(",").map(Number),X=a*16-1,Y=yy*16-1,Z=b*16-1;let c=VX.ch.get(key);const D=_vd;let any=0,all=1;for(let k=0,o=0;k<VN;k++)for(let j=0;j<VN;j++)for(let i=0;i<VN;i++,o++){const d=vxD(X+i,Y+k,Z+j)||1e-4;D[o]=d;if(d>0)any=1;else all=0}
  if(!any||all){if(c&&c.m){scene.remove(c.m);c.m.geometry.dispose()}VX.ch.set(key,{m:null,a,b});return}
  const P=[],I=[],S=VN*VN;_vi.fill(-1);
  for(let k=0;k<VN-1;k++)for(let j=0;j<VN-1;j++)for(let i=0;i<VN-1;i++){const o=k*S+j*VN+i;let n=0,x=0,y=0,z=0,m=0;for(let q=0;q<8;q++)if(D[o+(q&1)+(q>>1&1)*VN+(q>>2)*S]>0)m|=1<<q;if(!m||m===255)continue;
    for(let p=0;p<8;p++)for(const e of[1,2,4]){if(p&e)continue;const q=p|e;if((m>>p&1)===(m>>q&1))continue;const u=D[o+(p&1)+(p>>1&1)*VN+(p>>2)*S],v=D[o+(q&1)+(q>>1&1)*VN+(q>>2)*S],t=u/(u-v);n++;x+=(p&1)+(e===1?t:0);y+=(p>>2)+(e===4?t:0);z+=(p>>1&1)+(e===2?t:0)}
    _vi[o]=P.length/3;P.push(X+i+x/n,Y+k+y/n,Z+j+z/n)}
  const quad=(a,b,c,d,f)=>{if(a<0||b<0||c<0||d<0)return;f?I.push(a,b,c,a,c,d):I.push(a,c,b,a,d,c)};
  for(let k=1;k<VN-2;k++)for(let j=1;j<VN-1;j++)for(let i=1;i<VN-1;i++){const o=k*S+j*VN+i,s=D[o]>0;if(s!==D[o+1]>0)quad(_vi[o],_vi[o-VN],_vi[o-VN-S],_vi[o-S],!s);if(s!==D[o+VN]>0)quad(_vi[o],_vi[o-S],_vi[o-S-1],_vi[o-1],!s);if(s!==D[o+S]>0)quad(_vi[o],_vi[o-1],_vi[o-1-VN],_vi[o-VN],!s)}
  const g=new THREE.BufferGeometry(),n=P.length/3,N=new Float32Array(n*3),C=new Float32Array(n*3);g.setAttribute("position",new THREE.Float32BufferAttribute(P,3));g.setIndex(I);
  for(let q=0;q<n;q++){const x=P[q*3],y=P[q*3+1],z=P[q*3+2],e=.6;let u=vxAt(x-e,y,z)-vxAt(x+e,y,z),v=vxAt(x,y-e,z)-vxAt(x,y+e,z),w=vxAt(x,y,z-e)-vxAt(x,y,z+e);const l=1/(Math.hypot(u,v,w)||1);u*=l;v*=l;w*=l;N[q*3]=u;N[q*3+1]=v;N[q*3+2]=w;const h=landH(x,z),d=h-y;
    const mt=vxMat(x-u*.4,y-v*.4,z-w*.4);if(v>.25&&(d<.35&&d>-.6&&!(VX.mt.size&&VX.mt.has(vk(Math.round(x),Math.round(y-.3),Math.round(z))))||mt==="soil"&&d<.35&&v>.45||VX.mt.size&&vxTurf(x-u*.4,y-v*.4,z-w*.4)))lcol(Math.round(x),Math.round(z),h,landSlope(x,z),C,q*3);else{const c=VCOL[mt]||VCOL.stone,s=(1+(lnz(x*.7+y*.9,z*.7-y*.4)-.5)*.45)*(1-.62*lss(.5,9,d));C[q*3]=c[0]*s;C[q*3+1]=c[1]*s;C[q*3+2]=c[2]*s*(1+.12*lss(2,9,d))}}
  g.setAttribute("normal",new THREE.BufferAttribute(N,3));g.setAttribute("color",new THREE.BufferAttribute(C,3));g.computeBoundingSphere();if(c&&c.m){c.m.geometry.dispose();c.m.geometry=g}else{const m=new THREE.Mesh(g,LAND.mat);m.receiveShadow=true;m.castShadow=true;m.raycast=()=>{};m.userData.noBatch=m.userData.noMap=1;m.renderOrder=-2;scene.add(m);c={m,a,b};VX.ch.set(key,c)}}
function vxTick(n){let k=0;const t0=performance.now();if(VX.q.size){const px=st.px/16,pz=st.pz/16;const L=[...VX.q].map(s=>{const p=s.split(",");return[s,Math.hypot(+p[0]+.5-px,+p[2]+.5-pz)]}).sort((a,b)=>a[1]-b[1]);for(const[s,d]of L){if(d>7&&!n)break;VX.q.delete(s);vxMesh(s);if(++k>=(n||2)&&performance.now()-t0>4)break}}
  // far away the plain height map is enough
  if((VX.vt=(VX.vt||0)-1)<0){VX.vt=12;for(const c of VX.ch.values())if(c.m)c.m.visible=Math.hypot((c.a+.5)*16-st.px,(c.b+.5)*16-st.pz)<112&&!VX.hid}}
// the height map leaves out the squares that are solids: a triangle list for each of the sixteen ways
const _vix={};function vxIndex(m){if(!m)return LIDX;if(_vix[m])return _vix[m];const n=LN+1,I=[];for(let j=0;j<LN;j++)for(let i=0;i<LN;i++){if(m>>((j>>4)*2+(i>>4))&1)continue;const a=j*n+i;I.push(a,a+n,a+1,a+1,a+n,a+n+1)}const S=n*n,E=LAND.E;for(let k=0;k<E.length-1;k++){const a=E[k],i=Math.min(LN-1,a%n),j=Math.min(LN-1,a/n|0);if(m>>((j>>4)*2+(i>>4))&1)continue;I.push(a,E[k+1],S+k,E[k+1],S+k+1,S+k,a,S+k,E[k+1],E[k+1],S+k,S+k+1)}return _vix[m]=new THREE.BufferAttribute(new Uint16Array(I),1)}
function vxMask(t){let m=0;if(t.L===0)for(let q=0;q<4;q++){const a=(t.x>>4)+(q&1),b=(t.z>>4)+(q>>1),k=vc(a,b);if(!VX.col.has(k))continue;const s=VX.by.get(k);if(!s.ok&&[...s].every(y=>VX.ch.has(a+","+y+","+b)))s.ok=1;if(s.ok)m|=1<<q}return m}
function vxHoles(){for(const t of LAND.T.values())if(t.L===0){const m=vxMask(t);if(m!==t.hm){t.hm=m;t.m.geometry.setIndex(vxIndex(m))}}}
// ---------- saving ----------
function vxPack(){const K=[...VX.ed.keys()].sort((a,b)=>a-b),B=[];let p=0;for(const k of K){let d=k-p;p=k;while(d>127){B.push(d%128|128);d=Math.floor(d/128)}B.push(d);const e=VX.ed.get(k)+20,q=VX.mt.get(k);B.push(q===undefined?e:e+50+0*q);if(q!==undefined)B.push(q)}let s="";for(let i=0;i<B.length;i+=8000)s+=String.fromCharCode(...B.slice(i,i+8000));return btoa(s)}
function vxUnpack(t){const s=atob(t||"");let i=0,p=0;while(i<s.length){let n=0,m=1,c;do{c=s.charCodeAt(i++);n+=(c&127)*m;m*=128}while(c&128);p+=n;let e=s.charCodeAt(i++);if(e>=50){e-=50;VX.mt.set(p,s.charCodeAt(i++))}VX.ed.set(p,e-20);const y=p%256-100,q=(p-p%256)/256,x=Math.floor(q/2048)-1024,z=q%2048-1024;vxTouch(x,x,y,y,z,z)}}
function vxInit(o){caveAll().forEach(c=>caveOpen(c,1));if(o&&o.x){for(const id of o.cv||[]){if(id[0]!=="c")continue;const k=+id.slice(1),a=Math.round(k/1000),c=caveOf(a,k-a*1000);if(c)caveOpen(c,1)}vxUnpack(o.x)}}
