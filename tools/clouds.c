// The clouds of the PC version: light walked through a real volume of cumulus, once, into one picture of the whole sky.
// gcc -O3 -march=native -ffast-math -fopenmp clouds.c -lm -o clouds && ./clouds W H cover out.ppm      R = sun, G = how solid, B = light from the sky.  u = azimuth (sun at u=.5), v = height 0..90 deg, denser near the horizon
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
#define N 128
#define M 48
typedef float f;static f *Bs,*Dt;
static inline unsigned hs(int x,int y,int z,unsigned s){unsigned h=x*374761393u+y*668265263u+z*2147483647u+s*1274126177u;h=(h^(h>>13))*1274126177u;h^=h>>16;h*=2246822519u;return h^(h>>13);}
static inline f h1(int x,int y,int z,unsigned s){return (hs(x,y,z,s)&0xffffff)/16777215.f;}
static inline int w_(int a,int p){a%=p;return a<0?a+p:a;}
static f per(f x,f y,f z,int p,unsigned s){int X=floorf(x),Y=floorf(y),Z=floorf(z);f u=x-X,v=y-Y,w=z-Z,r=0;f U=u*u*u*(u*(u*6-15)+10),V=v*v*v*(v*(v*6-15)+10),W=w*w*w*(w*(w*6-15)+10);
 for(int i=0;i<8;i++){int a=i&1,b=i>>1&1,c=i>>2;unsigned h=hs(w_(X+a,p),w_(Y+b,p),w_(Z+c,p),s);f t=(h&1023)/1023.f*6.2831853f,q=((h>>10)&1023)/511.5f-1,k=sqrtf(fmaxf(0,1-q*q));r+=((u-a)*k*cosf(t)+(v-b)*k*sinf(t)+(w-c)*q)*(a?U:1-U)*(b?V:1-V)*(c?W:1-W);}return r;}
static f wor(f x,f y,f z,int p,unsigned s){int X=floorf(x),Y=floorf(y),Z=floorf(z);f d=9;for(int a=-1;a<2;a++)for(int b=-1;b<2;b++)for(int c=-1;c<2;c++){int i=w_(X+a,p),j=w_(Y+b,p),k=w_(Z+c,p);f e=X+a+h1(i,j,k,s)-x,g=Y+b+h1(i,j,k,s+7)-y,h=Z+c+h1(i,j,k,s+13)-z;f q=e*e+g*g+h*h;if(q<d)d=q;}return 1-fminf(1,sqrtf(d));}
static inline f rm(f v,f a,f b,f c,f d){return c+(v-a)/(b-a)*(d-c);}
static inline f cl(f x){return x<0?0:x>1?1:x;}
static inline f ss(f a,f b,f x){x=cl((x-a)/(b-a));return x*x*(3-2*x);}
static f tx(const f*T,int n,f x,f y,f z){x*=n;y*=n;z*=n;int X=floorf(x),Y=floorf(y),Z=floorf(z);f u=x-X,v=y-Y,w=z-Z;X=w_(X,n);Y=w_(Y,n);Z=w_(Z,n);int X1=X+1==n?0:X+1,Y1=Y+1==n?0:Y+1,Z1=Z+1==n?0:Z+1;
#define A(a,b,c) T[((c)*n+(b))*n+(a)]
 f p=A(X,Y,Z)*(1-u)+A(X1,Y,Z)*u,q=A(X,Y1,Z)*(1-u)+A(X1,Y1,Z)*u,r=A(X,Y,Z1)*(1-u)+A(X1,Y,Z1)*u,s=A(X,Y1,Z1)*(1-u)+A(X1,Y1,Z1)*u;return (p*(1-v)+q*v)*(1-w)+(r*(1-v)+s*v)*w;}
static f COV=.42;static const f B0=1300,B1=3500,RE=6371000;
static f cover(f x,f z){f a=0,k=1,t=0;f u=x/5200.f+31.7f,v=z/5200.f+12.3f;for(int o=0;o<4;o++){a+=per(u,.5f+o*3.1f,v,4096,91+o)*k;t+=k;u*=2.13f;v*=2.13f;k*=.52f;}f r=sqrtf(x*x+z*z);return cl(.5f+a/t*1.55f-.34f*(1-ss(2500,7500,r)));}
static f dens(f x,f y,f z,f c,int fine){f h=(y-B0)/(B1-B0);if(h<=0||h>=1)return 0;f k=ss(1-COV-.10f,1-COV+.30f,c);if(k<=0)return 0;
 f top=.14f+.72f*k,pr=ss(0,.05f,h)*(1-ss(top*.45f,top,h));if(pr<=0)return 0;
 f b=tx(Bs,N,x/5200.f,y/5200.f,z/5200.f);f d=rm(b*pr,1-(.36f+.62f*k),1,0,1);if(d<=0)return 0;
 if(fine){f e=tx(Dt,N,x/900.f+h*.3f,y/900.f,z/900.f),e2=tx(Dt,N,x/260.f,y/260.f,z/260.f);e=e*.68f+e2*.32f;f m=h<.12f?1-e:e;d=rm(d,(1-m)*.42f,1,0,1);}
 return d<=0?0:fminf(1,d*2.6f)*(.55f+.45f*h);}
