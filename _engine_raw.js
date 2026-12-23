{
const $=id=>document.getElementById(id);
/* ======================= STATE ======================= */
let st={stage:0,cards:[],pat:3,meter:false,seen:{},px:2,pz:20,yaw:0,started:false,ended:false,char:null,builds:[]};
const hot=window.claude&&window.claude.hot;
function save(){try{localStorage.setItem("tp1-cute",JSON.stringify(st))}catch(e){}}
if(hot&&hot.snapshot)hot.snapshot(()=>JSON.parse(JSON.stringify(st)));

/* ======================= AUDIO ======================= */
const Snd=(()=>{
  let ctx=null,master=null,on=true,lastTick=0,nb=null;
  function noise(){if(nb)return nb;const b=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate),d=b.getChannelData(0);let l=0;for(let i=0;i<d.length;i++){const w=Math.random()*2-1;l=(l+0.02*w)/1.02;d[i]=l*3.5}return nb=b}
  function white(){const b=ctx.createBuffer(1,ctx.sampleRate*0.3,ctx.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;return b}
  let wb=null;
  function start(){
    if(ctx){if(ctx.state!=="running")ctx.resume();return}
    try{ctx=new (window.AudioContext||window.webkitAudioContext)()}catch(e){return}
    master=ctx.createGain();master.gain.value=on?0.9:0;master.connect(ctx.destination);wb=white();
    const w=ctx.createBufferSource();w.buffer=noise();w.loop=true;const wf=ctx.createBiquadFilter();wf.type="lowpass";wf.frequency.value=380;const wg=ctx.createGain();wg.gain.value=0.14;
    const lfo=ctx.createOscillator();lfo.frequency.value=0.07;const lg=ctx.createGain();lg.gain.value=0.07;lfo.connect(lg);lg.connect(wg.gain);w.connect(wf);wf.connect(wg);wg.connect(master);w.start();lfo.start();
    [110,164.8,220.2].forEach((fr,i)=>{const o=ctx.createOscillator();o.frequency.value=fr;const g=ctx.createGain();g.gain.value=[0.03,0.017,0.01][i];o.connect(g);g.connect(master);o.start()});
    // birds
    setInterval(()=>{if(!ctx||Math.random()<0.4)return;const t=ctx.currentTime;const n=2+Math.floor(Math.random()*4),base=2200+Math.random()*1400;for(let k=0;k<n;k++){const o=ctx.createOscillator();o.type="sine";const g=ctx.createGain();const tt=t+k*0.13;o.frequency.setValueAtTime(base,tt);o.frequency.exponentialRampToValueAtTime(base*(1.3+Math.random()*0.4),tt+0.08);g.gain.setValueAtTime(0,tt);g.gain.linearRampToValueAtTime(0.012,tt+0.02);g.gain.linearRampToValueAtTime(0,tt+0.1);o.connect(g);g.connect(master);o.start(tt);o.stop(tt+0.12)}},1700);
    lyre();
  }
  let fireAmt=0;
  function crackle(){if(!ctx)return;if(fireAmt>0.05){const t=ctx.currentTime;const s=ctx.createBufferSource();s.buffer=wb;const g=ctx.createGain();const hp=ctx.createBiquadFilter();hp.type="highpass";hp.frequency.value=1500+Math.random()*3000;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime((0.1*Math.random()+0.03)*fireAmt,t+0.003);g.gain.exponentialRampToValueAtTime(0.0001,t+0.06);s.connect(hp);hp.connect(g);g.connect(master);s.start(t);s.stop(t+0.1)}setTimeout(crackle,90+Math.random()*500)}
  const scale=[220,246.9,261.6,293.7,329.6,349.2,392,440];
  function pluck(fr,t,v){const o=ctx.createOscillator();o.type="triangle";o.frequency.value=fr;const o2=ctx.createOscillator();o2.frequency.value=fr*2.01;const g=ctx.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+0.008);g.gain.exponentialRampToValueAtTime(0.0001,t+2.4);const lp=ctx.createBiquadFilter();lp.type="lowpass";lp.frequency.value=2200;o.connect(lp);o2.connect(lp);lp.connect(g);g.connect(master);o.start(t);o2.start(t);o.stop(t+2.5);o2.stop(t+2.5)}
  function lyre(){if(!ctx)return;const t=ctx.currentTime+0.05;let i=Math.floor(Math.random()*5);for(let j=0,k=1+Math.floor(Math.random()*3);j<k;j++){pluck(scale[i],t+j*0.45,0.04);i=Math.max(0,Math.min(7,i+[-2,-1,1,2][Math.floor(Math.random()*4)]))}setTimeout(lyre,5000+Math.random()*7000)}
  setTimeout(crackle,500);
  return{start,
    fire(a){fireAmt=a},
    toggle(){on=!on;if(master)master.gain.setTargetAtTime(on?0.9:0,ctx.currentTime,0.1);return on},
    step(){if(!ctx)return;const t=ctx.currentTime;const s=ctx.createBufferSource();s.buffer=wb;const f=ctx.createBiquadFilter();f.type="lowpass";f.frequency.value=500+Math.random()*250;const g=ctx.createGain();g.gain.setValueAtTime(0.09,t);g.gain.exponentialRampToValueAtTime(0.001,t+0.09);s.connect(f);f.connect(g);g.connect(master);s.start(t);s.stop(t+0.12)},
    tick(){if(!ctx||!on)return;const t=ctx.currentTime;if(t-lastTick<0.07)return;lastTick=t;const o=ctx.createOscillator();o.frequency.value=1400+Math.random()*200;const g=ctx.createGain();g.gain.setValueAtTime(0.007,t);g.gain.exponentialRampToValueAtTime(0.0001,t+0.03);o.connect(g);g.connect(master);o.start(t);o.stop(t+0.04)},
    click(){if(ctx)pluck(329.6,ctx.currentTime,0.05)},
    thud(){if(!ctx)return;const t=ctx.currentTime;const o=ctx.createOscillator();o.frequency.setValueAtTime(140,t);o.frequency.exponentialRampToValueAtTime(50,t+0.25);const g=ctx.createGain();g.gain.setValueAtTime(0.25,t);g.gain.exponentialRampToValueAtTime(0.001,t+0.3);o.connect(g);g.connect(master);o.start(t);o.stop(t+0.35)},
    chime(small){if(!ctx)return;const t=ctx.currentTime;(small?[440,659.3]:[293.7,440,587.3,880]).forEach((f,i)=>pluck(f,t+i*0.12,0.06))}
  };
})();

/* ======================= WORLD ======================= */
if(!window.THREE){$("note").textContent="3D couldn’t load. Check your connection and reload.";throw new Error("no three")}
const canvas=$("gl");
const R=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:"high-performance"});
let DPR=Math.min(devicePixelRatio||1,1.75);
R.setPixelRatio(DPR);R.outputEncoding=THREE.sRGBEncoding;R.toneMapping=THREE.NoToneMapping;
R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene();
scene.fog=new THREE.Fog(0xcfe9f7,70,190);
const camera=new THREE.PerspectiveCamera(55,1,0.08,900);
function rnd(a,b){return a+Math.random()*(b-a)}

// ---------- soft, toy-like materials ----------
function mat(c,r=0.75,extra){return new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:r,metalness:0},extra||{}))}
function tex(size,draw,rep){const c=document.createElement("canvas");c.width=c.height=size;draw(c.getContext("2d"),size);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.wrapS=t.wrapT=THREE.RepeatWrapping;if(rep)t.repeat.set(rep[0],rep[1]);t.anisotropy=4;return t}
const M={};
M.grass=mat(0x8ccf5a,0.95,{map:tex(256,(g,S)=>{g.fillStyle="#9bd86a";g.fillRect(0,0,S,S);for(let i=0;i<900;i++){g.fillStyle=["#8ccf5a","#a6e07a","#7fc452"][i%3];g.beginPath();g.ellipse(Math.random()*S,Math.random()*S,rnd(3,8),rnd(2,5),Math.random()*3,0,6.3);g.fill()}},[40,40])});
M.plaza=mat(0xffffff,0.85,{map:tex(512,(g,S)=>{g.fillStyle="#d9c9a8";g.fillRect(0,0,S,S);const n=8,w=S/n;for(let y=0;y<n;y++)for(let x=0;x<n;x++){const o=(y%2)*w/2;g.fillStyle=`hsl(${rnd(34,42)},${rnd(35,48)}%,${rnd(80,88)}%)`;g.beginPath();if(g.roundRect)g.roundRect(x*w+o+3,y*w+3,w-6,w-6,10);else g.rect(x*w+o+3,y*w+3,w-6,w-6);g.fill();if(o&&x===n-1){g.beginPath();if(g.roundRect)g.roundRect(-w/2+3,y*w+3,w-6,w-6,10);else g.rect(-w/2+3,y*w+3,w-6,w-6);g.fill()}}},[16,16])});
M.path=mat(0xf0dca8,0.95);
M.marble=mat(0xf6f1e7,0.55);
M.column=mat(0xf8f3ea,0.5,{map:tex(256,(g,S)=>{g.fillStyle="#f8f3ea";g.fillRect(0,0,S,S);const f=S/12;for(let i=0;i<12;i++){const gr=g.createLinearGradient(i*f,0,i*f+f,0);gr.addColorStop(0,"#ddd3c2");gr.addColorStop(.5,"#ffffff");gr.addColorStop(1,"#ddd3c2");g.fillStyle=gr;g.fillRect(i*f,0,f,S)}})});
M.coral=mat(0xe8826a,0.8);M.cream=mat(0xf6e3c2,0.85);M.sky=mat(0x7cc3e8,0.7);M.gold=mat(0xf2c14e,0.45,{metalness:0.2});
M.tile=mat(0xe06a43,0.7,{map:tex(256,(g,S)=>{g.fillStyle="#d95f3b";g.fillRect(0,0,S,S);const r=S/6,c=S/8;for(let y=0;y<6;y++)for(let x=0;x<8;x++){const ox=(y%2)*c/2;const gr=g.createLinearGradient(0,y*r,0,y*r+r);gr.addColorStop(0,"#f08a5d");gr.addColorStop(1,"#c9512f");g.fillStyle=gr;g.beginPath();if(g.roundRect)g.roundRect(x*c+ox+2,y*r+2,c-4,r-3,8);else g.rect(x*c+ox+2,y*r+2,c-4,r-3);g.fill()}},[4,2])});
M.wood=mat(0xa8713f,0.8);M.darkwood=mat(0x6e4626,0.85);M.leaf=mat(0x5fb548,0.9);M.leaf2=mat(0x7ccb55,0.9);M.trunk=mat(0x8a5a32,0.9);
M.cloth=mat(0xe8826a,0.95,{side:THREE.DoubleSide});M.cloth2=mat(0x6fb7e0,0.95,{side:THREE.DoubleSide});M.cloth3=mat(0xf2c14e,0.95,{side:THREE.DoubleSide});
M.bronze=mat(0xc0894a,0.5,{metalness:0.3});M.clay=mat(0xe58a4e,0.7);M.blackclay=mat(0x2b2523,0.45);M.water=mat(0x5fc3e8,0.15,{transparent:true,opacity:0.85});M.rock=mat(0xc9b99a,0.95);

const colliders={box:[],circ:[]};const floors=[];
function addBox(x0,x1,z0,z1){colliders.box.push([Math.min(x0,x1),Math.max(x0,x1),Math.min(z0,z1),Math.max(z0,z1)])}
function mesh(geo,m,x,y,z,cast=true,rec=true,parent){const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=cast;o.receiveShadow=rec;(parent||scene).add(o);return o}
function uvScale(geo,su,sv){const uv=geo.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*su,uv.getY(i)*sv);return geo}
function rbox(w,h,d,r){// rounded box
  const s=new THREE.Shape(),x=-w/2,y=-h/2;r=Math.min(r,w/2,h/2);s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);
  const g=new THREE.ExtrudeGeometry(s,{depth:d-r*2,bevelEnabled:true,bevelSegments:3,bevelSize:r,bevelThickness:r,curveSegments:6});g.translate(0,0,-(d-r*2)/2);return g}
function floorAt(x,z){for(const f of floors)if(x>f.minx&&x<f.maxx&&z>f.minz&&z<f.maxz)return f.h;return 0}

