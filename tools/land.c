// The land around Cordoba, seen from the roof of the mosque: Sierra Morena to the north, the Guadalquivir, wheat and olives to the south, suburbs east and west.
// Columns are walked outwards over a height field that carries trees, groves, field edges and houses.  gcc -O3 -march=native -ffast-math -fopenmp land.c -lm -o land && ./land W H out.pam
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
typedef float f;typedef struct{f r,g,b;}V;
static inline unsigned hs(int x,int y,unsigned s){unsigned h=x*374761393u+y*668265263u+s*1274126177u;h=(h^(h>>13))*1274126177u;h^=h>>16;h*=2246822519u;return h^(h>>13);}
static inline f h1(int x,int y,unsigned s){return (hs(x,y,s)&0xffffff)/16777215.f;}
static inline f cl(f x){return x<0?0:x>1?1:x;}static inline f ss(f a,f b,f x){x=cl((x-a)/(b-a));return x*x*(3-2*x);}
static inline V mx(V a,V b,f t){V r={a.r+(b.r-a.r)*t,a.g+(b.g-a.g)*t,a.b+(b.b-a.b)*t};return r;}static inline V ml(V a,f k){V r={a.r*k,a.g*k,a.b*k};return r;}
static f vn(f x,f y,unsigned s){int X=floorf(x),Y=floorf(y);f u=x-X,v=y-Y;u=u*u*u*(u*(u*6-15)+10);v=v*v*v*(v*(v*6-15)+10);f a=h1(X,Y,s),b=h1(X+1,Y,s),c=h1(X,Y+1,s),d=h1(X+1,Y+1,s);return (a+(b-a)*u)*(1-v)+(c+(d-c)*u)*v;}
static f fb(f x,f y,int o,unsigned s){x+=17.31f;y+=29.17f;f a=.5f,r=0,t=0;for(int i=0;i<o;i++){r+=vn(x,y,s+i)*a;t+=a;a*=.5f;f X=x*1.62f-y*1.18f;y=x*1.18f+y*1.62f;x=X;}return r/t;}
static f rg(f x,f y,int o,unsigned s){x+=17.31f;y+=29.17f;f a=.5f,r=0,t=0,w=1;for(int i=0;i<o;i++){f n=1-fabsf(2*vn(x,y,s+i)-1);n*=n;r+=n*a*w;t+=a;w=cl(n*1.6f);a*=.5f;f X=x*1.62f-y*1.18f;y=x*1.18f+y*1.62f;x=X;}return r/t;}
// x east, z south, metres
#ifdef ATHENS
// The plain of Attica from the Agora: Hymettos to the east, Pentelikon north-east, Parnes north, Aigaleos west, Lykabettos near, the sea at Phaleron, Salamis and Aigina.   gcc -DATHENS ...
static f rivz(f x){return 1e7f;}
static f seg(f x,f z,f ax,f az,f bx,f bz){f vx=bx-ax,vz=bz-az,t=cl(((x-ax)*vx+(z-az)*vz)/(vx*vx+vz*vz));return hypotf(x-ax-vx*t,z-az-vz*t);}
static f hill(f x,f z,f ax,f az,f bx,f bz,f w,f H,unsigned s){f q=seg(x,z,ax,az,bx,bz)/w;if(q>1.5f)return 0;q+=.34f*(fb(x/(w*.55f),z/(w*.55f),4,s)-.5f);f k=cl(1-q);return H*powf(k,1.25f)*(.62f+.62f*rg(x/(w*.9f),z/(w*.9f),6,s+9));}
static f coast(f x,f z){return z*.90f-x*.42f-5900+1500*(fb(x/3000,z/3000,4,5)-.5f);}
static f mount(f x,f z){return hill(x,z,8600,-1500,9800,9500,3600,1150,21)+hill(x,z,13500,-10500,17500,-12500,5200,1260,31)+hill(x,z,-9000,-21500,9000,-23500,7000,1560,41)+hill(x,z,-7200,-8000,-9000,3000,2600,560,51)+hill(x,z,2350,-420,2650,-300,620,250,61)+hill(x,z,-14500,-16500,-20000,-21000,7000,1300,71);}
static f ground(f x,f z){f d=sqrtf(x*x+z*z),far=ss(500,2600,d),c=coast(x,z);f h=far*((fb(x/900,z/900,4,11)-.45f)*26+(d<5000?22*fb(x/520,z/520,3,13):0))+mount(x,z);h-=45*ss(1500,6000,z*.9f-x*.42f);if(c>0){h=mx((V){h,0,0},(V){-52,0,0},ss(0,260,c)).r;h=fmaxf(h,-52);h+=ss(0,800,c)*(hill(x,z,-13000,6500,-17500,9500,3600,470,81)+hill(x,z,-15000,23500,-12000,27500,5200,620,91)+.9f*hill(x,z,-42000,30000,-30000,46000,14000,1500,101));}return h;}
#else
static f rivz(f x){return 135+ (fabsf(x)>250?1:0)*0 + 380*ss(200,1900,fabsf(x))*sinf((fabsf(x)-200)/900.f+(x<0?.4f:0)) + 500*ss(1500,6000,fabsf(x))*(fb(x/2600,3,3,5)-.35f);}
static f ground(f x,f z){f d=sqrtf(x*x+z*z);f far=ss(500,2600,d);f h=far*(fb(x/900,z/900,4,11)-.45f)*34;
 f n=-z+x*.12f;/* north */ f si=ss(2600,9500,n+900*(fb(x/2600,z/2600,3,21)-.5f));if(si>0)h+=si*(170+800*rg(x/6200+3,z/6200,7,31)+240*ss(9000,26000,n));
 f so=ss(1500,9000,-n);if(so>0)h+=so*(150*fb(x/3300,z/3300,5,41)-30);
 f sb=ss(38000,60000,d)*ss(-.15f,.55f,(z*.75f+x*.55f)/d);if(sb>0)h+=sb*(500+1900*rg(x/21000,z/21000,7,51));
 f r=fabsf(z-rivz(x));h=h*ss(70,900,r)-3.0f*(1-ss(44,58,r));return h;}
