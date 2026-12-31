// ======================= WATER, LAVA, GLASS: WHAT YOU SEE THROUGH, AND WHAT IS MIRRORED =======================
// When the first see-through thing of a picture is about to be drawn, everything solid is already there. It is copied, with its depth.
// Water then knows how deep it is under every point, bends what lies on the bottom, and finds in the picture what it mirrors.
const SCN={rt:null,f:-1,on:0,u:{scC:{value:null},scD:{value:null},scS:{value:new THREE.Vector2(1,1)},scOn:{value:0},...(PRO?{skT:SKR.T,skO:SKR.on,skZ:SKR.az}:{}),nf:{value:new THREE.Vector2(.1,1000)},wT:null,sD:null,sC:null,sK:null,ho:{value:new THREE.Color(.62,.80,.95)},mi:{value:new THREE.Color(.20,.50,.93)},to:{value:new THREE.Color(.035,.21,.76)},gr:{value:new THREE.Color(.30,.30,.22)},nt:{value:0}}};
function scnGrab(){const u=SCN.u,fr=R.info.render.frame;if(SCN.f===fr)return;const cur=R.getRenderTarget();if(!cur||!cur.depthTexture||!R.capabilities.isWebGL2||SCN.bad){u.scOn.value=0;return}SCN.f=fr;try{const gl=R.getContext(),P=R.properties;
  if(!SCN.rt||SCN.rt.width!==cur.width||SCN.rt.height!==cur.height){if(SCN.rt)SCN.rt.dispose();const t=SCN.rt=new THREE.WebGLRenderTarget(cur.width,cur.height,{type:cur.texture.type,format:cur.texture.format});t.depthTexture=new THREE.DepthTexture(cur.width,cur.height);t.depthTexture.type=THREE.UnsignedIntType;R.setRenderTarget(t);R.setRenderTarget(cur);u.scC.value=t.texture;u.scD.value=t.depthTexture;u.scS.value.set(cur.width,cur.height)}
  const a=P.get(cur),s=a.__webglMultisampledFramebuffer||a.__webglFramebuffer,d=P.get(SCN.rt).__webglFramebuffer;gl.bindFramebuffer(gl.READ_FRAMEBUFFER,s);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,d);gl.blitFramebuffer(0,0,cur.width,cur.height,0,0,cur.width,cur.height,gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT,gl.NEAREST);gl.bindFramebuffer(gl.FRAMEBUFFER,s);R.state.bindFramebuffer&&0;u.scOn.value=1}catch(e){SCN.bad=1;u.scOn.value=0;console.warn("mirror",e)}}