// ---------- sky, sun and clouds ----------
scene.add(new THREE.Mesh(new THREE.SphereGeometry(600,32,16),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,
  vertexShader:"varying vec3 vP;void main(){vP=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
  fragmentShader:"varying vec3 vP;void main(){float h=clamp(vP.y,-.1,1.);vec3 zen=vec3(.30,.60,.95);vec3 hor=vec3(.82,.93,.99);vec3 c=mix(hor,zen,pow(max(h,0.),.6));float s=pow(max(dot(normalize(vec3(.55,.5,.66)),vP),0.),180.);c+=vec3(1.,.95,.8)*s*1.5;gl_FragColor=vec4(c,1.);}"})));
function gradTex(stops,size=128){const c=document.createElement("canvas");c.width=c.height=size;const g=c.getContext("2d");const r=g.createRadialGradient(size/2,size/2,0,size/2,size/2,size/2);stops.forEach(s=>r.addColorStop(s[0],s[1]));g.fillStyle=r;g.fillRect(0,0,size,size);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;return t}
const glowTex=gradTex([[0,"rgba(255,255,255,1)"],[.25,"rgba(255,220,160,.8)"],[1,"rgba(255,140,40,0)"]]);
const softTex=gradTex([[0,"rgba(0,0,0,.45)"],[.6,"rgba(0,0,0,.2)"],[1,"rgba(0,0,0,0)"]]);
const cloudTex=gradTex([[0,"rgba(255,255,255,1)"],[.55,"rgba(255,255,255,.9)"],[1,"rgba(255,255,255,0)"]]);
const clouds=new THREE.Group();scene.add(clouds);
for(let i=0;i<16;i++){const a=Math.random()*6.28,r=rnd(180,320),y=rnd(70,150);const cg=new THREE.Group();cg.position.set(Math.cos(a)*r,y,Math.sin(a)*r);
  for(let k=0;k<5;k++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:cloudTex,fog:false,depthWrite:false,transparent:true,opacity:0.95}));s.position.set(rnd(-25,25),rnd(-5,6),rnd(-8,8));const sc=rnd(28,48);s.scale.set(sc,sc*0.62,1);cg.add(s)}clouds.add(cg)}
const moonPos=new THREE.Vector3(0.55,0.5,0.66).normalize().multiplyScalar(500); // the sun (kept the old name)

// ---------- light ----------
scene.add(new THREE.HemisphereLight(0xdcefff,0xa89270,0.62));
const moonL=new THREE.DirectionalLight(0xfff2dc,0.95);moonL.castShadow=true;moonL.shadow.mapSize.set(2048,2048);
Object.assign(moonL.shadow.camera,{left:-30,right:30,top:30,bottom:-30,near:10,far:140});moonL.shadow.bias=-0.0006;moonL.shadow.normalBias=0.04;moonL.shadow.radius=4;scene.add(moonL);scene.add(moonL.target);

// ---------- ground: grass, a stone plaza and sandy paths ----------

// ---------- buildings (chunky, rounded, bright) ----------
function stoa(o){const {x,z,len,depth,n}=o,h=o.h||4.2,base=0.45;const wallM=o.wall||M.coral;
  [[len+1.4,0.15,depth+1.4,0.075],[len+0.9,0.15,depth+0.9,0.225],[len+0.4,0.15,depth+0.4,0.375]].forEach(s=>mesh(new THREE.BoxGeometry(s[0],s[1],s[2]),M.marble,x,s[3],z-depth/2+0.35));
  floors.push({minx:x-len/2-0.7,maxx:x+len/2+0.7,minz:z-depth-0.4,maxz:z+1.0,h:base});
  const cg=new THREE.CylinderGeometry(0.42,0.5,h,20,1),capG=new THREE.CylinderGeometry(0.66,0.46,0.32,20),abG=rbox(1.3,0.24,1.3,0.06),baseG=new THREE.CylinderGeometry(0.6,0.62,0.2,20);
  for(let i=0;i<n;i++){const cx=x-len/2+0.7+i*(len-1.4)/(n-1);mesh(cg,M.column,cx,base+h/2,z+0.35);mesh(capG,M.marble,cx,base+h+0.16,z+0.35);mesh(abG,M.marble,cx,base+h+0.44,z+0.35);mesh(baseG,M.marble,cx,base+0.1,z+0.35);colliders.circ.push([cx,z+0.35,0.55])}
  const top=base+h+0.56;
  mesh(rbox(len,0.6,1.1,0.08),M.marble,x,top+0.3,z+0.35);
  const fc=document.createElement("canvas");fc.width=512;fc.height=64;const fg=fc.getContext("2d");fg.fillStyle="#f6f1e7";fg.fillRect(0,0,512,64);for(let k=0;k<512;k+=64){fg.fillStyle="#4c8fd6";if(fg.roundRect){fg.beginPath();fg.roundRect(k+6,8,22,48,6);fg.fill()}else fg.fillRect(k+6,8,22,48);fg.fillStyle="#e8826a";fg.beginPath();fg.arc(k+46,32,14,0,6.3);fg.fill()}
  const ft=new THREE.CanvasTexture(fc);ft.encoding=THREE.sRGBEncoding;ft.wrapS=THREE.RepeatWrapping;ft.repeat.set(len/4,1);
  mesh(new THREE.BoxGeometry(len,0.6,1.12),[M.marble,M.marble,M.marble,M.marble,mat(0xffffff,0.8,{map:ft}),M.marble],x,top+0.9,z+0.35);
  mesh(rbox(len+0.6,0.25,1.5,0.08),M.marble,x,top+1.32,z+0.3);
  const roof=mesh(new THREE.BoxGeometry(len+0.8,0.28,depth+1.6),M.tile,x,top+1.9,z-depth/2+0.1);roof.rotation.x=0.24;
  mesh(new THREE.BoxGeometry(len,h+1.6,0.5),wallM,x,base+(h+1.6)/2,z-depth);addBox(x-len/2,x+len/2,z-depth-0.3,z-depth+0.3);
  for(const sx of[-1,1]){mesh(new THREE.BoxGeometry(0.5,h+1.6,depth),wallM,x+sx*len/2,base+(h+1.6)/2,z-depth/2);addBox(x+sx*len/2-0.3,x+sx*len/2+0.3,z-depth,z+0.2)}
  mesh(new THREE.BoxGeometry(len,0.1,depth),M.cream,x,top+0.05,z-depth/2+0.2,false,false)}
// little houses all around
function house(x,z,w,d,h,rot){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=rot;scene.add(g);
  const wall=[M.cream,mat(0xf7d9c4,0.85),mat(0xe9f1f7,0.85),mat(0xfbe7a8,0.85)][Math.floor(Math.random()*4)];
  const b=new THREE.Mesh(rbox(w,h,d,0.25),wall);b.position.y=h/2;b.castShadow=b.receiveShadow=true;g.add(b);
  const r=new THREE.Mesh(new THREE.ConeGeometry(Math.hypot(w,d)/2*1.08,1.6,4),M.tile);r.rotation.y=Math.PI/4;r.scale.set(w/Math.hypot(w,d)*1.42,1,d/Math.hypot(w,d)*1.42);r.position.y=h+0.8;r.castShadow=true;g.add(r);
  const door=new THREE.Mesh(rbox(1,1.9,0.12,0.2),[M.sky,M.coral,mat(0x5fb548,0.8)][Math.floor(Math.random()*3)]);door.position.set(rnd(-w/4,w/4),0.95,d/2);g.add(door);
  for(const sx of[-1,1]){const win=new THREE.Mesh(rbox(0.7,0.7,0.1,0.12),mat(0x3d6fa8,0.3));win.position.set(sx*w*0.3,h*0.62,d/2+0.02);g.add(win)}
  colliders.circ.push([x,z,Math.max(w,d)*0.55])}
// market stalls with striped awnings
const stripe=(a,b)=>mat(0xffffff,0.9,{side:THREE.DoubleSide,map:tex(64,(g,S)=>{for(let i=0;i<8;i++){g.fillStyle=i%2?a:b;g.fillRect(i*S/8,0,S/8,S)}})});
function stall(x,z,rot,a,b){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=rot;scene.add(g);
  for(const [px,pz] of [[-1.2,-0.8],[1.2,-0.8],[-1.2,0.8],[1.2,0.8]]){const p=new THREE.Mesh(new THREE.CylinderGeometry(0.07,0.07,2.2,8),M.wood);p.position.set(px,1.1,pz);p.castShadow=true;g.add(p)}
  const cl=new THREE.Mesh(new THREE.PlaneGeometry(3,2.1),stripe(a,b));cl.rotation.x=-Math.PI/2+0.2;cl.position.y=2.25;cl.castShadow=true;g.add(cl);
  const tb=new THREE.Mesh(rbox(2.5,0.14,1.3,0.05),M.wood);tb.position.y=0.85;tb.castShadow=tb.receiveShadow=true;g.add(tb);
  for(let i=0;i<5;i++){const f=new THREE.Mesh(new THREE.SphereGeometry(0.13,10,8),mat([0xf2c14e,0xe8826a,0x5fb548,0xc05a9e][i%4],0.6));f.position.set(-0.9+i*0.45,1.03,rnd(-0.3,0.3));g.add(f)}
  colliders.circ.push([x,z,1.5])}
// amphorae
const ampProf=[[0,0],[.06,0],[.1,.05],[.19,.25],[.22,.45],[.18,.62],[.08,.72],[.07,.85],[.09,.88],[.001,.88]].map(p=>new THREE.Vector2(p[0],p[1]));
const ampG=new THREE.LatheGeometry(ampProf,20);
// round trees, cypresses and flowers
function tree(x,z,s){const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);scene.add(g);
  const t=new THREE.Mesh(new THREE.CylinderGeometry(0.18,0.26,1.6,8),M.trunk);t.position.y=0.8;t.castShadow=true;g.add(t);
  for(let k=0;k<5;k++){const b=new THREE.Mesh(new THREE.IcosahedronGeometry(rnd(0.75,1.05),1),k%2?M.leaf:M.leaf2);b.position.set(rnd(-0.6,0.6),rnd(1.9,2.6),rnd(-0.6,0.6));b.castShadow=true;g.add(b)}
  colliders.circ.push([x,z,0.5*s])}
function cypress(x,z,h){const m=mesh(new THREE.CapsuleGeometry(0.75,h-1.5,6,12),M.leaf,x,h/2+0.3,z);m.scale.set(1,1,1);mesh(new THREE.CylinderGeometry(0.12,0.15,0.6,6),M.trunk,x,0.3,z);colliders.circ.push([x,z,0.7])}

// ---------- the Acropolis on its hill, far away ----------

// ---------- braziers and torches (still lit, it's festival day) ----------
const flameTex=(()=>{const c=document.createElement("canvas");c.width=64;c.height=128;const g=c.getContext("2d");const r=g.createRadialGradient(32,96,2,32,80,60);r.addColorStop(0,"rgba(255,250,220,1)");r.addColorStop(.3,"rgba(255,190,80,.9)");r.addColorStop(.7,"rgba(230,80,20,.4)");r.addColorStop(1,"rgba(120,20,0,0)");g.fillStyle=r;g.beginPath();g.moveTo(32,4);g.bezierCurveTo(60,60,62,100,32,124);g.bezierCurveTo(2,100,4,60,32,4);g.fill();const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;return t})();
const fires=[];
function fire(x,z,light,kind){const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);let top=1.42;
  if(kind==="torch"){const p=new THREE.Mesh(new THREE.CylinderGeometry(0.07,0.09,2.2,8),M.wood);p.position.y=1.1;p.castShadow=true;g.add(p);const cup=new THREE.Mesh(new THREE.CylinderGeometry(0.18,0.1,0.24,12),M.bronze);cup.position.y=2.25;g.add(cup);top=2.35}
  else{for(let i=0;i<3;i++){const a=i/3*Math.PI*2;const leg=new THREE.Mesh(new THREE.CylinderGeometry(0.05,0.06,1.35,6),M.bronze);leg.position.set(Math.cos(a)*0.2,0.65,Math.sin(a)*0.2);leg.rotation.set(Math.sin(a)*0.18,0,-Math.cos(a)*0.18);leg.castShadow=true;g.add(leg)}
   const bowl=new THREE.Mesh(new THREE.SphereGeometry(0.4,16,8,0,Math.PI*2,Math.PI/2,Math.PI/2),M.bronze);bowl.position.y=1.42;bowl.castShadow=true;g.add(bowl)}
  const sc=kind==="torch"?0.6:1;const fl=[];
  for(let i=0;i<3;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:flameTex,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true}));s.position.set(rnd(-.07,.07)*sc,top+0.3*sc,rnd(-.07,.07)*sc);g.add(s);fl.push(s)}
  const halo=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:0xff9040,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,opacity:0.25}));halo.position.y=top+0.35*sc;halo.scale.set(1.6*sc,1.6*sc,1);g.add(halo);
  fires.push({fl,L:null,halo,ph:Math.random()*10,base:0,pos:new THREE.Vector3(x,top+0.3,z),sc,top});colliders.circ.push([x,z,0.4])}
