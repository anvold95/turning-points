// ======================= THE HOUSES OF KÖNIGSBERG =======================
// Five kinds of house, as they stood side by side in 1784: the old brick gable in steps with whitewashed blind arches, the plastered merchant's house with a swung gable,
// the Prussian one with its long side to the street, a mansard roof and dormers, the timber-framed house on the side streets, and the warehouse with a hoist.
// In front of the better ones lies the Beischlag: a raised stoop with side walls and stone balls, where people sit in the evening.
const KB={n:0,m:{},plas:[0xe3b65e,0xf1e3c4,0xdc9c84,0xa9ba8e,0xaabfce,0xe9ddcc,0xd8a860],bri:[0xa85238,0x94462f,0xb8644a],
 door:[0x5c6f63,0x7c5046,0x5e6a7c,0x6a5642,0x66705a],shut:[0x7f9486,0x96675a,0x7d8b9c,0x8e7f66]};
const kbM=(k,f)=>KB.m[k]||(KB.m[k]=f());
function kbOut(w,rh,kind){// the outline of a gable, from left to right
 const L=[];if(kind==="step"){const n=5;for(let i=0;i<n;i++){const x=-w/2+i*w/2/(n+.35),y=rh*(i+1)/n;L.push([x,i?rh*i/n:0],[x,y])}}
 else if(kind==="curl"){const P=[[-.5,0],[-.5,.10],[-.455,.13],[-.47,.20],[-.43,.29],[-.355,.34],[-.325,.40],[-.335,.47],[-.30,.57],[-.225,.63],[-.20,.68],[-.20,.80],[-.215,.81],[-.215,.835],[-.10,.93],[0,.985]];for(const p of P)L.push([p[0]*w,p[1]*rh])}
 else if(kind==="neck"){const P=[[-.5,0],[-.5,.07],[-.44,.10],[-.40,.17],[-.33,.22],[-.27,.30],[-.255,.42],[-.25,.74],[-.27,.75],[-.27,.785],[-.13,.88],[0,.90]];for(const p of P)L.push([p[0]*w,p[1]*rh])}
 else L.push([-w/2,0],[0,rh]);
 const R=L.map(p=>[-p[0],p[1]]).reverse();if(Math.abs(L[L.length-1][0])<1e-6)R.shift();return L.concat(R)}
