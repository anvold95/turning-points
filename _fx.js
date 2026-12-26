// ======================= FIRE, SMOKE, EMBERS AND BLASTS =======================
// Everything that burns is drawn in one go: cards that face you, painted by a shader with moving noise. Flames are asked for anew each frame (fxFlame, fxFire); smoke, embers and blasts live on by themselves (FX.P).
const FX={P:[],L:[],S:[],n:LITE?170:420,t:0,sc:0,B:[],u:{t:{value:0},day:{value:1},fogC:{value:new THREE.Color()},fogD:{value:0}}};
function fxMake(){const G=new THREE.InstancedBufferGeometry();G.setAttribute("position",new THREE.Float32BufferAttribute([-.5,0,0,.5,0,0,.5,1,0,-.5,1,0],3));G.setIndex([0,1,2,0,2,3]);const a=(n,s)=>{const b=new THREE.InstancedBufferAttribute(new Float32Array(FX.n*s),s);b.setUsage(THREE.DynamicDrawUsage);G.setAttribute(n,b);return b};FX.a=[a("iP",4),a("iS",4),a("iA",4),a("iC",4)];G.instanceCount=0;
  const m=new THREE.ShaderMaterial({uniforms:FX.u,transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,blendEquation:THREE.AddEquation,blendSrcAlpha:THREE.ZeroFactor,blendDstAlpha:THREE.OneMinusSrcAlphaFactor,
   vertexShader:`attribute vec4 iP,iS,iA,iC;varying vec2 vU;varying vec4 vS,vA,vC;varying float vD;
void main(){vU=vec2(position.x*2.,position.y);vS=iS;vA=iA;vC=iC;vec3 R=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]),U=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]),p=iP.xyz;
 if(iS.z<.5){vec3 up=normalize(mix(vec3(0.,1.,0.),U,.35));p+=R*(position.x*iS.x+iP.w*position.y*position.y*iS.y)+up*position.y*iS.y;}
 else{float c=cos(iP.w),s=sin(iP.w);vec2 q=vec2(position.x*iS.x,(position.y-.5)*iS.y);q=vec2(c*q.x-s*q.y,s*q.x+c*q.y);p+=R*q.x+U*q.y;}
 vec4 v=viewMatrix*vec4(p,1.);vD=-v.z;gl_Position=projectionMatrix*v;}`,
   fragmentShader:`uniform float t,day,fogD;uniform vec3 fogC;varying vec2 vU;varying vec4 vS,vA,vC;varying float vD;
float h(vec2 p){p=fract(p*vec2(.1031,.1030)+.13);p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float f3(vec2 p){return n(p)*.54+n(p*2.1+7.)*.30+n(p*4.3+3.)*.16;}
vec3 ramp(float k){vec3 c=mix(vec3(.50,.035,.006),vec3(1.05,.17,.012),smoothstep(.02,.20,k));c=mix(c,vec3(1.45,.52,.04),smoothstep(.20,.36,k));c=mix(c,vec3(1.7,1.05,.26),smoothstep(.42,.56,k));return mix(c,vec3(1.8,1.45,.50),smoothstep(.70,.86,k));}
void main(){float s=vS.w,k=vS.z,a=0.;vec3 c=vec3(0.);vec2 p=vec2(vU.x,vU.y);
 if(k<.5){ // a tongue of flame: broad and pale at the foot, torn into licks that come loose at the top
  float y=p.y,q=t*vA.z;p.x+=(n(vec2(s*3.1,y*1.7-q*1.5))-.5)*1.15*y+(n(vec2(s*5.7+9.,y*4.6-q*2.6))-.5)*.42*y;
  float w=(.80-.62*y)*smoothstep(-.10,.15,y)*sqrt(max(0.,1.02-y));float e=abs(p.x)/max(w,.012);
  float z=f3(vec2(p.x*2.3+s*11.,y*2.5-q*2.1)),g=n(vec2(p.x*5.+s*3.,y*5.5-q*3.8));
  float b=1.-e*e+(z-.52)*(.7+2.6*y)+(g-.5)*(.10+.9*y)-y*.34;b*=vA.x;
  b-=vA.w*(1.-smoothstep(.02,.42,y+(g-.5)*.3))*1.5;a=smoothstep(.0,.13+.2*vA.w*(1.-y),b)*vA.y;float hot=clamp(b*.92-y*.42+(1.-smoothstep(0.,.35,y))*.10,0.,1.);
  c=ramp(hot)*vC.rgb;c*=.86+.22*n(vec2(p.x*7.+s,y*3.-q*2.));a*=mix(1.,.55,(1.-smoothstep(0.,.16,y))*(1.-hot));
  gl_FragColor=vec4(c*a,a*mix(.62,.9,day));}
 else if(k<1.5||k>2.5){ // a puff that curls, thins from the edge and catches the light from above; a blast is the same with a burning heart
  p=vec2(vU.x,vU.y*2.-1.);float r=length(p),A=vA.x,R=vP_(s);vec2 o=vec2(cos(R),sin(R));vec2 q=p*1.25+vec2(s*13.,s*7.);float z=f3(q*1.5+o*A*.55),z2=f3(q*1.5+vec2(-.22,.30)+o*A*.55);
  float d=1.-r*1.06+(z-.5)*1.25-(k<1.5?A*A*.62:A*.42);a=smoothstep(0.,.30,d)*vA.y*(1.-smoothstep(.72,1.,A));
  float l=clamp(.50+(z-z2)*2.3+p.y*.34-p.x*.16,0.,1.);l=mix(l,smoothstep(.28,.42,l)*.55+smoothstep(.60,.74,l)*.45,.6);
  c=vC.rgb*mix(vec3(.50,.52,.64),vec3(1.12,1.08,1.),l)*mix(.20,1.,day);
  c+=vec3(1.1,.26,.03)*vA.z*(1.-l)*(.4+.6*(1.-vU.y));
  if(k>2.5){float H=clamp(d*1.35+(z-.5)*1.5+.55-A*2.6,0.,1.);c=mix(c,ramp(H)*1.15,smoothstep(.02,.16,H));}
  gl_FragColor=vec4(c*a,a);}
 else{p=vec2(vU.x,vU.y*2.-1.);float r=length(p);a=(1.-smoothstep(.35,1.,r))*vA.y;c=mix(vec3(1.3,.22,.02),vec3(1.9,1.1,.35),clamp(1.15-vA.x-r*.5,0.,1.))*vC.rgb;gl_FragColor=vec4(c*a,a*.5);}
 float f=1.-exp(-fogD*fogD*vD*vD);gl_FragColor.rgb=mix(gl_FragColor.rgb,fogC*gl_FragColor.a,f);if(gl_FragColor.a<.004)discard;
 #include <tonemapping_fragment>
 #include <encodings_fragment>
}`.replace("vP_(s)","fract(s*3.7)*6.283")});
  const o=FX.m=new THREE.Mesh(G,m);o.frustumCulled=false;o.raycast=()=>{};o.renderOrder=20;o.userData.noBatch=o.userData.noMap=1;scene.add(o)}