// sparks and floating petals
const EM=60,ePos=new Float32Array(EM*3),eVel=new Float32Array(EM*3);
function resetE(i,start){const f=fires[i%fires.length].pos;ePos[i*3]=f.x+rnd(-.2,.2);ePos[i*3+1]=f.y+(start?Math.random()*2:0);ePos[i*3+2]=f.z+rnd(-.2,.2);eVel[i*3]=rnd(-.12,.12);eVel[i*3+1]=rnd(.4,1.1);eVel[i*3+2]=rnd(-.12,.12)}
for(let i=0;i<EM;i++)resetE(i,true);
const eGeo=new THREE.BufferGeometry();eGeo.setAttribute("position",new THREE.BufferAttribute(ePos,3));
scene.add(new THREE.Points(eGeo,new THREE.PointsMaterial({color:0xffa040,size:0.06,map:glowTex,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false})));
const DM=120,dPos=new Float32Array(DM*3);for(let i=0;i<DM;i++)dPos.set([rnd(-14,14),rnd(0.3,5),rnd(-14,14)],i*3);
const dGeo=new THREE.BufferGeometry();dGeo.setAttribute("position",new THREE.BufferAttribute(dPos,3));const dust=new THREE.Points(dGeo,new THREE.PointsMaterial({color:0xffc6d9,size:0.07,transparent:true,opacity:0.8,depthWrite:false}));scene.add(dust);

/* ======================= CHIBI PEOPLE (all made in code) ======================= */
const SKIN=["#ffdcc0","#f6c49a","#dca274","#b57b4e","#8c5734","#61391f"];
const HAIRC=["#2b1d14","#6b3e1f","#b8742f","#e8bd5a","#e8e4dc","#3b3f52","#d4553a","#6a8fe0","#e58bb8"];
const CLOTHC=["#f6f1e7","#e8826a","#4c8fd6","#5fb548","#f2c14e","#9a6bd1","#e86a9a","#3d4b6b","#8c6a4a"];
const HAIRS=[["short","Short"],["bob","Bob"],["long","Long"],["bun","Bun"],["curly","Curly"],["bald","Bald"]];
const OUTFITS=[["tunic","Tunic"],["dress","Long dress"],["toga","Cloak"],["robe","Robe"]];
const EXTRAS=[["none","Nothing"],["beard","Beard"],["flower","Flower"],["glasses","Glasses"],["scroll","Scroll"],["laurel","Laurel"]];
const _sph=new THREE.SphereGeometry(1,24,18),_sphLo=new THREE.SphereGeometry(1,14,10);
const _mc={};function cm(c,r=0.65){const k=c+"|"+r;return _mc[k]||(_mc[k]=mat(new THREE.Color(c),r))}
function onHead(head,R0,lat,lon,obj,lift=0){// place obj on the head surface; lat up, lon right (radians)
  const n=new THREE.Vector3(Math.sin(lon)*Math.cos(lat),Math.sin(lat),Math.cos(lon)*Math.cos(lat));obj.position.copy(n).multiplyScalar(R0+lift);obj.lookAt(n.clone().multiplyScalar(R0*3));head.add(obj);return obj}
function chibi(spec){
  const s=Object.assign({skin:SKIN[1],hair:"short",hc:HAIRC[1],out:"tunic",oc:CLOTHC[0],oc2:CLOTHC[2],pants:"#6b4a2e",shoes:"#8a5a32",eye:"#3a2416",beard:null,bc:null,hat:null,acc:null,barefoot:false},spec);
  const root=new THREE.Group(),body=new THREE.Group();root.add(body);const P={};
  const skin=cm(s.skin,0.6),clo=cm(s.oc,0.85),clo2=cm(s.oc2,0.85),hairM=cm(s.hc,0.7);
  const part=(geo,m,x,y,z,sx,sy,sz,parent)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);if(sx)o.scale.set(sx,sy,sz);o.castShadow=true;(parent||body).add(o);return o};
  // legs
  for(const sd of[-1,1]){const leg=new THREE.Group();leg.position.set(sd*0.085,0.4,0);body.add(leg);
    part(new THREE.CapsuleGeometry(0.07,0.18,4,10),s.out==="dress"||s.out==="robe"?skin:cm(s.pants,0.85),0,-0.16,0,0,0,0,leg);
    part(_sphLo,s.barefoot?skin:cm(s.shoes,0.6),0,-0.34,0.035,0.085,0.065,0.125,leg);P[sd<0?"legL":"legR"]=leg}
  // torso / outfit
  const long=s.out==="dress"||s.out==="robe";
  const prof=(long?[[0.001,0.08],[0.27,0.08],[0.26,0.2],[0.21,0.42],[0.18,0.56],[0.17,0.64],[0.12,0.71],[0.001,0.72]]:[[0.001,0.3],[0.21,0.3],[0.215,0.36],[0.19,0.48],[0.175,0.6],[0.15,0.68],[0.07,0.72],[0.001,0.72]]).map(p=>new THREE.Vector2(p[0],p[1]));
  const torso=part(new THREE.LatheGeometry(prof,24),clo,0,0,0);P.torso=torso;
  if(s.out==="tunic"||s.out==="dress"){const belt=part(new THREE.TorusGeometry(0.19,0.022,6,24),clo2,0,long?0.5:0.48,0);belt.rotation.x=Math.PI/2;belt.scale.set(1,0.9,1)}
  if(s.out==="toga"||s.out==="robe"){const d=part(new THREE.CylinderGeometry(0.2,0.25,0.5,20,1,true,-0.4,Math.PI*1.2),clo2,0,0.47,0.0);d.rotation.set(0.05,0.3,0.45);d.material=cm(s.oc2,0.9);d.material.side=THREE.DoubleSide}
  // arms
  for(const sd of[-1,1]){const arm=new THREE.Group();arm.position.set(sd*0.2,0.66,0);body.add(arm);
    part(new THREE.CapsuleGeometry(0.075,0.06,4,10),clo,0,-0.04,0,0,0,0,arm);
    part(new THREE.CapsuleGeometry(0.058,0.14,4,10),skin,0,-0.15,0,0,0,0,arm);
    part(_sphLo,skin,0,-0.27,0,0.072,0.072,0.072,arm);arm.rotation.z=sd*0.18;P[sd<0?"armL":"armR"]=arm}
  // head
  const head=new THREE.Group();head.position.y=0.98;body.add(head);P.head=head;const HR=0.3;
  part(_sph,skin,0,0,0,HR,HR*0.96,HR*0.94,head);
  for(const sd of[-1,1])part(_sphLo,skin,sd*HR*0.98,-0.02,0,0.06,0.075,0.05,head);
  // face: big shiny eyes, tiny nose, blush, smile
  const eyes=[];for(const sd of[-1,1]){const g=new THREE.Group();onHead(head,HR*0.94,-0.02,sd*0.36,g,0.005);
    const w=new THREE.Mesh(_sphLo,cm("#ffffff",0.3));w.scale.set(0.068,0.082,0.02);g.add(w);
    const ir=new THREE.Mesh(_sphLo,cm(s.eye,0.25));ir.scale.set(0.054,0.066,0.02);ir.position.set(0,-0.004,0.008);g.add(ir);
    const hl=new THREE.Mesh(_sphLo,cm("#ffffff",0.1));hl.scale.set(0.016,0.02,0.01);hl.position.set(sd*-0.015,0.02,0.02);g.add(hl);eyes.push(g)}
  P.eyes=eyes;
  onHead(head,HR*0.94,-0.17,0,new THREE.Mesh(_sphLo,cm(new THREE.Color(s.skin).offsetHSL(0,0.05,-0.08).getStyle(),0.5)),0.0).scale.set(0.03,0.025,0.02);
  for(const sd of[-1,1])onHead(head,HR*0.94,-0.22,sd*0.62,new THREE.Mesh(new THREE.CircleGeometry(0.045,16),new THREE.MeshBasicMaterial({color:0xff8f9a,transparent:true,opacity:0.45,depthWrite:false})),0.006);
  const mouth=new THREE.Mesh(new THREE.TorusGeometry(0.04,0.009,6,16,Math.PI),cm("#7a3a2a",0.5));onHead(head,HR*0.94,-0.3,0,mouth,0.004);mouth.rotateZ(Math.PI);P.mouth=mouth;
  for(const sd of[-1,1]){const b=new THREE.Mesh(new THREE.CapsuleGeometry(0.012,0.04,3,6),cm(s.hc==="#e8e4dc"?"#b9b2a6":s.hc,0.8));onHead(head,HR*0.95,0.22,sd*0.36,b,0.004);b.rotateZ(Math.PI/2+sd*0.15)}
  // hair
  const H=s.hair;
  if(H!=="bald"){const cap=new THREE.Mesh(new THREE.SphereGeometry(HR*1.07,28,16,0,Math.PI*2,0,Math.PI*0.55),hairM);cap.rotation.x=-0.42;cap.position.set(0,0.02,-0.01);cap.castShadow=true;head.add(cap);
    for(let i=-2;i<=2;i++){const f=new THREE.Mesh(_sphLo,hairM);f.scale.set(0.085,0.06,0.05);onHead(head,HR*1.0,0.36,i*0.22,f,0.0)}}
  if(H==="bob"||H==="long"){const back=new THREE.Mesh(_sph,hairM);back.scale.set(HR*1.12,H==="long"?HR*1.25:HR*0.95,HR*0.85);back.position.set(0,H==="long"?-0.12:-0.04,-0.08);head.add(back);back.castShadow=true}
  if(H==="bun"){const bn=new THREE.Mesh(_sph,hairM);bn.scale.setScalar(0.12);bn.position.set(0,0.27,-0.12);head.add(bn)}
  if(H==="curly"){for(let i=0;i<26;i++){const th=Math.random()*Math.PI*2,ph=rnd(0.05,1.2);const c=new THREE.Mesh(_sphLo,hairM);c.scale.setScalar(rnd(0.07,0.1));const n=new THREE.Vector3(Math.sin(th)*Math.sin(ph),Math.cos(ph),Math.cos(th)*Math.sin(ph));if(n.z>0.55&&n.y<0.7)continue;c.position.copy(n.multiplyScalar(HR*1.02));head.add(c)}}
  if(H==="bald"&&s.sides){for(const sd of[-1,1]){const t=new THREE.Mesh(_sphLo,hairM);t.scale.set(0.07,0.1,0.14);t.position.set(sd*0.27,0.02,-0.08);head.add(t)}const bk=new THREE.Mesh(_sphLo,hairM);bk.scale.set(0.2,0.1,0.08);bk.position.set(0,-0.02,-0.25);head.add(bk)}
  // beard
  if(s.beard){const bm=cm(s.bc||s.hc,0.8);if(s.beard==="long"){const b=new THREE.Mesh(_sph,bm);b.scale.set(0.24,0.26,0.17);b.position.set(0,-0.22,0.1);head.add(b);const t=new THREE.Mesh(new THREE.ConeGeometry(0.15,0.25,14),bm);t.rotation.x=Math.PI;t.position.set(0,-0.43,0.12);head.add(t)}
    else{const b=new THREE.Mesh(_sph,bm);b.scale.set(0.25,0.17,0.17);b.position.set(0,-0.17,0.12);head.add(b)}
    const mu=new THREE.Mesh(_sphLo,bm);mu.scale.set(0.09,0.03,0.04);onHead(head,HR*0.95,-0.24,0,mu,0.01);mouth.visible=false}
  // hats and accessories
  if(s.hat==="laurel"||s.acc==="laurel"){const l=new THREE.Mesh(new THREE.TorusGeometry(HR*1.02,0.025,6,28),cm("#5fb548",0.7));l.rotation.x=Math.PI/2-0.25;l.position.y=0.1;head.add(l);for(let i=0;i<14;i++){const lf=new THREE.Mesh(_sphLo,cm("#7ccb55",0.7));lf.scale.set(0.05,0.022,0.028);const a=i/14*Math.PI*2;lf.position.set(Math.cos(a)*HR*1.03,0.1+Math.sin(a)*0.07,Math.sin(a)*HR*1.03);lf.rotation.y=-a;head.add(lf)}}
  if(s.hat==="cone"){const c=new THREE.Mesh(new THREE.ConeGeometry(HR*0.85,0.55,20),cm(s.hatc||"#c9a56a",0.8));c.position.set(0,0.42,-0.04);c.rotation.x=-0.12;head.add(c);c.castShadow=true}
  if(s.hat==="scarf"){const sc=new THREE.Mesh(new THREE.SphereGeometry(HR*1.12,28,18,0,Math.PI*2,0,Math.PI*0.62),cm(s.hatc||"#efe4cf",0.9));sc.rotation.x=-0.55;sc.position.set(0,0.02,-0.03);head.add(sc);const bk=new THREE.Mesh(_sph,cm(s.hatc||"#efe4cf",0.9));bk.scale.set(HR*1.05,HR*1.1,HR*0.8);bk.position.set(0,-0.1,-0.1);head.add(bk)}
  if(s.hat==="helmet"){const hm=new THREE.Mesh(new THREE.SphereGeometry(HR*1.1,24,14,0,Math.PI*2,0,Math.PI*0.5),cm("#b8b8c0",0.35));hm.material.metalness=0.4;hm.rotation.x=-0.25;head.add(hm);const cr=new THREE.Mesh(rbox(0.06,0.18,0.5,0.03),cm("#d4553a",0.8));cr.position.set(0,0.4,-0.04);head.add(cr)}
  if(s.hat==="turban"){for(let i=0;i<3;i++){const t=new THREE.Mesh(new THREE.TorusGeometry(HR*(1.0-i*0.16),0.07,10,28),cm(s.hatc||"#d4553a",0.85));t.rotation.x=Math.PI/2-0.2;t.position.set(0,0.12+i*0.09,-0.02);head.add(t)}}
  if(s.acc==="flower"){const f=new THREE.Mesh(_sphLo,cm("#ff7fa8",0.6));f.scale.setScalar(0.06);onHead(head,HR*1.06,0.3,0.7,f);const c=new THREE.Mesh(_sphLo,cm("#f2c14e",0.5));c.scale.setScalar(0.025);onHead(head,HR*1.06,0.3,0.7,c,0.035)}
  if(s.acc==="glasses"){for(const sd of[-1,1]){const r=new THREE.Mesh(new THREE.TorusGeometry(0.07,0.01,6,20),cm("#2b1d14",0.4));onHead(head,HR*0.94,-0.02,sd*0.36,r,0.03)}}
  if(s.acc==="scroll"||s.acc==="jar"||s.acc==="staff"){const hand=P.armR;let o;
    if(s.acc==="scroll"){o=new THREE.Mesh(new THREE.CylinderGeometry(0.05,0.05,0.3,12),cm("#f3e3bf",0.8));o.rotation.z=Math.PI/2;o.position.set(0,-0.29,0.06)}
    if(s.acc==="jar"){o=new THREE.Mesh(ampG,cm("#2b2523",0.4));o.scale.setScalar(0.5);o.position.set(0.05,-0.5,0.08)}
    if(s.acc==="staff"){o=new THREE.Mesh(new THREE.CylinderGeometry(0.03,0.03,1.4,8),M.wood);o.position.set(0,-0.15,0.06)}
    o.castShadow=true;hand.add(o)}
  const sh=new THREE.Mesh(new THREE.CircleGeometry(0.42,24),new THREE.MeshBasicMaterial({map:softTex,transparent:true,depthWrite:false}));sh.rotation.x=-Math.PI/2;sh.position.y=0.015;root.add(sh);
  root.userData={P,body,blink:rnd(1,4),ph:Math.random()*10};return root}
