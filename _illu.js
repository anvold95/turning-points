// ---- ILLUSTRATED LOOK: every lit material is drawn like a coloured-pencil / gouache illustration ----
// Not a filter over a finished image: each surface is shaded by its own flat colour (the texture's average, so photos become
// colour fields), the light is reduced to soft value steps, and shadow is drawn as pencil hatching that runs across the
// surface in world space (triplanar), getting denser where it is darker. Lit areas get faint paper-white strokes.
// One uniform switches it on and off without recompiling (ILLUU.value 0/1).
var ILLUU={value:ILLU};
var MDLU={s:{value:new THREE.Vector3(0,1,0)},c:{value:new THREE.Vector3(3,2.6,2)},k:{value:new THREE.Vector3(.6,.75,1)}};
const ILLK={cobble:1,paving:2,roof:3,slate:4,brick:5,ashlar:6,plaster:7},ILLN={tiles:3,roof_tile:3,tiles_grey:4,slate:4,brick_red:5,brick_dark:5,brick_buff:5,brick:5,stone:6,stone_light:6,limestone:6,limestone_ny:6,marble_ny:6,ashlar_a:6,ashlar_b:6,plaster:7,paving:2},illuKind=m=>m.userData.noPhoto?0:ILLN[m.name]||m.map&&m.map.isPhoto&&ILLK[m.map.kind]||0;
// ---- what people are made of: skin that light goes into, woven cloth, hair, wet eyes with depth. Shape and face are left as they are ----
function chrUni(m,sh){const n=m.userData.fig,e=EYT[n];let U=m.userData.figU;if(!U){U=m.userData.figU={eyA:{value:new THREE.Vector4(.7,0,.7,0)},eyE:{value:[new THREE.Vector4(0,-9,0,.01),new THREE.Vector4(0,-9,0,.01)]},eyC:{value:new THREE.Vector3()},fcA:{value:new THREE.Vector4()},fcB:{value:new THREE.Vector4()},fcM:{value:new THREE.Vector4(1.2,.8,.5,.35)}};if(EYM[n])U.fcM.value.fromArray(EYM[n]);
  if(e){U.eyA.value.fromArray(e[1]);U.eyE.value[0].fromArray(e[2]);U.eyE.value[1].fromArray(e[2],4);let c=EYL[e[0]];const d=m.userData.dy&&m.userData.dy.dyK&&m.userData.dy.dyK.value;if(d&&/^cit_/.test(n)){const h=Math.abs(Math.sin(d.x*91.7+d.y*37.3+d.z*53.9))*43758.5%1,L=d.x<.38&&h>.55?[EYL.BL,EYL.GR,EYL.GY]:[EYL.DB,EYL.BR,EYL.BR,EYL.AM];c=L[Math.floor(h*97)%L.length]}U.eyC.value.fromArray(c)}}
  Object.assign(sh.uniforms,U)}
