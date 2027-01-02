let comp={render(){if(typeof illuTick==="function")illuTick(1/60);R.render(scene,camera)},setSize(){},setPixelRatio(){}};
try{if(THREE.EffectComposer&&THREE.UnrealBloomPass&&R.capabilities.isWebGL2){const hf=R.extensions.has("EXT_color_buffer_float")||R.extensions.has("EXT_color_buffer_half_float");
  const rt=new THREE.WebGLRenderTarget(4,4,{type:hf?THREE.HalfFloatType:THREE.UnsignedByteType,samples:PRO?4:2});rt.depthTexture=new THREE.DepthTexture(4,4);rt.depthTexture.type=THREE.UnsignedIntType;
  const C=new THREE.EffectComposer(R,rt);C.addPass(new THREE.RenderPass(scene,camera));
  const BL=new THREE.UnrealBloomPass(new THREE.Vector2(256,256),ERA.bloom||0.3,0.4,ILLU?2.4:1.4);if(BL.materialCopy)Object.assign(BL.materialCopy,{blending:THREE.CustomBlending,blendSrc:THREE.SrcAlphaFactor,blendDst:THREE.OneFactor,blendEquation:THREE.AddEquation,blendSrcAlpha:THREE.ZeroFactor,blendDstAlpha:THREE.OneFactor});if(hf)C.addPass(BL);
  const WARM=({athens:[1.07,1.0,0.9],rome:[0.95,1.0,1.07],paris1791:[1.08,1.0,0.88],paris1943:[0.9,0.97,1.12],jerusalem:[1.05,1.0,0.93],today:[1.08,0.98,0.88]})[ERA.key]||[1,1,1];
  const GP=new THREE.ShaderPass({uniforms:{cvw:{value:0},uw:{value:0},uwl:{value:-.8},uwt:{value:0},illu:{value:ILLU>1?0:ILLU},mdl:{value:ILLU>1?1:0},mex:{value:1},nite:{value:0},ivp:{value:new THREE.Matrix4()},gd:{value:Array.from({length:9},()=>new THREE.Vector4(0,0,0,0))},gdy:{value:Array.from({length:9},()=>new THREE.Vector4(0,0,0,0))},frk:{value:.8},aoOn:{value:1},pro:{value:PRO?1:0},shT:{value:null},shM:{value:new THREE.Matrix4()},shO:{value:0},cam:{value:new THREE.Vector3()},sd:{value:new THREE.Vector3(0,1,0)},sc:{value:new THREE.Color(1,1,1)},sk:{value:new THREE.Color(1,1,1)},gy:{value:0},mist:{value:1},tDiffuse:{value:null},tDepth:{value:null},exp:{value:R.toneMappingExposure},t:{value:0},warm:{value:new THREE.Vector3(...WARM)},sunUV:{value:new THREE.Vector2()},sunVis:{value:0},sunCol:{value:new THREE.Color(LP.sun[0])},near:{value:camera.near},far:{value:camera.far},aspect:{value:1}},
   vertexShader:"varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
   fragmentShader:(PRO?"#define PRO\n#define PENCIL .06\n":"#define PENCIL .42\n")+`uniform sampler2D tDiffuse,tDepth;uniform float illu,aoOn,mdl,mex;uniform float exp,t,sunVis,near,far,aspect;uniform vec3 warm,sunCol;uniform float nite;uniform mat4 ivp;uniform vec4 gd[9];uniform vec4 gdy[9];uniform float frk;uniform float uw,uwl,uwt,cvw;uniform vec2 sunUV;varying vec2 vUv;
vec3 RRT(vec3 v){vec3 a=v*(v+0.0245786)-0.000090537;vec3 b=v*(0.983729*v+0.4329510)+0.238081;return a/b;}
vec3 aces(vec3 c){const mat3 I=mat3(vec3(0.59719,0.07600,0.02840),vec3(0.35458,0.90834,0.13383),vec3(0.04823,0.01566,0.83777));const mat3 O=mat3(vec3(1.60475,-0.10208,-0.00327),vec3(-0.53108,1.10813,-0.07276),vec3(-0.07367,-0.00605,1.07602));c*=exp/0.6;c=I*c;c=RRT(c);c=O*c;return clamp(c,0.,1.);}
vec3 srgb(vec3 c){return mix(pow(c,vec3(0.41666))*1.055-0.055,c*12.92,step(c,vec3(0.0031308)));}
vec3 agx(vec3 v){const mat3 A=mat3(.842479062253094,.0423282422610123,.0423756549057051,.0784335999999992,.878468636469772,.0784336,.0792237451477643,.0791661274605434,.879142973793104);const mat3 B=mat3(1.19687900512017,-.0528968517574562,-.0529716355144438,-.0980208811401368,1.15190312990417,-.0980434501171241,-.0990297440797205,-.0989611768448433,1.15107367264116);v=A*max(v,vec3(0.));v=clamp((log2(max(v,vec3(1e-10)))+12.47393)/16.5,0.,1.);vec3 x=v*v,y=x*x;v=15.5*y*x-40.14*y*v+31.96*y-6.868*x*v+.4298*x+.1191*v-.00232;v=pow(max(v,vec3(0.)),vec3(1.50));float l=dot(v,vec3(.2126,.7152,.0722));
#ifdef PRO
v=l+(v-l)*1.10;
#else
v=l+(v-l)*1.36;
#endif
return clamp(B*v,0.,1.);}
float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
vec3 rgb2hsv(vec3 c){vec4 K=vec4(0.,-1./3.,2./3.,-1.);vec4 q=mix(vec4(c.bg,K.wz),vec4(c.gb,K.xy),step(c.b,c.g));vec4 r=mix(vec4(q.xyw,c.r),vec4(c.r,q.yzx),step(q.x,c.r));float d=r.x-min(r.w,r.y);return vec3(abs(r.z+(r.w-r.y)/(6.*d+1e-4)),d/(r.x+1e-4),r.x);}
vec3 hsv2rgb(vec3 c){vec3 p=abs(fract(c.xxx+vec3(1.,2./3.,1./3.))*6.-3.);return c.z*mix(vec3(1.),clamp(p-1.,0.,1.),c.y);}
float lu(vec3 c){return dot(c,vec3(.3,.59,.11));}
float vnoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
vec3 kuwa(vec2 uv,vec2 px){vec3 m[4];vec3 s2[4];for(int k=0;k<4;k++){m[k]=vec3(0.);s2[k]=vec3(0.);}
  for(int j=0;j<=3;j++)for(int i=0;i<=3;i++){vec2 o=vec2(float(i),float(j))*px;
    vec3 a=texture2D(tDiffuse,uv+vec2(-o.x,-o.y)).rgb;m[0]+=a;s2[0]+=a*a;vec3 b=texture2D(tDiffuse,uv+vec2(o.x,-o.y)).rgb;m[1]+=b;s2[1]+=b*b;
    vec3 c2=texture2D(tDiffuse,uv+vec2(-o.x,o.y)).rgb;m[2]+=c2;s2[2]+=c2*c2;vec3 d=texture2D(tDiffuse,uv+o).rgb;m[3]+=d;s2[3]+=d*d;}
  vec3 best=m[0]/16.;float bv=1e9;for(int k=0;k<4;k++){vec3 mu=m[k]/16.;vec3 v=abs(s2[k]/16.-mu*mu);float sv=v.r+v.g+v.b;if(sv<bv){bv=sv;best=mu;}}return best;}
#ifdef PRO
uniform float pro,shO,gy,mist;uniform sampler2D shT;uniform mat4 shM;uniform vec3 cam,sd,sc,sk;
float shd(vec3 p){vec4 c=shM*vec4(p,1.);c.xyz/=c.w;if(c.x<.01||c.x>.99||c.y<.01||c.y>.99||c.z>1.)return 1.;float z=dot(texture2D(shT,c.xy),vec4(255./256.,255./65536.,255./16777216.,255./4294967296.));return step(c.z-.0012,z);}
float cloud(vec2 p){p+=vec2(t*.55,t*.22);float n=vnoise(p*.030)*.62+vnoise(p*.071+7.)*.38;return smoothstep(.44,.66,n);}
#endif
float lin(float d){float z=d*2.-1.;return 2.*near*far/(far+near-z*(far-near));}
void main(){vec3 c=texture2D(tDiffuse,vUv).rgb;float dr=texture2D(tDepth,vUv).r;float fm=smoothstep(.06,.5,1.-texture2D(tDiffuse,vUv).a)*smoothstep(1.5,2.2,c.r/max(c.b,.01))*smoothstep(.12,.5,c.r);


 // ambient occlusion from the depth buffer: corners, joints, the foot of walls and the undersides of things darken a little,
 // which is what makes objects sit in the world instead of floating on it
 if(aoOn>0.5&&dr<0.99999){float z0=lin(dr);if(z0<70.){float occ=0.;float rad=(mdl>.5?.42:.75)/z0;float rr=mdl>.5?hash(vUv*91.)*.75:.4;
   float ns_=aoOn<.9?6.:12.;for(int i=0;i<12;i++){float fi=float(i);if(fi>=ns_)break;float a=fi*2.39996+rr;float r=rad*(0.25+0.75*fract(fi*0.618));vec2 o=vec2(cos(a)/aspect,sin(a))*r;
     float zs=lin(texture2D(tDepth,vUv+o).r);float d=z0-zs;occ+=step(0.04,d)*(1.-smoothstep(0.6,2.2,d));}
   float ao=smoothstep(0.08,1.,occ/ns_);
   if(mdl>.5){// and once more, wide: under an awning, between houses, beneath a table
    float o2=0.,nw=aoOn<.9?5.:9.;for(int i=0;i<9;i++){if(float(i)>=nw)break;float fi=float(i),a=fi*2.39996+rr*1.7,r=(1.5/z0)*(.35+.65*fract(fi*.618+.2));vec2 o=vec2(cos(a)/aspect,sin(a))*r;float zs=lin(texture2D(tDepth,vUv+o).r),d=z0-zs;o2+=step(.10,d)*(1.-smoothstep(1.8,4.5,d));}
    float a2=smoothstep(.18,1.,o2/nw);vec3 k=vec3(1.)-ao*vec3(.66,.68,.60)*(1.-smoothstep(40.,70.,z0));c*=k*(vec3(1.)-a2*vec3(.42,.42,.34)*(1.-smoothstep(30.,60.,z0)));}
   else c*=1.-ao*.62*(1.-smoothstep(40.,70.,z0));}}
#ifdef PRO
 if(uw<.5&&cvw<.01){float dd=min(dr,.99999);vec4 wq=ivp*vec4(vUv*2.-1.,dd*2.-1.,1.);wq/=wq.w;vec3 ry=wq.xyz-cam;float ln=length(ry);ry/=max(ln,.001);float far_=min(ln,dr>.99999?90.:120.);
  // the shadow of a cloud goes over the square
  if(dr<.99999){float k=cloud(wq.xz-sd.xz/max(sd.y,.2)*wq.y);c*=1.-k*.34*(1.-smoothstep(120.,220.,ln))*vec3(1.,.93,.82);}
  // light in the air: where the sun gets through between roofs and leaves it lies in bars, and low down there is a little mist
  float st_=min(far_,40.)/42.,j=fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))));vec3 p=cam+ry*st_*j;float sum=0.,dn=0.;for(int i=0;i<42;i++){float h=max(0.,p.y-gy),q=.0030*exp2(-h*.144)+.0060*exp2(-h*1.08)*(.55+.9*vnoise(p.xz*.16+vec2(t*.16,t*.05)));q*=mist;float l=shO>.5?shd(p):1.;sum+=l*q*st_;dn+=q*st_;p+=ry*st_;}
  float lf_=sum/max(dn,1e-4);dn+=max(0.,far_-40.)*.0021*mist;sum+=max(0.,far_-40.)*.0016*mist*lf_;float mu=max(0.,dot(ry,sd));float ph=.32+1.9*pow(mu,6.)+2.6*pow(mu,28.);
  float tr=exp2(-dn*1.66);c=c*tr+(sc*ph*sum*.50+sk*.42*dn*(.12+.88*lf_))*(dr>.99999?.35:1.);
  // what is far away is a little soft
  float bf=smoothstep(26.,110.,ln)*(dr>.99999?0.:1.);if(bf>.03){vec3 a=c;for(int i=0;i<8;i++){float g=float(i)*.785+j;vec2 o=vec2(cos(g),sin(g)*aspect)*bf*.0019;a+=texture2D(tDiffuse,vUv+o).rgb*tr+(c-texture2D(tDiffuse,vUv).rgb*tr);}c=max(vec3(0.),a/9.);}}
#endif
 // pencil contour: where the depth jumps (silhouettes, the edge of a roof against the wall behind) a soft, broken coloured-pencil line
 if((illu>0.5||mdl>.5)&&dr<0.99999){float z0=lin(dr);float px=0.0013*(0.8+0.5*vnoise(vUv*vec2(40.,70.)));float mx=0.;
   for(int i=0;i<4;i++){float a=float(i)*1.5708;vec2 o=vec2(cos(a)*px,sin(a)*px*aspect);float zs=lin(texture2D(tDepth,vUv+o).r);mx=max(mx,(zs-z0)/z0);}
   float ln=smoothstep(0.05,0.16,mx)*(0.55+0.45*vnoise(vUv*vec2(160.,260.)))*(1.-smoothstep(30.,90.,z0));c=mix(c,c*vec3(.38,.4,.52),ln*(mdl>.5?PENCIL:.75));}
 // distance blur (soft depth of field on the far background)
 float bl=illu>0.5||mdl>.5?0.:(dr>0.99999?0.6:smoothstep(40.,150.,lin(dr)));if(bl>0.02){vec3 acc=c;for(int i=0;i<8;i++){float a=float(i)*0.785+hash(vUv)*0.5;vec2 o=vec2(cos(a),sin(a)*aspect)*bl*0.0045;acc+=texture2D(tDiffuse,vUv+o).rgb;}c=acc/9.;}
 // sun rays: march toward the sun through sky pixels only, so buildings and trees cut the beams
 if(sunVis>0.01&&illu<0.5&&mdl<.5){vec2 dl=(vUv-sunUV)/28.;vec2 p=vUv;float il=1.;vec3 ray=vec3(0.);for(int i=0;i<42;i++){p-=dl;if(p.x<0.||p.x>1.||p.y<0.||p.y>1.)break;float sky=step(0.99999,texture2D(tDepth,p).r);ray+=min(texture2D(tDiffuse,p).rgb,vec3(4.))*sky*il;il*=0.95;}
   c+=ray/28.*0.55*sunVis*sunCol;}
 if(mdl>.5&&dr>.99999&&uw<.5){c=c*1.05/(1.+.32*c);float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,
#ifdef PRO
.86
#else
1.22
#endif
);c=srgb(c);c=clamp((c-.5)*1.10+.5,0.,1.);c=mix(c,c*c*(3.-2.*c),.18);}else if(mdl>.5){c=agx(c*1.12*mex*vec3(1.05,1.,.92));c+=(hash(vUv*913.+fract(t)*37.)-.5)*.010;}else if(illu>0.5){c=c*1.05/(1.+0.32*c);}else{c*=warm;c=aces(c);}if(mdl<.5){float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,1.18);c=srgb(c);c=clamp((c-0.5)*1.13+0.5,0.,1.);c=mix(c,c*c*(3.-2.*c),0.22);}
 if(illu>0.5){float L=dot(c,vec3(.299,.587,.114));c=mix(vec3(L),c,1.22);c=mix(c,c*vec3(.75,.9,1.2)+vec3(0.,.02,.05),(1.-smoothstep(.2,.6,L))*0.4);c+=vec3(.02,.03,-.01)*smoothstep(.55,.95,L);c=0.03+c*0.95;L=dot(c,vec3(.299,.587,.114));c=clamp(mix(vec3(L),c,1.12),0.,1.);c=0.04+c*0.95;
   {vec3 h=rgb2hsv(c);float nh=1.-smoothstep(.012,.045,h.y);h.x=mix(h.x,mix(.5,.12,smoothstep(.3,.8,h.z)),nh);h.y=max(h.y,0.);if(h.y<.012)h.x=mix(.5,.12,smoothstep(.3,.8,h.z));
    float gm=smoothstep(.18,.22,h.x)*(1.-smoothstep(.4,.46,h.x))*smoothstep(.14,.32,h.y);h.x=mix(h.x,mix(.40,.235,smoothstep(.25,.85,h.z)),gm*0.5);h.y=mix(h.y,min(h.y*1.05+.03,.62),gm);h.z=mix(h.z,min(h.z*1.08,1.),gm);
    float om=smoothstep(.062,.09,h.x)*(1.-smoothstep(.15,.18,h.x));h.y=mix(h.y,min(h.y*0.74,0.42),om*0.85);h.z=mix(h.z,min(h.z*1.03+.02,1.),om*0.6);h.x=mix(h.x,0.09,om*0.3);
    float rm=(1.-smoothstep(.05,.085,h.x)+smoothstep(.93,.97,h.x))*smoothstep(.45,.75,h.y);h.y=mix(h.y,h.y*.8,rm);
    float bm=smoothstep(.46,.52,h.x)*(1.-smoothstep(.72,.78,h.x))*smoothstep(.1,.25,h.y);h.y=mix(h.y,min(h.y*1.3+.05,.9),bm);
    float gr=1.-smoothstep(.05,.15,h.y);h.x=mix(h.x,mix(.5,.12,smoothstep(.3,.8,h.z)),gr*.8);h.y=mix(h.y,.12,gr*.6*(1.-smoothstep(.55,.85,h.z)));
    c=hsv2rgb(h);c=pow(c,vec3(1.18));}
   }
 float v=length((vUv-.5)*vec2(1.,1.15));c*=mix(1.,illu>0.5||mdl>.5?.88:.72,smoothstep(.45,.95,v));if(illu<0.5&&mdl<.5)c+=(hash(vUv*913.+fract(t)*37.)-.5)*.018;if(nite>.001){float fr=smoothstep(.5,.7,c.r-c.b)*smoothstep(.40,.52,c.g),L=dot(c,vec3(.3,.59,.11));vec3 nc=vec3(L)*vec3(.26,.38,.74)*.62+c*vec3(.06,.10,.20);nc=nc*nc*.55+nc*.62;float dz=texture2D(tDepth,vUv).r;vec4 wp=ivp*vec4(vUv*2.-1.,dz*2.-1.,1.);wp/=wp.w;float lt=0.;if(dz<.99999)for(int i=0;i<9;i++){float R=abs(gd[i].w);if(R<.1)continue;vec2 d=wp.xz-gd[i].xy;float r=length(d);if(i==4){lt=max(lt,.42*(1.-smoothstep(.5,2.4,r)));continue;}vec2 dr=vec2(sin(gd[i].z),cos(gd[i].z));float a=dot(d/max(r,.01),dr);float k=gd[i].z>50.?(1.-smoothstep(R*.12,R,r)):smoothstep(.835,.885,a)*(1.-smoothstep(R*.86,R,r))*(.62+.38*(1.-r/R));k=max(k,.85*(1.-smoothstep(.5,1.7,r)));lt=max(lt,k*(1.-smoothstep(2.2,4.5,wp.y-gdy[i].x-gdy[i].y))*(1.-smoothstep(1.2,3.,gdy[i].x-wp.y)));}
  vec3 wc=mix(c,vec3(dot(c,vec3(.3,.59,.11))),.25)*vec3(1.08,.84,.56)+vec3(.03,.012,0.);c=mix(c,mix(mix(mix(nc,wc,fr*frk),wc,clamp(lt,0.,1.)),c*vec3(1.06,1.,.9)+vec3(.05,.01,0.),fm),nite);}
 // under the surface: the light comes from above, dances on the bottom, and everything far away turns into water
 if(uw>.5){float z=dr>.99999?300.:lin(dr);vec4 q=ivp*vec4(vUv*2.-1.,min(dr,.99998)*2.-1.,1.);q/=q.w;float dp=clamp((uwl-q.y)/15.,0.,1.);vec3 far_=mix(vec3(.36,.80,.84),vec3(.05,.24,.44),smoothstep(0.,1.,dp));if(q.y>uwl)far_=vec3(.52,.90,.90);float f=1.-exp2(-z*.084);vec2 P=q.xz*.85;float a=vnoise(P*1.7+vec2(uwt*.35,uwt*.22))-vnoise(P*1.45-vec2(uwt*.27,-uwt*.31)+7.);float ca=1.-smoothstep(0.,.13,abs(a));float L=dot(c,vec3(.3,.59,.11));c=mix(c,vec3(L)*vec3(.55,1.05,1.15),.30+.35*dp);c*=mix(1.,.62,dp);c+=ca*vec3(.26,.32,.24)*(1.-dp)*(1.-f)*step(q.y,uwl-.1);c=mix(c,far_,f);
  float sx=vUv.x*aspect+(1.-vUv.y)*.35;float sh=vnoise(vec2(sx*7.+uwt*.12,uwt*.10))*vnoise(vec2(sx*15.-uwt*.09,3.));c+=vec3(.55,.72,.62)*sh*sh*smoothstep(.25,1.,vUv.y)*.75*(1.-dp*.6);c*=1.-nite*.62;}
 // in the rock: floor, walls and roof each have their own tone, joints run between the stones about a metre apart, and what is far away sinks into the dark
 if(cvw>.01&&dr<.99999){float z=lin(dr);vec4 q=ivp*vec4(vUv*2.-1.,dr*2.-1.,1.);q/=q.w;vec3 n=normalize(cross(dFdx(q.xyz),dFdy(q.xyz)));vec3 an=abs(n);float nr=smoothstep(1.,1.7,z),k=cvw*nr;vec3 p=q.xyz+.20*vec3(vnoise(q.yz*1.3),vnoise(q.xz*1.3+4.),vnoise(q.xy*1.3+9.));vec3 g=abs(fract(p)-.5),w=1.-smoothstep(.62,.88,an),e=smoothstep(.415,.49,g)*w;float ln=max(max(e.x,e.y),e.z);vec3 ce=floor(p+n*.0+.001);float h=hash(ce.xy*1.7+ce.z*3.1);c*=1.+k*(h-.5)*.26;c*=mix(1.,1.-ln*.34*exp2(-z*.09)*smoothstep(.30,.62,vnoise(q.xz*.7+q.y*.9)),k);c*=mix(1.,an.y>.6?1.13:an.x>an.z?1.:.84,k);float L2=dot(c,vec3(.3,.59,.11));c=mix(c,mix(vec3(L2),c,smoothstep(.0,.35,max(max(c.r,c.g),c.b)-min(min(c.r,c.g),c.b)-.12)*step(c.b,max(c.r,c.g)))*vec3(1.10,1.,.88),cvw*.80);float st_=smoothstep(.22,.45,max(max(c.r,c.g),c.b)-min(min(c.r,c.g),c.b));c*=mix(1.,mix(.60+1.10*exp2(-z*.10),1.25,st_),cvw);c+=c*vec3(.55,.36,.12)*exp2(-z*.28)*cvw*(1.-smoothstep(.35,.8,L2));c=mix(c,c/(1.+.35*L2),cvw);c=mix(c,vec3(.075,.08,.11),cvw*(1.-exp2(-z*.018))*(1.-st_*.7));}
 gl_FragColor=vec4(c,1.);}`});
  C.addPass(GP);// smooth the steps along edges, after the painting is done: on a phone that saves its battery the picture is small and every step shows
  {const AA=new THREE.ShaderPass({uniforms:{tDiffuse:{value:null},px:{value:new THREE.Vector2(1/400,1/800)}},vertexShader:"varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",fragmentShader:`uniform sampler2D tDiffuse;uniform vec2 px;varying vec2 vUv;float L(vec3 c){return dot(c,vec3(.3,.59,.11));}
void main(){vec3 m=texture2D(tDiffuse,vUv).rgb,a=texture2D(tDiffuse,vUv+vec2(-.5,-.5)*px).rgb,b=texture2D(tDiffuse,vUv+vec2(.5,-.5)*px).rgb,c=texture2D(tDiffuse,vUv+vec2(-.5,.5)*px).rgb,d=texture2D(tDiffuse,vUv+vec2(.5,.5)*px).rgb;float la=L(a),lb=L(b),lc=L(c),ld=L(d),lm=L(m),lo=min(lm,min(min(la,lb),min(lc,ld))),hi=max(lm,max(max(la,lb),max(lc,ld)));
if(hi-lo<max(.035,hi*.09)){gl_FragColor=vec4(m,1.);return;}vec2 g=vec2(-((la+lb)-(lc+ld)),(la+lc)-(lb+ld));float r=1./(min(abs(g.x),abs(g.y))+max((la+lb+lc+ld)*.03,.008));g=clamp(g*r,-6.,6.)*px;vec3 A=.5*(texture2D(tDiffuse,vUv-g*.1667).rgb+texture2D(tDiffuse,vUv+g*.1667).rgb),B=A*.5+.25*(texture2D(tDiffuse,vUv-g*.5).rgb+texture2D(tDiffuse,vUv+g*.5).rgb);float q=L(B);gl_FragColor=vec4(q<lo||q>hi?A:B,1.);}`});const ss=AA.setSize.bind(AA);AA.setSize=(w,h)=>{ss(w,h);AA.uniforms.px.value.set(1/w,1/h)};C.addPass(AA);window.__AA=AA}
  window.__GP=GP;window.__BL=BL;window.__BL0=BL.enabled;window.__lowq=()=>{BL.enabled=false;GP.uniforms.aoOn.value=.6};const sv=new THREE.Vector3(),cd=new THREE.Vector3(),sdir=new THREE.Vector3();
  comp={render(){GP.uniforms.t.value=performance.now()/1000%100;if(ILLU>1)GP.uniforms.mex.value=(typeof LUX!=='undefined'&&LUX.ex||1)*(typeof DG!=='undefined'&&DG.ex||1);R.toneMapping=THREE.NoToneMapping;GP.uniforms.tDepth.value=C.readBuffer.depthTexture;
    if(PRO){const u=GP.uniforms,sm=moonL.shadow.map;camera.updateMatrixWorld();u.ivp.value.multiplyMatrices(camera.matrixWorld,camera.projectionMatrixInverse);u.cam.value.copy(camera.position);u.shO.value=sm?1:0;if(sm){u.shT.value=sm.texture;u.shM.value=moonL.shadow.matrix}u.sd.value.copy(MDLU.s.value);u.sc.value.setRGB(MDLU.c.value.x,MDLU.c.value.y,MDLU.c.value.z);u.sk.value.setRGB(MDLU.k.value.x,MDLU.k.value.y,MDLU.k.value.z);u.gy.value=typeof LAND!=="undefined"&&LAND.on?(LAND.gy||0):0;const M=(typeof IN!=="undefined"&&IN.on)||u.nite.value>.3?.25:ERA.key==="athens"||ERA.key==="jerusalem"?.42:1;u.mist.value+=(M-u.mist.value)*.05}
    sdir.copy(moonPos).normalize();camera.getWorldDirection(cd);const facing=cd.dot(sdir);sv.copy(camera.position).addScaledVector(sdir,400).project(camera);
    GP.uniforms.sunUV.value.set(sv.x*0.5+0.5,sv.y*0.5+0.5);GP.uniforms.sunVis.value=Math.max(0,facing-0.2)/0.8*(sv.z<1?1:0);GP.uniforms.aspect.value=camera.aspect;C.render()},
    setSize(w,h){C.setSize(w,h)},setPixelRatio(p){C.setPixelRatio(p)}};
  if(!C.renderTarget2.depthTexture){C.renderTarget2.depthTexture=new THREE.DepthTexture(4,4);C.renderTarget2.depthTexture.type=THREE.UnsignedIntType}}}catch(e){console.warn("post",e)}

