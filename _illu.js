// ---- ILLUSTRATED LOOK: every lit material is drawn like a coloured-pencil / gouache illustration ----
// Not a filter over a finished image: each surface is shaded by its own flat colour (the texture's average, so photos become
// colour fields), the light is reduced to soft value steps, and shadow is drawn as pencil hatching that runs across the
// surface in world space (triplanar), getting denser where it is darker. Lit areas get faint paper-white strokes.
// One uniform switches it on and off without recompiling (ILLUU.value 0/1).
var ILLUU={value:ILLU};
function illuPatch(m){if(!m||m.userData.illu||!(m.isMeshStandardMaterial||m.isMeshPhysicalMaterial))return;m.userData.illu=true;
  const prev=m.onBeforeCompile,pk=m.customProgramCacheKey;
  m.userData.illuAvg=m.userData.illuAvg||{value:new THREE.Vector3(-1,0,0)};m.onBeforeCompile=(sh,r)=>{if(prev)prev.call(m,sh,r);sh.uniforms.illuU=ILLUU;sh.uniforms.illuAvg=m.userData.illuAvg;
    sh.vertexShader="varying vec3 vIW;varying vec3 vIN;\n"+sh.vertexShader.replace("#include <project_vertex>",`#include <project_vertex>
 {vec4 iw=vec4(transformed,1.);
 #ifdef USE_INSTANCING
 iw=instanceMatrix*iw;
 #endif
 vIW=(modelMatrix*iw).xyz;vIN=normalize(mat3(modelMatrix)*objectNormal);}`);
    sh.fragmentShader="uniform float illuU;uniform vec3 illuAvg;varying vec3 vIW;varying vec3 vIN;\nfloat ih(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}\nfloat inz(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(ih(i),ih(i+vec2(1,0)),f.x),mix(ih(i+vec2(0,1)),ih(i+vec2(1,1)),f.x),f.y);}\n"
      +sh.fragmentShader.replace("#include <map_fragment>",`#ifdef USE_MAP
 vec4 sampledDiffuseColor=texture2D(map,vUv);if(illuU>0.5)sampledDiffuseColor.rgb=texture2D(map,vUv,illuAvg.y).rgb;diffuseColor*=sampledDiffuseColor;
#endif`).replace("#include <normal_fragment_maps>","if(illuU<0.5){\n#include <normal_fragment_maps>\n}").replace("#include <output_fragment>",`if(illuU>0.5){
   vec3 alb=diffuseColor.rgb;

   alb=clamp(alb,vec3(0.02),vec3(1.5));
   // grass in the painted world is lush: dry straw and olive tones are pulled to lime in the light and deep green below
   if(illuAvg.z>0.5){float gl=dot(alb,vec3(.3,.59,.11));alb=mix(alb,mix(vec3(.07,.22,.07),vec3(.36,.56,.18),smoothstep(0.08,0.45,gl)),0.8);}float la=max(dot(diffuseColor.rgb,vec3(.3,.59,.11)),0.02);
   float s=clamp((dot(outgoingLight,vec3(.3,.59,.11))/la-0.25)/1.7,0.,1.);
   float v=0.42+0.3*smoothstep(0.1,0.32,s)+0.28*smoothstep(0.5,0.78,s);
   // pencil strokes: lines across the dominant plane of the surface, wobbling, broken into dashes, two directions in deep shadow
   vec3 an=abs(vIN);vec2 p=an.y>max(an.x,an.z)?vIW.xz:(an.x>an.z?vIW.zy:vIW.xy);float d=length(vViewPosition);
   float fq=mix(6.,3.,smoothstep(6.,40.,d));float wob=inz(p*0.8)*0.7;
   float a1=0.85+inz(p*0.08)*0.5;vec2 r1=vec2(cos(a1),sin(a1));
   float l1=fract(dot(p,r1)*fq+wob);vec2 q1=vec2(dot(p,vec2(-r1.y,r1.x)),dot(p,r1));float dash=smoothstep(0.25,0.6,inz(vec2(q1.x*0.9,q1.y*fq*0.35)));
   float m1=(1.-smoothstep(0.16,0.46,abs(l1-0.5)))*dash;
   float a2=a1+1.2;vec2 r2=vec2(cos(a2),sin(a2));float l2=fract(dot(p,r2)*fq*0.9+wob*0.7);float m2=1.-smoothstep(0.06,0.22,abs(l2-0.5));
   float dark=1.-v;float fade=(1.-smoothstep(25.,70.,d)*0.6)*mix(0.45,1.,smoothstep(2.,9.,d));
   // gouache: big soft blotches of colour variation, so flat walls read as painted not printed
   float mot=inz(p*0.32+inz(p*1.1)*0.8)-0.5;vec3 pa=alb*(1.+mot*0.22)+vec3(mot*0.03,0.,-mot*0.04);
   float L=dot(pa,vec3(.3,.59,.11));pa=max(mix(vec3(L),pa,1.18),vec3(0.));
   // warm light, cool violet-blue shadow, in steps
   vec3 lit=pa*vec3(1.05,1.03,.93)*(0.86+0.42*v)+vec3(.02,.02,.01);vec3 shd=pa*vec3(.5,.62,.98)*0.74+vec3(.01,.025,.07);
   vec3 base=mix(shd,lit,smoothstep(0.38,0.6,v));
   vec3 ink=pow(pa,vec3(1.25))*vec3(0.32,0.45,0.85)+vec3(0.,0.01,0.04);
   // pencil: a light directional grain over every surface, proper hatching in shadow, cross-hatch in the deepest
   float hatch=m1*(0.16+0.6*smoothstep(0.3,0.5,dark))+m2*smoothstep(0.5,0.62,dark)*0.55;hatch*=fade;
   vec3 col=mix(base,ink,clamp(hatch,0.,1.)*0.62);
   col=mix(col,col*1.12+0.06,m1*smoothstep(0.7,0.92,s)*0.3*fade);col*=0.96+0.08*inz(p*3.);
   // every stroke carries its own hue, like layered coloured pencils: some warmer/yellower, some cooler/bluer
   float sid=floor(dot(p,r1)*fq+wob)+floor(q1.x*0.6)*17.;float h=fract(sin(sid*12.9898)*43758.5453);
   vec3 tint=h<0.3?vec3(1.1,1.06,.84):(h<0.62?vec3(.84,.95,1.16):(h<0.85?vec3(.92,1.08,.9):vec3(1.06,.92,1.)));
   {float sat=max(pa.r,max(pa.g,pa.b))-min(pa.r,min(pa.g,pa.b));col=mix(col,col*tint,m1*0.55*fade*(0.25+0.75*smoothstep(0.06,0.3,sat)));}
   // light seeping through: the gaps between strokes are a little brighter and warmer, so the surface flickers stroke to stroke
   col=mix(col,col*vec3(1.1,1.08,1.)+vec3(.04,.04,.03),(1.-m1)*dash*0.35*fade);
   outgoingLight=col*1.2+totalEmissiveRadiance;}
#include <output_fragment>`);};
  m.customProgramCacheKey=()=>(pk?pk.call(m):"")+"|illu";m.needsUpdate=true}