function animChibi(o,state,dt){const u=o.userData,P=u.P;u.ph+=dt;const t=u.ph;
  let sw=0,bob=0,armA=0,armB=0,headN=0;
  if(state==="walk"||state==="run"){const f=state==="run"?13:8.5,a=state==="run"?0.9:0.6;sw=Math.sin(t*f)*a;bob=Math.abs(Math.sin(t*f))*(state==="run"?0.07:0.04);armA=-sw*0.9;armB=sw*0.9}
  else{bob=Math.sin(t*2)*0.008}
  P.legL.rotation.x=sw;P.legR.rotation.x=-sw;P.armL.rotation.x=armA;P.armR.rotation.x=armB;
  if(state==="talk"){P.armR.rotation.x=-1.1+Math.sin(t*4)*0.25;P.armR.rotation.z=0.4;headN=Math.sin(t*7)*0.06;if(P.mouth)P.mouth.scale.y=1+Math.abs(Math.sin(t*12))*1.2}
  else{P.armR.rotation.z=0.18;P.armL.rotation.z=-0.18;if(P.mouth)P.mouth.scale.y=1}
  if(state==="wave"){P.armR.rotation.x=0;P.armR.rotation.z=2.6+Math.sin(t*8)*0.3}
  u.body.position.y=bob;P.head.rotation.x=headN+Math.sin(t*1.3)*0.02;P.head.rotation.z=Math.sin(t*0.9)*0.04;
  u.blink-=dt;const bl=u.blink<0.12&&u.blink>0;P.eyes.forEach(e=>e.scale.y=bl?0.12:1);if(u.blink<0)u.blink=rnd(2,5)}

// ---------- characters of this chapter ----------
const NPC={};
function makeActor(id,look,x,z,rotY){const g=new THREE.Group();const c=chibi(typeof look==="string"?LOOKS[look]:look);g.add(c);g.position.set(x,floorAt(x,z),z);g.rotation.y=rotY||0;scene.add(g);
  const ring=new THREE.Mesh(new THREE.RingGeometry(0.5,0.62,40),new THREE.MeshBasicMaterial({color:0xf2c14e,transparent:true,opacity:0,depthWrite:false}));ring.rotation.x=-Math.PI/2;ring.position.y=0.03;g.add(ring);
  const a={id,g,c,act:{},cur:"idle",h:1.25,ring,walk:null};a.mixer={update:dt=>animChibi(c,a.cur,dt)};return a}
function play(a,name){if(a)a.cur=name}

// ---------- building pieces (made in code to match) ----------
const PROP={};window.__PROP=PROP;
const PIECES={column:{label:"Column",solid:0.5},wall:{label:"Wall",solid:1.2},roof:{label:"Roof",solid:0},statue:{label:"Statue",solid:0.5},brazier:{label:"Brazier",solid:0.45,fire:1},
  bench:{label:"Bench",solid:0.6},amphora:{label:"Amphora",solid:0.35},tree:{label:"Tree",solid:0.5},flowers:{label:"Flowers",solid:0},steps:{label:"Steps",solid:0},fountain:{label:"Fountain",solid:0.9},lamp:{label:"Lantern",solid:0.3}};
function buildPieces(){const G=()=>new THREE.Group();let g;
  g=G();mesh(new THREE.CylinderGeometry(0.42,0.5,3.4,20),M.column,0,1.9,0,true,true,g);mesh(new THREE.CylinderGeometry(0.62,0.62,0.2,20),M.marble,0,0.1,0,true,true,g);mesh(new THREE.CylinderGeometry(0.66,0.46,0.3,20),M.marble,0,3.75,0,true,true,g);mesh(rbox(1.3,0.24,1.3,0.06),M.marble,0,4.02,0,true,true,g);PROP.column=g;
  g=G();mesh(rbox(2.4,2.2,0.6,0.12),M.cream,0,1.1,0,true,true,g);mesh(rbox(2.5,0.2,0.7,0.08),M.coral,0,2.25,0,true,true,g);PROP.wall=g;
  g=G();const rf=mesh(new THREE.BoxGeometry(3.2,0.2,2.6),M.tile,0,0.4,0,true,true,g);rf.rotation.x=0.2;const rf2=mesh(new THREE.BoxGeometry(3.2,0.2,2.6),M.tile,0,0.4,0,true,true,g);rf2.rotation.x=-0.2;rf.position.z=0.6;rf2.position.z=-0.6;rf.position.y=0.25;rf2.position.y=0.25;PROP.roof=g;
  g=G();mesh(rbox(1.1,1.0,1.1,0.1),M.marble,0,0.5,0,true,true,g);const st=chibi({skin:"#f6f1e7",hc:"#f6f1e7",oc:"#f6f1e7",oc2:"#efe8da",hair:"curly",out:"toga",beard:"long",bc:"#efe8da",pants:"#f6f1e7",shoes:"#f6f1e7",eye:"#f6f1e7"});st.position.y=1.0;st.scale.setScalar(1.25);st.userData.P.armR.rotation.set(-2.4,0,0.3);g.add(st);PROP.statue=g;
  g=G();for(let i=0;i<3;i++){const a=i/3*Math.PI*2;const leg=mesh(new THREE.CylinderGeometry(0.05,0.06,1.35,6),M.bronze,Math.cos(a)*0.2,0.65,Math.sin(a)*0.2,true,true,g);leg.rotation.set(Math.sin(a)*0.18,0,-Math.cos(a)*0.18)}mesh(new THREE.SphereGeometry(0.4,16,8,0,Math.PI*2,Math.PI/2,Math.PI/2),M.bronze,0,1.42,0,true,true,g);PROP.brazier=g;
  g=G();mesh(rbox(2.0,0.16,0.6,0.06),M.marble,0,0.5,0,true,true,g);for(const sx of[-0.8,0.8])mesh(rbox(0.22,0.44,0.5,0.06),M.marble,sx,0.22,0,true,true,g);PROP.bench=g;
  g=G();const am=mesh(ampG,M.clay,0,0,0,true,true,g);am.scale.setScalar(1.3);PROP.amphora=g;
  g=G();mesh(new THREE.CylinderGeometry(0.16,0.22,1.4,8),M.trunk,0,0.7,0,true,true,g);for(let k=0;k<5;k++)mesh(new THREE.IcosahedronGeometry(0.75+k*0.05,1),k%2?M.leaf:M.leaf2,Math.cos(k*1.3)*0.5,1.8+(k%3)*0.3,Math.sin(k*1.3)*0.5,true,true,g);PROP.tree=g;
  g=G();mesh(new THREE.CylinderGeometry(0.9,0.95,0.25,20),M.darkwood,0,0.12,0,true,true,g);for(let i=0;i<22;i++){const a=Math.random()*6.28,r=Math.random()*0.75;mesh(_sphLo,cm(["#ff7fa8","#f2c14e","#ffffff","#9a6bd1","#e8826a"][i%5],0.6),Math.cos(a)*r,0.3,Math.sin(a)*r,false,false,g).scale.setScalar(0.09)}PROP.flowers=g;
  g=G();for(let i=0;i<3;i++)mesh(rbox(2.6,0.25,0.7,0.06),M.marble,0,0.125+i*0.25,(1-i)*0.7,true,true,g);mesh(rbox(2.6,0.75,0.7*2,0.06),M.marble,0,0.375,-0.35,true,true,g);PROP.steps=g;
  g=G();mesh(new THREE.CylinderGeometry(1.1,1.2,0.5,28),M.marble,0,0.25,0,true,true,g);const wt=mesh(new THREE.CircleGeometry(0.95,28),M.water,0,0.51,0,false,true,g);wt.rotation.x=-Math.PI/2;mesh(new THREE.CylinderGeometry(0.15,0.2,1.0,12),M.marble,0,0.8,0,true,true,g);mesh(new THREE.SphereGeometry(0.25,14,10),M.gold,0,1.35,0,true,true,g);PROP.fountain=g;
  g=G();mesh(new THREE.CylinderGeometry(0.06,0.08,1.8,8),M.darkwood,0,0.9,0,true,true,g);mesh(rbox(0.36,0.42,0.36,0.08),mat(0xffe08a,0.3,{emissive:0xffb040,emissiveIntensity:0.9}),0,1.95,0,true,true,g);mesh(new THREE.ConeGeometry(0.3,0.25,4),M.darkwood,0,2.28,0,true,true,g);PROP.lamp=g;
  for(const k in PROP){const b=new THREE.Box3().setFromObject(PROP[k]),s=b.getSize(new THREE.Vector3());PIECES[k].top=s.y;PIECES[k].rad=Math.max(s.x,s.z)/2}}