// one tongue for this frame. w wide, h high, s its own seed, I how strong, v how quick, b how it leans
function fxFlame(x,y,z,w,h,s,I,v,b,col,ft){const d=Math.hypot(x-camPos.x,z-camPos.z);if(d>120||I<=.02)return;FX.L.push({k:0,x,y,z,r:b||0,w,h,s:s%17,a:.55+.6*Math.min(1,I),o:Math.min(1,I*1.6),g:v||1,c:col||FX.w,f:ft||0})}
FX.w=[1,1,1];
// a whole fire for this frame: tongues over a bed of the given width, now and then an ember and a breath of smoke
function fxFire(x,y,z,w,h,s,I,o){o=o||{};const n=o.n||Math.max(2,Math.min(6,Math.round(2+w*2.4)));for(let i=0;i<n;i++){const a=i*2.4+s,r=i?w*.30*(.5+.5*((i*7+s*3)%1)):0,k=(i?.62+.3*((i*.37+s)%1):1)*(.92+.10*Math.sin(T*(5+i)+i*3+s*7));fxFlame(x+Math.sin(a)*r,y-(i?.02:0),z+Math.cos(a)*r,w*(i?.62:.92),h*k,s*3+i*1.7,I,1.15-.25*Math.min(1,h/2),.10+.10*Math.sin(T*1.1+s+i))}
  const dt=FX.dt||.016,d=msDist(x,z);if(d<45){if(Math.random()<dt*(o.e===undefined?2.2:o.e)*I)fxEmber(x+(Math.random()-.5)*w*.5,y+h*.35,z+(Math.random()-.5)*w*.5,1,.9+h*.5);if(o.sm!==0&&Math.random()<dt*(o.sm||1.6)*I)fxPuff(x+(Math.random()-.5)*w*.3,y+h*.95,z+(Math.random()-.5)*w*.3,{s:w*.55+.12,e:w*1.5+.7,l:2.6+h*.6,v:[0,.8+h*.35,0],o:.34,c:o.c||[.36,.34,.35],g:.55})}}