#endif
typedef struct{f h;int k;f a,b;}C; // what stands on the ground: 0 nothing 1 tree 2 wall 3 roof
static f tree(f x,f z,f cell,f R,f dn,unsigned s,int grid,f*id){int X=floorf(x/cell),Z=floorf(z/cell);f b=0;for(int i=-1;i<2;i++)for(int j=-1;j<2;j++){int a=X+i,c=Z+j;if(h1(a,c,s)>dn)continue;f q=grid?.5f:.15f+.7f*h1(a,c,s+1),w=grid?.5f:.15f+.7f*h1(a,c,s+2),r=R*(.65f+.7f*h1(a,c,s+3));f u=(a+q)*cell-x,v=(c+w)*cell-z,D=u*u+v*v;if(D<r*r){f h=r*.75f+sqrtf(r*r-D)*(.85f+.6f*h1(a,c,s+4));if(h>b){b=h;*id=h1(a,c,s+5);}}}return b;}
#ifdef ATHENS
static int sea(f x,f z){return coast(x,z)>150&&ground(x,z)<-49;}
static f sierra(f x,f z){return ss(25,160,mount(x,z));}
#else
static int sea(f x,f z){return 0;}
static f sierra(f x,f z){return ss(2300,5200,-z+x*.12f+900*(fb(x/2600,z/2600,3,21)-.5f));}
#endif
static f field(f x,f z,f*kind,f*edge){f a=.35f+fb(x/2400,z/2400,2,61)*.8f,c=cosf(a),s=sinf(a);f u=(x*c-z*s)/210,v=(x*s+z*c)/140;int V=floorf(v);u+=h1(V,3,62)*.8f;int U=floorf(u);*kind=h1(U,V,63);f e=fminf(fminf(u-U,U+1-u)*210,fminf(v-V,V+1-v)*140);*edge=e;return v*140;}
static f town(f x,f z){f d=sqrtf(x*x+z*z);if(z>rivz(x)-75)return 0;f w=1-ss(700,1900,d+500*(fb(x/500,z/500,2,71)-.5f));return w;}
static C stand(f x,f z,f t){C c={0,0,0,0};f r=fabsf(z-rivz(x));if(r<52)return c;f id=0;
 f tw=town(x,z);if(tw>0){f ca=.96f,sa=.28f,u=(x*ca-z*sa)/15.5f,v=(x*sa+z*ca)/13.f;int U=floorf(u),V=floorf(v);f p=u-U,q=v-V;if((U%5)&&(V%4)&&h1(U,V,72)<tw*.93f){f H=3.2f+3.4f*h1(U,V,73),m=.05f;if(p>m&&p<1-m&&q>m&&q<1-m){int o=h1(U,V,74)>.5f;f w=o?p:q,ed=fminf(w-m,1-m-w)/(0.5f-m);f R=H+ed*2.4f;c.h=R;c.k=ed<.03f?2:3;c.a=h1(U,V,75);c.b=H;return c;}}
   f h=tree(x,z,17,3.2f,.10f,81,0,&id);if(h>0){c.h=h;c.k=1;c.a=id;c.b=.5f;}return c;}
 if(r<120){f h=tree(x,z,9,5.2f,.62f*(1-ss(70,120,r))+.08f,82,0,&id);if(h>0){c.h=h*1.25f;c.k=1;c.a=id;c.b=.9f;}return c;}
 f sr=sierra(x,z);if(sr>.02f){f o=fb(x/420,z/420,4,83);f dn=sr*ss(.30f,.62f,o)*.95f;f h=tree(x,z,7.5f,4.6f,dn,84,0,&id);if(h>0){c.h=h;c.k=1;c.a=id;c.b=.15f;return c;}}
 if(sr<.5f){f k,e;f v=field(x,z,&k,&e);if(k<.36f){f a=.35f+fb(x/2400,z/2400,2,61)*.8f,ca=cosf(a),sa=sinf(a);if(e>7){f h=tree(x*ca-z*sa,x*sa+z*ca,10.5f,2.7f,.95f,85,1,&id);if(h>0){c.h=h;c.k=1;c.a=id;c.b=0;}}}
  else if(e<4){f h=tree(x,z,11,3.6f,.35f,86,0,&id);if(h>0){c.h=h;c.k=1;c.a=id;c.b=.6f;}}
  else {f h=tree(x,z,70,4.8f,.12f,87,0,&id);if(h>0){c.h=h;c.k=1;c.a=id;c.b=.3f;}
   int U=floorf(x/420),Z=floorf(z/420);if(h1(U,Z,88)<.4f){f p=x-(U+.5f)*420,q=z-(Z+.5f)*420;if(fabsf(p)<9&&fabsf(q)<5){c.k=fabsf(q)>4.7f?2:3;c.h=4.2f+(5-fabsf(q))*.5f;c.a=.3f;c.b=4.2f;}}}}
 return c;}
