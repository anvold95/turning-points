// ---- physical sky + sun (Preetham scattering), drives env reflections and fog colour ----
let SKY=null;
try{if(THREE.Sky){const SP=Object.assign({turb:7,ray:2,mie:0.005,g:0.8},({athens:{turb:6,ray:1.4,mie:0.005,g:0.8},rome:{turb:14,ray:3,mie:0.02,g:0.75},paris1791:{turb:9,ray:2.2,mie:0.008,g:0.82},paris1943:{turb:12,ray:3.5,mie:0.012,g:0.85},jerusalem:{turb:4,ray:1,mie:0.004,g:0.8},today:{turb:8,ray:2.6,mie:0.006,g:0.85}})[ERA.key]||{});
  SKY=new THREE.Sky();SKY.scale.setScalar(700);const u=SKY.material.uniforms;u.turbidity.value=SP.turb;u.rayleigh.value=SP.ray;u.mieCoefficient.value=SP.mie;u.mieDirectionalG.value=SP.g;u.sunPosition.value.set(...LP.dir).normalize();
  SKY.material.fog=false;scene.traverse(o=>{if(o.isMesh&&o.material===SKYMAT)o.visible=false});scene.add(SKY);
  const es=new THREE.Scene();const s2=new THREE.Sky();s2.scale.setScalar(50);s2.material.uniforms=u;es.add(s2);const gnd=new THREE.Mesh(new THREE.CircleGeometry(49,24),new THREE.MeshBasicMaterial({color:new THREE.Color(LP.hemi[1]).multiplyScalar(.35)}));gnd.rotation.x=-Math.PI/2;gnd.position.y=-1;es.add(gnd);
  const tm=R.toneMapping;R.toneMapping=THREE.NoToneMapping;const pm=new THREE.PMREMGenerator(R);if(scene.environment)scene.environment.dispose();scene.environment=pm.fromScene(es,0.02).texture;pm.dispose();
  // fog = the sky's own colour at the horizon, looking across the sun
  try{const rt=new THREE.WebGLRenderTarget(4,4,{type:THREE.FloatType});const cam=new THREE.PerspectiveCamera(10,1,0.1,100);const sd=new THREE.Vector3(...LP.dir).normalize();cam.lookAt(new THREE.Vector3(-sd.z,0.06,sd.x));
    R.setRenderTarget(rt);R.render(es,cam);const buf=new Float32Array(4*16);R.readRenderTargetPixels(rt,0,0,4,4,buf);R.setRenderTarget(null);let r=0,g=0,b=0;for(let i=0;i<16;i++){r+=buf[i*4];g+=buf[i*4+1];b+=buf[i*4+2]}
    if(r>0&&isFinite(r)){const c=new THREE.Color(r/16,g/16,b/16);scene.fog.color.copy(c)}rt.dispose()}catch(e){console.warn("fogcol",e)}
  R.toneMapping=tm;
  const fogK=({rome:1.2,paris1943:0.85,jerusalem:0.8})[ERA.key]||1;scene.fog.density*=fogK}}catch(e){console.warn("sky",e)}
// ---- parallax occlusion mapping: grooves and stones get real depth from the texture's height ----
function pomify(m,depth){if(m.userData.pom)return;m.userData.pom=1;const k=depth;
  m.onBeforeCompile=sh=>{sh.uniforms.pomH={value:k};
    sh.fragmentShader=sh.fragmentShader.replace("void main() {",`uniform float pomH;
float pomh(vec2 uv,vec2 dx,vec2 dy){vec3 c=textureGrad(map,uv,dx,dy).rgb;return 1.0-clamp(dot(c,vec3(.3,.59,.11))*1.6-0.15,0.,1.);}
vec2 pomUV(vec2 uv){vec3 q0=dFdx(-vViewPosition),q1=dFdy(-vViewPosition);vec2 s0=dFdx(uv),s1=dFdy(uv);vec3 N=normalize(vNormal);
 vec3 q1p=cross(q1,N),q0p=cross(N,q0);vec3 T=q1p*s0.x+q0p*s1.x;vec3 B=q1p*s0.y+q0p*s1.y;float det=max(dot(T,T),dot(B,B));if(det<=0.)return uv;float sc=inversesqrt(det);T*=sc;B*=sc;
 vec3 V=normalize(vViewPosition);vec3 Vt=vec3(dot(V,T),dot(V,B),dot(V,N));float dist=length(vViewPosition);if(dist>28.)return uv;
 const int NS=10;float ls=1.0/float(NS);vec2 P=Vt.xy/max(Vt.z,0.3)*pomH*(1.0-smoothstep(16.,28.,dist));vec2 d=P*ls;vec2 cu=uv;float cl=0.;float h=pomh(cu,s0,s1);
 for(int i=0;i<NS;i++){if(cl>=h)break;cu-=d;h=pomh(cu,s0,s1);cl+=ls;}
 vec2 pu=cu+d;float af=h-cl;float bf=pomh(pu,s0,s1)-cl+ls;float w=af/(af-bf+1e-5);return mix(cu,pu,clamp(w,0.,1.));}
void main() {
 vec2 pUv=pomUV(vUv);
#define vUv pUv
`)}
  m.customProgramCacheKey=()=>"pom"+k;m.needsUpdate=true}
function pomPass(){const seen=new Set();scene.traverse(o=>{if(!o.isMesh||o.isInstancedMesh)return;(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{if(!m||seen.has(m)||!m.isMeshStandardMaterial||!m.map||!m.map.userData||!m.map.userData.cv||m.userData.keepUV||m.transparent||m.vertexColors)return;seen.add(m);
  const tile=m.userData.tile||(m.map.repeat.x>1?300/m.map.repeat.x:2);pomify(m,Math.min(0.06,0.035/tile))})})}