buildPieces();

// ---------- post: none needed, but keep the old hooks ----------
const comp={render(){R.render(scene,camera)},setSize(){},setPixelRatio(){}};const grade={uniforms:{t:{value:0}}};let useComp=true;
function resize(){const w=innerWidth,h=innerHeight;R.setPixelRatio(DPR);R.setSize(w,h,false);camera.aspect=w/h;camera.fov=w<h?62:50;camera.updateProjectionMatrix()}
addEventListener("resize",resize);resize();

// ---------- hand-made Meshy figures that replace a code chibi when they've loaded ----------
// Models are glTF JSON with the binary buffer inside as base64; we rebuild a GLB in memory
// so nothing is fetched from a data: address (the artifact host's security policy blocks that).
const GL=THREE.GLTFLoader?new THREE.GLTFLoader():null;
function b64bytes(b){const s=atob(b),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u}
async function loadModel(n){const r=await fetch("m/"+n+".json");if(!r.ok)throw new Error("HTTP "+r.status);const j=await r.json();
  const b=j.buffers[0];const bin=b64bytes(b.uri.slice(b.uri.indexOf(",")+1));delete b.uri;b.byteLength=bin.byteLength;
  const js=new TextEncoder().encode(JSON.stringify(j)),jl=(js.length+3)&~3,bl=(bin.length+3)&~3,out=new ArrayBuffer(28+jl+bl),dv=new DataView(out),u=new Uint8Array(out);
  dv.setUint32(0,0x46546C67,true);dv.setUint32(4,2,true);dv.setUint32(8,out.byteLength,true);dv.setUint32(12,jl,true);dv.setUint32(16,0x4E4F534A,true);
  u.set(js,20);for(let i=js.length;i<jl;i++)u[20+i]=0x20;dv.setUint32(20+jl,bl,true);dv.setUint32(24+jl,0x004E4942,true);u.set(bin,28+jl);
  return new Promise((res,rej)=>GL.parse(out,"m/",res,rej))}
function fitModel(o,h){o.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=true;(Array.isArray(m.material)?m.material:[m.material]).forEach(x=>{if(x){x.metalness=0;x.roughness=Math.max(0.55,x.roughness||0.6)}})}});
  const b=new THREE.Box3().setFromObject(o),sz=b.getSize(new THREE.Vector3()),k=h/sz.y;o.scale.setScalar(k);o.position.set(-(b.min.x+b.max.x)/2*k,-b.min.y*k,-(b.min.z+b.max.z)/2*k);const w=new THREE.Group();w.add(o);return w}
function animStatic(a,w,dt){const u=w.userData;u.t=(u.t||Math.random()*9)+dt;const t=u.t;let sy=1+Math.sin(t*2.2)*0.012,y=0,rz=Math.sin(t*0.9)*0.02;
  if(a.cur==="talk"){y=Math.abs(Math.sin(t*7))*0.045;sy=1+Math.sin(t*14)*0.022;rz=Math.sin(t*3.5)*0.05}
  else if(a.cur==="walk"||a.cur==="run"||a.walk){y=Math.abs(Math.sin(t*9))*0.08;rz=Math.sin(t*9)*0.07}
  w.scale.set(2-sy,sy,2-sy);w.position.y=y;w.rotation.z=rz}
function swapModel(id,g){const a=NPC[id];if(!a)return null;const w=fitModel(g.scene,CUSTOM[id].h);if(CUSTOM[id].sink)w.children[0].position.y-=CUSTOM[id].sink*CUSTOM[id].h;a.g.remove(a.c);a.g.add(w);a.c=w;a.mixer={update:dt=>animStatic(a,w,dt)};return w}
function loadCustoms(){if(!GL)return;for(const id in CUSTOM){const c=CUSTOM[id];loadModel(c.file).then(g=>{const w=swapModel(id,g);if(w){const f=portraitOf(w.clone(true),c.h);if(f)FACE[c.who]=f}}).catch(e=>console.warn("custom model",id,e))}}
// ---------- portraits for the dialogue box, rendered once from the chibi heads ----------
function portraitOf(obj,h){try{const pr=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});pr.setSize(160,160);pr.outputEncoding=THREE.sRGBEncoding;
  const sc=new THREE.Scene();sc.add(new THREE.HemisphereLight(0xffffff,0xb09070,1.1));const d=new THREE.DirectionalLight(0xffffff,0.7);d.position.set(1,2,3);sc.add(d);sc.add(obj);
  const cam=new THREE.PerspectiveCamera(30,1,0.05,10);cam.position.set(0,h*0.74,h*1.05);cam.lookAt(0,h*0.7,0);pr.render(sc,cam);const url=pr.domElement.toDataURL();pr.dispose();pr.forceContextLoss&&pr.forceContextLoss();return url}catch(e){return null}}
function portrait(look){try{const pr=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});pr.setSize(160,160);pr.outputEncoding=THREE.sRGBEncoding;
  const sc=new THREE.Scene();sc.add(new THREE.HemisphereLight(0xffffff,0xb09070,1.2));const d=new THREE.DirectionalLight(0xffffff,0.8);d.position.set(1,2,3);sc.add(d);
  const c=chibi(look);sc.add(c);const cam=new THREE.PerspectiveCamera(30,1,0.1,10);cam.position.set(0,1.0,1.6);cam.lookAt(0,0.92,0);pr.render(sc,cam);const url=pr.domElement.toDataURL();pr.dispose();pr.forceContextLoss&&pr.forceContextLoss();return url}catch(e){return null}}

/* ======================= CONTROLS ======================= */
const input={mx:0,mz:0,keys:{}};let look={id:null,x:0,y:0},stick={id:null,x:0,y:0};
let pitch=-0.18,mode="title",talkNpc=null;
canvas.addEventListener("pointerdown",e=>{if(e.pointerType==="touch")return;if(mode!=="walk"&&mode!=="build")return;canvas.setPointerCapture(e.pointerId);
  if(look.id===null){look={id:e.pointerId,x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,t0:performance.now()}}});
canvas.addEventListener("pointermove",e=>{
  if(e.pointerId===stick.id){let dx=e.clientX-stick.x,dy=e.clientY-stick.y;const l=Math.hypot(dx,dy),mx=48;if(l>mx){dx*=mx/l;dy*=mx/l}$("knob").style.transform=`translate(${dx}px,${dy}px)`;input.mx=dx/mx;input.mz=dy/mx}
  else if(e.pointerId===look.id){st.yaw-=(e.clientX-look.x)*0.0042;pitch=Math.max(-0.8,Math.min(0.3,pitch+(e.clientY-look.y)*0.0035));look.x=e.clientX;look.y=e.clientY;hideHint()}});
function endPtr(e){if(e.pointerId===look.id){maybeTap(e.clientX,e.clientY);look.id=null}}
// the on-screen joystick (works with touch, pen and mouse)
const sb=$("stickBase");
function stickMove(cx,cy){const r=sb.getBoundingClientRect();let dx=cx-(r.left+r.width/2),dy=cy-(r.top+r.height/2);const l=Math.hypot(dx,dy),mx=50;if(l>mx){dx*=mx/l;dy*=mx/l}$("sKnob").style.transform=`translate(${dx}px,${dy}px)`;input.mx=dx/mx;input.mz=dy/mx;walkTo=null}
function stickEnd(){stick.id=null;input.mx=input.mz=0;$("sKnob").style.transform=""}
sb.addEventListener("pointerdown",e=>{if(e.pointerType==="touch")return;if(mode!=="walk"&&mode!=="build")return;e.preventDefault();try{sb.setPointerCapture(e.pointerId)}catch(_){}stick.id=e.pointerId;stickMove(e.clientX,e.clientY);hideHint();Snd.start()});
sb.addEventListener("pointermove",e=>{if(e.pointerType!=="touch"&&e.pointerId===stick.id){e.preventDefault();stickMove(e.clientX,e.clientY)}});
sb.addEventListener("pointerup",e=>{if(e.pointerType!=="touch")stickEnd()});sb.addEventListener("pointercancel",e=>{if(e.pointerType!=="touch")stickEnd()});
// touch path for the stick: the same kind of events the camera drag uses
let stickTouch=null,stickHold=0,nMoves=0;
sb.addEventListener("touchstart",e=>{e.preventDefault();if(mode!=="walk"&&mode!=="build")return;const t=e.changedTouches[0];stickTouch=t.identifier;stick.id="t";stickHold=performance.now();nMoves=0;stickMove(t.clientX,t.clientY);hideHint();Snd.start();},{passive:false});
sb.addEventListener("touchmove",e=>{e.preventDefault();for(const t of e.changedTouches)if(t.identifier===stickTouch){nMoves++;stickMove(t.clientX,t.clientY)}},{passive:false});
function stickTouchEnd(e){for(const t of e.changedTouches)if(t.identifier===stickTouch){stickTouch=null;stickEnd()}}
sb.addEventListener("touchend",stickTouchEnd);sb.addEventListener("touchcancel",stickTouchEnd);
// also track the stick finger if it slides off the ring
document.addEventListener("touchmove",e=>{if(stickTouch===null)return;for(const t of e.changedTouches)if(t.identifier===stickTouch){nMoves++;stickMove(t.clientX,t.clientY)}},{passive:false});
document.addEventListener("touchend",stickTouchEnd);document.addEventListener("touchcancel",stickTouchEnd);
// tap the ground to walk there
let walkTo=null;const ray=new THREE.Raycaster(),gPlane=new THREE.Plane(new THREE.Vector3(0,1,0),0),hitP=new THREE.Vector3();
function maybeTap(x,y){if(!look||look.sx===undefined)return;if(Math.hypot(x-look.sx,y-look.sy)>10||performance.now()-look.t0>350)return;if(mode!=="walk"&&mode!=="build")return;
  ray.setFromCamera({x:x/innerWidth*2-1,y:-(y/innerHeight)*2+1},camera);if(ray.ray.intersectPlane(gPlane,hitP)){const d=Math.hypot(hitP.x-st.px,hitP.z-st.pz);if(d>0.3&&d<40){walkTo={x:hitP.x,z:hitP.z,stuck:0};showMarker(hitP.x,hitP.z)}}}
const marker=new THREE.Mesh(new THREE.RingGeometry(0.25,0.36,32),new THREE.MeshBasicMaterial({color:0xe9a070,transparent:true,opacity:0,depthWrite:false}));marker.rotation.x=-Math.PI/2;scene.add(marker);
function showMarker(x,z){marker.position.set(x,floorAt(x,z)+0.04,z);marker.material.opacity=0.9}
canvas.addEventListener("pointerup",endPtr);canvas.addEventListener("pointercancel",endPtr);
addEventListener("keydown",e=>{input.keys[e.key.toLowerCase()]=true;
  if(mode==="walk"&&(e.key==="e"||e.key==="E"||e.key==="Enter")&&!$("act").classList.contains("hidden")){startTalk(nearNpc)}
  else if(mode==="talk"&&(e.key===" "||e.key==="Enter")&&$("cardV").classList.contains("hidden")){e.preventDefault();advance()}});
addEventListener("keyup",e=>{input.keys[e.key.toLowerCase()]=false});
// touch controls: handled directly so the host app can't steal the swipe
function tStart(e){if(mode!=="walk"&&mode!=="build")return;e.preventDefault();
  for(const t of e.changedTouches){
    if(look.id===null){look={id:t.identifier,x:t.clientX,y:t.clientY,sx:t.clientX,sy:t.clientY,t0:performance.now()}}}}
