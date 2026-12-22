// ======================= CLAIMS IN THE WORLD =======================
// Inscriptions, posters, headlines and adverts that make a claim. Walk up, question the people around, expose the contradiction: +1 insight.
const CLAIMS=[];let nearClaim=null;
function claimTex(c){const cv=document.createElement("canvas");cv.width=512;cv.height=384;const g=cv.getContext("2d");const k=c.kind;
  const pal={stele:["#e9e2d2","#5a4a3a","bold 34px Georgia, serif"],poster:["#efe2c0","#2a1d16","bold 34px Georgia, serif"],paper:["#f3f0e6","#111","bold 40px Georgia, serif"],board:["#1e2a36","#f2f2f2","bold 38px Helvetica, Arial, sans-serif"]}[k]||["#eee","#111","bold 34px Georgia"];
  g.fillStyle=pal[0];g.fillRect(0,0,512,384);if(k==="stele"){const im=g.getImageData(0,0,512,384);for(let i=0;i<im.data.length;i+=4){const n=(Math.random()-0.5)*18;im.data[i]+=n;im.data[i+1]+=n;im.data[i+2]+=n}g.putImageData(im,0,0)}
  if(k==="paper"){g.fillStyle="#111";g.font="bold 22px Georgia";g.textAlign="center";g.fillText(c.masthead||"THE DAILY",256,34);g.fillRect(20,44,472,3)}
  if(k==="poster"){g.strokeStyle="#8a2a1a";g.lineWidth=10;g.strokeRect(14,14,484,356)}
  g.fillStyle=pal[1];g.font=pal[2];g.textAlign="center";const words=c.text.split(" ");const lines=[];let ln="";for(const w of words){const t=ln?ln+" "+w:w;if(g.measureText(t).width>440){lines.push(ln);ln=w}else ln=t}lines.push(ln);
  const y0=192-(lines.length-1)*24+(k==="paper"?18:0);lines.forEach((l,i)=>g.fillText(k==="stele"?l.toUpperCase():l,256,y0+i*48));
  const t=new THREE.CanvasTexture(cv);t.encoding=THREE.sRGBEncoding;t.anisotropy=8;return t}
function spawnClaims(){if(!ERA.claims)return;st.claimsDone=st.claimsDone||{};
  ERA.claims.forEach((c,i)=>{const g=new THREE.Group();g.position.set(c.x,0,c.z);g.rotation.y=c.rot||0;scene.add(g);const face=new THREE.MeshStandardMaterial({map:claimTex(c),roughness:0.8});
    if(c.kind==="stele"){const b=new THREE.Mesh(new THREE.BoxGeometry(1.1,1.7,0.22),[M.marble,M.marble,M.marble,M.marble,face,M.marble]);b.position.y=1.0;b.castShadow=true;g.add(b);const base=new THREE.Mesh(new THREE.BoxGeometry(1.4,0.2,0.5),M.marble);base.position.y=0.1;g.add(base);const top=new THREE.Mesh(new THREE.CylinderGeometry(0.6,0.6,0.22,16,1,false,0,Math.PI),M.marble);top.rotation.z=Math.PI/2;top.rotation.y=Math.PI/2;top.position.y=1.85;g.add(top)}
    else if(c.kind==="board"){for(const sx of[-1.1,1.1]){const p=new THREE.Mesh(new THREE.CylinderGeometry(0.06,0.06,3.2,8),IRON);p.position.set(sx,1.6,-0.05);g.add(p)}const b=new THREE.Mesh(new THREE.BoxGeometry(2.6,1.9,0.12),[IRON,IRON,IRON,IRON,face,IRON]);b.position.y=2.5;b.castShadow=true;g.add(b)}
    else{const p=new THREE.Mesh(new THREE.BoxGeometry(1.4,1.05,0.06),[M.wood,M.wood,M.wood,M.wood,face,M.wood]);p.position.y=1.55;p.castShadow=true;g.add(p);const post=new THREE.Mesh(new THREE.CylinderGeometry(0.05,0.06,1.6,8),M.wood);post.position.set(0,0.8,-0.06);g.add(post)}
    const ring=new THREE.Mesh(new THREE.TorusGeometry(0.85,0.03,8,40),new THREE.MeshBasicMaterial({color:0xffc070,transparent:true,opacity:0.7}));ring.rotation.x=Math.PI/2;ring.position.set(0,0.04,0.9);g.add(ring);
    const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:0xffb050,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:0.8}));sp.position.set(0,c.kind==="board"?3.8:2.4,0);sp.scale.set(0.6,0.6,1);g.add(sp);
    colliders.circ.push([c.x,c.z,0.7]);CLAIMS.push({i,c,g,ring,sp,front:new THREE.Vector3(Math.sin(c.rot||0)*1.1,0,Math.cos(c.rot||0)*1.1).add(g.position)})})}
function claimTick(T){nearClaim=null;let best=2.4;for(const k of CLAIMS){const done=st.claimsDone&&st.claimsDone[k.i];k.ring.visible=k.sp.visible=!done;if(!done){k.ring.scale.setScalar(1+Math.sin(T*3+k.i)*0.06);k.sp.material.opacity=0.55+Math.sin(T*2.4+k.i)*0.25}
    if(done||mode!=="walk")continue;const d=Math.hypot(k.front.x-st.px,k.front.z-st.pz);if(d<best){best=d;nearClaim=k}}}
function challengeClaim(k){if(mode!=="walk")return;mode="talk";walkTo=null;$("buildBtn").classList.add("hidden");$("stickBase").classList.add("hidden");$("act").classList.add("hidden");
  const back=()=>{mode="walk";$("buildBtn").classList.remove("hidden");$("stickBase").classList.remove("hidden");$("box").classList.add("hidden")};
  startDuel({who:"none",name:k.c.label,lives:2,rounds:[k.c.round]},()=>{st.claimsDone=st.claimsDone||{};st.claimsDone[k.i]=1;st.insight=(st.insight||0)+1;save();back();{let g="";if(SW&&!SW.verdict&&CITS.length){const b=swayVotes();CITS.forEach(c=>{const near=Math.hypot(c.x-st.px,c.z-st.pz)<16;c.op=Math.min(.6,c.op+(near?.16:.05));SW.ops[c.i]=c.op});g=" · +"+(swayVotes()-b)+" "+ERA.crisis.noun;swayHud()}flash("✦ Claim exposed, and people heard it"+g+" · +1 insight ("+Object.keys(st.claimsDone).length+" of "+ERA.claims.length+")")}Snd.chime(2)},
    ()=>{back();flash("You’ll need better questions. Try again.")})}