const FXW=[.55,.32];// the wind
function fxPuff(x,y,z,o){if(FX.P.length>FX.n*.72)FX.P.shift();const v=o.v||[0,.6,0];FX.P.push({k:o.k||1,x,y,z,vx:v[0],vy:v[1],vz:v[2],t:0,l:o.l||2,s0:o.s||.3,s1:o.e||1.2,o:o.o||.6,c:o.c||[.8,.78,.75],g:o.g||0,r:Math.random()*6.283,w:(Math.random()-.5)*.7,s:Math.random()*16,dr:o.dr===undefined?1.1:o.dr,wi:o.wi===undefined?1:o.wi,gr:o.gr||0})}
function fxEmber(x,y,z,n,v,sp){for(let i=0;i<n;i++){const a=Math.random()*6.283,q=(sp||.35)*Math.random();if(FX.P.length>FX.n*.72)FX.P.shift();FX.P.push({k:2,x,y,z,vx:Math.sin(a)*q,vy:v*(.6+Math.random()*.7),vz:Math.cos(a)*q,t:0,l:.9+Math.random()*1.5,s0:.030+Math.random()*.028,o:1,c:FX.w,s:Math.random()*16,r:0,w:0,dr:.5,wi:.8,gr:sp>1?6:-.15,j:sp>1?0:1})}}
// a powder blast: a white flash, a ball of fire that rolls up into black smoke, a skirt of dust along the ground, burning bits thrown out
function fxBoom(x,y,z,S){S=S||1;const P=(k,n,f)=>{for(let i=0;i<n;i++)f(i/n*6.283+Math.random()*.6,i)};fxPuff(x,y+.5,z,{k:3,s:1.6*S,e:4.4*S,l:.34,o:1,c:[1,.9,.7],v:[0,.5,0],wi:0});
  P(3,LITE?6:11,(a,i)=>{const q=2.6*Math.random()+.8,u=i%3===0;fxPuff(x+Math.sin(a)*.4,y+.3+Math.random()*.7,z+Math.cos(a)*.4,{k:3,s:.8*S,e:(2.3+Math.random()*1.1)*S,l:1.7+Math.random()*1.1,o:.95,c:[.20,.18,.18],v:[Math.sin(a)*q*S*(u?.4:1),(u?4.6:2)*S*(.7+Math.random()*.6),Math.cos(a)*q*S*(u?.4:1)],dr:2.2})});
  P(1,LITE?5:9,()=>{fxPuff(x+(Math.random()-.5)*1.2,y+1.2+Math.random(),z+(Math.random()-.5)*1.2,{s:1.1*S,e:3.6*S,l:3.6+Math.random()*2,o:.62,c:[.24,.22,.23],v:[(Math.random()-.5)*1.4,1.9+Math.random()*1.7,(Math.random()-.5)*1.4],g:.5,dr:.7})});
  P(1,LITE?7:14,a=>{const q=(5+Math.random()*3.5)*S;fxPuff(x+Math.sin(a)*.7,y+.15,z+Math.cos(a)*.7,{s:.55*S,e:1.9*S,l:1.3+Math.random()*.8,o:.6,c:[.62,.52,.38],v:[Math.sin(a)*q,.5+Math.random()*.7,Math.cos(a)*q],dr:2.9,wi:.4})});fxEmber(x,y+.5,z,LITE?16:34,7*S,6*S)}