function tMove(e){e.preventDefault();
  for(const t of e.changedTouches){
    if(t.identifier===stick.id){let dx=t.clientX-stick.x,dy=t.clientY-stick.y;const l=Math.hypot(dx,dy),mx=48;if(l>mx){dx*=mx/l;dy*=mx/l}$("knob").style.transform=`translate(${dx}px,${dy}px)`;input.mx=dx/mx;input.mz=dy/mx}
    else if(t.identifier===look.id){st.yaw-=(t.clientX-look.x)*0.0048;pitch=Math.max(-0.8,Math.min(0.3,pitch+(t.clientY-look.y)*0.0035));look.x=t.clientX;look.y=t.clientY;hideHint()}}}
function tEnd(e){for(const t of e.changedTouches){if(t.identifier===look.id){maybeTap(t.clientX,t.clientY);look.id=null}}}
canvas.addEventListener("touchstart",tStart,{passive:false});canvas.addEventListener("touchmove",tMove,{passive:false});
canvas.addEventListener("touchend",tEnd);canvas.addEventListener("touchcancel",tEnd);
document.addEventListener("touchmove",e=>{if((mode==="walk"||mode==="build")&&!(e.target.closest&&e.target.closest("#pal,#menuL,#eraMenu,.veil")))e.preventDefault()},{passive:false});
let hintT=null;function hideHint(){if(hintT)return;hintT=setTimeout(()=>$("hint").style.opacity=0,2500)}

function collide(x,z,r){
  for(const [cx,cz,cr] of colliders.circ){const dx=x-cx,dz=z-cz,d=Math.hypot(dx,dz),m=cr+r;if(d<m&&d>1e-4){x=cx+dx/d*m;z=cz+dz/d*m}}
  for(const [x0,x1,z0,z1] of colliders.box){const nx=Math.max(x0,Math.min(x,x1)),nz=Math.max(z0,Math.min(z,z1));const dx=x-nx,dz=z-nz,d=Math.hypot(dx,dz);
    if(d<r){if(d>1e-4){x=nx+dx/d*r;z=nz+dz/d*r}else{const o=[x-x0,x1-x,z-z0,z1-z],k=o.indexOf(Math.min(...o));if(k===0)x=x0-r;else if(k===1)x=x1+r;else if(k===2)z=z0-r;else z=z1+r}}}
  for(const id in NPC){const n=NPC[id];if(!n.g.visible)continue;const dx=x-n.g.position.x,dz=z-n.g.position.z,d=Math.hypot(dx,dz);if(d<0.55&&d>1e-4){x=n.g.position.x+dx/d*0.55;z=n.g.position.z+dz/d*0.55}}
  if(typeof CITS!=="undefined")for(const c of CITS){if(c.state==="down"||c.state==="held"||LF.fly.some(f=>f.c===c))continue;const dx=x-c.x,dz=z-c.z,d=Math.hypot(dx,dz);if(d<.46&&d>1e-4){x=c.x+dx/d*.46;z=c.z+dz/d*.46}}for(const q in MP.all){const c=MP.all[q],dx=x-c.x,dz=z-c.z,d=Math.hypot(dx,dz);if(d<.44&&d>1e-4){x=c.x+dx/d*.44;z=c.z+dz/d*.44}}[x,z]=solPush(x,z,Math.min(r,.3));
  const rr=Math.hypot(x,z);if(rr>33){x*=33/rr;z*=33/rr}
  return[x,z]}

/* ======================= DIALOGUE ======================= */
let typing=null,full="",shown=0,cur=null,curId=null,focus=null;const visited=new Set();
function setMeter(){$("meter").classList.toggle("hidden",!st.meter);$("goal").classList.toggle("hidden",st.meter||!goalText()||mode!=="walk");[...$("meter").querySelectorAll("b")].forEach((b,i)=>b.classList.toggle("off",i>=st.pat))}
function show(id){
  const n=NODES[id];cur=n;curId=id;
  if(n.refill){st.pat=3;visited.clear()}
  st.retry=!!(n.retry&&visited.has(id));visited.add(id);
  if(n.meter!==undefined)st.meter=n.meter;
  if(n.act)doAct(n.act);
  setMeter();save();
  if(NPCOF[n.who])focus=NPC[NPCOF[n.who]];
  $("who").textContent=WHO[n.who];$("line").className=n.who==="N"?"narr":"";
  const f=FACE[n.who];$("face").classList.toggle("hidden",!f);if(f)$("face").style.backgroundImage=`url("${f}")`;
  $("choices").innerHTML="";$("more").classList.add("hidden");
  full=st.retry?n.retry:n.t;shown=0;clearInterval(typing);
  speaking=NPCOF[n.who]||null;
  typing=setInterval(()=>{shown=Math.min(full.length,shown+2);$("line").textContent=full.slice(0,shown);Snd.tick();if(shown>=full.length)doneTyping()},26);
}
function doneTyping(){clearInterval(typing);typing=null;$("line").textContent=full;speaking=null;
  if(cur.choices)$("choices").innerHTML=cur.choices.map((c,i)=>`<button data-i="${i}">${c[0]}</button>`).join("");else $("more").classList.remove("hidden")}
function advance(){
  if(typing){shown=full.length;doneTyping();return}
  if(!cur||cur.choices)return;const n=cur;
  const go=()=>{if(n.final){endGame();return}if(n.exit){endTalk();return}show(n.next)};
  if(n.card&&!st.cards.includes(n.card)){showCard(n.card,go);return}
  go();
}
function choose(i){const c=cur.choices[i];Snd.click();
  if(c[2]===1){st.pat--;setMeter();$("meter").classList.remove("shake");void $("meter").offsetWidth;$("meter").classList.add("shake");Snd.thud();if(st.pat<=0){show("storm");return}}
  if(c[3])flashUsed(c[3]);show(c[1])}
function flashUsed(k){const u=$("used");u.textContent="✦ You used: "+CARDS[k].title;u.classList.add("on");Snd.chime(1);setTimeout(()=>u.classList.remove("on"),2600)}
function showCard(k,then){const c=CARDS[k];st.cards.push(k);$("ideaCount").textContent=st.cards.length;save();
  $("cTitle").textContent=c.title;$("cTag").textContent=c.tag;$("cBody").textContent=c.body;$("cardGlyph").innerHTML=c.glyph;$("cardV").classList.remove("hidden");Snd.chime(0);
  $("keep").onclick=()=>{$("cardV").classList.add("hidden");then()}}
function ideasHTML(){return st.cards.length?st.cards.map(k=>`<div class="mini"><h3>${CARDS[k].title}</h3><p>${CARDS[k].body}</p></div>`).join(""):'<p style="color:var(--dim)">No ideas yet. You earn them by talking to people.</p>'}
$("tap").addEventListener("click",advance);
$("choices").addEventListener("click",e=>{const b=e.target.closest("button");if(b)choose(+b.dataset.i)});
$("ideasBtn").onclick=()=>{$("ideasList").innerHTML=ideasHTML();$("ideasV").classList.remove("hidden")};
$("closeIdeas").onclick=()=>$("ideasV").classList.add("hidden");
$("snd").onclick=()=>{$("snd").textContent=Snd.toggle()?"Sound on":"Sound off"};

function startNode(id){
  const F=st.followers||[];
  if(id==="guard")return F.includes("guard")?"g30":!st.seen.guard?"g1":st.cards.includes("dilemma")?"g20":"g9";
  if(id==="woman")return F.includes("woman")?"w30":!st.seen.woman?"w1":st.cards.includes("ignorance")?"w20":"w9";
  if(id==="socrates")return st.stage===0?"a3":st.stage===1?"s9":F.includes("socrates")?"s30":"s20";
  if(id==="euthyphro")return st.stage===1&&!NPC.euthyphro.walk?"c2":null;
}
let nearNpc=null,speaking=null;
function startTalk(n){const s=startNode(n.id);if(!s||mode!=="walk")return;walkTo=null;$("buildBtn").classList.add("hidden");$("stickBase").classList.add("hidden");st.seen[n.id]=true;mode="talk";talkNpc=n;focus=n;
  input.mx=input.mz=0;stick.id=null;$("stick").classList.add("hidden");$("act").classList.add("hidden");
  $("box").classList.remove("hidden");setMeter();show(s)}
function endTalk(){mode="walk";$("buildBtn").classList.remove("hidden");$("stickBase").classList.remove("hidden");$("box").classList.add("hidden");speaking=null;focus=null;talkNpc=null;setMeter();updateGoal();save()}
$("act").onclick=()=>{if(nearNpc)startTalk(nearNpc)};
function doAct(a){
  if(a==="euthArrive"){st.stage=1;const e=NPC.euthyphro;e.g.visible=true;e.g.position.set(12,0,-13);e.walk={pts:[[4,-10.5],[-8.4,-10.8]],i:0}}
  if(a==="euthLeave"){const e=NPC.euthyphro;e.walk={pts:[[0,-8],[14,-6],[30,-4]],i:0,hide:true}}
  if(a.startsWith("follow:")){const id=a.slice(7);st.followers=st.followers||[];if(!st.followers.includes(id)){st.followers.push(id);setTimeout(()=>{Snd.chime(0);flash("✦ "+({woman:"The water-carrier",guard:"The guard",socrates:"Socrates"})[id]+" joined your school")},600);regroup(false)}}
}
// your school: followers gather around what you've built (or the empty plot)
const PLOT={x:-3,z:26};
function schoolCentre(){if(!placed.length)return PLOT;let x=0,z=0;placed.forEach(p=>{x+=p.x;z+=p.z});return{x:x/placed.length,z:z/placed.length}}
function regroup(instant){const c=schoolCentre(),F=st.followers||[];F.forEach((id,i)=>{const n=NPC[id];if(!n)return;const a=i/Math.max(3,F.length)*Math.PI*2+0.6,r=3;const tx=c.x+Math.cos(a)*r,tz=c.z+Math.sin(a)*r;
  if(instant){n.walk=null;n.g.position.set(tx,floorAt(tx,tz),tz);n.g.rotation.y=Math.atan2(c.x-tx,c.z-tz)}else n.walk={pts:[[tx,tz]],i:0}});$("fol").textContent=F.length?"· school "+F.length:""}
function goalText(){if(st.stage<2)return GOALS[st.stage];const F=st.followers||[];if(F.length>=3)return"";return"Win people over to your school ("+F.length+"/3)"}
function updateGoal(){$("goalT").textContent=goalText()||"";setMeter();if(st.stage===2&&(st.followers||[]).length>=3&&!st.toldTravel){st.toldTravel=true;save();setTimeout(()=>$("travelV").classList.remove("hidden"),900)}}
function goalTarget(){if(st.stage===0)return NPC.socrates;if(st.stage===1)return NPC.euthyphro;const F=st.followers||[];
  const want=["socrates","woman","guard"].filter(id=>!F.includes(id)&&NPC[id]&&(id!=="woman"||st.cards.includes("ignorance"))&&(id!=="guard"||st.cards.includes("dilemma")));
  let best=null,bd=1e9;want.forEach(id=>{const n=NPC[id],d=Math.hypot(n.g.position.x-st.px,n.g.position.z-st.pz);if(d<bd){bd=d;best=n}});return best}
function endGame(){st.stage=2;st.ended=true;save();mode="end";$("buildBtn").classList.add("hidden");$("stickBase").classList.add("hidden");$("box").classList.add("hidden");$("top").classList.add("hidden");$("goal").classList.add("hidden");$("meter").classList.add("hidden");
  $("endIdeas").innerHTML=ideasHTML();$("endV").classList.remove("hidden");$("endV").scrollTop=0;Snd.chime(0)}

/* ======================= BUILDING ======================= */
let buildSel="column",buildRot=0,ghost=null,ghostType=null;const placed=[];
function ghostFor(t){if(ghost)scene.remove(ghost);ghost=PROP[t].clone(true);ghost.traverse(m=>{if(m.isMesh){m.material=m.material.clone();m.material.transparent=true;m.material.opacity=0.55;m.material.emissive=new THREE.Color(0x4a3a10);m.castShadow=false}});scene.add(ghost);ghostType=t}
function topAt(x,z,skip){let y=floorAt(x,z);for(const p of placed){if(p===skip)continue;const d=PIECES[p.t];if(Math.hypot(p.x-x,p.z-z)<Math.max(0.6,d.rad*0.8))y=Math.max(y,p.y+d.top*(p.t==="roof"?0.4:0.98))}return y}
function addPiece(t,x,z,y,r,quiet){const o=PROP[t].clone(true);o.position.set(x,y,z);o.rotation.y=r;scene.add(o);const p={t,x,z,y,r,o,col:null};const d=PIECES[t];
  if(d.solid&&y<1.2){p.col=[x,z,d.solid];colliders.circ.push(p.col)}
  if(d.fire){const f=new THREE.PointLight(0xff9a50,0,9,1.8);f.position.set(0,1.9,0);o.add(f);const s=new THREE.Sprite(new THREE.SpriteMaterial({map:flameTex,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true}));s.position.set(0,1.75,0);s.scale.set(0.5,0.9,1);o.add(s);p.fl={L:f,s}}
  placed.push(p);if(!quiet){Snd.step();Snd.click()}return p}