function kbShape(L){const s=new THREE.Shape();L.forEach((p,i)=>i?s.lineTo(p[0],p[1]):s.moveTo(p[0],p[1]));s.closePath();return s}
// PC: the houses of blender/khouse.py. No two neighbours alike; the sort goes by the street: merchants on the market and the Langgasse, warehouses and timber frames by the water
const KHQ={};function khFlush(){for(const v in KHQ){const L=KHQ[v];delete KHQ[v];instGLB("m/kh_"+v+".glb",L)}}
function kbHouse(o){if(PRO&&!LITE){const id=KB.n++,q=a=>{const v=Math.sin((id+1)*a+o.x*1.31+o.z*.77)*4375.85;return v-Math.floor(v)},far=Math.hypot(o.x,o.z)>48,S=o.timber?[4,5]:far?[0,1,7,4,6,0,2,5,3]:[1,0,2,6,3,0,7];let v=S[(id*(S.length>7?5:3)+(q(3.7)*1.35|0))%S.length];if(v===KB.pv)v=S[(S.indexOf(v)+1)%S.length];KB.pv=v;const w=o.w,d=o.d||8;
  HSF.L.push({x:o.x,z:o.z,r:o.rot||0,w,d});(KHQ[v]=KHQ[v]||[]).push([o.x,0,o.z,o.rot||0,w/6.2,.93+q(5.3)*.11,d/7.6]);colliders.circ.push([o.x,o.z,Math.max(w,d)*.5]);
  if(v===1||v===3||v===6)for(const s of[-1,1]){const X=((v===3?-2.58:0)+s*1.31)*.8*w/6.2,Z=4.58*d/7.6,c=Math.cos(o.rot||0),n=Math.sin(o.rot||0);colliders.circ.push([o.x+X*c+Z*n,o.z-X*n+Z*c,.26])}return 9}
 const id=KB.n++,H=(a)=>{const v=Math.sin((id+1)*a+o.x*1.31+o.z*.77)*4375.85;return v-Math.floor(v)},pick=(L,a)=>L[Math.floor(H(a)*L.length*.9999)];
 const far=Math.hypot(o.x,o.z)>48,w=o.w,d=o.d||8,base=new THREE.Matrix4().compose(new THREE.Vector3(o.x,0,o.z),new THREE.Quaternion().setFromEuler(new THREE.Euler(0,o.rot||0,0)),new THREE.Vector3(1,1,1));
 const u=H(3.7),kind=o.kind||(o.timber?(u<.62?"fach":"speicher"):far?(u<.30?"step":u<.55?"curl":u<.76?"eaves":u<.90?"fach":"speicher"):["curl","step","eaves","neck","step","curl","eaves"][id%7]);
 const brk=kind==="step"||kind==="speicher",fl=kind==="eaves"?(H(5.1)<.5?2:3):kind==="fach"?(H(5.1)<.5?2:3):kind==="speicher"?4:3+(H(5.1)<.34?1:0),gh=3.25+H(7.7)*.45,fh=2.65+H(9.1)*.4,h=gh+(fl-1)*fh,TH=.38,zf=d/2;
 const wc=brk?pick(KB.bri,2.3):kind==="fach"?0xeadfc6:pick(KB.plas,2.3),W=kbM("w"+brk+wc,()=>brk?brick(wc):plaster(wc,{tile:4})),T=kbM("t",()=>plaster(0xf3ecdd)),S=smat("hansa","base"),R=kbM("r"+(H(6.6)<.7),()=>H(6.6)<.7?smat("hansa","roofM"):shingles(0x8e3f30,{rows:12,cols:8,round:1,tile:1.3})),wood=kbM("beam",()=>woodPaint(0x4a3020)),dm=kbM("d"+pick(KB.door,4.4),()=>woodPaint(pick(KB.door,4.4)));
 const P=Object.assign({},STY.hansa,{winW:kind==="speicher"?.72:kind==="fach"?.80:.92,winH:kind==="speicher"?1.0:kind==="fach"?1.25:kind==="eaves"?1.65:1.55,surround:brk||kind==="fach"?0:.12});
 const sh=(kind==="eaves"||kind==="curl"||kind==="fach")&&H(8.3)<.6?kbM("s"+pick(KB.shut,1.9),()=>woodPaint(pick(KB.shut,1.9))):null;
 bbox(w,h,d-2*TH+.02,W,0,h/2,0,0,base);const nb=kind==="speicher"?3:Math.max(3,Math.round(w/1.95)),bay=w/nb,mid=nb>>1,dx=kind==="speicher"?mid:Math.floor(H(1.3)*nb),shop=!far&&H(2.9)<.55&&kind!=="fach",hs=[];
 for(let f=0;f<fl;f++){const y0=f?gh+(f-1)*fh:0;for(let b=0;b<nb;b++){const x=-w/2+bay*(b+.5);if(!f&&b===dx){hs.push({x,y:.42,w:kind==="speicher"?1.6:1.12,h:2.35,arch:kind!=="eaves",kind:"door",f});continue}
   if(!f&&shop&&b!==dx){hs.push({x,y:.75,w:bay-.62,h:gh-1.65,kind:"shop",f,b,arch:brk});continue}
   if(kind==="speicher"&&b===mid){hs.push({x,y:y0+.35,w:1.25,h:1.75,kind:"hatch",f});continue}
   hs.push({x,y:y0+(f?.78:1.0),w:P.winW,h:P.winH-(f===fl-1&&kind!=="speicher"?.12:0),arch:brk||kind==="curl"&&f===fl-1,kind:"win",f,lit:false})}}
 wallPanel(w,h,TH,hs,W,base,zf);
 for(const q of hs){if(q.kind==="hatch"){bbox(q.w,q.h,.10,dm,q.x,q.y+q.h/2,zf-.18,0,base);bbox(.05,q.h,.13,wood,q.x,q.y+q.h/2,zf-.17,0,base);bbox(q.w+.3,.12,.3,wood,q.x,q.y-.06,zf+.04,0,base);continue}
  if(q.kind==="door"){const r=q.arch?q.h-q.w/2:q.h,zr=zf-.2;bbox(q.w+.04,r,.1,dm,q.x,q.y+r/2,zr,0,base);bbox(.05,r,.13,wood,q.x,q.y+r/2,zr+.01,0,base);for(const s of[-1,1])for(const yy of[.28,.70])bbox(q.w*.30,r*.30,.05,dm,q.x+s*q.w*.24,q.y+r*yy,zr+.055,0,base);
   if(q.arch){pane({x:q.x,y:q.y+r-.02,w:q.w,h:q.w/2+.02,arch:1},GLASS,zr,base,.02);B(new THREE.TorusGeometry(q.w/2+.13,.13,6,14,Math.PI),T,q.x,q.y+r,zf+.03,0,0,0,1,1,1,base);bbox(.26,.36,.2,T,q.x,q.y+q.h+.13,zf+.05,0,base)}
   else{bbox(q.w+.7,.22,.26,T,q.x,q.y+q.h+.16,zf+.08,0,base);B(prism([[0,0],[.34,0],[.30,.06],[0,.34]],q.w+.9),T,q.x,q.y+q.h+.27,zf,0,0,0,1,1,1,base)}
   for(const s of[-1,1])bbox(.24,r,.16,T,q.x+s*(q.w/2+.13),q.y+r/2,zf+.04,0,base);bbox(.05,.05,.12,IRON,q.x+q.w*.1,q.y+1.05,zr+.09,0,base);continue}
  if(far&&q.kind==="win"){kbWin(q,P.surround,zf,T,base)}else fillHole(q,"hansa",P,base,zf,TH,0,T,S);
  if(q.kind==="win"&&sh&&q.f<fl)for(const s of[-1,1]){bbox(q.w*.5,q.h-.02,.05,sh,q.x+s*(q.w*.75+.17),q.y+q.h/2,zf+.06,0,base);for(const y of[.25,.75])bbox(q.w*.36,q.h*.36,.03,sh,q.x+s*(q.w*.75+.17),q.y+q.h*y,zf+.09,0,base)}
  if(q.kind==="win"&&!far&&!brk&&q.f===1&&H(q.x*3.3+7)<.34){bbox(q.w+.1,.2,.24,wood,q.x,q.y-.06,zf+.17,0,base);for(let k=0;k<5;k++)B(new THREE.IcosahedronGeometry(.10,0),kbM("fl"+(k%3),()=>mat([0xd8433a,0xf0c048,0x4f8a3a][k%3],.9)),q.x+(k-2)*.19,q.y+.12+(k%2)*.05,zf+.18,k,0,0,1,1,1,base)}}
 bbox(w+.02,.5,.12,S,0,.25,zf+.03,0,base);
 // the raised stoop
 const bs=!far&&kind!=="speicher"&&kind!=="fach"&&H(4.9)<.7,D=bs?.95:.42,ddx=-w/2+bay*(dx+.5);
 if(bs){const bw=Math.min(w-.3,bay*1.75),cx=Math.max(-w/2+bw/2+.1,Math.min(w/2-bw/2-.1,ddx));bbox(bw,.40,D,S,cx,.20,zf+D/2,0,base);bbox(1.25,.2,.32,S,ddx,.10,zf+D+.15,0,base);for(const s of[-1,1]){{const v=new THREE.Vector3(cx+s*(bw/2-.08),0,zf+D-.2).applyMatrix4(base);colliders.circ.push([v.x,v.z,.24])}bbox(.16,.62,D,T,cx+s*(bw/2-.08),.70,zf+D/2,0,base);bbox(.24,.80,.24,S,cx+s*(bw/2-.08),.80,zf+D-.12,0,base);B(new THREE.SphereGeometry(.15,12,9),S,cx+s*(bw/2-.08),1.32,zf+D-.12,0,0,0,1,1,1,base)}
  const s=ddx>cx?-1:1;bbox(.62,.07,.30,wood,cx+s*(bw/2-.55),.66,zf+.2,0,base);bbox(.52,.24,.05,wood,cx+s*(bw/2-.55),.52,zf+.2,0,base)}
 else{bbox(1.7,.21,.46,S,ddx,.10,zf+.23,0,base);bbox(1.4,.21,.26,S,ddx,.31,zf+.13,0,base)}
 // bands between the floors
 if(kind!=="fach"&&!brk)for(let f=1;f<fl;f++)bbox(w+.02,.13,.12,T,0,gh+(f-1)*fh-.05,zf+.03,0,base);if(brk&&kind==="step")for(let f=1;f<fl;f++)bbox(w+.02,.2,.08,T,0,gh+(f-1)*fh-.02,zf+.01,0,base);
 if(kind==="curl"||kind==="neck")for(const s of[-1,1])bbox(.30,h-.5,.10,T,s*(w/2-.15),h/2+.25,zf+.03,0,base);
 // the back: people live there too
 {const zb=d/2-TH+.01,sb=new THREE.Matrix4().makeRotationY(Math.PI).premultiply(base),n=far?2:Math.max(2,Math.round(w/2.4));for(let f=0;f<fl;f++)for(let b=0;b<n;b++){const x=-w/2+w/n*(b+.5),y=(f?gh+(f-1)*fh:0)+1.6;if(!f&&!b){bbox(1.0,2.1,.12,dm,x,1.05,zb,0,sb);continue}bbox(1.02,1.42,.08,T,x,y,zb,0,sb);bbox(.8,1.2,.11,GLASS,x,y,zb+.01,0,sb);bbox(.05,1.2,.14,T,x,y,zb+.01,0,sb)}}
 let top=h;
 if(kind==="eaves"){// long side to the street
  bbox(w+.02,.16,.34,T,0,h+.02,zf-.02,0,base);bbox(w+.06,.16,.56,T,0,h+.17,zf-.02,0,base);const lo=2.0,hi=3.1,rb=h+.2;top=rb+hi;B(prism([[-d/2-.2,0],[-d/2+.85,lo],[0,hi],[d/2-.85,lo],[d/2+.2,0]],w-.02),R,0,rb,0,0,0,0,1,1,1,base);
  const nd=w>6.4?3:2,ped=H(11.3)<.45&&nb>=3;for(let k=0;k<nd;k++){const x=(k-(nd-1)/2)*w/nd;if(ped&&nd===3&&k===1)continue;bbox(1.12,1.55,1.3,W,x,rb+.95,zf-.55,0,base);bbox(.70,.95,.05,GLASS,x,rb+.95,zf+.115,0,base);for(const s of[-1,1])bbox(.12,1.1,.07,T,x+s*.41,rb+.95,zf+.12,0,base);bbox(.94,.12,.09,T,x,rb+1.48,zf+.12,0,base);bbox(.05,.95,.08,T,x,rb+.95,zf+.12,0,base);bbox(.94,.10,.14,T,x,rb+.42,zf+.13,0,base);const g=new THREE.CylinderGeometry(.74,.74,1.45,12,1,false,-Math.PI/2,Math.PI);B(g,R,x,rb+1.62,zf-.52,0,Math.PI/2,0,1,.55,1,base)}
  if(ped){const pw=nd===3?bay*1.5:2.0,L=[[-pw/2,0],[-pw/2,1.45],[0,2.15],[pw/2,1.45],[pw/2,0]];const g=new THREE.ExtrudeGeometry(kbShape(L),{depth:1.2,bevelEnabled:false});g.translate(0,0,-1.05);if(nd===3){B(g,W,0,h+.24,zf,0,0,0,1,1,1,base);B(new THREE.CylinderGeometry(.34,.34,.06,18),GLASS,0,h+1.18,zf+.17,0,Math.PI/2,0,1,1,1,base);B(new THREE.TorusGeometry(.38,.07,6,20),T,0,h+1.18,zf+.18,0,0,0,1,1,1,base);const a=Math.atan2(.70,pw/2),l=Math.hypot(.70,pw/2)+.12;for(const s of[-1,1])bbox2(l,.15,.36,T,s*pw/4,h+.24+1.86,zf+.05,-s*a,base)}}}
 else if(kind==="fach"){// the frame: sill, posts, rails, braces
  const pz=zf+.045,rh=w*.62;for(let f=1;f<=fl;f++){const y=gh+(f-1)*fh;bbox(w+.06,.24,.16,wood,0,y-.02,pz,0,base);if(f<fl)bbox(w+.02,.12,.12,wood,0,y+.72,pz,0,base);for(let k=0;k<Math.floor(w/.62);k++)bbox(.16,.16,.24,wood,-w/2+.3+k*.62,y-.21,pz+.02,0,base)}
  for(let f=1;f<fl;f++){const y=gh+(f-1)*fh;for(let k=0;k<=nb;k++)bbox(.17,fh,.13,wood,-w/2+.085+k*(w-.17)/nb,y+fh/2,pz,0,base);for(const s of[-1,1])bbox2(1.15,.14,.11,wood,s*(w/2-bay*.24),y+1.72,pz-.005,s*1.15,base)}
  for(const s of[-1,1])bbox(.2,gh,.13,wood,s*(w/2-.1),gh/2,pz,0,base);
  const G=new THREE.ExtrudeGeometry(kbShape([[-w/2,0],[0,rh],[w/2,0]]),{depth:.3,bevelEnabled:false});G.translate(0,0,-.3);B(G,W,0,h,zf,0,0,0,1,1,1,base);const b2=G.clone();B(b2,W,0,h,-zf+TH+.3,0,0,0,1,1,1,base);
  const pr=[[-w/2-.42,-.36],[0,rh+.06],[w/2+.42,-.36],[w/2+.42,-.18],[0,rh+.26],[-w/2-.42,-.18]],g=new THREE.ExtrudeGeometry(kbShape(pr),{depth:d+.35,bevelEnabled:false});g.translate(0,0,-d/2+.1);B(g,R,0,h,0,0,0,0,1,1,1,base);
  const a=Math.atan2(rh,w/2),l=Math.hypot(rh,w/2);for(const s of[-1,1])bbox2(l+.3,.2,.14,wood,s*w/4,h+rh/2-.03,zf+.40,-s*a,base);bbox(w*.66,.14,.12,wood,0,h+rh*.34,pz,0,base);bbox(.15,rh*.92,.12,wood,0,h+rh*.46,pz-.004,0,base);for(const s of[-1,1]){bbox(.13,rh*.52,.12,wood,s*w*.2,h+rh*.27,pz-.004,0,base);bbox(.62,.82,.06,GLASS,s*w*.10,h+rh*.17+.1,zf+.02,0,base);bbox(.05,.82,.09,T,s*w*.10,h+rh*.17+.1,zf+.02,0,base)}top=h+rh}
 else{// the gable to the street
  const gk=kind==="speicher"?"plain":kind,rh=gk==="step"?w*.92:gk==="plain"?w*.78:w*.84,L=kbOut(w+.02,rh,gk),G=new THREE.ExtrudeGeometry(kbShape(L),{depth:.42,bevelEnabled:false});G.translate(0,0,-.42);B(G,W,0,h-.01,zf,0,0,0,1,1,1,base);top=h+rh;
  const rr=gk==="step"?.80:gk==="plain"?.97:.74,pr=[[-w/2-.1,-.10],[0,rh*rr],[w/2+.1,-.10]],g=new THREE.ExtrudeGeometry(kbShape(pr),{depth:d-.45,bevelEnabled:false});g.translate(0,0,-d/2);B(g,R,0,h,0,0,0,0,1,1,1,base);
  if(gk==="step"){for(let i=0;i<5;i++){const x=w/2-(i+.5)*w/2/5.35;for(const s of[-1,1])bbox(w/2/5.35+.10,.13,.62,T,s*x,h+rh*(i+1)/5+.05,zf-.2,0,base)}bbox(w*.12,.13,.62,T,0,h+rh+.05,zf-.2,0,base);
   // tall blind arches, whitewashed inside
   const n=5;for(let k=0;k<n;k++){const x=(k-2)*w*.165,hh=rh*(.80-Math.abs(k-2)*.235)-.35;if(hh<.5)continue;const s=holeShape({x:0,y:0,w:w*.105,h:hh,arch:1},0),q=new THREE.ExtrudeGeometry(s,{depth:.03,bevelEnabled:false,curveSegments:6});B(q,T,x,h+.30,zf-.008,0,0,0,1,1,1,base);if(k===2||k===1||k===3)bbox(w*.06,.66,.06,GLASS,x,h+.85,zf+.02,0,base)}}
  else if(gk==="plain"){bbox(1.25,1.7,.08,dm,0,h+1.05,zf+.02,0,base);bbox(.05,1.7,.12,wood,0,h+1.05,zf+.02,0,base);bbox(.2,.22,1.7,wood,0,h+2.35,zf+.55,0,base);B(new THREE.CylinderGeometry(.16,.16,.12,12),wood,0,h+2.12,zf+1.2,0,0,Math.PI/2,1,1,1,base);B(new THREE.CylinderGeometry(.022,.022,h-1.2,5),kbM("rope",()=>mat(0xb89a68,.95)),.0,h+2.1-(h-1.2)/2,zf+1.3,0,0,0,1,1,1,base);bbox(.62,.5,.5,wood,0,h+2.1-(h-1.2)-.25,zf+1.3,.3,base);const a=Math.atan2(rh,w/2),l=Math.hypot(rh,w/2)+.15;for(const s of[-1,1])bbox2(l,.14,.5,T,s*w/4,h+rh/2+.03,zf-.2,-s*a,base)}
  else{// stone coping that follows the curve
   const pts=L.slice(1,-1);for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<.02)continue;bbox2(l+.10,.13,.60,T,(a[0]+b[0])/2,h+(a[1]+b[1])/2,zf-.2,Math.atan2(b[1]-a[1],b[0]-a[0]),base)}
   bbox(w+.16,.16,.26,T,0,h,zf+.05,0,base);bbox(w*.56,.12,.18,T,0,h+rh*(gk==="neck"?.40:.52),zf+.03,0,base);const oy=h+rh*(gk==="neck"?.60:.70);B(new THREE.CylinderGeometry(.33,.33,.05,18),GLASS,0,oy,zf+.02,0,Math.PI/2,0,1,1,1,base);B(new THREE.TorusGeometry(.37,.07,6,20),T,0,oy,zf+.03,0,0,0,1,1,1,base);
   for(const x of gk==="neck"?[0]:[-w*.14,w*.14]){fillGable(x,h+rh*.12,.78,Math.min(1.25,rh*.25),T,zf,base)}for(const s of[-1,1])B(new THREE.SphereGeometry(.17,10,8),T,s*(w/2-.12),h+rh*(gk==="neck"?.07:.10)+.2,zf-.2,0,0,0,1,1.25,1,base);B(new THREE.SphereGeometry(.17,10,8),T,0,h+rh*(gk==="neck"?.90:.985)+.2,zf-.2,0,0,0,1,1.4,1,base)}
  if(gk==="step"||gk==="curl"){B(new THREE.CylinderGeometry(.025,.025,.9,5),IRON,0,top+.65,zf-.2,0,0,0,1,1,1,base);bbox(.5,.22,.02,kbM("vane",()=>mat(0xc8a040,.5)),.24,top+.95,zf-.2,0,base)}}
 // chimney
 {const x=(H(1.7)<.5?-1:1)*w*.27,y=top-.9;bbox(.62,2.1,.62,smat("x","brick"),x,y,-d*.16,0,base);bbox(.78,.14,.78,T,x,y+1.02,-d*.16,0,base);for(const s of[-.14,.14])B(new THREE.CylinderGeometry(.09,.11,.34,8),CLAY,x+s,y+1.25,-d*.16,0,0,0,1,1,1,base)}
 // rain pipe, a lantern, a hanging sign
 if(!far){B(new THREE.CylinderGeometry(.055,.055,h-.2,7),kbM("pipe",()=>mat(0x5e6e66,.7)),w/2-.07,h/2,zf+.11,0,0,0,1,1,1,base);if(shop){const x=ddx+(dx?-1:1)*bay*.5,y=gh-.05,q=["🥨","📖","⚱","✂","🎩","🍷"][id%6];bbox(.05,.05,.95,IRON,x,y+.55,zf+.5,0,base);const c=kbM("sg"+id%6,()=>{const cv=cvs(128,(g,S)=>{g.fillStyle=["#2f4f40","#6a2c24","#2c3f5e","#5a4226","#3a2c4a","#5e1f2e"][id%6];g.fillRect(0,0,S,S);g.strokeStyle="#e4c67c";g.lineWidth=8;g.strokeRect(8,8,S-16,S-16);g.fillStyle="#f0d890";g.strokeStyle="#f0d890";g.lineWidth=9;kbSign(g,id%6)});const m=mat(0xffffff,.8,{map:ctex(cv)});m.userData.keepUV=1;m.userData.noPhoto=1;return m});B(new THREE.BoxGeometry(.05,.62,.62),c,x,y+.18,zf+.62,0,0,0,1,1,1,base)}}
 colliders.circ.push([o.x,o.z,Math.max(w,d)*.5]);return h}