static f hg(f c,f g){return (1-g*g)/powf(1+g*g-2*g*c,1.5f)*.0795775f;}
int main(int n,char**v){int W=atoi(v[1]),H=atoi(v[2]);COV=atof(v[3]);Bs=malloc(N*N*N*4);Dt=malloc(N*N*N*4);
#pragma omp parallel for
 for(int k=0;k<N;k++)for(int j=0;j<N;j++)for(int i=0;i<N;i++){f x=(i+.5f)/N,y=(j+.5f)/N,z=(k+.5f)/N;f p=0,a=.5f;for(int o=0;o<5;o++){int q=4<<o;p+=per(x*q,y*q,z*q,q,o+1)*a;a*=.5f;}p=cl(.5f+p*1.1f);f w=wor(x*5,y*5,z*5,5,40)*.6f+wor(x*10,y*10,z*10,10,41)*.27f+wor(x*20,y*20,z*20,20,42)*.13f;Bs[(k*N+j)*N+i]=cl(rm(p,w-1,1,0,1)*.62f+w*.45f-.08f);
  Dt[(k*N+j)*N+i]=cl((wor(x*4,y*4,z*4,4,50)*.55f+wor(x*9,y*9,z*9,9,51)*.29f+wor(x*19,y*19,z*19,19,52)*.16f)*1.25f-.05f);}
 unsigned char*O=calloc(W*H,3);const f el=42*M_PI/180;f S[3]={0,sinf(el),-cosf(el)};
#pragma omp parallel for schedule(dynamic,2)
 for(int j=0;j<H;j++){f q=1-(j+.5f)/H;f e=powf(q,1.35f)*M_PI/2;for(int i=0;i<W;i++){f az=(i+.5f)/W*2*M_PI-M_PI;f d[3]={sinf(az)*cosf(e),sinf(e),-cosf(az)*cosf(e)};
   f s=d[1];f b=RE*s;f t0=-b+sqrtf(b*b+2*RE*B0),t1=-b+sqrtf(b*b+2*RE*B1);if(t0>70000)continue;t1=fminf(t1,t0+16000);int st=e<.12f?170:130;f dt=(t1-t0)/st,ja=h1(i,j,3,99);f T=1,L=0,A=0,mu=d[0]*S[0]+d[1]*S[1]+d[2]*S[2];f ph=(hg(mu,.62f)*.55f+hg(mu,-.18f)*.45f)*12.566f;ph=fminf(ph,3.2f);
   f far=0;for(int k=0;k<st&&T>.012f;k++){f t=t0+(k+ja)*dt;f x=d[0]*t,z=d[2]*t,y=d[1]*t+(x*x+z*z)/(2*RE);f c=cover(x,z);f D=dens(x,y,z,c,1);if(D<=.003f)continue;f sg=D*.014f*1.0f;
     f o=0,l=60;f px=x,py=y,pz=z;for(int m=0;m<7;m++){px+=S[0]*l;py+=S[1]*l;pz+=S[2]*l;o+=dens(px,py,pz,m<3?c:cover(px,pz),m<4)*l*.014f;l*=1.55f;}
     f h=cl((y-B0)/(B1-B0));f li=expf(-o)*ph*.62f+expf(-o*.28f)*.42f+expf(-o*.09f)*.13f;li*=1-.55f*expf(-D*9);f am=(.35f+.65f*sqrtf(h))*(.55f+.45f*expf(-o*.2f));f a=1-expf(-sg*dt);L+=T*a*li;A+=T*a*am;far+=T*a*t;T*=1-a;}
   f al=1-T;if(al>.004f){L/=al;A/=al;far/=al;}al=cl(al*1.013f);al*=expf(-far/52000.f);
   // threads of ice far above
   {f t=8500/fmaxf(s,.07f);f x=d[0]*t/21000.f,z=d[2]*t/21000.f;f wx=per(x*.7f,3.3f,z*.7f,512,70)*1.4f,wz=per(x*.7f,7.3f,z*.7f,512,71)*1.4f;f g=0,a=.5f,X=x*.55f+wx,Z=z*2.6f+wz;for(int o=0;o<6;o++){g+=per(X,o+.4f,Z,4096,72+o)*a;X*=2.2f;Z*=2.05f;a*=.56f;}f m=ss(.0f,.5f,per(x*.33f+9,.5f,z*.33f,512,80)+.12f);f ci=cl(g*1.9f+.12f)*m*.42f*ss(.12f,.4f,s);f na=al+(1-al)*ci;if(na>.003f){L=(L*al+1.02f*(1-al)*ci)/na;A=(A*al+.9f*(1-al)*ci)/na;}al=na;}
   unsigned char*o=O+(j*W+i)*3;f di=h1(i,j,5,77)-.5f;o[0]=(int)(cl(sqrtf(L/2.4f))*255+.5f+di*.8f);o[1]=(int)(cl(al)*255+.5f);o[2]=(int)(cl(A)*255+.5f);}}
 FILE*F=fopen(v[4],"wb");fprintf(F,"P6\n%d %d\n255\n",W,H);fwrite(O,3,W*H,F);fclose(F);return 0;}