function removePiece(p){scene.remove(p.o);if(p.col){const i=colliders.circ.indexOf(p.col);if(i>=0)colliders.circ.splice(i,1)}placed.splice(placed.indexOf(p),1)}
function saveBuilds(){if(MP.guest)return;st.builds=placed.map(p=>[p.t,+p.x.toFixed(2),+p.z.toFixed(2),+p.y.toFixed(2),+p.r.toFixed(2)]);save()}
function buildSpot(){const fx=-Math.sin(st.yaw),fz=-Math.cos(st.yaw);const x=Math.round((st.px+fx*3.2)*2)/2,z=Math.round((st.pz+fz*3.2)*2)/2;return[x,z]}
function targetPiece(){const fx=-Math.sin(st.yaw),fz=-Math.cos(st.yaw);let best=null,bd=4;for(const p of placed){const dx=p.x-st.px,dz=p.z-st.pz,d=Math.hypot(dx,dz);if(d<bd&&(dx*fx+dz*fz)/Math.max(d,0.01)>0.5){bd=d;best=p}}return best}
function enterBuild(){document.body.classList.add("building");if(mode!=="walk")return;mode="build";document.body.classList.add("building");$("buildUI").classList.remove("hidden");$("act").classList.add("hidden");$("goal").classList.add("hidden");$("buildBtn").textContent="Done";renderPalette();ghostFor(buildSel)}
function exitBuild(){document.body.classList.remove("building");mode="walk";setTimeout(()=>regroup(false),50);document.body.classList.remove("building");$("buildUI").classList.add("hidden");$("buildBtn").textContent="Build";if(ghost){scene.remove(ghost);ghost=null}setMeter();saveBuilds()}
function renderPalette(){$("pal").innerHTML=Object.entries(PIECES).map(([k,d])=>`<button data-k="${k}" class="${k===buildSel?"on":""}">${d.label}</button>`).join("")}
$("pal").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;buildSel=b.dataset.k;renderPalette();ghostFor(buildSel);Snd.click()});
$("bRot").onclick=()=>{buildRot+=Math.PI/4;Snd.click()};
$("bPlace").onclick=()=>{const [x,z]=buildSpot();if(Math.hypot(x,z)>32){flash("Too close to the houses");return}{const _p=addPiece(buildSel,x,z,topAt(x,z),buildRot);mpSend({k:"b",b:mpPack(_p)})}saveBuilds()};
$("bDel").onclick=()=>{const p=targetPiece();if(p){removePiece(p);mpSend({k:"b",x:mpPack(p)});saveBuilds();Snd.thud()}else flash("Face a piece you built to remove it")};
$("buildBtn").onclick=()=>{mode==="build"?exitBuild():enterBuild()};
function flash(t){const u=$("used");u.textContent=t;u.classList.add("on");setTimeout(()=>u.classList.remove("on"),2000)}

/* ======================= LOOP ======================= */
let last=performance.now(),T=0,frames=0,fpsT=0,checked=false,stepPhase=0,player=null,preview=null;
const tmp=new THREE.Vector3(),tmp2=new THREE.Vector3(),camPos=new THREE.Vector3(2,3,26),camLook=new THREE.Vector3(0,1.5,0);
let plV=0;let facing=0;
let STEP=0;   // tests: run one tick of the game without drawing it
function frame(now){
  const dt=Math.max(0,Math.min(0.05,(now-last)/1000))*FO.slow;if(FO.sT>0){FO.sT-=dt/FO.slow;if(FO.sT<=0)FO.slow=1}last=now;T+=dt;
  let mx=input.mx,mz=input.mz;const k=input.keys;
  if(k["w"]||k["arrowup"])mz=-1;if(k["s"]||k["arrowdown"])mz=1;if(k["a"]||k["arrowleft"])mx=-1;if(k["d"]||k["arrowright"])mx=1;
  if(stick.id==="t"&&Math.hypot(input.mx,input.mz)<0.15&&performance.now()-stickHold>350){mz=-1;mx=0}
  let autoV=null;
  if(walkTo&&!mx&&!mz&&(mode==="walk"||mode==="build")){const dx=walkTo.x-st.px,dz=walkTo.z-st.pz,d=Math.hypot(dx,dz);if(d<0.35||walkTo.stuck>0.6){walkTo=null}else autoV=[dx/d,dz/d,d]}
  if(mx||mz)walkTo=null;
  marker.material.opacity=walkTo?0.5+Math.sin(T*6)*0.3:Math.max(0,marker.material.opacity-dt*2);
  const mag=autoV?1:Math.min(1,Math.hypot(mx,mz));let moving=false;
  if((mode==="walk"||mode==="build")&&mag>0.08){const run=!LF.h&&(autoV?autoV[2]>6:(mag>0.9||k["shift"]));const top=MS.top?MS.top:run?4.6:Math.max(.7,1.75*Math.min(1,mag/.9));plV+=(top-plV)*Math.min(1,dt*(top>plV?7:9));const sp=plV;
    const fx=-Math.sin(st.yaw),fz=-Math.cos(st.yaw),rx=Math.cos(st.yaw),rz=-Math.sin(st.yaw);
    const mg=Math.max(Math.hypot(mx,mz),.001);let vx=(fx*-mz+rx*mx)/mg,vz=(fz*-mz+rz*mx)/mg;
    if(autoV){vx=autoV[0];vz=autoV[1]}
    const ox=st.px,oz=st.pz;[st.px,st.pz]=collide(st.px+vx*sp*dt,st.pz+vz*sp*dt,0.35);moving=true;
    if(autoV){const prog=Math.hypot(st.px-ox,st.pz-oz);if(prog<sp*dt*0.3)walkTo.stuck+=dt;else walkTo.stuck=0}
    const want=Math.atan2(vx,vz);let d=want-facing;d=Math.atan2(Math.sin(d),Math.cos(d));facing+=d*Math.min(1,dt*10);
    if(player){play(player,run?"run":"walk",0.22);if(player.act.walk)player.act.walk.timeScale=Math.max(.6,sp/.78);if(player.act.run)player.act.run.timeScale=Math.max(.7,Math.min(1.65,sp/2.6))}
    const A=player&&player.act[run?"run":"walk"],ph=A?Math.floor(A.time/A.getClip().duration*2):Math.floor(T*3);if(ph!==stepPhase){stepPhase=ph;Snd.step()}}
  else{plV=0;if(player)play(player,"idle",0.3)}
  const gy=floorAt(st.px,st.pz);
  if(player){player.g.position.set(st.px,gy,st.pz);player.g.rotation.y=facing;player.mixer.update(dt)}
  // --- camera ---
  if(mode==="creator"&&preview){preview.g.rotation.y=Math.sin(T*0.6)*0.6;preview.mixer.update(dt);const p=preview.g.position,por=innerWidth<innerHeight;if(ERA.pickAt){p.x=ERA.pickAt[0];p.z=ERA.pickAt[1]}p.y=floorAt(p.x,p.z);tmp.set(p.x,p.y+(por?-0.62:0.6),p.z);camPos.lerp(tmp2.set(p.x,p.y+1.15,p.z+(por?4.3:3.2)),Math.min(1,dt*4));camLook.lerp(tmp,Math.min(1,dt*4))}
  else if(player&&document.body.classList.contains("looking")){const p=player.g.position,fx=Math.sin(facing),fz=Math.cos(facing);tmp.set(p.x,p.y-.5,p.z);camPos.lerp(tmp2.set(p.x+fx*4.1,p.y+1.0,p.z+fz*4.1),Math.min(1,dt*4));camLook.lerp(tmp,Math.min(1,dt*4))}
  else if(mode==="title"){const q=ERA.titleCam||(ERA.prologue&&[ERA.prologue[0].cam,ERA.prologue[0].look]),a=T*0.05;if(q){camPos.set(q[0][0]+Math.sin(a*2)*.8,q[0][1]+Math.sin(a*.7)*.25,q[0][2]+Math.cos(a*2)*.8);camLook.set(q[1][0],q[1][1],q[1][2])}else{camPos.set(4+Math.sin(a)*6,4.2,26+Math.cos(a)*2);camLook.set(-6,1.2,-8)}}
  else if(mode==="talk"&&typeof DUEL!=="undefined"&&DUEL&&!$("duel").classList.contains("hidden")&&duelNpc()&&player){   // a duel is face to face: chest-up, the opponent fills the top half
    const f=duelNpc().g,p=f.position,a=f.rotation.y;const k=1.85;tmp2.set(p.x+Math.sin(a+.24)*k,p.y+1.36,p.z+Math.cos(a+.24)*k);camPos.lerp(tmp2,Math.min(1,dt*3));camLook.lerp(tmp.set(p.x,p.y+.80,p.z),Math.min(1,dt*3.4))}
  else if(mode==="talk"&&focus&&player){const fp=focus.g.position;tmp.set(fp.x-st.px,0,fp.z-st.pz);const dist=Math.max(0.5,tmp.length());tmp.normalize();
    const rx=-tmp.z,rz=tmp.x;tmp2.set(st.px-tmp.x*1.1+rx*0.8,gy+1.35,st.pz-tmp.z*1.1+rz*0.8);camPos.lerp(tmp2,Math.min(1,dt*2.5));
    camLook.lerp(tmp2.set(fp.x,fp.y+(innerWidth<innerHeight?0.55:0.8),fp.z),Math.min(1,dt*3));
    const want=Math.atan2(tmp.x,tmp.z);let d=want-facing;d=Math.atan2(Math.sin(d),Math.cos(d));facing+=d*Math.min(1,dt*5);st.yaw=Math.atan2(-tmp.x,-tmp.z)}
  else{const dist=innerWidth<innerHeight?5.2:4.4,ly=innerWidth<innerHeight?1.38:.9;const cp=Math.cos(pitch);tmp.set(st.px,gy+ly,st.pz);
    tmp2.set(st.px+Math.sin(st.yaw)*cp*dist,gy+ly-Math.sin(pitch)*dist,st.pz+Math.cos(st.yaw)*cp*dist);tmp2.y=Math.max(gy+0.4,tmp2.y);
    camPos.lerp(tmp2,Math.min(1,dt*8));camLook.lerp(tmp,Math.min(1,dt*10))}
  camera.position.copy(camPos);camera.lookAt(camLook);focusCam(dt);
  // --- fires ---
  let nearFire=0;
  const allF=fires.concat(placed.filter(p=>p.fl).map(p=>p.fl));
  for(const f of fires){f.ph+=dt;const kf=0.82+Math.sin(f.ph*9.1)*0.08+Math.sin(f.ph*23.3)*0.06+Math.random()*0.06;if(f.L)f.L.intensity=f.base*kf;f.halo.material.opacity=0.12+kf*0.1;
    f.fl.forEach((s,i)=>{const q=f.ph*(5+i*1.7)+i;s.scale.set((0.45+Math.sin(q)*0.08)*f.sc,(0.85+Math.sin(q*1.3)*0.2+i*0.05)*f.sc,1);s.position.y=f.top+0.3*f.sc+Math.sin(q*0.8)*0.04;s.material.rotation=Math.sin(q*0.6)*0.15});
    nearFire=Math.max(nearFire,1-Math.hypot(f.pos.x-st.px,f.pos.z-st.pz)/8)}
  placed.forEach((p,i)=>{if(p.fl){const kf=0.8+Math.sin(T*9+i)*0.1+Math.random()*0.08;p.fl.L.intensity=1.1*kf;p.fl.s.scale.set(0.5,0.8+kf*0.2,1);nearFire=Math.max(nearFire,1-Math.hypot(p.x-st.px,p.z-st.pz)/8)}});
  Snd.fire(Math.max(0,nearFire));
  for(let i=0;i<EM;i++){ePos[i*3]+=eVel[i*3]*dt+Math.sin(T*2+i)*0.002;ePos[i*3+1]+=eVel[i*3+1]*dt;ePos[i*3+2]+=eVel[i*3+2]*dt;if(ePos[i*3+1]>fires[i%fires.length].pos.y+2.6+Math.random())resetE(i,false)}eGeo.attributes.position.needsUpdate=true;
  dust.position.set(st.px,0,st.pz);for(let i=0;i<DM;i++){dPos[i*3]+=Math.sin(T*0.3+i)*0.002;dPos[i*3+1]+=Math.cos(T*0.2+i*1.3)*0.0015}dGeo.attributes.position.needsUpdate=true;
  // --- NPCs ---
  nearNpc=null;let best=2.6;const tgt=goalTarget();
  for(const id in NPC){const n=NPC[id];if(!n||!n.g.visible)continue;
    if(n.walk){const p=n.walk.pts[n.walk.i];const dx=p[0]-n.g.position.x,dz=p[1]-n.g.position.z,d=Math.hypot(dx,dz);
      if(d<0.1){n.walk.i++;if(n.walk.i>=n.walk.pts.length){if(n.walk.hide)n.g.visible=false;n.walk=null;play(n,"idle")}}
      else{let e=Math.atan2(dx,dz)-n.g.rotation.y;e=Math.atan2(Math.sin(e),Math.cos(e));n.g.rotation.y+=Math.max(-3.6,Math.min(3.6,e*6))*dt;const end=n.walk.i===n.walk.pts.length-1&&!n.walk.hide?Math.min(1,d*1.6+.25):1,top=Math.min(1.5,(n.ws||1)*1.7)*Math.max(0,Math.cos(e))*end;n.v=(n.v||0)+(top-(n.v||0))*Math.min(1,dt*4);const s=Math.min(d,n.v*dt);n.g.position.x+=dx/d*s;n.g.position.z+=dz/d*s;play(n,"walk",0.25);if(n.act&&n.act.walk)n.act.walk.timeScale=Math.max(.5,n.v/(n.ws||.78))}
      n.g.position.y=floorAt(n.g.position.x,n.g.position.z)}
    else{n.v=0;const talking=speaking===id;
      const near=Math.hypot(n.g.position.x-st.px,n.g.position.z-st.pz)<6;
      let lookAt=null;if(mode==="talk"&&focus&&talkNpc&&(n===talkNpc||n===focus||(id==="socrates"&&talkNpc.id==="euthyphro")))lookAt=(speaking&&speaking!==id&&NPC[speaking])?NPC[speaking].g.position:tmp.set(st.px,0,st.pz);
      else if(near)lookAt=tmp.set(st.px,0,st.pz);
      if(lookAt){const want=Math.atan2(lookAt.x-n.g.position.x,lookAt.z-n.g.position.z);let d=want-n.g.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));n.g.rotation.y+=d*Math.min(1,dt*2.5)}}
    if(n.rig&&!n.pup&&(n.hd===undefined||n.hdc!==n.c)){n.hdc=n.c;n.hq=null;n.hd=n.c.getObjectByName("Head")||null}if(n.hd)headOff(n,n.hd);n.mixer.update(dt);if(n.hd&&n.rig&&!n.pup)headOn(n,n.hd,n.lookD||0,dt);
    n.ring.material.opacity=(n===tgt&&mode==="walk")?0.35+Math.sin(T*3)*0.25:0;
    const d=Math.hypot(n.g.position.x-st.px,n.g.position.z-st.pz);if(mode==="walk"&&d<best&&startNode(id)){best=d;nearNpc=n}}
  if(mode==="walk"){const a=$("act");if(nearNpc){a.textContent="Talk to "+({socrates:"Socrates",euthyphro:"Euthyphro",guard:"the guard",woman:"the water-carrier"})[nearNpc.id];a.classList.remove("hidden")}else a.classList.add("hidden");
    if(tgt){const ang=Math.atan2(-(tgt.g.position.x-st.px),-(tgt.g.position.z-st.pz));let d=ang-st.yaw;d=Math.atan2(Math.sin(d),Math.cos(d));$("arrow").style.transform=`rotate(${-d}rad)`}}
  if(mode==="build"&&ghost){const [x,z]=buildSpot();ghost.position.set(x,topAt(x,z)+0.02,z);ghost.rotation.y=buildRot;const tp=targetPiece();placed.forEach(p=>p.o.traverse(m=>{if(m.isMesh&&m.material.emissive)m.material.emissive.setHex(p===tp?0x401808:0)}))}
  moonL.target.position.set(st.px,0,st.pz);moonL.position.copy(moonL.target.position).add(tmp.copy(moonPos).normalize().multiplyScalar(60));
  sightTick();sightMarks();hintTick(dt);throngTick(dt);cineTick(dt);occTick();if(STEP){STEP=0;return}if(window.__lazy){if(window.__lazy>1)window.__lazy--;else{setTimeout(()=>requestAnimationFrame(frameS),30);return}}
  cullTick();grade.uniforms.t.value=T%10;
  if(useComp)comp.render();else R.render(scene,camera);
  frames++;fpsT+=dt;if(!checked&&fpsT>4&&(mode==="walk")){checked=true;const fps=frames/fpsT;if(fps<30){DPR=Math.max(0.75,DPR*0.72);if(fps<22){useComp=false}resize()}}
  if(mode!=="walk"){frames=0;fpsT=0}
  requestAnimationFrame(frameS);
}
let frameErr=0;function frameS(now){try{frame(now)}catch(e){if(frameErr++<5)console.error("frame",e);requestAnimationFrame(frameS)}}   // one bad thing may not stop the game
requestAnimationFrame(frameS);