// powder smoke and the flash at the muzzle
function fxMuzzle(x,y,z,dx,dy,dz,n){const q=Math.hypot(dx,dy,dz)||1;dx/=q;dy/=q;dz/=q;fxPuff(x+dx*.12,y+dy*.12,z+dz*.12,{k:3,s:.18+.12*n,e:.5+.25*n,l:.13,o:1,c:[1,.8,.5],v:[dx*2,dy*2,dz*2],wi:0});const N=2+Math.round(4*n);for(let i=0;i<N;i++){const v=1+Math.random()*3.4;fxPuff(x+dx*.1*i,y+dy*.1*i,z+dz*.1*i,{s:.14+.06*n,e:.7+Math.random()*.6*(.5+n),l:1.1+Math.random()*1.1,o:.62,c:[.90,.88,.84],v:[dx*v+(Math.random()-.5)*.5,dy*v+.18+Math.random()*.3,dz*v+(Math.random()-.5)*.5],dr:2.4})}fxEmber(x+dx*.15,y+dy*.15,z+dz*.15,3,.4,1.2)}
// ---------- what heat does to the things round it ----------
// up to six places at a time are charred and glow in the cracks: read by every painted surface (see _illu.js)
function fxChar(){const C=BURNU.c.value,K=BURNU.k.value;FX.B.sort((a,b)=>a[6]-b[6]);for(let i=0;i<6;i++){const b=FX.B[i];if(b){C[i].set(b[0],b[1],b[2],b[3]);K[i].set(b[4],b[5])}else{C[i].set(0,-999,0,.001);K[i].set(0,0)}}BURNU.n.value=Math.min(6,FX.B.length);FX.B.length=0}
const fxBurn=(x,y,z,r,char,glow)=>{const d=msDist(x,z);if(d<70)FX.B.push([x,y,z,r,char,glow,d])};
// ---------- everything in the game that already had a flame ----------
const _fw=new THREE.Vector3(),_fs=new THREE.Vector3();
function fxOld(dt){if((FX.sc-=dt)<0){FX.sc=1.5;FX.S=[];scene.traverse(o=>{if(!o.isSprite||!o.material||!o.material.map)return;const m=o.material.map;if(m===flameTex){const c=o.material.color;o.userData.fx=c.r+c.g+c.b<.9&&c.r<.4?2:1;o.material.visible=false;FX.S.push(o)}})}
  for(const s of FX.S){let q=s,v=1;while(q&&v){if(!q.visible)v=0;if(!q.parent&&q!==scene)v=0;q=q.parent}if(!v)continue;if(s.userData.fs===undefined)s.userData.fs=Math.random()*9;s.getWorldPosition(_fw);s.getWorldScale(_fs);const f=s.userData;if(f.fx===1)fxFlame(_fw.x,_fw.y-_fs.y*.46,_fw.z,_fs.x*1.05,_fs.y*1.15,f.fs,1,1.1,.08);else if(s.material.opacity>.01&&Math.random()<dt*3)fxPuff(_fw.x,_fw.y,_fw.z,{s:_fs.x*.5,e:_fs.x*1.5+.5,l:2.2,o:s.material.opacity*1.3,c:[.30,.28,.28],g:.4})}}
