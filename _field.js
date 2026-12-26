// ======================= WHERE THE WORLD STOPS =======================
// On your own land the air itself is a wall out at the edge: honeycomb light from the sea bed to the sky. You see it from afar; it gives a little, rings, and sends you back. The same for cars, flyers, swimmers and whatever is fired at it.
const FFD={m:[],cd:0,n:0,lx:null},FFW=()=>LAND.W+.35;
function ffMesh(k){if(FFD.m[k])return FFD.m[k];const g=new THREE.PlaneGeometry(420,300,1,1),m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{t:{value:0},near:{value:0},far:{value:0},of:{value:new THREE.Vector2()},h:{value:[0,0,0,0,0].map(()=>new THREE.Vector3(0,0,99))}},
  vertexShader:"varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
  fragmentShader:`varying vec2 p;uniform float t,near,far;uniform vec2 of;uniform vec3 h[5];
float hex(vec2 q){q=abs(q);return max(dot(q,vec2(.5,.8660254)),q.x);}
void main(){vec2 P=p+of,s=vec2(1.,1.7320508),q=P/2.3+vec2(sin(P.y*.21+t*.8)*.05,cos(P.x*.17+t*.6)*.05);vec4 c=floor(vec4(q,q-vec2(.5,1.))/s.xyxy)+.5;vec4 f=vec4(q-c.xy*s,q-(c.zw+.5)*s);vec4 r=dot(f.xy,f.xy)<dot(f.zw,f.zw)?vec4(f.xy,c.xy):vec4(f.zw,c.zw+.5);
 float H=hex(r.xy),w=fwidth(H)*1.2,e=smoothstep(.435-w,.485+w*.2,H),id=fract(sin(dot(r.zw,vec2(12.98,78.2)))*43758.5),d=length(p-vec2(0.,1.));e*=clamp(1.5-w*7.,.18,1.);
 float tw=.5+.5*sin(t*1.3+id*6.283),band=smoothstep(.985,1.,sin(P.y*.11-t*.9))*.5+smoothstep(.99,1.,sin(P.x*.05+P.y*.03+t*.5))*.4;
 float v=far*(exp(-d*.011)*1.05+exp(-d*.05)*.45),a=v*(.10+.46*e+.16*tw*step(.62,id)+band*.5)+near*exp(-d*.16)*(.12+.62*e+.2*step(.7,fract(id+t*.23)));
 float hot=0.;for(int i=0;i<5;i++){float k=length(p-h[i].xy),R=h[i].z*14.,g=exp(-pow((k-R)*.75,2.))*exp(-h[i].z*1.5)*(.5+1.1*e)+exp(-k*.8)*exp(-h[i].z*3.4);hot+=g;}
 a+=hot*.9;a*=smoothstep(150.,70.,abs(p.y))*smoothstep(210.,120.,abs(p.x));vec3 col=mix(vec3(.10,.50,.98),vec3(.62,.93,1.),clamp(e*.75+tw*.15,0.,1.));col=mix(col,vec3(1.,.80,.34),clamp(hot*.9,0.,1.));gl_FragColor=vec4(col,clamp(a,0.,.92));}`,extensions:{derivatives:true}});
  const o=new THREE.Mesh(g,m);o.frustumCulled=false;o.raycast=()=>{};o.renderOrder=8;o.userData.noBatch=1;o.visible=false;scene.add(o);return FFD.m[k]=o}