/* ======================= BOOT ======================= */
let saved=null;
const DEFAULT_LOOK={skin:SKIN[1],hair:"short",hc:HAIRC[1],out:"tunic",oc:CLOTHC[0],oc2:CLOTHC[2],pants:"#6b4a2e",shoes:"#8a5a32",acc:null,beard:null};
let lk=Object.assign({},DEFAULT_LOOK);
function ready(){
  NPC.socrates=makeActor("socrates","socrates",-13.2,-11.2,0.3);
  NPC.euthyphro=makeActor("euthyphro","euthyphro",24,-13,0);NPC.euthyphro.g.visible=false;
  NPC.guard=makeActor("guard","guard",8.2,7.6,2.6);
  NPC.woman=makeActor("woman","woman",17.2,13.4,-2.2);
  FACE.S=portrait(LOOKS.socrates);loadCustoms();FACE.E=portrait(LOOKS.euthyphro);FACE.A=portrait(LOOKS.guard);FACE.W=portrait(LOOKS.woman);
  $("bar").firstElementChild.style.width="100%";$("begin").disabled=false;$("note").textContent="About 15 minutes for the story · then build as long as you like";
  try{saved=(hot&&hot.data&&hot.data.started)?hot.data:JSON.parse(localStorage.getItem("tp1-cute")||"null")}catch(e){}
  if(saved&&saved.started&&saved.lk)$("cont").classList.remove("hidden");
}
function swatches(id,list,key){$(id).innerHTML=list.map(c=>`<button class="sw${lk[key]===c?" on":""}" data-k="${key}" data-v="${c}" style="background:${c}" aria-label="${c}"></button>`).join("")}
function chips(id,list,key){$(id).innerHTML=list.map(([v,l])=>`<button class="${(lk[key]||"none")===v?"on":""}" data-k="${key}" data-v="${v}">${l}</button>`).join("")}
function renderCreator(){chips("cHair",HAIRS,"hair");swatches("cHairC",HAIRC,"hc");swatches("cSkin",SKIN,"skin");chips("cOut",OUTFITS,"out");swatches("cOutC",CLOTHC,"oc");swatches("cOutC2",CLOTHC,"oc2");chips("cExtra",EXTRAS,"extra")}
function lookSpec(){const l=Object.assign({},lk);l.acc=null;l.beard=null;l.hat=null;if(lk.extra==="beard"){l.beard="short"}else if(lk.extra&&lk.extra!=="none")l.acc=lk.extra;return l}

function setPreview(){if(preview)scene.remove(preview.g);preview=makeActor("preview",lookSpec(),2,19.8,0);preview.cur="wave";setTimeout(()=>{if(preview)preview.cur="idle"},1200)}
function showCreator(){mode="creator";$("title").classList.add("hidden");$("creator").classList.remove("hidden");renderCreator();setPreview()}
$("creator").addEventListener("click",e=>{const b=e.target.closest("button[data-k]");if(!b)return;lk[b.dataset.k]=b.dataset.v;renderCreator();setPreview();Snd.click()});
$("cRand").onclick=()=>{const pick=a=>a[Math.floor(Math.random()*a.length)];lk={skin:pick(SKIN),hair:pick(HAIRS)[0],hc:pick(HAIRC),out:pick(OUTFITS)[0],oc:pick(CLOTHC),oc2:pick(CLOTHC),pants:"#6b4a2e",shoes:"#8a5a32",extra:pick(EXTRAS)[0]};renderCreator();setPreview();Snd.click()};
$("cGo").onclick=()=>{st={stage:0,cards:[],pat:3,meter:false,seen:{},px:2,pz:20,yaw:0,started:true,ended:false,lk:lookSpec(),builds:[],followers:[]};$("creator").classList.add("hidden");start()};
function start(){
  Snd.start();visited.clear();
  if(preview){scene.remove(preview.g);preview=null}
  if(player)scene.remove(player.g);player=makeActor("player",st.lk||lookSpec(),st.px,st.pz,0);facing=Math.PI;st.yaw=0;
  placed.slice().forEach(removePiece);(st.builds||[]).forEach(b=>{if(PROP[b[0]])addPiece(b[0],b[1],b[2],b[3],b[4],true)});
  const e=NPC.euthyphro;if(e){e.walk=null;if(st.stage===1){e.g.visible=true;e.g.position.set(-8.4,0,-10.8)}else e.g.visible=false}
  st.followers=st.followers||[];regroup(true);
  $("title").classList.add("hidden");$("endV").classList.add("hidden");$("top").classList.remove("hidden");$("buildBtn").classList.remove("hidden");$("stickBase").classList.remove("hidden");$("hint").classList.remove("hidden");$("hint").style.opacity=1;$("ideaCount").textContent=st.cards.length;
  pitch=-0.2;mode="walk";updateGoal();save()}
$("begin").onclick=()=>{Snd.start();showCreator()};
$("cont").onclick=()=>{st=Object.assign(st,saved);start()};
$("again").onclick=()=>{const b=st.builds,l=st.lk;st={stage:0,cards:[],pat:3,meter:false,seen:{},px:2,pz:20,yaw:0,started:true,ended:false,lk:l,builds:b,followers:[]};start()};
$("travelOk").onclick=()=>$("travelV").classList.add("hidden");
$("roam").onclick=()=>{$("endV").classList.add("hidden");$("top").classList.remove("hidden");$("buildBtn").classList.remove("hidden");$("stickBase").classList.remove("hidden");mode="walk";updateGoal()};
if(hot&&hot.ready)hot.ready(()=>{});
ready();
window.__dbg={gs:()=>{const t=ERA.goalTarget(st,NPC);return t?t.id:null},charFix:()=>{cullN=0},input,step:dt=>{const l=last;STEP=1;frame(l+dt*1000);last=performance.now()},dbgTap:(x,y)=>{ray.setFromCamera({x:x/innerWidth*2-1,y:-(y/innerHeight)*2+1},camera);const h=ray.ray.intersectPlane(gPlane,hitP);return JSON.stringify({h,o:ray.ray.origin,d:ray.ray.direction,mode,look})},walk:()=>walkTo,tapT:(x,y)=>{look={id:null,x,y,sx:x,sy:y,t0:performance.now()};maybeTap(x,y);return walkTo},st:()=>st,NPC,startTalk,advance,choose,tp:(x,z,y)=>{st.px=x;st.pz=z;st.yaw=y},mode:()=>mode,cur:()=>curId,placed,addPiece,enterBuild,exitBuild,pl:()=>player};
}