const LQN='#define MURK '+(PRO?'15.':'2.4')+'\n'+(PRO?'#define SKRX\n#define SKW skyc(r)*vec3(.80,.88,.94)\n':'#define SKW skyc(normalize(r+vec3(0.,.42,0.)))*vec3(.40,.62,.86)\n')+`float h2(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.35);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
vec3 nd(vec2 p){vec2 i=floor(p),f=fract(p),u=f*f*f*(f*(f*6.-15.)+10.),du=30.*f*f*(f*(f-2.)+1.);float a=h2(i),b=h2(i+vec2(1,0)),c=h2(i+vec2(0,1)),d=h2(i+vec2(1,1));return vec3(a+(b-a)*u.x+(c-a)*u.y+(a-b-c+d)*u.x*u.y,du*(vec2(b-a,c-a)+(a-b-c+d)*u.yx));}
float fb(vec2 p){return ns(p)*.6+ns(p*2.1+7.)*.28+ns(p*4.3+3.)*.12;}
`,LQG=`uniform sampler2D scC,scD;uniform vec2 scS,nf;uniform float scOn,wT,nt;uniform vec3 sD,sC,sK,ho,mi,to,gr;uniform mat4 projectionMatrix;
float lz(float d){float z=d*2.-1.;return 2.*nf.x*nf.y/(nf.y+nf.x-z*(nf.y-nf.x));}
`+(typeof PRO!=='undefined'&&PRO?SKG:'')+`vec3 skyc(vec3 d){
#ifdef SKRX
 if(skO>.5){vec3 q=normalize(vec3(d.x,max(d.y,.012),d.z));return mix(gr*(.35+.4*sK),skrC(q,sD,ho,mi,to,1.),smoothstep(-.06,.02,d.y));}
#endif
float y=max(d.y,0.);vec3 c=mix(ho,mi,smoothstep(0.,.20,y));c=mix(c,to,smoothstep(.14,.8,y));vec2 q=d.xz/(d.y+.16);float cl=smoothstep(.50,.66,fb(q*1.15+wT*.004))*smoothstep(.02,.16,y);c=mix(c,vec3(1.15,1.13,1.08),cl*.85);c+=vec3(1.,.85,.6)*pow(max(dot(d,sD),0.),40.)*.5;return mix(gr*(.35+.4*sK),c,smoothstep(-.06,.05,d.y));}
// walk along the mirrored ray in the picture itself; what is not found there is sky
vec3 mirr(vec3 W,vec3 r,float jit,float ro){vec3 sky=ro<.5?SKW:skyc(r);if(scOn<.5)return sky;vec3 p=(viewMatrix*vec4(W,1.)).xyz,d=mat3(viewMatrix)*r;float st_=.16+.012*length(p),t=st_*(.4+jit);vec3 hit=vec3(0.);float ok=0.,lt=0.;
 for(int i=0;i<22;i++){vec3 q=p+d*t;if(q.z>-nf.x)break;vec4 c=projectionMatrix*vec4(q,1.);vec2 u=c.xy/c.w*.5+.5;if(u.x<0.||u.x>1.||u.y<0.||u.y>1.)break;float z=lz(texture2D(scD,u).r),dz=-q.z-z;if(dz>0.){if(dz<st_*2.6+.35+t*.06){float a=lt,b=t;for(int k=0;k<4;k++){float m=(a+b)*.5;vec3 e=p+d*m;vec4 f=projectionMatrix*vec4(e,1.);vec2 g=f.xy/f.w*.5+.5;if(-e.z>lz(texture2D(scD,g).r)){b=m;u=g;}else a=m;}
   if(z<nf.y*.9){vec2 e=smoothstep(vec2(0.),vec2(.10,.06),u)*smoothstep(vec2(0.),vec2(.10,.06),1.-u);ok=e.x*e.y;hit=texture2D(scC,u).rgb;}break;}}lt=t;st_*=1.26;t+=st_;}
 return mix(sky,min(hit,vec3(6.)),ok);}
`,LQW=LQG+`
// one body of water. W where, F how it runs, k how rough, edge 1 at a thin rim, ti its own colour
vec4 water(vec3 W,vec2 F,float edge,vec3 ti,vec2 rip,float fo0){vec3 Vv=cameraPosition-W;float D=length(Vv);vec3 V=Vv/D;float sp=length(F),fw=max(fwidth(W.x)+fwidth(W.z),1e-4);
 float P=2.6,f0=fract(wT/P),f1=fract(wT/P+.5),kk=abs(1.-2.*f0);vec2 q0=W.xz-F*(f0-.5)*P,q1=W.xz-F*(f1-.5)*P+3.7;
 vec2 g=vec2(0.);float amp=.055+.05*min(sp,2.),h=0.;
 for(int i=0;i<4;i++){float fi=float(i),s=.55*pow(2.05,fi),fd=1.-smoothstep(.22,.75,fw*s);if(fd<=0.)break;vec2 w=vec2(cos(fi*1.9+.6),sin(fi*1.9+.6))*wT*(.34+.17*fi);vec3 a=nd(q0*s+w+fi*7.),b=nd(q1*s-w.yx*.8+fi*13.);vec3 m=mix(a,b,kk);g+=m.yz*amp*fd*pow(.80,fi);h+=(m.x-.5)*pow(.5,fi);}
 g+=rip;vec3 N=normalize(vec3(-g.x,1.,-g.y));bool under=V.y<0.;if(under)N=-N;float nv=max(dot(N,V),0.001),Fz=.02+.60*pow(1.-nv,4.2);
 vec2 uv=gl_FragCoord.xy/scS;vec3 deep=(MURK>5.&&dot(ti,vec3(.33))<.14?ti*vec3(.42,.46,.40):ti*vec3(.07,.24,.34)+vec3(.002,.014,.030))*(1.+.7*clamp(h,-.6,.6)),light=sC*max(sD.y,0.)*.30+sK*.75,back;float th=3.;
 if(scOn>.5){float z=-(viewMatrix*vec4(W,1.)).z,z0=lz(texture2D(scD,uv).r);float d0=max(z0-z,0.);vec2 u=clamp(uv+(mat3(viewMatrix)*N).xy*.0+g*vec2(-1.,1.)*min(d0,1.6)*.30/max(z*.35,1.),.001,.999);float z1=lz(texture2D(scD,u).r);if(z1<z){u=uv;z1=z0;}th=max(z1-z,0.)*D/max(z,.01);
#ifdef BASIN
 if(BASIN>0.)th=max(th,BASIN<.3?(MURK):BASIN<.5?2.4:.75);
#endif
 back=min(texture2D(scC,u).rgb,vec3(6.));
  // the sun, gathered by the waves, plays on the bottom
  if(!under&&z1<nf.y*.9){vec3 B=W-V*th;float dp=max(W.y-B.y,0.);vec2 c=B.xz+sD.xz*dp*.6;float a=ns(c*1.9+vec2(wT*.42,wT*.30))-ns(c*1.65-vec2(wT*.33,-wT*.38)+7.);float ca=pow(1.-smoothstep(0.,.34,abs(a)),3.);back*=1.+(ca*1.5-.28)*smoothstep(0.,.25,dp)*exp(-dp*.8)*smoothstep(.0,.3,sD.y)*(1.-nt);}}
 else back=deep*light;
 vec3 ab=mix(vec3(.95,.24,.16),vec3(1.1,.62,.62),smoothstep(.10,.02,dot(ti,vec3(.33))));
#ifdef BASIN
 if(MURK>5.&&BASIN>0.&&BASIN<.3)ab=vec3(.62,.56,.86);
#endif
 vec3 T_=exp(-th*ab*.62);vec3 col=back*T_+deep*light*(1.-T_);
 vec3 r=reflect(-V,N);if(!under){r.y=abs(r.y)+.10;r=normalize(r);}vec3 re=under?deep*light*1.2:mirr(W,r,h2(gl_FragCoord.xy)*.8,0.);if(under)Fz=mix(Fz,1.,smoothstep(.72,.60,nv));col=mix(col,re,Fz);
 // sparks: only the few facets that stand right
 vec3 H=normalize(V+sD);vec2 gs=g*1.25+(vec2(ns(W.xz*23.+wT*1.3),ns(W.xz*21.-wT*1.1+9.))-.5)*.16*(1.-smoothstep(.02,.10,fw));float s=pow(max(dot(normalize(vec3(-gs.x,1.,-gs.y)),H),0.),420.);if(!under)col+=sC*s*2.2*(1.-nt);
 // foam: where the water is thin, where it hurries, and round what stands in it
 float sh=1.-smoothstep(.02,.34,th*max(V.y,.25)),n1=fb(W.xz*3.1-F*wT*.6+vec2(wT*.07,0.)),n2=ns(W.xz*13.-F*wT);float band=.5+.5*sin(th*26.-wT*1.7+n1*7.);float fo=scOn>.5?sh*smoothstep(.40,.66,n1*.7+band*.34+sh*.12):0.;fo=max(fo,smoothstep(.70,.92,n1+.16*min(sp,2.)+.20*edge*edge)*min(1.,sp*.7)*(MURK>5.?.12:1.));fo=max(fo,fo0*smoothstep(.3,.7,n1+.25*fo0));fo*=.72+.4*n2;
 col=mix(col,vec3(.86,.93,.96)*(light*.9+.12),clamp(fo,0.,1.)*(under?0.:.86));return vec4(col,1.);}
// water that falls: threads and veils of air, clear in between
vec4 falls(vec3 W,vec3 n,float v,vec3 ti){vec3 V=normalize(cameraPosition-W);vec2 s=normalize(vec2(-n.z,n.x)+1e-4);float x=dot(W.xz,s),y=W.y+wT*v;float a=ns(vec2(x*7.+ns(vec2(x*2.,y*.6))*1.4,y*.85)),b=ns(vec2(x*19.+5.,y*1.9+9.)),c=ns(vec2(x*47.,y*3.4));float k=smoothstep(.36,.80,a*.52+b*.32+c*.20);vec3 light=sC*(.25+.4*max(dot(n,sD),0.))+sK;vec2 uv=gl_FragCoord.xy/scS;vec3 back=scOn>.5?min(texture2D(scC,clamp(uv+(vec2(a,b)-.5)*.045,.001,.999)).rgb,vec3(6.)):ti;float F_=pow(1.-abs(dot(n,V)),3.);vec3 col=mix(back*vec3(.72,.90,.94),skyc(reflect(-V,n)),.10+.5*F_);return vec4(mix(col,vec3(.88,.95,.98)*light*.78,k*.92),1.);}
`;
function lqU(o){const u=SCN.u;u.wT=WATU.t;u.sD=u.sD||{value:new THREE.Vector3(0,1,0)};u.sC=MDLU.c;u.sK=MDLU.k;return Object.assign(THREE.UniformsUtils.clone(THREE.UniformsLib.fog),u,o||{})}
const lqEnd=`
 #include <tonemapping_fragment>
 #include <encodings_fragment>
 #include <fog_fragment>
}`,lqVS=`varying vec3 vW;varying vec3 vNw;
#include <fog_pars_vertex>
void main(){vec4 q=vec4(position,1.);vec3 nn=normal;
#ifdef USE_INSTANCING
q=instanceMatrix*q;nn=mat3(instanceMatrix)*nn;
#endif
vec4 w=modelMatrix*q;vW=w.xyz;vNw=normalize(mat3(modelMatrix)*nn);vec4 mvPosition=viewMatrix*w;gl_Position=projectionMatrix*mvPosition;
#include <fog_vertex>
}`;
const LQR=`vec2 rings(vec2 x,out float f){vec2 g=vec2(0.);f=0.;for(int i=0;i<12;i++){float ag=wT-rg[i].z;if(ag<0.||ag>2.6)continue;vec2 d=x-rg[i].xy;float r=length(d)+1e-3,am=rg[i].w*(1.-ag/2.6);float q=r-ag*.95,e=exp(-q*q*26.)*am;g+=d/r*cos(q*24.)*e*.34;f+=exp(-r*r*9.)*am*step(ag,.5);}return g;}
`;
if(ILLU>1){
 watMat=function(src,flow,round){const tint=src.color?src.color.clone():new THREE.Color(0x5fc3e8);const m=new THREE.ShaderMaterial({fog:true,transparent:true,side:THREE.DoubleSide,uniforms:lqU({rg:WATU.rg,fl:{value:flow},rd:{value:round||new THREE.Vector4(0,0,0,0)},ti:{value:tint}}),vertexShader:lqVS,fragmentShader:"#include <common>\n#include <fog_pars_fragment>\nuniform vec4 rg[12];uniform vec3 fl;uniform vec4 rd;uniform vec3 ti;varying vec3 vW;varying vec3 vNw;\n#define BASIN rd.w\n"+LQN+LQW+LQR+`void main(){
  if(abs(vNw.y)<.96||rd.w<0.)gl_FragColor=falls(vW,normalize(vNw),2.6,ti);
  else{float f;vec2 g=rings(vW.xz,f);if(rd.w>.5){vec2 d=vW.xz-rd.xy;float r=length(d)+1e-3,q=r/rd.z;g+=d/r*cos(r*13.-wT*5.)*.10*(1.-q*.75);f+=.0;}gl_FragColor=water(vW,fl.xy*fl.z,0.,ti,g,clamp(f*.8,0.,1.));}`+lqEnd});m.name="water_painted";m.userData.wat=1;m.userData.lq=1;return m};
 fwMat=function(t){if(!t){const m=new THREE.ShaderMaterial({fog:true,transparent:true,side:THREE.DoubleSide,uniforms:lqU({rg:WATU.rg,mx:{value:1}}),vertexShader:FWVS,fragmentShader:"#include <common>\n#include <fog_pars_fragment>\nuniform vec4 rg[12];varying vec3 vW;varying vec3 vN;varying vec2 vF;varying float vE;\n"+LQN+LQW+LQR+"void main(){vec3 ti=vec3(.10,.42,.55);if(abs(vN.y)<.5)gl_FragColor=falls(vW,normalize(vN),3.4,ti);else{float f;vec2 g=rings(vW.xz,f);gl_FragColor=water(vW,vF,vE,ti,g,clamp(f*.8,0.,1.));gl_FragColor.a=1.-smoothstep(.75,1.,vE)*.55;}"+lqEnd});m.name="water_run";m.userData.wat=m.userData.lq=1;return m}
  const m=new THREE.ShaderMaterial({fog:true,side:THREE.DoubleSide,uniforms:lqU({mx:{value:1}}),vertexShader:FWVS,fragmentShader:"#include <common>\n#include <fog_pars_fragment>\nvarying vec3 vW;varying vec3 vN;varying vec2 vF;varying float vE;\n"+LQN+LVG+"void main(){gl_FragColor=vec4(lava(vW,normalize(vN),vF,vE),1.);"+lqEnd});m.name="lava_run";m.userData.wat=1;m.userData.emit=[3.4,.85,.10];return m};
}
// ---- lava: plates of black skin that crack, drift and are pulled under, and under them something that shines by its own heat ----
var LVG=`uniform float wT;uniform vec3 sD,sC,sK;
vec3 hot(float t){t=clamp(t,0.,1.2);return vec3(2.9,.16,.0)*smoothstep(.0,.55,t)+vec3(1.6,1.55,.0)*smoothstep(.32,.95,t)+vec3(.6,1.1,.55)*smoothstep(.78,1.2,t);}
vec3 vor(vec2 p){vec2 i=floor(p),f=fract(p);float a=9.,b=9.,id=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(float(x),float(y)),o=vec2(h2(i+g),h2(i+g+19.7));vec2 r=g+.5+(o-.5)*.86-f;float d=dot(r,r);if(d<a){b=a;a=d;id=o.x;}else if(d<b)b=d;}return vec3(sqrt(a),sqrt(b)-sqrt(a),id);}
vec4 skin(vec2 x,float sp){vec2 w=vec2(fb(x*.55+wT*.013),fb(x*.55+31.-wT*.011))-.5;vec2 p=x+w*1.5;vec3 v=vor(p*.62),u=vor(p*1.9+w*2.);float heat=fb(x*.21+wT*.02);
 float cr=1.-smoothstep(.0,.10+.20*heat+.12*min(sp,1.),v.y),c2=(1.-smoothstep(.0,.07,u.y))*smoothstep(.35,.62,heat+.10*v.z);float rope=ns(vec2(dot(p,vec2(.8,.6))*9.+ns(p*2.2)*5.,dot(p,vec2(-.6,.8))*1.3));return vec4(max(cr,c2*.62),v.y*.6+rope*.30+fb(p*6.)*.22,v.z,heat);}
vec3 lava(vec3 W,vec3 n,vec2 F,float ed){float sp=length(F);vec2 x=W.xz;if(abs(n.y)<.5){vec2 s=normalize(vec2(-n.z,n.x)+1e-4);x=vec2(dot(W.xz,s),W.y+wT*.55);sp=1.;F=vec2(0.);}float P=9.,f0=fract(wT/P),f1=fract(wT/P+.5),k=abs(1.-2.*f0);vec2 a=x-F*(f0-.5)*P,b=x-F*(f1-.5)*P+3.7;vec4 A=skin(a,sp),B=skin(b,sp),q=mix(A,B,k);
 float pulse=.90+.10*sin(wT*.9+q.w*9.),T=q.x*(.62+.55*q.w)*pulse+smoothstep(.62,.80,q.w+sp*.10)*.42-ed*.35;float h=q.y;vec3 N=normalize(n+(-dFdx(h)*normalize(dFdx(W)+1e-6)-dFdy(h)*normalize(dFdy(W)+1e-6))*2.2);
 vec3 V=normalize(cameraPosition-W);vec3 rock=mix(vec3(.012,.010,.011),vec3(.050,.042,.040),q.y)*(.8+.5*q.z);float gl=pow(max(dot(reflect(-V,N),sD),0.),22.)*.5;vec3 col=rock*(sC*max(dot(N,sD),0.)+sK*(.6+.4*N.y))+gl*sC*.12;
 col+=vec3(.55,.05,.0)*smoothstep(.0,.55,q.w)*(1.-q.y)*.55;return mix(col,vec3(0.),smoothstep(.05,.5,T)*.8)+hot(T);}
`;
if(ILLU>1){const o=lvMake;lvMake=function(){o();const m=new THREE.ShaderMaterial({fog:true,uniforms:lqU(),vertexShader:lqVS,fragmentShader:"#include <common>\n#include <fog_pars_fragment>\nvarying vec3 vW;varying vec3 vNw;\n"+LQN+LVG+"void main(){gl_FragColor=vec4(lava(vW,normalize(vNw),vec2(.05,.03),0.),1.);"+lqEnd});m.name="lava_pool";m.userData.emit=[3.4,.85,.10];LV.m=m;for(const d of LV.D.concat([LV.B]))d.material=m}}
// ---- glass ----
const GLF=`varying vec3 vW;varying vec3 vNw;uniform vec3 ti;uniform float op,lit;
vec3 pane(vec3 N,vec3 W){float a=h2(floor(vec2(dot(W.xz,vec2(N.z,-N.x))*.62,W.y*.62))+3.);vec2 e=vec2(dot(W.xz,vec2(N.z,-N.x)),W.y);vec3 n=nd(e*1.3+a*31.),m=nd(e*4.1+a*17.);vec2 g=(n.yz*.030+m.yz*.010)+(vec2(a,fract(a*7.3))-.5)*.020;vec3 U=normalize(vec3(N.z,0.,-N.x)+1e-5);return normalize(N+U*g.x+vec3(0.,1.,0.)*g.y);}
`;
const LQM={win:null,cl:new Map(),t:0};
// a window in a house: the street and the sky lie on it, and behind them there is a room with depth
function winMat(){return LQM.win||(LQM.win=(()=>{const m=new THREE.ShaderMaterial({fog:true,transparent:true,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-3,uniforms:lqU({ti:{value:new THREE.Color(1,1,1)},op:{value:1},lit:{value:0},bk:{value:[0,1,2,3,4,5,6,7].map(()=>new THREE.Vector4(0,-99,0,0))}}),vertexShader:lqVS,fragmentShader:"#include <common>\n#include <fog_pars_fragment>\n"+LQN+LQG+GLF+`uniform vec4 bk[8];void main(){vec3 N=normalize(vNw),V=normalize(cameraPosition-vW);if(dot(N,V)<0.)N=-N;vec3 G=abs(N.y)>.7?N:pane(N,vW);float nv=max(dot(N,V),.02);
  vec3 U=normalize(vec3(N.z,0.,-N.x)+1e-5);float x=dot(vW,U),y=vW.y,wd=2.7,ht=2.45;vec2 id=floor(vec2(x/wd,y/ht));float h=h2(id+floor(dot(vW,N)*.1)),h3=h2(id+7.7);vec3 rd=vec3(-dot(V,U),-V.y,dot(V,N)),ro=vec3(x-id.x*wd,y-id.y*ht,0.);rd.z=max(rd.z,.02);float dpz=2.0+1.6*h3;
  float tz=dpz/rd.z,tx=(rd.x>0.?wd-ro.x:-ro.x)/(abs(rd.x)<1e-4?1e-4:rd.x),ty=(rd.y>0.?ht-ro.y:-ro.y)/(abs(rd.y)<1e-4?1e-4:rd.y),t=min(tz,min(tx,ty));vec3 P=ro+rd*t;vec3 wall=mix(vec3(.50,.42,.30),mix(vec3(.30,.38,.36),vec3(.46,.34,.27),step(.5,h3)),step(.4,h));vec3 c=wall;
  if(t==ty)c=rd.y>0.?vec3(.62,.58,.50):vec3(.30,.18,.10)*(.8+.3*step(.5,fract(P.x*3.)));else if(t==tz){float sx=P.x/wd,sy=P.y/ht;float a=step(.16,sx)*step(sx,.16+.30+.2*h)*step(sy,.36+.34*h3);c=mix(c,vec3(.20,.11,.06)*(.7+.5*step(.12,fract(sy*7.))),a);float b=step(.62,sx)*step(sx,.86)*step(.46,sy)*step(sy,.74);c=mix(c,mix(vec3(.62,.50,.28),vec3(.20,.32,.36),step(.66,sx)*step(sx,.82)*step(.50,sy)*step(sy,.70)),b);}
  float day=exp(-P.z*.62);vec3 in_=c*(sK*.62+sC*.05)*(.10+.75*day);in_+=c*vec3(1.6,.95,.42)*.10*step(.55,h);
  float cz=.10,ct=cz/rd.z;vec2 cq=vec2(ro.x+rd.x*ct,ro.y+rd.y*ct);float fr_=fract(cq.x/1.35);float cu=step(.45,h3)*(1.-smoothstep(.09,.13,min(fr_,1.-fr_)));in_=mix(in_,vec3(.78,.72,.60)*(.75+.25*sin(cq.x*46.))*(sK*.5+sC*.12),cu*.9);
  vec3 r=reflect(-V,G);float F=.05+.95*pow(1.-nv,5.);vec3 re=mirr(vW+N*.06,r,h2(gl_FragCoord.xy)*.8,1.);float gr_=smoothstep(.0,.6,1.-nv);vec3 col=in_*(1.-F)+re*(F*1.15+.07);float s=pow(max(dot(r,sD),0.),900.);col+=sC*s*3.*(1.-nt);
  // where something went through: open air with teeth round it, and cracks that run on
  for(int i=0;i<8;i++){vec4 b=bk[i];if(b.w<=0.)continue;vec3 q=vW-b.xyz;float R=length(q);if(R>b.w*3.2)continue;float a=atan(q.y,dot(q,U)),k=a*1.9+b.x*7.,z=floor(k),f=abs(fract(k)-.5)*2.,teeth=b.w*(.62+.38*h2(vec2(z,b.z))+.42*f*h2(vec2(z,3.)));float e=R-teeth,wv=a+.10*sin(R*17.+z);float cr=(1.-smoothstep(.0,.010/max(R,.05)+.004,abs(fract(wv*1.9+b.x*7.)-.5)*.5))*(1.-smoothstep(b.w*1.2,b.w*(2.+1.1*h2(vec2(z,9.))),R));float cc=(1.-smoothstep(0.,.006,abs(R-b.w*(1.45+.10*sin(k*3.)))))*step(.45,h2(vec2(z,5.)));
   col=mix(col,vec3(.86,.96,.95)*(sK*.8+sC*.16),clamp(cr+cc*.7,0.,1.)*.75);col=mix(col,in_*.55,1.-smoothstep(-.004,.004,e));col=mix(col,vec3(.75,.95,.90)*(sK+sC*.25),(1.-smoothstep(.0,.011,abs(e)))*.9);}
  gl_FragColor=vec4(col,1.);`+lqEnd});m.name="window";m.userData.lq=1;m.userData.noCast=m.userData.noReceive=true;return m})())}