// ---- the painted sky: a real dome in the world (clouds stay put when you turn), blue in every direction, a small warm glow at the sun ----
// In the PC version the clouds are real ones: light walked through a volume beforehand (tools/clouds.c). R = sun, G = how solid, B = light from the sky.
const SKR={T:{value:null},on:{value:0},az:{value:0}},SKG=`uniform sampler2D skT;uniform float skO,skZ;
vec4 skrT(vec3 d,float lod){float u=atan(d.x,-d.z)*.15915494-skZ+.5,v=pow(clamp(asin(clamp(d.y,0.,1.))*.63661977,0.,1.),.74074);vec2 gx=vec2(dFdx(u),dFdx(v)),gy=vec2(dFdy(u),dFdy(v));gx.x-=floor(gx.x+.5);gy.x-=floor(gy.x+.5);return textureGrad(skT,vec2(fract(u),v),gx*lod,gy*lod);}
vec3 skrC(vec3 d,vec3 sd,vec3 ho,vec3 mi,vec3 to,float lod){vec3 L=vec3(.3,.59,.11);ho=mix(vec3(dot(ho,L)),ho,.80);mi=mix(vec3(dot(mi,L)),mi,.84)*.80;to=mix(vec3(dot(to,L)),to,.86)*.62;float y=max(d.y,0.);
 vec3 c=mix(ho,mi,pow(smoothstep(0.,.36,y),.62));c=mix(c,to,smoothstep(.18,1.,y));float g=max(dot(d,sd),0.);c+=vec3(1.,.80,.52)*(pow(g,9.)*.10+pow(g,70.)*.20+pow(g,900.)*1.4)*smoothstep(-.05,.06,sd.y);
 vec4 k=skrT(d,lod);vec3 su=mix(vec3(1.,.42,.16),vec3(1.,.955,.88),smoothstep(-.02,.40,sd.y))*clamp(dot(ho,L)*1.42,0.,1.12);vec3 cc=su*k.r*k.r*2.4*(.86+.5*pow(g,12.))+mix(mi,ho,.62)*k.b*.60;float hz=exp(-y*9.);cc=mix(cc,ho,hz*.72);return mix(c,cc,k.g);}
`;
if(PRO){const q=LITE?"m/sky_pc_s.webp":"m/sky_pc.webp";new THREE.TextureLoader().load(q,t=>{t.wrapS=THREE.RepeatWrapping;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.anisotropy=4;SKR.T.value=t;SKR.on.value=1})}
const PSKY=new THREE.Mesh(new THREE.SphereGeometry(640,40,20),new THREE.ShaderMaterial({side:THREE.BackSide,defines:PRO?{SKRX:1}:{},depthWrite:false,depthTest:true,fog:false,uniforms:{skT:SKR.T,skO:SKR.on,skZ:SKR.az,sd:{value:new THREE.Vector3(...LP.dir).normalize()},t:{value:0},mdl:{value:ILLU>1?1:0},top:{value:new THREE.Color().setRGB(...(ERA.skyTop||[.035,.21,.76]))},mid:{value:new THREE.Color().setRGB(...(ERA.skyMid||[.2,.5,.93]))},hor:{value:new THREE.Color().setRGB(...(ERA.skyHor||[.62,.8,.95]))}},
 vertexShader:"varying vec3 vP;void main(){vP=normalize(position);vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position=p.xyww;}",
 fragmentShader:(PRO?SKG:'uniform float skO;')+`uniform vec3 sd,top,mid,hor;uniform float t,mdl;varying vec3 vP;float h2(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float vp(vec2 p,float w){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float a=floor(mod(i.x+.5,w)),b=floor(mod(i.x+1.5,w));return mix(mix(h2(vec2(a,i.y)),h2(vec2(b,i.y)),f.x),mix(h2(vec2(a,i.y+1.)),h2(vec2(b,i.y+1.)),f.x),f.y);}
// wraps round the horizon: w cells make one full turn
float fb(vec2 p,float w){return vp(p,w)*.5+vp(p*2.+vec2(0.,7.),w*2.)*.27+vp(p*4.+vec2(0.,3.),w*4.)*.14+vp(p*8.+vec2(0.,5.),w*8.)*.09;}
#define TU .15915494
void main(){vec3 d=normalize(vP);if(skO>.5){
#ifdef SKRX
 gl_FragColor=vec4(min(skrC(d,sd,hor,mid,top,1.),vec3(mdl>.5?4.:1.25)),1.);
 #include <tonemapping_fragment>
 #include <encodings_fragment>
 return;
#endif
}float y=max(d.y,0.);vec3 c=mix(hor,mid,smoothstep(0.,.17,y));c=mix(c,top,smoothstep(.12,.75,y));
 // broad washes in the blue, like water left on paper
 float az=atan(d.x,d.z)*TU;c*=.93+.14*fb(vec2(az*22.,y*8.+2.),22.);
 // big heaped clouds low in the sky, thin ones above; flat bases, lit tops
 float a=az+t*.0006;float cl=fb(vec2(a*26.,y*9.5),26.)+.10*vp(vec2(a*104.,y*34.),104.);float band=smoothstep(.04,.13,y)*(1.-smoothstep(.34,.62,y));float m=smoothstep(.57,.63,cl)*band;
 float sh=fb(vec2(a*26.,y*9.5-.42),26.);vec3 cc=mix(vec3(.98,.97,.93),vec3(.68,.76,.90),smoothstep(.02,.26,sh-cl+.16));c=mix(c,cc*.97,m*.96);
 vec2 hp=d.xz/(y+.35)*vec2(3.2,5.6)+vec2(200.+t*.006,200.);float th=smoothstep(.56,.76,fb(hp,8192.))*smoothstep(.35,.6,y)*.42;c=mix(c,vec3(.9,.95,1.),th);
 float g=max(dot(d,sd),0.);c+=vec3(1.,.78,.42)*(pow(g,22.)*.16+pow(g,260.)*.55);

 gl_FragColor=vec4(min(c,vec3(mdl>.5?4.:1.25)),1.);
 #include <tonemapping_fragment>
 #include <encodings_fragment>
}`}));PSKY.frustumCulled=false;PSKY.renderOrder=-10;PSKY.raycast=()=>{};PSKY.onBeforeRender=()=>{PSKY.material.uniforms.t.value=performance.now()/1000};scene.add(PSKY);
function pskyTick(){if(PRO){const d=PSKY.material.uniforms.sd.value;SKR.az.value=Math.atan2(d.x,-d.z)*.15915494+performance.now()*1.1e-7}PSKY.visible=!!ILLU;PSKY.position.copy(camera.position);if(typeof SKY!=="undefined"&&SKY)SKY.visible=!ILLU}