static f S[3];static V SKYH={.60,.72,.84};
static V soil(f x,f z,f h){f sr=sierra(x,z);f n=fb(x/60,z/60,4,91),m=fb(x/9,z/9,3,92);V g;f k,e;f v=field(x,z,&k,&e);
 if(k<.36f)g=(V){.31,.225,.13};else if(k<.60f){g=(V){.52,.40,.185};}else if(k<.76f){g=(V){.40,.33,.165};}else if(k<.90f)g=(V){.18,.215,.075};else g=(V){.27,.175,.105};
 f row=.5f+.5f*sinf(v*2.2f);g=ml(g,(.86f+.3f*n)*(.95f+.1f*row));if(e<3)g=mx(g,(V){.17,.18,.08},.7f);
 V w=mx((V){.30,.27,.13},(V){.36,.30,.20},ss(.45f,.7f,n));w=ml(w,.75f+.5f*m);g=mx(g,w,ss(.05f,.4f,sr));f tw=town(x,z);if(tw>0)g=mx(g,(V){.36,.29,.20},ss(0,.4f,tw));
 f r=fabsf(z-rivz(x));if(r<110)g=mx(ml((V){.42,.36,.24},.8f+.4f*m),g,ss(58,110,r));return g;}
int main(int n,char**v){int W=atoi(v[1]),H=atoi(v[2]),Q=2,WW=W*Q,HH=H*Q;S[0]=atof(v[4]);S[1]=atof(v[5]);S[2]=atof(v[6]);f l=sqrtf(S[0]*S[0]+S[1]*S[1]+S[2]*S[2]);for(int i=0;i<3;i++)S[i]/=l;
 f*O=calloc((size_t)W*H*4,4);const f CY=32.5f,VS=212.f/540.f;
#pragma omp parallel for schedule(dynamic,8)
 for(int i=0;i<W;i++){f*col=malloc(HH*16);for(int sub=0;sub<Q;sub++){memset(col,0,HH*16);f u=(i*Q+sub+.5f)/WW,th=(1-u)*2*M_PI,dx=sinf(th),dz=cosf(th);int top=HH;f t=560,pg=0;
   f pt=-1;while(t<95000&&top>0){f dt=t<1500?.5f:t<6000?t*.00042f:t*.0009f;t+=dt;f x=dx*t,z=dz*t;f g=t<9000?ground(x,z):ground(x,z);C c={0,0,0,0};if(t<16000&&t>600)c=stand(x,z,t);f hh=g+c.h-t*t/(2*7.4e6f);f e=(hh-CY)/t;int row=(int)((1-e/VS)*.5f*HH);if(row>=top){continue;}if(row<0)row=0;
     f ep=fmaxf(1.2f,t*.0012f);f gx=(ground(x+ep,z)-ground(x-ep,z))/(2*ep),gz=(ground(x,z+ep)-ground(x,z-ep))/(2*ep);f nx=-gx,nz=-gz,ny=1;V al;f ao=1,sh=1;f rv=fabsf(z-rivz(x));
     if(t>3000&&sea(x,z)){f k=.5f+.5f*fb(x/300,z/80,3,98);al=(V){0,0,0};c.k=0;f e2=ss(3000,30000,t);V w=mx((V){.030,.115,.215},(V){.16,.34,.52},e2);w=ml(w,.82f+.3f*k);f g2=powf(cl((dx*S[0]+dz*S[2])*.5f+.5f),14)*.5f;w.r+=g2*k;w.g+=g2*k*.95f;w.b+=g2*k*.85f;f fg=1-expf(-t/30000.f);V hz={.50f,.63f,.80f};w=mx(w,hz,fg*.8f);for(int y=row;y<top;y++){f*p=col+y*4;p[0]=w.r;p[1]=w.g;p[2]=w.b;p[3]=1;}top=row;continue;}
     if(c.k==1){f q=.5f;C a=stand(x+q,z,t),b=stand(x-q,z,t),d=stand(x,z+q,t),o=stand(x,z-q,t);f L=2.2f;nx=fmaxf(-L,fminf(L,-(a.h-b.h)));nz=fmaxf(-L,fminf(L,-(d.h-o.h)));f b2=c.b;V ol={.140,.150,.092},oak={.075,.098,.045},rp={.098,.135,.05};al=b2<.05f?ol:b2<.2f?oak:b2<.8f?mx(oak,rp,.5f):rp;al=ml(al,.72f+.6f*c.a);al=ml(al,.8f+.5f*vn(x*1.7f,z*1.7f,95));ao=.45f+.55f*cl((c.h-1.5f)/5);}
     else if(c.k==2){al=c.a<.6f?(V){.66,.62,.54}:(V){.50,.41,.29};nx=-dx;nz=-dz;ny=.05f;}
     else if(c.k==3){C a=stand(x+.4f,z,t),b=stand(x-.4f,z,t),d=stand(x,z+.4f,t),o=stand(x,z-.4f,t);nx=fmaxf(-1,fminf(1,-(a.h-b.h)/.8f));nz=fmaxf(-1,fminf(1,-(d.h-o.h)/.8f));al=ml((V){.30,.185,.125},.75f+.5f*c.a);al=ml(al,.8f+.4f*vn(x*1.3f,z*1.3f,96));}
     else {al=soil(x,z,g);if(t<680){al=mx((V){.34,.285,.205},al,ss(600,680,t));if(rv<50)c.k=4;}if(t<9000&&t>640){f m=0;for(int q=1;q<5;q++){f s=q*2.2f;C a=stand(x+S[0]*s,z+S[2]*s,t);if(a.h>s*S[1]+.6f)m=1;}sh=1-.85f*m;}}
     if(t>=16000||(t>6000&&c.k!=1)){f sr=sierra(x,z);f o=fb(x/420,z/420,4,83);al=mx(al,ml((V){.095,.125,.055},.8f+.5f*fb(x/70,z/70,3,97)),sr*ss(.28f,.6f,o)*.85f);if(t>16000&&sr<.5f)al=mx(al,(V){.27,.25,.13},.6f);}
     f nl=sqrtf(nx*nx+ny*ny+nz*nz);f D=(nx*S[0]+ny*S[1]+nz*S[2])/nl;D=cl(D)*sh;f up=.5f+.5f*ny/nl;V c3={al.r*(2.35f*D+.42f*up*ao),al.g*(2.18f*D+.50f*up*ao),al.b*(1.9f*D+.64f*up*ao)};
     if(rv<50&&!c.k&&t>600){f k=.55f+.12f*fb(x/6,z/2.2f,3,98);c3=mx((V){.10,.12,.075},(V){.50,.60,.70},k);}
     f fg=1-expf(-powf(t/26000.f,1.0f));V hz={.50f,.63f,.80f};hz=mx(hz,SKYH,ss(25000,70000,t));c3=mx(c3,hz,fg);
     int lo=row;if(c.k==3||c.k==2){int re=(int)((1-(g+c.b-t*t/(2*7.4e6f)-CY)/t/VS)*.5f*HH);if(re<row)re=row;f wd=cl(-dx*S[0]-dz*S[2]);V wa=c.a<.7f?(V){.47,.44,.38}:(V){.36,.28,.20};V w3={wa.r*(2.35f*wd+.30f),wa.g*(2.18f*wd+.35f),wa.b*(1.9f*wd+.43f)};w3=mx(w3,hz,fg);for(int y=re;y<top;y++){f*p=col+y*4;p[0]=w3.r;p[1]=w3.g;p[2]=w3.b;p[3]=1;}if(re<top)top=re;}else if(c.k==1&&top-row>3){int m=row+(top-row)*2/5;for(int y=m;y<top;y++){f*p=col+y*4,k=.62f-.3f*(y-m)/(f)(top-m);p[0]=c3.r*k;p[1]=c3.g*k;p[2]=c3.b*k*1.1f;p[3]=1;}top=m;}/* fill up to the horizon found so far */ for(int y=lo;y<top;y++){f*p=col+y*4;p[0]=c3.r;p[1]=c3.g;p[2]=c3.b;p[3]=1;}top=row;}
   for(int y=0;y<HH;y++){f*p=col+y*4,*o=O+((size_t)(y/Q)*W+i)*4;if(p[3]>0){for(int k=0;k<4;k++)o[k]+=p[k]/(Q*Q);}}}free(col);}
 FILE*F=fopen(v[3],"wb");fprintf(F,"P7\nWIDTH %d\nHEIGHT %d\nDEPTH 4\nMAXVAL 255\nTUPLTYPE RGB_ALPHA\nENDHDR\n",W,H);unsigned char*L=malloc(W*4);for(int y=0;y<H;y++){for(int x=0;x<W;x++){f*o=O+((size_t)y*W+x)*4;f a=o[3];for(int k=0;k<3;k++)L[x*4+k]=(int)(powf(cl(a>0?o[k]/a:SKYH.r),1/2.2f)*255+.5f);L[x*4+3]=(int)(cl(a)*255+.5f);}fwrite(L,4,W,F);}fclose(F);return 0;}