const FFT=["This is where your world stops","The air hums, gives a little, and then it does not","Out there nobody has thought of anything yet"];
// a blow on wall k (0 west/east, 1 north/south) at x, y, z
function ffHit(k,x,y,z,big){const o=FFD.m[k];if(!o||!o.visible)return;const H=o.material.uniforms.h.value,s=Math.cos(o.rotation.y)>.5?1:-1;let b=0;for(let i=1;i<5;i++)if(H[i].z>H[b].z)b=i;const u=k?(x-o.position.x)*(Math.cos(o.rotation.y)):(z-o.position.z)*-Math.sin(o.rotation.y);H[b].set(u,y-o.position.y,big?-.02:.04)}
function ffRing(k,x,y,z,big){ffHit(k,x,y,z,big);if(big)for(let i=1;i<3;i++)setTimeout(()=>ffHit(k,x+(Math.random()-.5)*2,y+(Math.random()-.5)*2,z+(Math.random()-.5)*2),i*110)}
function ffTick(dt){FFD.cd-=dt;const W=LAND.W,y=gyS+JMP.y,ok=mode==="walk"||mode==="build",A=[[W-Math.abs(st.px),Math.sign(st.px)||1],[W-Math.abs(st.pz),Math.sign(st.pz)||1]];
  A.forEach(([d,s],k)=>{if((d>130||!ok)&&!FFD.m[k])return;const o=ffMesh(k),U=o.material.uniforms;o.visible=ok&&d<130;if(!o.visible)return;U.t.value=(U.t.value+dt)%600;for(const h of U.h.value)h.z+=dt;const nr=Math.max(0,1-d/9),fa=Math.min(1,Math.max(0,1.35-d/95));U.near.value+=(nr*nr-U.near.value)*Math.min(1,dt*7);U.far.value=fa*fa*(3-2*fa);
    // the ripples stay where they were made while you move along
    const c=k?st.px:st.pz,r=k?0:Math.PI/2,sg=k?1:-1;if(FFD["c"+k]!==undefined)for(const h of U.h.value){h.x-=(c-FFD["c"+k])*sg;h.y-=y-FFD["y"+k]}FFD["c"+k]=c;FFD["y"+k]=y;o.rotation.y=r;o.position.set(k?st.px:s*FFW(),y,k?s*FFW():st.pz);U.of.value.set(c*sg%1000,y);
    if(d<.07&&(plMove>.4||VH.on||LCH.on)&&FFD.cd<=0&&!VH.on){const fast=plMove>2.6||LCH.on||JMP.y>1||SWI.on;FFD.cd=fast?.7:1.1;ffRing(k,st.px,y+.9,st.pz,fast);Snd.hum&&Snd.hum(fast?1:.45);buzz(fast?45:12);if(fast){walkTo=null;FFD.p=[k?0:-s,k?-s:0,.55]}if((FFD.n++)%5===0)flash(FFT[((FFD.n/5)|0)%3])}});
  if(FFD.p){const p=FFD.p;p[2]-=dt;const v=Math.max(0,p[2])*13,[x,z]=collide(st.px+p[0]*v*dt,st.pz+p[1]*v*dt,.3);st.px=x;st.pz=z;if(p[2]<=0)FFD.p=null}
  // what is fired at it
  for(const p of SV.P||[])if(!p.stuck&&!p.ff)for(const k of[0,1]){const q=k?p.z:p.x;if(Math.abs(q)>W+.2){p.ff=1;ffRing(k,p.x,p.y,p.z,1);if(p.W.boom)p.t=99;else{if(k)p.vz*=-.4;else p.vx*=-.4;p.t=Math.max(p.t,1.9)}}}}
// cars bump into it and roll back
function ffCar(v,me){const B=LAND.W-1.4;for(const k of[0,1]){const a=k?"z":"x",b=k?"vz":"vx";if(Math.abs(v[a])<=B)continue;const s=Math.sign(v[a]),f=Math.abs(v[b]);v[a]=s*B;if(v[b]*s>0){v[b]*=-.42;if(f>1&&!(FFD.vt>T-.4)){FFD.vt=T;ffRing(k,k?v.x:s*LAND.W,v.y+.7,k?s*LAND.W:v.z,f>4);if(me){Snd.hum&&Snd.hum(Math.min(1.2,.4+f*.08));buzz(Math.min(70,15+f*5));GR.sh=Math.min(.14,.02+f*.008);if((FFD.n++)%5===0)flash(FFT[0])}}}}}
