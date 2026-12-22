let comp={render(){if(typeof illuTick==="function")illuTick(1/60);R.render(scene,camera)},setSize(){},setPixelRatio(){}};
try{if(THREE.EffectComposer&&THREE.UnrealBloomPass&&R.capabilities.isWebGL2){const hf=R.extensions.has("EXT_color_buffer_float")||R.extensions.has("EXT_color_buffer_half_float");
  const rt=new THREE.WebGLRenderTarget(4,4,{type:hf?THREE.HalfFloatType:THREE.UnsignedByteType,samples:4});rt.depthTexture=new THREE.DepthTexture(4,4);rt.depthTexture.type=THREE.UnsignedIntType;
  const C=new THREE.EffectComposer(R,rt);C.addPass(new THREE.RenderPass(scene,camera));
  const BL=new THREE.UnrealBloomPass(new THREE.Vector2(256,256),ERA.bloom||0.35,0.45,1.4);if(hf)C.addPass(BL);
  const WARM=({athens:[1.07,1.0,0.9],rome:[0.95,1.0,1.07],paris1791:[1.08,1.0,0.88],paris1943:[0.9,0.97,1.12],jerusalem:[1.05,1.0,0.93],today:[1.08,0.98,0.88]})[ERA.key]||[1,1,1];
  const GP=new THREE.ShaderPass({uniforms:{illu:{value:ILLU},tDiffuse:{value:null},tDepth:{value:null},exp:{value:R.toneMappingExposure},t:{value:0},warm:{value:new THREE.Vector3(...WARM)},sunUV:{value:new THREE.Vector2()},sunVis:{value:0},sunCol:{value:new THREE.Color(LP.sun[0])},near:{value:camera.near},far:{value:camera.far},aspect:{value:1}},
   vertexShader:"varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
   fragmentShader:`uniform sampler2D tDiffuse,tDepth;uniform float illu;uniform float exp,t,sunVis,near,far,aspect;uniform vec3 warm,sunCol;uniform vec2 sunUV;varying vec2 vUv;
vec3 RRT(vec3 v){vec3 a=v*(v+0.0245786)-0.000090537;vec3 b=v*(0.983729*v+0.4329510)+0.238081;return a/b;}
vec3 aces(vec3 c){const mat3 I=mat3(vec3(0.59719,0.07600,0.02840),vec3(0.35458,0.90834,0.13383),vec3(0.04823,0.01566,0.83777));const mat3 O=mat3(vec3(1.60475,-0.10208,-0.00327),vec3(-0.53108,1.10813,-0.07276),vec3(-0.07367,-0.00605,1.07602));c*=exp/0.6;c=I*c;c=RRT(c);c=O*c;return clamp(c,0.,1.);}
vec3 srgb(vec3 c){return mix(pow(c,vec3(0.41666))*1.055-0.055,c*12.92,step(c,vec3(0.0031308)));}
float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
vec3 rgb2hsv(vec3 c){vec4 K=vec4(0.,-1./3.,2./3.,-1.);vec4 q=mix(vec4(c.bg,K.wz),vec4(c.gb,K.xy),step(c.b,c.g));vec4 r=mix(vec4(q.xyw,c.r),vec4(c.r,q.yzx),step(q.x,c.r));float d=r.x-min(r.w,r.y);return vec3(abs(r.z+(r.w-r.y)/(6.*d+1e-6)),d/(r.x+1e-6),r.x);}
vec3 hsv2rgb(vec3 c){vec3 p=abs(fract(c.xxx+vec3(1.,2./3.,1./3.))*6.-3.);return c.z*mix(vec3(1.),clamp(p-1.,0.,1.),c.y);}
float lu(vec3 c){return dot(c,vec3(.3,.59,.11));}
float vnoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
vec3 kuwa(vec2 uv,vec2 px){vec3 m[4];vec3 s2[4];for(int k=0;k<4;k++){m[k]=vec3(0.);s2[k]=vec3(0.);}
  for(int j=0;j<=3;j++)for(int i=0;i<=3;i++){vec2 o=vec2(float(i),float(j))*px;
    vec3 a=texture2D(tDiffuse,uv+vec2(-o.x,-o.y)).rgb;m[0]+=a;s2[0]+=a*a;vec3 b=texture2D(tDiffuse,uv+vec2(o.x,-o.y)).rgb;m[1]+=b;s2[1]+=b*b;
    vec3 c2=texture2D(tDiffuse,uv+vec2(-o.x,o.y)).rgb;m[2]+=c2;s2[2]+=c2*c2;vec3 d=texture2D(tDiffuse,uv+o).rgb;m[3]+=d;s2[3]+=d*d;}
  vec3 best=m[0]/16.;float bv=1e9;for(int k=0;k<4;k++){vec3 mu=m[k]/16.;vec3 v=abs(s2[k]/16.-mu*mu);float sv=v.r+v.g+v.b;if(sv<bv){bv=sv;best=mu;}}return best;}
float lin(float d){float z=d*2.-1.;return 2.*near*far/(far+near-z*(far-near));}
void main(){vec3 c=texture2D(tDiffuse,vUv).rgb;float dr=texture2D(tDepth,vUv).r;


 // the illustrated sky: a flat painted gradient with soft gouache clouds instead of the physical sky
 if(illu>0.5&&dr>0.99999){float y=vUv.y;vec3 top=vec3(0.03,0.2,0.78),hor=vec3(0.45,0.68,0.95);vec3 sk=mix(hor,top,smoothstep(0.35,1.0,y));
   float cl=vnoise(vec2(vUv.x*3.,y*7.)+vec2(t*0.005,0.))*0.6+vnoise(vec2(vUv.x*9.,y*18.))*0.3+vnoise(vec2(vUv.x*30.,y*50.))*0.1;float cm=smoothstep(0.5,0.58,cl)*smoothstep(0.35,0.7,y);
   sk=mix(sk,mix(vec3(0.97,0.97,0.95),vec3(0.82,0.86,0.92),smoothstep(0.62,0.5,cl+0.08*(1.-y))),cm);c=sk*1.15;}
 // ambient occlusion from the depth buffer: corners, joints, the foot of walls and the undersides of things darken a little,
 // which is what makes objects sit in the world instead of floating on it
 if(dr<0.99999){float z0=lin(dr);if(z0<70.){float occ=0.;float rad=0.75/z0;float rr=hash(vUv*7.31)*6.283;
   for(int i=0;i<12;i++){float fi=float(i);float a=fi*2.39996+rr;float r=rad*(0.25+0.75*fract(fi*0.618+hash(vUv)*0.3));vec2 o=vec2(cos(a)/aspect,sin(a))*r;
     float zs=lin(texture2D(tDepth,vUv+o).r);float d=z0-zs;occ+=step(0.04,d)*(1.-smoothstep(0.6,2.2,d));}
   float ao=occ/12.;c*=1.-ao*0.62*(1.-smoothstep(40.,70.,z0));}}
 // pencil contour: where the depth jumps (silhouettes, the edge of a roof against the wall behind) a soft, broken coloured-pencil line
 if(illu>0.5&&dr<0.99999){float z0=lin(dr);float px=0.0013*(0.8+0.5*vnoise(vUv*vec2(40.,70.)));float mx=0.;
   for(int i=0;i<4;i++){float a=float(i)*1.5708;vec2 o=vec2(cos(a)*px,sin(a)*px*aspect);float zs=lin(texture2D(tDepth,vUv+o).r);mx=max(mx,(zs-z0)/z0);}
   float ln=smoothstep(0.05,0.16,mx)*(0.55+0.45*vnoise(vUv*vec2(160.,260.)))*(1.-smoothstep(30.,90.,z0));c=mix(c,c*vec3(.38,.4,.52),ln*0.75);}
 // distance blur (soft depth of field on the far background)
 float bl=(dr>0.99999?0.6:smoothstep(40.,150.,lin(dr)))*(illu>0.5?0.3:1.);if(bl>0.02){vec3 acc=c;for(int i=0;i<8;i++){float a=float(i)*0.785+hash(vUv)*0.5;vec2 o=vec2(cos(a),sin(a)*aspect)*bl*0.0045;acc+=texture2D(tDiffuse,vUv+o).rgb;}c=acc/9.;}
 // sun rays: march toward the sun through sky pixels only, so buildings and trees cut the beams
 if(sunVis>0.01&&illu<0.5){vec2 dl=(vUv-sunUV)/28.;vec2 p=vUv;float il=1.;vec3 ray=vec3(0.);for(int i=0;i<28;i++){p-=dl;if(p.x<0.||p.x>1.||p.y<0.||p.y>1.)break;float sky=step(0.99999,texture2D(tDepth,p).r);ray+=min(texture2D(tDiffuse,p).rgb,vec3(4.))*sky*il;il*=0.95;}
   c+=ray/28.*0.55*sunVis*sunCol;}
 if(illu>0.5){c=c*1.05/(1.+0.32*c);}else{c*=warm;c=aces(c);}float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,1.18);c=srgb(c);c=clamp((c-0.5)*1.13+0.5,0.,1.);c=mix(c,c*c*(3.-2.*c),0.22);
 if(illu>0.5){float L=dot(c,vec3(.299,.587,.114));c=mix(vec3(L),c,1.22);c=mix(c,c*vec3(.75,.9,1.2)+vec3(0.,.02,.05),(1.-smoothstep(.2,.6,L))*0.4);c+=vec3(.02,.03,-.01)*smoothstep(.55,.95,L);c=0.03+c*0.95;L=dot(c,vec3(.299,.587,.114));c=clamp(mix(vec3(L),c,1.12),0.,1.);c=0.04+c*0.95;
   {vec3 h=rgb2hsv(c);
    float gm=smoothstep(.18,.22,h.x)*(1.-smoothstep(.4,.46,h.x))*smoothstep(.14,.32,h.y);h.x=mix(h.x,mix(.40,.235,smoothstep(.25,.85,h.z)),gm*0.5);h.y=mix(h.y,min(h.y*1.05+.03,.62),gm);h.z=mix(h.z,min(h.z*1.08,1.),gm);
    float om=smoothstep(.062,.09,h.x)*(1.-smoothstep(.15,.18,h.x));h.y=mix(h.y,min(h.y*0.6,0.36),om*0.8);h.z=mix(h.z,min(h.z*1.03+.02,1.),om*0.6);h.x=mix(h.x,0.09,om*0.3);
    float rm=(1.-smoothstep(.05,.085,h.x)+smoothstep(.93,.97,h.x))*smoothstep(.45,.75,h.y);h.y=mix(h.y,h.y*.8,rm);
    float bm=smoothstep(.46,.52,h.x)*(1.-smoothstep(.72,.78,h.x))*smoothstep(.1,.25,h.y);h.y=mix(h.y,min(h.y*1.3+.05,.9),bm);
    float gr=1.-smoothstep(.05,.15,h.y);h.x=mix(h.x,mix(.5,.12,smoothstep(.3,.8,h.z)),gr*.8);h.y=mix(h.y,.12,gr*.6*(1.-smoothstep(.55,.85,h.z)));
    c=hsv2rgb(h);c=pow(c,vec3(1.18));}
   }
 float v=length((vUv-.5)*vec2(1.,1.15));c*=mix(1.,illu>0.5?.86:.72,smoothstep(.45,.95,v));if(illu<0.5)c+=(hash(vUv*913.+fract(t)*37.)-.5)*.018;gl_FragColor=vec4(c,1.);}`});
  C.addPass(GP);window.__GP=GP;const sv=new THREE.Vector3(),cd=new THREE.Vector3(),sdir=new THREE.Vector3();
  comp={render(){GP.uniforms.t.value=performance.now()/1000%100;R.toneMapping=THREE.NoToneMapping;GP.uniforms.tDepth.value=C.readBuffer.depthTexture;
    sdir.copy(moonPos).normalize();camera.getWorldDirection(cd);const facing=cd.dot(sdir);sv.copy(camera.position).addScaledVector(sdir,400).project(camera);
    GP.uniforms.sunUV.value.set(sv.x*0.5+0.5,sv.y*0.5+0.5);GP.uniforms.sunVis.value=Math.max(0,facing-0.2)/0.8*(sv.z<1?1:0);GP.uniforms.aspect.value=camera.aspect;C.render()},
    setSize(w,h){C.setSize(w,h)},setPixelRatio(p){C.setPixelRatio(p)}};
  if(!C.renderTarget2.depthTexture){C.renderTarget2.depthTexture=new THREE.DepthTexture(4,4);C.renderTarget2.depthTexture.type=THREE.UnsignedIntType}}}catch(e){console.warn("post",e)}