const CHRGL=`#define CHR
varying vec3 vEP;varying vec3 vEN;uniform vec4 eyE[2];uniform vec3 eyC;uniform vec4 fcA,fcB,fcM;/* fcA: lids, inner brow, outer brow, smile; fcB: mouth open, gaze x, gaze y, squint; fcM: how far down the mouth is, skin */
float cn3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec4 a=vec4(0.,1.,57.,58.)+dot(i,vec3(1.,57.,113.));vec4 b=fract(sin(a)*43758.5453),c=fract(sin(a+113.)*43758.5453);vec4 d=mix(b,c,f.z);return mix(mix(d.x,d.y,f.x),mix(d.z,d.w,f.x),f.y);}
float cGG(vec3 n,vec3 v,vec3 l,float ro,float f0){vec3 h=normalize(v+l);float a=ro*ro,a2=a*a,nh=max(dot(n,h),0.),nv=max(dot(n,v),.06),nl=max(dot(n,l),0.),d=nh*nh*(a2-1.)+1.,k=a*.5;return nl*a2/(3.14159*d*d)/(4.*(nv*(1.-k)+k)*(nl*(1.-k)+k))*(f0+(1.-f0)*pow(1.-clamp(dot(v,h),0.,1.),5.));}
`;
const CHRA=`   float cSk,cHa=0.,cIr=0.,cSc=0.,cFd=1.-smoothstep(.0010,.0030,length(fwidth(vEP)));vec3 cNe=N;
   {vec3 c=pow(a,vec3(.4545));float mx=max(c.r,max(c.g,c.b)),mn=min(c.r,min(c.g,c.b)),d=mx-mn+1e-4,hu=c.r>=mx?60.*(c.g-c.b)/d:90.,sa=d/(mx+1e-4);
    cSk=smoothstep(1.,6.,hu)*(1.-smoothstep(33.,38.,hu))*smoothstep(.13,.20,sa)*(1.-smoothstep(.58,.68,sa))*smoothstep(.42,.54,mx);
    // round the eyes it is a face, however dark or red it is painted
    {vec3 fc=vec3((eyE[0].xy+eyE[1].xy)*.5-vec2(0.,.05),0.);float nr=(1.-smoothstep(.15,.26,length((vEP.xy-fc.xy)*vec2(.95,1.))))*step(0.,vEN.z);cSk=max(cSk,nr*smoothstep(-8.,2.,hu)*(1.-smoothstep(36.,42.,hu))*smoothstep(.13,.20,sa)*smoothstep(.27,.38,mx));}
#ifdef DYS
    cSk=max(dySk,cSk*.0);cHa=dyHa;
#endif
    cHa=max(cHa,(1.-smoothstep(.16,.26,mx))*(1.-smoothstep(.0,.06,c.b-c.r)));
    // slopes are measured out here, before the loop: inside it a real graphics card may answer anything at all, and the eyes went black
    vec3 dx=dFdx(vIW),dy=dFdy(vIW),a0_=a;vec2 ex_=dFdx(vEP.xy),ey_=dFdy(vEP.xy);vec3 r1=cross(dy,N),r2=cross(N,dx);float dt=dot(dx,r1)<0.?-1.:1.;vec3 Tx=(r1*ex_.x+r2*ey_.x)*dt,Ty=(r1*ex_.y+r2*ey_.y)*dt;{float l1=length(Tx),l2=length(Ty);vec3 up_=abs(N.y)<.95?vec3(0.,1.,0.):vec3(0.,0.,1.);Tx=l1>1e-14?Tx/l1:normalize(cross(up_,N));Ty=l2>1e-14?Ty/l2:cross(N,Tx);}
    for(int i=0;i<2;i++){vec2 q=(vEP.xy-eyE[i].xy)/eyE[i].w;float r=length(q);if(r>2.3||vEN.z<0.)continue;
     float w=(1.-cSk)*smoothstep(.55,.72,mn)*(1.-smoothstep(.12,.22,sa));
     // the white is a ball, not paper: a little blood in the corners, dimmer under the lid and towards the sides
     float ins=1.-smoothstep(.94,1.02,r);float sc=max(w,ins*(1.-cSk));if(sc<.01)continue;
     vec3 wh=mix(vec3(.62,.585,.55),vec3(.56,.40,.36),smoothstep(1.15,2.0,abs(q.x))*.75);wh*=(1.-.45*smoothstep(.35,1.25,q.y))*(1.-.22*smoothstep(1.,2.,r));
     wh*=1.-.05*cn3(vec3(q*5.,2.));
     vec2 qg=q-fcB.yz*vec2(.44,.30);float rg_=length(qg);ins=1.-smoothstep(.94,1.02,rg_);vec2 vd=vec2(dot(V,Tx),dot(V,Ty)),q2=qg-vd*.20*(1.-min(rg_*rg_,1.));float r2_=length(q2);vec2 an2=q2/max(r2_,1e-3);
     float fb=cn3(vec3(an2*9.,r2_*1.6))*.55+cn3(vec3(an2*21.,r2_*2.6+4.))*.45,co=.47+.05*(cn3(vec3(an2*5.,9.))-.5);
     vec3 ir=eyC*(.45+1.25*fb*fb*1.5);ir=mix(ir,eyC*vec3(1.7,1.25,.75)*(.6+.8*fb),(1.-smoothstep(co,co+.20,r2_))*.5);
     ir*=1.+.55*smoothstep(-.1,1.,dot(q2,-vec2(dot(mdS,Tx),dot(mdS,Ty)))+.1);ir*=1.-.70*smoothstep(.72,1.,r2_);ir=mix(vec3(.006),ir,smoothstep(.42,.48,r2_));ir*=1.-.48*smoothstep(.15,.95,q.y);
     a=mix(a,mix(wh,ir,ins),sc);
     // lids: the upper one comes down in a curve with its lashes, the lower one comes up a little to meet it
     float bl=clamp(fcA.x+fcB.w*.30,0.,1.),lu=mix(1.55,-.80,bl)-.16*q.x*q.x,ll=mix(-1.9,-.98,clamp(fcA.x*.9+fcB.w*.55,0.,1.))+.10*q.x*q.x,ld=bl<.01?0.:max(smoothstep(lu-.07,lu+.07,q.y),1.-smoothstep(ll-.07,ll+.07,q.y))*sc;
     #if defined(DYS) && !defined(USE_INSTANCING)
     vec3 lc=pow(dySkin(dyK.x),vec3(2.2));
     #else
     vec3 lc=fcM.yzw;
     #endif
     lc*=.86-.10*smoothstep(lu+.5,lu,q.y);float la=exp(-(q.y-lu)*(q.y-lu)/.012)*smoothstep(.02,.12,bl)*sc;a=mix(a,lc,ld);a=mix(a,vec3(.035,.022,.018),la*.85);
     cSc=max(cSc,sc*(1.-ld));cIr=max(cIr,ins*(1.-cSk)*(1.-ld));cNe=normalize(N+(Tx*q.x+Ty*q.y)*mix(.16,.42,ins*(1.-ld)));cSk=max(cSk*(1.-sc),ld);cHa*=1.-sc;}
    // an open mouth: dark, the upper teeth, the tongue
    if(fcB.x>.03&&vEN.z>0.){vec2 M_=(eyE[0].xy+eyE[1].xy)*.5,x_=eyE[1].xy-eyE[0].xy;float D_=length(x_)*.5;x_/=max(D_*2.,1e-4);vec2 q=vec2(dot(vEP.xy-M_,x_),dot(vEP.xy-M_,vec2(-x_.y,x_.x)))/max(D_,1e-4);float o=fcB.x,h=.05+.15*o,w=.30+.06*fcA.w-.07*o,y=q.y+fcM.x+h*.22-.10*fcA.w*q.x*q.x/(w*w);float e=q.x*q.x/(w*w)+y*y/(h*h),k=1.-smoothstep(.82,1.12,e);
     if(k>.0){vec3 c=vec3(.055,.014,.013);c=mix(c,vec3(.52,.49,.43),smoothstep(h*.30,h*.48,y)*smoothstep(.15,.4,o));c=mix(c,vec3(.30,.075,.068),(1.-smoothstep(-h*.55,-h*.25,y))*.9);a=mix(a,c,k);a=mix(a,vec3(.30,.10,.085),(smoothstep(.72,1.,e)-smoothstep(1.05,1.45,e))*.0);cSk*=1.-k*.6;cHa*=1.-k;}}
    if(!(dot(a,vec3(1.))<1e3&&dot(cNe,cNe)<4.)){a=a0_;cNe=N;cSc=cIr=0.;}
    cHa*=1.-cSk;}
   float cCl=(1.-cSk)*(1.-cHa)*(1.-cSc);
   {float u=(vEP.x+vEP.z*.8)*900.,v=(vEP.y+vEP.z*.25)*900.,wv=sin(u)*sin(v);
    vec3 h=vec3(cn3(vEP*330.)*.00050*cFd+cn3(vEP*95.)*.0006,wv*.00042*cFd+cn3(vEP*vec3(34.,46.,34.))*.0050+cn3(vEP*110.)*.0009,cn3(vEP*vec3(210.,46.,210.))*.0016),mk=vec3(cSk,cCl,cHa);
    vec3 dx=dFdx(vEP),wx=dFdx(vIW),wy=dFdy(vIW);h*=length(wx)/max(length(dx),1e-6);vec3 r1=cross(wy,N),r2=cross(N,wx);float dt=dot(wx,r1);vec3 gr=sign(dt)*(dot(dFdx(h),mk)*r1+dot(dFdy(h),mk)*r2),n9=abs(dt)*N-gr*.9;float l9=length(n9);if(l9>1e-16&&l9<1e9)N=n9/l9;if(cSc>.01)N=normalize(mix(N,cNe,cSc));
    // blood lies nearer in some places; no skin is one colour
    float mo=cn3(vEP*26.)*.6+cn3(vEP*70.)*.4;a=mix(a,a*mix(vec3(1.10,.93,.88),vec3(.90,.98,1.0),mo)*.90,cSk);{float lk=dot(a,vec3(.3,.59,.11));a=mix(a,mix(vec3(lk),a,.80),cSk);}
    a*=1.+cCl*(wv*.14*cFd+(cn3(vEP*13.)-.5)*.16);a*=1.+cHa*(cn3(vEP*vec3(150.,26.,150.))-.5)*.7;}
`;
const CHRL=`   {float nv=clamp(dot(N,V),0.,1.),nL=dot(N,mdS),am1=dot(am,vec3(.33));vec3 Ls=mdC*sh;
    vec3 sky=mix(mdK*.25,mdK*1.25,smoothstep(-.25,.6,reflect(-V,N).y))*clamp(am1*1.6,.1,1.);
    // cloth takes the light straight, skin lets it in: soft across the edge of the shadow, and red there
    vec3 Lc=mdC*1.06*max(nL*.94+.06,0.)*sh+am,Lk=mdC*1.02*vec3(smoothstep(-.30,1.0,nL),smoothstep(-.13,1.0,nL),smoothstep(-.07,1.0,nL))*mix(.10,1.,sh)+(am*1.35+mdC*.035)*vec3(1.05,.98,.96);
    L=Lc*cCl+Lk*cSk+Lc*cHa+(Lc*.55+Lk*.45)*cSc;
    vec3 s1=Ls*(cGG(N,V,mdS,.58,.028)*.75+cGG(N,V,mdS,.34,.028)*.25)*1.1+sky*(.022+.16*pow(1.-nv,4.));
    vec3 s2=Ls*a*pow(1.-nv,3.)*max(nL+.25,0.)*.35+sky*(a*.5+.03)*pow(1.-nv,2.5)*.55;
    vec3 s3=Ls*cGG(N,V,mdS,.46,.045)*.8+sky*(.025+.08*pow(1.-nv,4.));
    vec3 Rw=reflect(-V,N),wd=normalize(V+vec3(0.,.40,0.)+cross(vec3(0.,1.,0.),V)*.26);float wi=smoothstep(.972,.984,dot(Rw,wd))*cIr;
    vec3 s4=Ls*min(cGG(N,V,mdS,.13,.035),3.)*.9+sky*(.03+.5*pow(1.-nv,5.))+mdK*wi*1.1*clamp(am1*2.2,.35,1.);
    sp=s1*cSk+s2*cCl+s3*cHa+s4*cSc;}
`;
function illuPatch(m){if(m&&m.userData.illu&&m.userData.illuOwn!==m.uuid){m.userData.figU=null;m.userData.illu=false;m.userData.illuAvg=null;m.userData.illuMap=undefined}if(!m||m.userData.illu||!(m.isMeshStandardMaterial||m.isMeshPhysicalMaterial))return;m.userData.illu=true;m.userData.illuOwn=m.uuid;
  const prev=m.onBeforeCompile&&m.onBeforeCompile.il?m.onBeforeCompile.il[0]:m.onBeforeCompile,pk=m.customProgramCacheKey&&m.customProgramCacheKey.il?m.customProgramCacheKey.il[0]:m.customProgramCacheKey;
  m.userData.illuK={value:illuKind(m)};m.userData.illuAvg=m.userData.illuAvg||{value:new THREE.Vector3(-1,0,0)};m.onBeforeCompile=(sh,r)=>{if(prev)prev.call(m,sh,r);sh.uniforms.illuU=ILLUU;if(PRO&&!LITE)Object.assign(sh.uniforms,FSH.u);sh.uniforms.mdS=MDLU.s;sh.uniforms.mdC=MDLU.c;sh.uniforms.mdK=MDLU.k;if(ILLU>1){sh.uniforms.giT=LUXU.t;sh.uniforms.giO=LUXU.o;sh.uniforms.giN=LUXU.n;sh.uniforms.giC=LUXU.c;sh.uniforms.giW=LUXU.w;sh.uniforms.giA=LUXU.a}sh.uniforms.burnC=BURNU.c;sh.uniforms.burnK=BURNU.k;sh.uniforms.burnN=BURNU.n;sh.uniforms.illuCh={value:m.userData.dy||m.userData.cp?1:0};sh.uniforms.illuAvg=m.userData.illuAvg;if(m.userData.fig)chrUni(m,sh);sh.uniforms.illuK=m.userData.illuK=m.userData.illuK||{value:0};
    if(sh.fragmentShader.indexOf("uniform float illuU")>=0)return;
    const CH=m.userData.fig;sh.vertexShader=(CH?"#define CHR\nvarying vec3 vEP;varying vec3 vEN;uniform vec4 eyA,eyE[2],fcA,fcB,fcM;\n":"")+"varying vec3 vIW;varying vec3 vIN;\n"+sh.vertexShader.replace("#include <begin_vertex>",CH?`#include <begin_vertex>
{// the face moves: brows, cheeks, the corners of the mouth, the jaw. Everything is measured from the eyes, so it fits every face
 vec3 p_=position*eyA.x+eyA.yzw;vec2 M_=(eyE[0].xy+eyE[1].xy)*.5,x_=eyE[1].xy-eyE[0].xy;float D_=length(x_)*.5;if(D_>.02&&D_<.4){x_/=D_*2.;vec2 y_=vec2(-x_.y,x_.x),q=vec2(dot(p_.xy-M_,x_),dot(p_.xy-M_,y_))/D_;
  if(abs(q.x)<2.2&&q.y>-3.2&&q.y<1.8&&normal.z>0.){float f_=smoothstep(.05,.35,normal.z),a_=abs(q.x),s_=sign(q.x),m_=fcM.x;vec3 v_=vec3(0.);
   float b=smoothstep(.34,.70,q.y)*(1.-smoothstep(1.25,1.8,q.y)),i=exp(-(a_-.55)*(a_-.55)/.14),o=exp(-(a_-1.35)*(a_-1.35)/.18);v_.y+=b*(i*fcA.y+o*fcA.z)*.20;v_.x-=s_*b*i*max(0.,-fcA.y)*.09;
   float c=exp(-(a_-.46)*(a_-.46)/.055-(q.y+m_)*(q.y+m_)/.045);v_.y+=fcA.w*.13*c;v_.x+=s_*fcA.w*.055*c;
   float k=exp(-(a_-.90)*(a_-.90)/.12-(q.y+.66)*(q.y+.66)/.055)*max(0.,max(fcA.w,fcB.w*.6));v_.y+=.075*k;v_.z+=.05*k;
   float j=smoothstep(-m_+.03,-m_-.30,q.y)*(1.-smoothstep(.85,1.55,a_))*(1.-smoothstep(-m_-1.0,-m_-1.7,q.y));v_.y-=fcB.x*.24*j;
   transformed+=(vec3(x_,0.)*v_.x+vec3(y_,0.)*v_.y+vec3(0.,0.,v_.z))*D_/eyA.x*f_;}}}`:"#include <begin_vertex>").replace("#include <project_vertex>",`#include <project_vertex>
 {vec4 iw=vec4(transformed,1.);
 #ifdef USE_INSTANCING
 iw=instanceMatrix*iw;
 #endif
 vIW=(modelMatrix*iw).xyz;vIN=normalize(mat3(modelMatrix)*objectNormal);
 #ifdef CHR
 vEP=position*eyA.x+eyA.yzw;vEN=normal;
 #endif
}`);
    const LB=THREE.ShaderChunk.lights_fragment_begin,LS="directLight.color *= all( bvec2( directLight.visible, receiveShadow ) ) ? getShadow( directionalShadowMap[ i ]";sh.fragmentShader=sh.fragmentShader.replace("#include <lights_fragment_begin>",LB.replace(LS,(PRO&&!LITE?LS.replace("? getShadow(","? farSh(vIW,vIN)*getShadow("):LS).replace("*= all","*= illuSh = all")).replace("directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectional","directionalLightShadow.shadowBias-illuCh*.0062, directionalLightShadow.shadowRadius, vDirectional"));
    sh.fragmentShader=(CH?CHRGL:"")+(ILLU>1?LUXGL:"vec4 giAt(vec3 p,vec3 n,vec3 fb){return vec4(0.);}\n")+(PRO&&!LITE?FSHG:"")+"float illuSh=1.;uniform vec4 burnC[6];uniform vec2 burnK[6];uniform int burnN;uniform float illuU,illuCh,illuK;uniform vec3 mdS,mdC,mdK;uniform vec3 illuAvg;varying vec3 vIW;varying vec3 vIN;\nfloat ih(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}\nfloat inz(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(ih(i),ih(i+vec2(1,0)),f.x),mix(ih(i+vec2(0,1)),ih(i+vec2(1,1)),f.x),f.y);}\n"
      +"vec3 dab(vec2 p,float s,float asp,float base,float spread){vec2 g=p/s,i0=floor(g-.5);vec3 R=vec3(.5,0.,.5);float best=-1.;for(int i=0;i<2;i++)for(int j=0;j<2;j++){vec2 c=i0+vec2(float(i),float(j));float h1=ih(c),h2=ih(c+17.3),h3=ih(c+41.7);vec2 q=g-c-.5-(vec2(h1,h2)-.5)*.42;float a=base+(h3-.5)*spread,ca=cos(a),sa=sin(a);q=vec2(ca*q.x+sa*q.y,(-sa*q.x+ca*q.y)/asp)/.72;float e=inz(vec2(q.x*2.2,q.y*7.)+c*7.)-.5;float m=1.-smoothstep(.62,.98,q.x*q.x*q.x*q.x+q.y*q.y+e*.7);if(m>.02&&h2>best){R=mix(R,vec3(h1,m*(.82+.36*e),h3),m);best=h2;}}return R;}\n"
      // how a thing is put together: stones side by side, courses of brick, rows of tile. c the size of one, o how far every other row is moved, j how unlike each other they are, r how round
      +`vec4 bond(vec2 p,vec2 c,float o,float j,float r,float gap,out vec2 g){float ro=floor(p.y/c.y),h0=ih(vec2(ro,3.7));p.x+=c.x*(mod(ro,2.)*o+j*h0);float cx=p.x/c.x,co=floor(cx);float w0=(ih(vec2(co,ro))-.5)*j*.6,w1=(ih(vec2(co+1.,ro))-.5)*j*.6;float f=fract(cx);if(f<w0){co-=1.;f+=1.;w1=w0;w0=(ih(vec2(co,ro))-.5)*j*.6;}else if(f>1.+w1){co+=1.;f-=1.;w0=w1;w1=(ih(vec2(co+1.,ro))-.5)*j*.6;}
 float dl=(f-w0)*c.x,dr=(1.+w1-f)*c.x,ly=fract(p.y/c.y)*c.y,db=ly,dt=c.y-ly;vec2 s=vec2(dl<dr?1.:-1.,db<dt?1.:-1.),d=vec2(min(dl,dr),min(db,dt))-gap*.5,q=max(r-d,0.);float l=length(q);g=-s*q/max(l,1e-4)*smoothstep(0.,1.,l/r);return vec4(r-l,ih(vec2(co,ro)+11.3),ly/c.y,ih(vec2(co,ro)+71.9));}
`
      +sh.fragmentShader.replace("#include <map_fragment>",`#ifdef USE_MAP
 vec4 sampledDiffuseColor=texture2D(map,vUv);if(illuU>1.5)sampledDiffuseColor.rgb=texture2D(map,vUv,illuCh>.5?0.:illuAvg.y).rgb;else if(illuU>0.5)sampledDiffuseColor.rgb=texture2D(map,vUv,illuAvg.y).rgb;diffuseColor*=sampledDiffuseColor;
#endif`).replace("#include <normal_fragment_maps>","if(illuU<0.5){\n#include <normal_fragment_maps>\n}").replace("#include <output_fragment>",`if(illuU>1.5){
   // painted stuff in real light. The colour is laid on by hand, in dabs that have their own hue and lie a little thicker than the wall;
   // sun, sky and what the ground sends back up are worked out as they are in the world
   vec3 a=clamp(diffuseColor.rgb,vec3(.012),vec3(.88)),N=inverseTransformDirection(normal,viewMatrix),V=normalize(cameraPosition-vIW);float ga=dot(a,vec3(.3,.59,.11));if(illuAvg.z>.5)N=normalize(mix(N,vec3(0.,1.,0.),.88));
   if(illuCh<.5){float up1=smoothstep(.6,.9,abs(vIN.y))*step(2.,illuAvg.y)*(1.-illuAvg.z),tg=mix(ga,.13+ga*.92,up1*(1.-smoothstep(.1,.42,ga)));a*=tg/max(ga,.02);
    float gg=dot(a,vec3(.3,.59,.11)),gk=clamp((a.g-max(a.r,a.b))/max(a.g,.02)*3.2,0.,1.);if(illuAvg.z>.5)gk=max(gk,.8);a=mix(a,mix(vec3(.038,.120,.028),vec3(.235,.385,.078),smoothstep(.03,.50,gg)),gk*.85);}
   vec3 an=abs(vIN);bool up=an.y>max(an.x,an.z);vec2 p=up?vIW.xz:(an.x>an.z?vIW.zy:vIW.xy);float dv=length(vViewPosition),px=length(fwidth(p));
   vec3 b1=up?dab(p,1.55,.44,.35,2.0):dab(p,.92,.40,.10,.75),b2=up?dab(p+7.7,.86,.46,1.1,2.6):dab(p+7.7,.52,.44,-.12,1.3);
   float fade=(1.-smoothstep(18.,52.,dv))*(1.-smoothstep(.06,.22,px))*mix(.6,1.,smoothstep(1.5,6.,dv));if(illuCh>.5)fade=0.;`+(PRO?'fade=0.;':'')+`
   {float mot=inz(p*.32+inz(p*1.1)*.8)-.5;a*=1.+mot*`+(PRO?'.10':'.24')+`;a+=ga*vec3(.07,0.,-.08)*mot*`+(PRO?'.2':'1.')+`;if(`+(PRO?'false&&':'')+`up&&illuAvg.z<.5){float g1=inz(p*.055),g2=inz(p*.11+40.);a*=mix(vec3(1.),mix(vec3(1.13,.98,.86),vec3(1.04,.93,.98),smoothstep(.35,.65,g2)),smoothstep(.3,.7,g1)*.75);a*=1.+.16*(g2-.5);}
    float sat=max(a.r,max(a.g,a.b))-min(a.r,min(a.g,a.b)),hu=.62+.38*smoothstep(.04,.25,sat);
    vec3 t1=b1.z<.34?vec3(1.19,1.03,.76):(b1.z<.67?vec3(.86,.98,1.15):vec3(1.12,.93,1.0)),t2=b2.z<.4?vec3(1.15,1.06,.84):(b2.z<.75?vec3(.87,1.0,1.12):vec3(1.15,.92,.92));
    float hs=mix(.48,.88,illuSh);t1=mix(vec3(1.),t1,hs);t2=mix(vec3(1.),t2,hs);
    a*=mix(vec3(1.),t1*(.74+.52*b1.x),b1.y*fade*hu);a*=mix(vec3(1.),t2*(.78+.44*b2.x),b2.y*fade*hu*.9);a*=.97+.06*inz(p*2.);
    // rain and hands and feet: a wall is darker and dirtier where it meets the ground, and streaked under what sticks out
    if(!up&&illuCh<.5&&`+(window.__land?"false":"true")+`){float gy=smoothstep(-.05,1.7+.9*inz(p*vec2(1.3,.2)),vIW.y);a*=mix(vec3(.66,.62,.60),vec3(1.),gy);a*=1.-.13*smoothstep(.45,.8,inz(vec2(p.x*5.,vIW.y*.35+7.)))*(1.-smoothstep(.02,.08,px));}}
#ifdef USE_MAP
   // people are painted too: touches of the brush that follow the cloth and the hair, and no varnish
   if(illuCh>.5){vec2 c_=vUv*34.;vec3 h1=dab(c_,1.,.36,.5,2.4),h2_=dab(c_*2.1+5.,1.,.30,1.2,2.8);float cf=`+(PRO?'0.':'1.-smoothstep(.10,.45,length(fwidth(c_)))')+`;float sk=smoothstep(.10,.22,a.r-a.b)*smoothstep(.16,.34,a.r);float am_=mix(1.,.30,sk)*cf;a*=mix(1.,.76+.48*h1.x,h1.y*am_);a*=mix(1.,.82+.36*h2_.x,h2_.y*am_);a*=mix(vec3(1.),h1.z<.5?vec3(1.07,1.,.90):vec3(.93,.98,1.10),h1.y*am_);}
#endif
#ifdef CHR
`+CHRA+`
#endif
   // what it is built of
   if(illuK>.5&&illuCh<.5){vec3 M=normalize(vIN);float ay=abs(M.y);bool fl=ay>.93;vec3 U=fl?vec3(1.,0.,0.):normalize(vec3(M.z,0.,-M.x)),B=fl?vec3(0.,0.,1.):normalize(cross(M,U));vec2 q=vec2(dot(vIW,U),dot(vIW,B));float pa=length(dFdx(q)),pb=length(dFdy(q)),pq=max(min(pa,pb),max(pa,pb)*(fl?.42:1.)),tw=length(fwidth(U)),K=illuK;vec2 gr=vec2(0.);float gp=0.,id=.5,vr=.2,sz=.2;vec3 gc=a*.38;vec4 b;float ok=1.;
    q+=(vec2(inz(q*2.3),inz(q*2.3+9.))-.5)*(K<2.5?.06:.016);
    if(K<1.5){if(!fl&&ay<.5)ok=0.;q+=(vec2(inz(q*.7+3.),inz(q*.7))-.5)*.25;b=bond(q,vec2(.215,.175),.5,.42,.062,.014,gr);gp=1.-smoothstep(-.004-pq*.2,.018+pq*.8,b.x);gr*=.95;id=b.y;vr=.42;sz=.17;gc=a*vec3(.34,.33,.30);gc=mix(gc,vec3(.05,.085,.025),smoothstep(.55,.75,inz(q*.45))*.6);}
    else if(K<2.5){if(!fl)ok=0.;b=bond(q,vec2(1.05,.72),.5,.5,.045,.022,gr);gp=1.-smoothstep(-.004-pq*.2,.014+pq*.8,b.x);gr*=.45;id=b.y;vr=.22;sz=.45;gc=a*.45;}
    else if(K<3.5){if(ay>.985||ay<.2)ok=0.;float c=.23,ro=floor(q.y/.36),x=fract(q.x/c)-.5,y=fract(q.y/.36);gr=vec2(sin(x*6.283)*.95,0.);float lip=1.-smoothstep(.0,.11,y);gp=max(smoothstep(.36,.5,abs(x))*.75,lip*.62*smoothstep(.0,.02,y+.02));gr.y=-.28+.5*(1.-smoothstep(.0,.05,1.-y));id=ih(vec2(floor(q.x/c),ro));vr=.46;sz=.13;gc=a*vec3(.40,.30,.30);}
    else if(K<4.5){if(ay>.985||ay<.2)ok=0.;b=bond(q,vec2(.24,.17),.5,.10,.012,.010,gr);float lip=1.-smoothstep(.0,.16,b.z);gp=max(1.-smoothstep(-.004-pq*.2,.006+pq*.8,b.x),lip*.7);gr=vec2(gr.x*.4,-.16);id=b.y;vr=.34;sz=.13;gc=a*.42;}
    else if(K<5.5){if(ay>.7)ok=0.;b=bond(q,vec2(.27,.088),.5,.06,.012,.013,gr);gp=1.-smoothstep(-.003-pq*.2,.006+pq*.8,b.x);gr*=.5;id=b.y;vr=.40;sz=.075;gc=mix(a*1.25,vec3(.46,.40,.32),.55)*.8;}
    else if(K<6.5){if(ay>.7)ok=0.;b=bond(q,vec2(.92,.40),.5,.34,.030,.012,gr);gp=1.-smoothstep(-.002-pq*.2,.010+pq*.8,b.x);gr*=.55;id=b.y;vr=.17;sz=.25;gc=a*.52;}
    else{// plaster: hairline cracks, and low down it has come off and shows the brick
     if(ay>.6)ok=0.;vec2 qw=q*.5+31.+(vec2(inz(q*1.7+4.),inz(q*1.7+17.))-.5)*1.1;float w=inz(qw)*.86+.42*inz(q*2.6)+.16*inz(q*7.)-smoothstep(.2,2.6,vIW.y)*.46,o=smoothstep(1.03,1.045,w);sz=.075;vr=0.;if(o>.01){b=bond(q,vec2(.27,.088),.5,.06,.012,.013,gr);float m=1.-smoothstep(-.003-pq*.2,.006+pq*.8,b.x);vec3 br=mix(vec3(.36,.135,.075)*(.7+.6*b.y),vec3(.42,.37,.30),m);float fa=(1.-smoothstep(.18,.45,pq/.08));a=mix(a,mix(vec3(.36,.18,.12),br,fa),o*ok*.92);gr*=.5*o;gp=0.;}
      float rim=smoothstep(1.0,1.03,w)*(1.-o);a*=1.+.16*rim*ok;float cr=abs(inz(q*1.4+5.)+.4*inz(q*5.)-.70);a*=1.-.30*ok*(1.-smoothstep(.0,.012+pq*.6,cr))*step(.62,inz(q*.4+9.))*(1.-smoothstep(.004,.02,pq));a*=1.-.20*ok*(1.-smoothstep(.0,.9+.5*inz(q*1.3),vIW.y))*step(-.2,vIW.y);}
    gp*=1.-smoothstep(.35,1.5,pq/(K<1.5||(K>4.5&&K<5.5)?.05:.032))*.85;float k0=ok*(1.-smoothstep(.02,.25,tw)),k=k0*(1.-smoothstep(.26,.92,pq/sz));
    // from further off one sees not the single stone but that they lie in rows, some lighter and some darker
    if(k0>.01&&K<6.5){vec2 c2=K<1.5?vec2(.62,.52):K<2.5?vec2(3.1,2.2):K<3.5?vec2(.69,1.08):K<4.5?vec2(.96,.68):K<5.5?vec2(1.1,.44):vec2(2.4,.80);float l2=ih(floor(q/c2+vec2(.37*floor(q.y/c2.y),0.))),fr=1.-smoothstep(.30,.95,pq/c2.y);a*=mix(1.,K<1.5?.80+.36*l2:.90+.17*l2,k0*fr);if(K<2.5){float l3=ih(floor(q/(c2*vec2(4.3,3.1))+.31*floor(q.y/(c2.y*3.1)))+7.);a*=mix(1.,.90+.18*mix(l3,inz(q*.35),.6),k0*(1.-smoothstep(.5,2.,pq)));}if(K>2.5&&K<4.5)a*=1.-.16*k0*fr*(1.-smoothstep(.0,.22,fract(q.y/c2.y)));a*=1.-(K<1.5?.25:K<2.5?.13:.07)*(k0-k);}
    if(k>.01){float hu=ih(vec2(id*91.,3.));a*=mix(1.,1.-vr*.5+vr*id,k);a*=mix(vec3(1.),hu<.34?vec3(1.06,1.0,.92):(hu<.67?vec3(.95,1.,1.05):vec3(1.04,.97,1.)),k*min(1.,vr*3.));a=mix(a,gc,gp*k*.85);N=normalize(N+(U*gr.x+B*gr.y)*k);}}
   // the thickness of the paint: an edge of a dab catches the light
   if(fade>.01){float ht=(b1.y*(.6+.5*b1.x)+b2.y*(.4+.4*b2.x))*.011*fade+inz(p*vec2(38.,90.))*.0016*(1.-smoothstep(.002,.012,px));vec3 dx=dFdx(vIW),dy=dFdy(vIW),r1=cross(dy,N),r2=cross(N,dx);float dt_=dot(dx,r1);float hx=dFdx(ht),hy=dFdy(ht);vec3 gr=sign(dt_)*(hx*r1+hy*r2)*(1.-smoothstep(.12,.34,(abs(hx)+abs(hy))/max(px,1e-5)))*(1.-smoothstep(.006,.016,px));N=normalize(abs(dt_)*N-clamp(gr,-abs(dt_)*.45,abs(dt_)*.45));}
   {float l_=dot(a,vec3(.3,.59,.11));a=max(mix(vec3(l_),a,illuCh>.5?1.10:`+(PRO?'1.02':'1.18')+`),vec3(.008));}
   float nl=dot(N,mdS),sh=illuSh;sh=mix(sh,smoothstep(.15,.85,sh+(b1.x-.5)*.5*step(.03,sh)*step(sh,.97)),fade);vec3 am=mix(mdK*vec3(1.02,.84,.62)*.42,mdK,N.y*.5+.5)+mdC*vec3(1.,.80,.58)*.06*(1.-max(N.y,0.)*.7);vec4 gi=giAt(vIW,N,am);gi.rgb+=vec3(.036,.036,.038);am=mix(am,gi.rgb,gi.a)*vec3(.80,.80,.83);`+(PRO&&ERA.key==='rome'?'if(illuCh<.5)am+=(1.-exp(-am*5.))*mdK*vec3(.46,.37,.28);':'')+`if(illuCh>.5){float al=dot(am,vec3(.3,.59,.11));am=mix(vec3(al),am,.62)*mix(.62,1.22,smoothstep(-.9,.6,N.y));}
   vec3 L=mdC*1.06*max(nl,0.)*sh+am;if(illuCh>.5)L=mdC*1.04*vec3(smoothstep(-.26,.92,nl),smoothstep(-.13,.95,nl),smoothstep(-.06,.97,nl))*mix(.14,1.,sh)+am;
   vec3 R_=reflect(-V,N);float F=pow(1.-max(0.,dot(N,V)),5.),gl=illuCh>.5?.006:.010;vec3 sp=mix(mdK*.5,mdK*1.5,smoothstep(-.1,.5,R_.y))*mix(1.,clamp(dot(am,vec3(.5)),.15,1.),.8)*(gl+F*(illuCh>.5?.10:.08));if(illuCh>.5)sp+=mdC*sh*pow(max(0.,dot(R_,mdS)),5.)*.035*a;
   `+(PRO?`if(illuCh<.5){// how rough it is decides how the sun and the sky lie on it
 float ro=clamp(roughnessFactor,.25,1.),al=ro*ro,a2=al*al;vec3 H=normalize(V+mdS);float nh=max(dot(N,H),0.),nv=max(dot(N,V),.05),nL=max(nl,0.),dn=nh*nh*(a2-1.)+1.,D=a2/(3.14159*dn*dn),k_=(ro+1.)*(ro+1.)/8.,G=1./((nv*(1.-k_)+k_)*(nL*(1.-k_)+k_)*4.),Fh=.04+.96*pow(1.-max(dot(V,H),0.),5.);float Fe=.04+(max(1.-ro,.04)-.04)*pow(1.-nv,5.);
 sp=mdC*nL*sh*min(D*G*Fh,4.)*.9+mix(mdK*.35,mdK*1.3,smoothstep(-.1,.5,R_.y))*clamp(dot(am,vec3(.5)),.08,1.)*Fe*(1.-ro*.55);}`:'')+`
#ifdef CHR
`+CHRL+`
#endif
   outgoingLight=a*L+sp+totalEmissiveRadiance*1.6;
   if(burnN>0){float bc=0.,bg=0.;for(int i=0;i<6;i++){vec3 q=vIW-burnC[i].xyz;float r=dot(q,q)/(burnC[i].w*burnC[i].w);if(r<2.2){float k=smoothstep(1.25,.45,sqrt(r)+(inz(p*4.+vIW.y)-.5)*.8);bc=max(bc,k*burnK[i].x);bg=max(bg,k*burnK[i].y);}}outgoingLight=mix(outgoingLight,vec3(.02),bc)+vec3(1.4,.3,.03)*bg*bc*smoothstep(.42,.72,inz(p*1.9+21.));}
 }else if(illuU>0.5){
   vec3 alb=diffuseColor.rgb;

   alb=clamp(alb,vec3(0.02),vec3(1.5));
   // grass in the painted world is lush: dry straw and olive tones are pulled to lime in the light and deep green below
   if(illuAvg.z>0.5){float gl=dot(alb,vec3(.3,.59,.11));alb=mix(alb,mix(vec3(.07,.22,.07),vec3(.36,.56,.18),smoothstep(0.08,0.45,gl)),0.8);}float la=max(dot(diffuseColor.rgb,vec3(.3,.59,.11)),0.02);
   float s=clamp((dot(outgoingLight,vec3(.3,.59,.11))/la-0.25)/1.7,0.,1.);
   float v=0.42+0.3*smoothstep(0.1,0.32,s)+0.28*smoothstep(0.5,0.78,s);
   vec3 an=abs(vIN);bool up=an.y>max(an.x,an.z);vec2 p=up?vIW.xz:(an.x>an.z?vIW.zy:vIW.xy);float d=length(vViewPosition);
   // brushwork: broad, short, overlapping dabs lying on the surface; each has its own value and hue. Along the course on walls, wandering on the ground
   // each dab is one touch of the brush with its own place and slant: lying along the courses on walls, tumbled on the ground
   vec3 b1=up?dab(p,1.55,.44,.35,2.0):dab(p,.92,.40,.10,.75),b2=up?dab(p+7.7,.86,.46,1.1,2.6):dab(p+7.7,.52,.44,-.12,1.3);
   float px=length(fwidth(p));float fade=(1.-smoothstep(16.,46.,d))*(1.-smoothstep(.06,.22,px))*mix(.55,1.,smoothstep(1.5,6.,d));
   // gouache: big soft blotches, so flat walls read as painted not printed; the ground wanders between peach, ochre and a little rose
   float mot=inz(p*0.32+inz(p*1.1)*0.8)-0.5;vec3 pa=alb*(1.+mot*0.2)+vec3(mot*0.03,0.,-mot*0.04);
   if(up&&illuAvg.z<0.5){float g1=inz(p*.055),g2=inz(p*.11+40.);pa*=mix(vec3(1.),mix(vec3(1.14,.98,.86),vec3(1.05,.93,.97),smoothstep(.35,.65,g2)),smoothstep(.3,.7,g1)*.85);pa*=1.+.16*(g2-.5);}
   float L=dot(pa,vec3(.3,.59,.11));pa=max(mix(vec3(L),pa,1.24),vec3(0.));
   // warm light, cool violet-blue shadow; the edge between them is broken up by the brush
   if(illuCh>.5)fade*=.12;float vb=v+((b1.x-.5)*.10+(b2.x-.5)*.08*b2.y)*fade;
   vec3 lit=pa*vec3(1.05,1.03,.93)*(0.86+0.42*v)+vec3(.02,.02,.01);vec3 shd=pa*vec3(.56,.64,.98)*0.8+vec3(.015,.025,.07);
   vec3 col=mix(shd,lit,smoothstep(0.40,0.58,vb));
   // people: a warm, gentle shade that follows the round of the face, no hard edge and no blue skin
   if(illuCh>.5)col=mix(pa*vec3(.80,.73,.74)+vec3(.012,.008,.012),lit,smoothstep(.02,.62,s));
   float sat=max(pa.r,max(pa.g,pa.b))-min(pa.r,min(pa.g,pa.b));float hu=.35+.65*smoothstep(.04,.25,sat);
   // where something stands in the way of the sun: a cool shadow with a brushed edge, never a grey one
   {float k=(1.-illuSh)*(1.-smoothstep(23.,29.,d*.85));k=smoothstep(.22,.8,k+(b1.x-.5)*.34*fade*step(.02,k));col=mix(col,min(col,pa*mix(vec3(.73,.72,.745),vec3(.66,.67,.80),smoothstep(.04,.24,sat))+vec3(.004,.006,.010)),k*(illuCh>.5?.30:up?.86:.6));}
   vec3 t1=b1.z<.34?vec3(1.12,1.03,.86):(b1.z<.67?vec3(.92,.98,1.13):vec3(1.05,.96,1.05)),t2=b2.z<.4?vec3(1.10,1.06,.9):(b2.z<.75?vec3(.9,1.0,1.12):vec3(1.1,.95,.98));
   col*=mix(vec3(1.),t1*(.92+.17*b1.x),b1.y*fade*hu*(up?.85:1.15));col*=mix(vec3(1.),t2*(.92+.18*b2.x),b2.y*fade*hu*(up?.8:1.05));
   // light seeping through where the strokes do not quite meet
   col=mix(col,col*vec3(1.12,1.09,1.)+vec3(.03,.028,.018),(1.-b1.y)*fade*.5);col*=0.97+0.06*inz(p*2.);
   {float hi=max(col.r,max(col.g,col.b));col*=1./(1.+max(hi-.60,0.)*.62);}outgoingLight=col*1.2+totalEmissiveRadiance;
   if(burnN>0){float bc=0.,bg=0.;for(int i=0;i<6;i++){vec3 q=vIW-burnC[i].xyz;float r=dot(q,q)/(burnC[i].w*burnC[i].w);if(r<2.2){float k=smoothstep(1.25,.45,sqrt(r)+(inz(p*4.+vIW.y)-.5)*.8);bc=max(bc,k*burnK[i].x);bg=max(bg,k*burnK[i].y);}}
    if(bc>.01){float cr=abs(inz(p*9.+3.)+.5*inz(p*21.)-.75);outgoingLight=mix(outgoingLight,vec3(.030,.022,.022)*(.6+1.3*inz(p*13.))+outgoingLight*.05,bc);outgoingLight+=vec3(1.25,.24,.02)*bg*bc*smoothstep(.11,.0,cr)*smoothstep(.42,.72,inz(p*1.9+21.));}}}
#include <output_fragment>`);};
  m.onBeforeCompile.il=[prev];m.customProgramCacheKey=()=>(pk?pk.call(m):"")+"|illu"+(m.userData.fig?"|chr":"");m.customProgramCacheKey.il=[pk];m.needsUpdate=true}