// patch every material in the scene now and then (models and figures arrive after the build)
const ILLU_AVG=new WeakMap();function illuAvgOf(t){if(!t||!t.image)return null;if(ILLU_AVG.has(t.image))return ILLU_AVG.get(t.image);const im=t.image;if(!(im.width>0))return null;
  try{const c=document.createElement("canvas");c.width=c.height=16;const g=c.getContext("2d");g.drawImage(im,0,0,16,16);const d=g.getImageData(0,0,16,16).data;let r=0,gg=0,b=0,n=0;for(let i=0;i<d.length;i+=4){if(d[i+3]<128)continue;r+=d[i];gg+=d[i+1];b+=d[i+2];n++}if(!n)n=1;
    const lin=x=>Math.pow(x/n/255,2.2);const v=new THREE.Vector3(lin(r),lin(gg),lin(b));ILLU_AVG.set(im,v);return v}catch(e){return null}}
let ILLU_T=0;function illuTick(dt){ILLUU.value=ILLU?1:0;if(scene.fog){if(!scene.userData.fog0)scene.userData.fog0={c:scene.fog.color.clone(),d:scene.fog.density};const f0=scene.userData.fog0;if(ILLU){scene.fog.color.setRGB(.6,.7,.82);scene.fog.density=f0.d*0.75}else{scene.fog.color.copy(f0.c);scene.fog.density=f0.d}}const now=performance.now();if(now<ILLU_T)return;ILLU_T=now+1200;scene.traverse(o=>{if(o.material&&!o.isSkinnedMesh)(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{illuPatch(m);if(m.userData&&m.userData.illuAvg&&m.userData.illuMap!==m.map){m.userData.illuMap=m.map;const t=m.map;m.userData.illuAvg.value.set(0,t?(t.isPhoto?8:(t.userData&&t.userData.cv)?5:0):0,(m.vertexColors&&m.emissive&&m.emissive.getHex()===0x2a3a08)||m===M.grass?1:0)}})})}