const bbox2=(w,h,d,m,x,y,z,rz,base)=>B(new THREE.BoxGeometry(w,h,d),m,x,y,z,0,0,rz,1,1,1,base);
function fillGable(x,y,w,h,T,zf,base){bbox(w,h,.05,GLASS,x,y+h/2,zf+.01,0,base);for(const s of[-1,1])bbox(.11,h+.1,.10,T,x+s*(w/2+.05),y+h/2,zf+.03,0,base);bbox(w+.3,.12,.12,T,x,y+h+.06,zf+.03,0,base);bbox(w+.3,.10,.18,T,x,y-.05,zf+.05,0,base);bbox(.05,h,.08,T,x,y+h/2,zf+.02,0,base);bbox(w,.04,.07,T,x,y+h*.6,zf+.02,0,base)}
// what the shop sells, for those who cannot read
function kbSign(g,k){g.beginPath();if(k===0){g.arc(46,60,18,.6,5.6);g.moveTo(98,60);g.arc(80,60,18,3.6,8.8);g.moveTo(50,76);g.lineTo(78,96);g.moveTo(78,76);g.lineTo(48,96)}else if(k===1){g.rect(30,40,32,50);g.rect(66,40,32,50)}else if(k===2){g.moveTo(40,46);g.lineTo(88,46);g.lineTo(76,92);g.lineTo(52,92);g.closePath();g.moveTo(80,46);g.lineTo(96,22)}else if(k===3){g.moveTo(40,30);g.lineTo(80,84);g.moveTo(88,30);g.lineTo(48,84);g.moveTo(92,92);g.arc(82,92,10,0,6.3);g.moveTo(56,92);g.arc(46,92,10,0,6.3)}else if(k===4){g.rect(46,34,36,42);g.moveTo(26,80);g.lineTo(102,80)}else{g.moveTo(42,28);g.lineTo(86,28);g.quadraticCurveTo(86,64,64,66);g.quadraticCurveTo(42,64,42,28);g.moveTo(64,66);g.lineTo(64,94);g.moveTo(44,96);g.lineTo(84,96)}g.stroke()}

// a window seen from afar: glass, a frame, a cross
function kbWin(q,sw,zf,T,base){const z=zf-.2,F=smat("x","frame"),r=q.arch?q.h-q.w*.32:q.h;bbox(q.w+.04,q.h,.02,GLASS,q.x,q.y+q.h/2,z,0,base);bbox(.06,q.h,.08,F,q.x,q.y+q.h/2,z+.03,0,base);for(const k of[.36,.68])bbox(q.w,.05,.08,F,q.x,q.y+q.h*k,z+.03,0,base);if(sw){for(const s of[-1,1])bbox(sw,q.h+sw,.08,T,q.x+s*(q.w/2+sw/2+.01),q.y+q.h/2+sw/2,zf+.03,0,base);bbox(q.w+.3,sw,.10,T,q.x,q.y+q.h+sw/2,zf+.035,0,base)}bbox(q.w+.28,.10,.20,T,q.x,q.y-.05,zf+.06,0,base)}