// clear glass: what stands behind is seen a little shifted, the rim is green, and the light lies on the face
function clrMat(src){let m=LQM.cl.get(src);if(m)return m;const dark=src.color.r+src.color.g+src.color.b<1;m=new THREE.ShaderMaterial({fog:true,transparent:true,depthWrite:false,side:src.side,uniforms:lqU({ti:{value:src.color.clone()},op:{value:dark?.62:Math.min(.5,src.opacity*.55)},lit:{value:0}}),vertexShader:lqVS,fragmentShader:"#include <common>\n#include <fog_pars_fragment>\n"+LQN+LQG+GLF+`void main(){vec3 N=normalize(vNw),V=normalize(cameraPosition-vW);if(dot(N,V)<0.)N=-N;float nv=max(dot(N,V),.02);vec3 vn=mat3(viewMatrix)*N;vec2 uv=gl_FragCoord.xy/scS;vec3 r=reflect(-V,N);float F=.04+.96*pow(1.-nv,5.);vec3 re=mirr(vW+N*.03,r,h2(gl_FragCoord.xy)*.8,1.);float s=pow(max(dot(r,sD),0.),700.);
  if(scOn>.5){vec3 b=min(texture2D(scC,clamp(uv-vn.xy*.010*(1.2-nv),.001,.999)).rgb,vec3(6.));vec3 t=mix(vec3(1.),mix(ti,vec3(.55,.80,.72),.35),op+.35*pow(1.-nv,2.));gl_FragColor=vec4(b*t*(1.-F)+re*(F+.03)+sC*s*3.*(1.-nt),1.);}else gl_FragColor=vec4(re,F+.18);`+lqEnd});m.name="glass_clear";m.userData.lq=1;m.userData.glassOf=src;LQM.cl.set(src,m);return m}
function lqTick(){if(ILLU<2)return;const u=SCN.u;u.nf.value.set(camera.near,camera.far);if(!u.sD)u.sD={value:new THREE.Vector3()};u.sD.value.copy(MDLU.s.value);const G=window.__GP;u.nt.value=G?G.uniforms.nite.value:0;if(T<LQM.t)return;LQM.t=T+1.1;const p=PSKY.material.uniforms;u.ho.value.copy(p.hor.value);u.mi.value.copy(p.mid.value);u.to.value.copy(p.top.value);
 scene.traverse(o=>{const m=o.material;if(!m||Array.isArray(m))return;if(m===GLASS||m.name==="glass"&&m.isMeshStandardMaterial){o.material=winMat();(LQM.W=LQM.W||[]).push(o)}else if((m.isMeshPhysicalMaterial||m.userData.glass)&&m.transparent&&m.opacity<.7&&!o.isSkinnedMesh&&!m.map)o.material=clrMat(m);if(o.material.userData.lq&&!o.userData.lq){o.userData.lq=1;const b=o.onBeforeRender;o.onBeforeRender=function(){scnGrab();b.apply(this,arguments)}}})}