// patch every material in the scene now and then (models and figures arrive after the build)
const ILLU_AVG=new WeakMap();function illuAvgOf(t){if(!t||!t.image)return null;if(ILLU_AVG.has(t.image))return ILLU_AVG.get(t.image);const im=t.image;if(!(im.width>0))return null;
  try{const c=document.createElement("canvas");c.width=c.height=16;const g=c.getContext("2d");g.drawImage(im,0,0,16,16);const d=g.getImageData(0,0,16,16).data;let r=0,gg=0,b=0,n=0;for(let i=0;i<d.length;i+=4){if(d[i+3]<128)continue;r+=d[i];gg+=d[i+1];b+=d[i+2];n++}if(!n)n=1;
    const lin=x=>Math.pow(x/n/255,2.2);const v=new THREE.Vector3(lin(r),lin(gg),lin(b));ILLU_AVG.set(im,v);return v}catch(e){return null}}
let ILLU_T=0;function illuTick(dt){giTick();lqTick();if(typeof pskyTick==='function')pskyTick();ILLUU.value=ILLU;MDLU.s.value.copy(moonL.position).sub(moonL.target.position).normalize();{const q=Math.max(0,Math.min(1,MDLU.s.value.y*3));MDLU.c.value.set(4.7,3.72+.20*q,2.28+.42*q);MDLU.k.value.set(.50,.70,1.04)}if(scene.fog){if(!scene.userData.fog0)scene.userData.fog0={c:scene.fog.color.clone(),d:scene.fog.density};const f0=scene.userData.fog0;if(ILLU){scene.fog.color.setRGB(.6,.7,.82);scene.fog.density=f0.d*(ILLU>1?window.__land?.42:.62:.75);if(ILLU>1)scene.fog.color.setRGB(.42,.64,.95)}else{scene.fog.color.copy(f0.c);scene.fog.density=f0.d}}const now=performance.now();if(now<ILLU_T)return;ILLU_T=now+1200;scene.traverse(o=>{if(o.isSkinnedMesh&&!o.receiveShadow&&!o.userData.rs&&!Array.isArray(o.material)&&(o.material.userData.dy||o.material.userData.cp)){o.receiveShadow=true;o.userData.rs=1;o.material.needsUpdate=true}if(PRO&&!LITE&&!window.__noch&&o.isSkinnedMesh&&!Array.isArray(o.material)&&!o.material.userData.fig&&o.geometry.userData.fig&&!EYOFF.has(o.geometry.userData.fig)){o.material.userData.fig=o.geometry.userData.fig;o.material.needsUpdate=true}if(!o.isSkinnedMesh&&o.isMesh)relEdge(o);if(o.material&&(!o.isSkinnedMesh||ILLU>1))(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{if(!o.isSkinnedMesh)relGround(m);illuPatch(m);if(m.userData&&m.userData.illuAvg&&m.userData.illuAvg.value&&m.userData.illuAvg.value.set&&m.userData.illuMap!==m.map){m.userData.illuMap=m.map;const t=m.map;if(m.userData.illuK)m.userData.illuK.value=illuKind(m);m.userData.illuAvg.value.set(0,t?(t.isPhoto?8:(t.userData&&t.userData.cv)?5:0):0,(m.vertexColors&&m.emissive&&m.emissive.getHex()===0x2a3a08)||m===M.grass?1:0)}})})}