function fxPlaced(dt){for(const p of placed){const f=PIECES[p.t].fire;if(!f||msDist(p.x,p.z)>75)continue;if(p.fs===undefined)p.fs=Math.random()*9;const s=Math.sin(p.r),c=Math.cos(p.r),at=(x,z)=>[p.x+x*c+z*s,p.z-x*s+z*c];if(p.t==="campfire"){fxFire(p.x,p.y+.10,p.z,.80,.98,p.fs,1,{n:5,sm:1.5,e:3});fxBurn(p.x,p.y+.12,p.z,.42,.75,1)}else if(p.t==="torch")fxFire(p.x,p.y+.80,p.z,.26,.50,p.fs,1,{n:2,sm:.5,e:.8});else if(p.t==="kiln"){const q=at(0,.95);fxFire(q[0],p.y+.05,q[1],.40,.46,p.fs,.9,{n:3,sm:0,e:.6});if(Math.random()<dt*1.6)fxPuff(p.x,p.y+1.9,p.z,{s:.2,e:1.1,l:3.4,o:.36,c:[.52,.50,.50],v:[0,.9,0]})}else if(p.t==="forge"){const q=at(-.2,0);fxFire(q[0],p.y+.85,q[1],.55,.42,p.fs,.9,{n:3,sm:0,e:1.6});if(Math.random()<dt*1.5){const e=at(-.25,-.26);fxPuff(e[0],p.y+2.95,e[1],{s:.24,e:1.2,l:3.4,o:.42,c:[.36,.35,.36],v:[0,.9,0]})}}}}
// once a frame, just before the picture is drawn
function fxDraw(){if(!FX.m)fxMake();const now=T,dt=Math.max(0,Math.min(.05,now-(FX.lt===undefined?now:FX.lt)));FX.lt=now;FX.dt=dt;FX.u.t.value=now%600;if(scene.fog){FX.u.fogC.value.copy(scene.fog.color);FX.u.fogD.value=scene.fog.density||0}
  {const h=hHour(),q=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};FX.u.day.value=LAND.on?1-.85*(h>12?q(18.6,21,h):1-q(5,7.4,h)):1}
  if(mode!=="cine"||FX.S.length){fxOld(dt);fxPlaced(dt)}if(RL.bf&&RL.bf[0].visible)fxFire(RL.bp.x,RL.bp.y-.05,RL.bp.z,.26,.48,3.3,1,{n:2,sm:1,e:1.5})
  const N=FX.L;for(let i=FX.P.length-1;i>=0;i--){const p=FX.P[i];p.t+=dt;const A=p.t/p.l;if(A>=1){FX.P.splice(i,1);continue}const k=Math.exp(-p.dr*dt);p.vx=p.vx*k+FXW[0]*p.wi*(1-k);p.vz=p.vz*k+FXW[1]*p.wi*(1-k);if(p.k===2)p.vy-=p.gr*dt;else p.vy=p.vy*Math.exp(-p.dr*.55*dt)+.12*dt;if(p.j){p.vx+=Math.sin(now*7+p.s*3)*dt*2.2;p.vz+=Math.cos(now*6+p.s*5)*dt*2.2}p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.r+=p.w*dt;
    if(p.k===2){const f=LAND.on&&!IN.on?landTop(p.x,p.z)+.02:.02;if(p.y<f&&p.vy<0){p.y=f;p.vx*=.4;p.vz*=.4;p.vy*=-.25}const sp=Math.hypot(p.vx,p.vy,p.vz);N.push({k:2,x:p.x,y:p.y,z:p.z,r:0,w:p.s0*2,h:p.s0*2,s:p.s,a:A,o:(1-A)*(.55+.45*Math.sin(now*22+p.s*9)),g:0,c:p.c,v:sp>1.6?p:0})}
    else{const e=1-Math.pow(1-A,p.k===3?3.2:2),S=p.s0+(p.s1-p.s0)*e;N.push({k:p.k,x:p.x,y:p.y,z:p.z,r:p.r,w:S*1.25,h:S*1.25,s:p.s,a:A,o:p.o*Math.min(1,p.t*(p.k===3?60:7)),g:p.g*(1-A)*(1-A),c:p.c})}}
  const cx=camera.position,E=camera.matrixWorldInverse.elements;for(const q of N)q.d=-(E[2]*q.x+E[6]*q.y+E[10]*q.z+E[14]);N.sort((a,b)=>b.d-a.d);let j=0;const[P,S,A,C]=FX.a.map(a=>a.array),off=N.length>FX.n?N.length-FX.n:0;
  for(let i=off;i<N.length;i++){const q=N[i];if(q.d<.12)continue;let r=q.r,h=q.h;if(q.v){const v=q.v,X=E[0]*v.vx+E[4]*v.vy+E[8]*v.vz,Y=E[1]*v.vx+E[5]*v.vy+E[9]*v.vz;r=Math.atan2(Y,X)-Math.PI/2;h*=1+Math.min(4,Math.hypot(X,Y)*.5)}const near=q.k===1||q.k===3?Math.min(1,Math.max(0,(q.d-.3)/1.2)):1,u=j*4;P[u]=q.x;P[u+1]=q.y;P[u+2]=q.z;P[u+3]=r;S[u]=q.w;S[u+1]=h;S[u+2]=q.k;S[u+3]=q.s;A[u]=q.a;A[u+1]=q.o*near;A[u+2]=q.g;A[u+3]=q.f||0;C[u]=q.c[0];C[u+1]=q.c[1];C[u+2]=q.c[2];j++}
  FX.m.geometry.instanceCount=j;FX.m.visible=j>0;if(j)for(const a of FX.a){a.updateRange.count=j*4;a.needsUpdate=true}N.length=0;fxChar()}
