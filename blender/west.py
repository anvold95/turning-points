"""The street west of the Great Mosque of Cordoba, stone by stone.  KIND=gate|plain|alc|pave   LO=1: the light body.
Metres in here, 0.8 game units each. Front = -Y. One bay is 8.75 m, from the middle of one buttress to the middle of the next.
The front follows what is described of the Bab al-Wuzara (855) and the gates of al-Hakam II: a door under a lintel of wedges, over it a blind horseshoe arch of
stone and brick in a square frame, a window with a stone lattice on each side, a small blind arcade, an eave on rolled brackets, stepped merlons;
ashlar laid one stretcher, two or three headers. The sizes are fitted to the bay of the game, not taken from a survey."""
import bpy,math,random,os,sys,numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
K=os.environ.get('KIND','gate');LO=os.environ.get('LO')=='1';random.seed({'gate':7,'plain':11,'alc':5,'tower':9,'pave':3}[K]);R=np.random.default_rng(7);U=random.uniform
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;HB=4.375;BW=.88;BP=1.0;W=HB-BW;C=.41;H=9.02
RAMP={'r_stone':[(.30,.215,.135),(.43,.325,.215),(.54,.43,.30),(.64,.545,.41)],'r_carve':[(.50,.41,.29),(.61,.52,.39),(.70,.62,.49)],'r_brick':[(.33,.105,.058),(.45,.155,.085),(.53,.225,.13)],'r_wood':[(.085,.045,.022),(.14,.078,.040),(.21,.125,.068)],'r_iron':[(.03,.028,.026),(.07,.06,.05)],'r_mortar':[(.30,.235,.155),(.40,.32,.22)],'r_pave':[(.15,.115,.08),(.25,.20,.145),(.36,.30,.215)],'r_earth':[(.43,.30,.185),(.53,.385,.25),(.61,.465,.32)],'r_dust':[(.20,.15,.10),(.28,.22,.15)]}
G={}
def m_(n):return G.setdefault(n,dict(v=[],f=[],t=[],b=[]))
def add(n,P,F,t,b=0):g=m_(n);k=len(g['v']);g['v']+=[tuple(p) for p in P];g['f']+=[[i+k for i in f] for f in F];g['t']+=[t]*len(P);g['b']+=[b]*len(P)
def box(n,x0,x1,y0,y1,z0,z1,t=None,j=.008,b=.014,yaw=0,taper=0):
    t=random.random() if t is None else t;j=0 if LO else j;c=lambda:3 if random.random()<.05 else 1
    if n in('r_stone','r_carve','r_brick','r_earth') and not LO and b and (x1-x0>.2):b=b
    P=[[x+U(-j,j)*c(),y+U(-j,j)*c(),z+U(-j,j)] for z in(z0,z1) for y in(y0,y1) for x in(x0,x1)]
    if yaw:
        cx,cy=(x0+x1)/2,(y0+y1)/2;P=[[cx+(p[0]-cx)*math.cos(yaw)-(p[1]-cy)*math.sin(yaw),cy+(p[0]-cx)*math.sin(yaw)+(p[1]-cy)*math.cos(yaw),p[2]] for p in P]
    add(n,P,[[0,2,3,1],[4,5,7,6],[0,1,5,4],[2,6,7,3],[0,4,6,2],[1,3,7,5]],t,b)
def wedge(n,cx,cz,r0,r1,a0,a1,y0,y1,t=None,b=.008,q=1,sq=1):
    t=random.random() if t is None else t;A=[a0+(a1-a0)*i/q for i in range(q+1)];pt=lambda r,a:(cx+r*math.cos(a),cz+r*math.sin(a)*sq);r0_=[pt(r0,a) for a in A];r1_=[pt(r1,a) for a in A][::-1];L=r0_+r1_;m=len(L)
    add(n,[(x,y0,z) for x,z in L]+[(x,y1,z) for x,z in L],[list(range(m)),list(range(2*m-1,m-1,-1))]+[[i,i+m,(i+1)%m+m,(i+1)%m] for i in range(m)],t,b)
def holes(L):return lambda x0,x1,z0,z1:next((h for h in L if x1>h[0]+.01 and x0<h[1]-.01 and z1>h[2]+.01 and z0<h[3]-.01),None)
def wall(x0,x1,y,z0,z1,cut=[],d=.30,n='r_stone'):
    h_=holes(cut);z=z0;k=random.randrange(4)
    while z<z1-.02:
        ze=min(z1,z+C);x=x0;k=random.randrange(4)
        while x<x1-.02:
            w=U(.82,1.02) if k%4==0 else U(.27,.36);k+=1;e=min(x+w,x1)
            if x1-e<.15:e=x1
            seg=[(x,e)]
            for h in cut:
                if ze>h[2]+.02 and z<h[3]-.02:seg=[q for a,b in seg for q in((a,min(b,h[0])),(max(a,h[1]),b)) if q[1]-q[0]>.045]
            for a,b in seg:
                yy=y+(U(.018,.055) if random.random()<.10 else U(-.012,.012));box(n,a+.005,b-.005,yy,y+d,z+.005,ze-.005)
            x=e
        z=ze
def merl(x0,x1,y,d,z,n=None):
    box('r_carve',x0,x1,y-.09,y+d,z,z+.15);w_=.98;n=n or max(1,round((x1-x0)/w_));w=(x1-x0)/n
    for i in range(n):
        cx=x0+(i+.5)*w
        for j in range(5):hw=w*.45*(1-j/5.3);box('r_carve',cx-hw,cx+hw,y+.02,y+.36,z+.15+j*.165,z+.15+(j+1)*.165-.004,None,.005,.01)
def leaf(n,cx,cz,y,a,s,t=.75,h=.03):
    P=[];ca,sa=math.cos(a),math.sin(a)
    for u,v in((0,0),(.3,.36),(.7,.30),(1.05,0),(.7,-.30),(.3,-.36)):P.append((cx+(u*ca-v*sa)*s,cz+(u*sa+v*ca)*s))
    mx=(cx+.45*ca*s,cz+.45*sa*s);add(n,[(p[0],y,p[1]) for p in P]+[(mx[0],y-h,mx[1])],[[i,6,(i+1)%6] for i in range(6)],t)
def horseshoe(cx,cz,r0,r1,n,y,d,a=.30,brick=True,bn=4,relief=False):
    a0,a1=-a,math.pi+a;da=(a1-a0)/n
    for i in range(n):
        b0,b1=a0+i*da,a0+(i+1)*da
        if i%2==0 or not brick:
            wedge('r_carve',cx,cz,r0,r1,b0+.006/r1,b1-.006/r1,y-.03+U(-.006,.006),y+d,None,.010,2 if not LO else 1)
            if relief and not LO:
                am=(b0+b1)/2
                for q in range(5):
                    r=r0+.12+(r1-r0-.22)*q/4;px,pz=cx+r*math.cos(am),cz+r*math.sin(am)
                    for s_ in(-1,1):leaf('r_carve',px,pz,y-.032,am+s_*1.0,.085 if q else .07)
                    leaf('r_carve',px,pz,y-.032,am,.075)
        elif LO:wedge('r_brick',cx,cz,r0,r1,b0,b1,y-.015,y+d)
        else:
            for k in range(bn):wedge('r_brick',cx,cz,r0+U(0,.01),r1-U(0,.01),b0+da*k/bn+.004/r1,b0+da*(k+1)/bn-.004/r1,y-.015+U(-.006,.006),y+d,None,.005)
    return a0,a1
def band(cx,cz,r,w,a0,a1,y,d,beads):
    q=36 if not LO else 14
    for i in range(q):wedge('r_carve',cx,cz,r,r+w,a0+(a1-a0)*i/q,a0+(a1-a0)*(i+1)/q,y,y+d,.8,0)
    if beads and not LO:
        for i in range(beads):b0=a0+(a1-a0)*(i+.12)/beads;b1=a0+(a1-a0)*(i+.88)/beads;wedge('r_carve',cx,cz,r+w+.015,r+w+.075,b0,b1,y+.015,y+d,.6,.006)
def lathe(n,x,y,P,k,t):
    A=[2*math.pi*i/k for i in range(k)];add(n,[(x+r*math.cos(a),y+r*math.sin(a),z) for r,z in P for a in A],[[i*k+j,i*k+(j+1)%k,(i+1)*k+(j+1)%k,(i+1)*k+j] for i in range(len(P)-1) for j in range(k)],t)
def corbel(x,y,z,w):# a bracket of rolls, one under the other
    n=4
    for i in range(n):
        r=.055;cy=y-.30+i*.085;cz=z-.055-i*.075;k=10 if not LO else 5;P=[(xx,cy+r*math.cos(a),cz+r*math.sin(a)) for xx in(x-w/2,x+w/2) for a in [2*math.pi*j/k for j in range(k)]];add('r_carve',P,[[j,(j+1)%k,k+(j+1)%k,k+j] for j in range(k)]+[list(range(k))[::-1],list(range(k,2*k))],.6)
    box('r_carve',x-w/2+.012,x+w/2-.012,y-.28,y+.02,z-.05,z,.5,0,0)
def eave(x0,x1,y,z):
    x=x0+.18
    while x<x1-.1:corbel(x,y,z,.17);x+=.44
    x=x0
    while x<x1-.02:e=min(x1,x+U(.6,.95));e=x1 if x1-e<.2 else e;box('r_carve',x+.003,e-.003,y-.40,y+.1,z,z+.13);x=e
def lattice(cx,z0,w,h,y):# a stone screen: a star pattern cut through one slab
    box('r_iron',cx-w/2,cx+w/2,y+.10,y+.12,z0,z0+h+w/2,.0,0,0)
    s=w/4 if not LO else w/3;t=.020
    def bar(xa,za,xb,zb):
        L=math.hypot(xb-xa,zb-za);nx,nz=-(zb-za)/L*t,(xb-xa)/L*t;add('r_carve',[(xa+nx,yy,za+nz) if k==0 else (xb+nx,yy,zb+nz) if k==1 else (xb-nx,yy,zb-nz) if k==2 else (xa-nx,yy,za-nz) for yy in(y,y+.09) for k in range(4)],[[0,1,2,3],[7,6,5,4],[0,4,5,1],[1,5,6,2],[2,6,7,3],[3,7,4,0]],.8)
    ins=lambda x,z:abs(x-cx)<=w/2+.001 and z>=z0-.001 and (z<=z0+h or math.hypot(x-cx,z-z0-h)<=w/2+.02)
    for i in range(-1,int((h+w/2)/s)+2):
        for j in range(4 if not LO else 3):
            x=cx-w/2+j*s;z=z0+i*s;m=(x+s/2,z+s/2);E=[(x+s/2,z),(x+s,z+s/2),(x+s/2,z+s),(x,z+s/2)];q=s*.21;I=[(m[0]-q,m[1]),(m[0],m[1]-q),(m[0]+q,m[1]),(m[0],m[1]+q)]
            for a in range(4):
                p,p2=E[a],E[(a+1)%4]
                if ins(*p) and ins(*p2):bar(*p,*p2)
            for a in range(4):
                p=E[a];c_=[(x,z),(x+s,z),(x+s,z+s),(x,z+s)][a]
                if ins(*p) and ins(*c_):bar(*p,*c_)
def buttress():
    for s in(-1,1):
        a,b=sorted((s*W,s*HB));wall(a,b,-BP,0,H,d=.28);z=0
        while z<H-.02:
            y=-BP
            while y<-.01:
                e=min(0,y+U(.3,.72));e=0 if -e<.15 else e;x=s*W;box('r_stone',*(sorted((x+s*U(0,.02),x+s*.3))),y+.005,e-.005,z+.005,min(H,z+C)-.005);y=e
            z+=C
        a,b=sorted((s*(W+.04),s*HB));box('r_mortar',a,b,-BP+.05,.4,0,H,.5,0,0);merl(a if s>0 else a,b,-BP,1.35,H,1);box('r_stone',*sorted((s*(W-.05),s*HB)),-BP-.07,-.0,0,.34)
def base():
    x=-W+.05
    while x<W-.06:e=min(W-.05,x+U(.6,1.));yield x,e;x=e
if K=='gate':
    DW=1.12;DH=2.72;AR=1.18;OR=1.92;AX=2.22;CZ=4.28;AT=6.55;wx=2.86;a_=.30
    wall(-W,W,0,0,H,[(-AX,AX,0,AT),(-1.65,1.65,AT+.18,8.08)]+[(s*wx-.42,s*wx+.42,3.0,5.5) for s in(-1,1)]);box('r_mortar',-W,-AX+.05,.12,.5,0,H,.5,0,0);box('r_mortar',AX-.05,W,.12,.5,0,H,.5,0,0);box('r_mortar',-AX,AX,.12,.5,AT,H,.5,0,0);box('r_mortar',-AX,AX,.42,.6,0,AT,.5,0,0);buttress();merl(-W,W,0,.45,H);eave(-W,W,0,H-.13-.02)
    # the door: wedges in the lintel, courses of ashlar in the field of the arch, the arch, the frame
    for i in range(11):x0=-1.42+i*2.84/11;box('r_carve' if i%2==0 else 'r_brick',x0+.004,x0+2.84/11-.004,.0+U(-.006,.006),.4,DH,DH+.52,None,.004,.008)
    for r_ in range(6):
        z0=DH+.54+r_*.41;hw=min(OR,1.45);x=-hw;k=r_
        while x<hw-.02:
            w=U(.55,.75) if k%3==0 else U(.26,.36);k+=1;e=min(hw,x+w);e=hw if hw-e<.14 else e;xm,zm=max(abs(x),abs(e)),z0
            if math.hypot(min(abs(x),abs(e)) if x*e>0 else 0,max(0,z0-CZ))<AR+.02:box('r_stone',x+.004,e-.004,.045+U(-.008,.008),.3,z0+.004,z0+.406,None,.006,.010)
            x=e
    a0,a1=horseshoe(0,CZ,AR,OR,19,0,.35,a_,True,4,True);band(0,CZ,OR+.015,.06,a0,a1,-.055,.2,72)
    # what stands between the arch and its frame: a field of leaves cut in the stone
    box('r_carve',-AX+.2,AX-.2,.085,.35,CZ-.7,AT-.2,.35,0,0)
    st=.21 if not LO else .5
    for s in(-1,1):
        for gx in np.arange(.10,AX-.30,st):
            for gz in np.arange(CZ-.45,AT-.30,st):
                if math.hypot(gx,gz-CZ)<OR+.24:continue
                for q in range(4 if not LO else 2):leaf('r_carve',s*gx,gz,.084,q*math.pi/2+.78*((round(gx/st)+round(gz/st))%2),st*.52,.8,.045)
    for x0,x1,z0,z1 in((-AX,AX,AT-.21,AT),(-AX,-AX+.21,CZ-.62,AT-.21),(AX-.21,AX,CZ-.62,AT-.21)):
        v=x1-x0<1;p=z0 if v else x0;e_=z1 if v else x1
        while p<e_-.02:
            e=min(e_,p+U(.55,.95));e=e_ if e_-e<.2 else e;box('r_carve',*((x0,x1) if v else (p+.002,e-.002)),-.055,.3,*((p+.002,e-.002) if v else (z0,z1)));p=e
        if not LO:
            for q in np.arange((z0 if v else x0)+.05,(z1 if v else x1)-.07,.125):box('r_carve',*((x0+.06,x1-.06) if v else (q,q+.085)),-.078,-.05,*((q,q+.085) if v else (z0+.06,z1-.06)),.8,.0,.005)
    for s in(-1,1):# jambs, the stone the arch springs from
        a,b=sorted((s*DW*1.0,s*AX));z=0
        while z<CZ-.62:
            x=a
            while x<b-.02:e=min(b,x+U(.34,.8));e=b if b-e<.16 else e;box('r_stone',x+.004,e-.004,U(-.010,.010),.4,z+.004,min(CZ-.62,z+C)-.004);x=e
            z+=C
        a,b=sorted((s*(DW-.03),s*(AX-.0)));
        a,b=sorted((s*AR*.93,s*AX));box('r_carve',a,b,-.075,.35,CZ-.62,CZ-.50)
        # the window beside it, its own small arch and frame
        cx=s*wx;lattice(cx,3.28,.50,1.02,.03);a0,a1=horseshoe(cx,4.32,.27,.40,11,0,.2,.32,True,1);
        for q in(-1,1):box('r_carve',*sorted((cx+q*.27,cx+q*.42)),-.02,.3,3.0,4.22);
        box('r_carve',cx-.42,cx+.42,-.06,.3,3.0,3.14);box('r_carve',cx-.42,cx+.42,-.02,.3,3.14,3.28)
        box('r_carve',cx-.42,cx+.42,.06,.3,4.3,5.5,.45,0,0);box('r_carve',cx-.44,cx+.44,-.05,.2,5.36,5.5);
        for q in(-1,1):box('r_carve',*sorted((cx+q*.36,cx+q*.44)),-.05,.2,4.22,5.36,.7)
        for j in range(5):box('r_carve',cx+(.36*(1-j/5.2))*-1,cx+.36*(1-j/5.2),.03,.2,4.83+j*.095,4.83+(j+1)*.095-.003,None,.003,.006)
        # a blind niche low down
    for i in range(3):# three small blind arches over the frame, on little columns
        cx=(i-1)*1.06;horseshoe(cx,7.36,.33,.50,11,0,.2,.36,True,1);box('r_mortar',cx-.45,cx+.45,.10,.3,AT+.18,7.8,.2,0,0)
    box('r_carve',-1.65,1.65,-.05,.3,AT+.18,AT+.30);box('r_carve',-1.65,1.65,-.05,.3,7.98,8.08);box('r_carve',-1.65,1.65,.05,.3,7.2,7.98,.5,0,0)
    for i in range(4):x=(i-1.5)*1.06;lathe('r_carve',x,-.0,[(.095,AT+.30),(.095,AT+.36),(.062,AT+.40),(.055,AT+.72),(.075,AT+.76),(.115,AT+.90),(.125,AT+.96),(0,AT+.96)],10 if not LO else 5,.7)
    # doors of planks under iron, open to nobody at this hour
    n=8
    for i in range(n):x0=-DW+i*2*DW/n;box('r_wood',x0+.004,x0+2*DW/n-.004,.20+U(-.004,.004),.30,.07,DH,None,.002,.005)
    for zz in(.40,1.02,1.64,2.26):
        box('r_iron',-DW+.03,DW-.03,.182,.21,zz-.055,zz+.055,.4,.001,.004)
        if not LO:
            for x in np.arange(-DW+.11,DW-.05,.145):
                P=[(x+.027*math.cos(a)*c,.182-.026*q,zz+.027*math.sin(a)*c) for c,q in((1,0),(.75,.62),(.02,1)) for a in np.linspace(0,2*math.pi,9)[:-1]];add('r_iron',P,[[r*8+i,r*8+(i+1)%8,(r+1)*8+(i+1)%8,(r+1)*8+i] for r in range(2) for i in range(8)],.9)
    for s in(-1,1):
        P=[];k=14;q=6
        for i in range(k):
            a=2*math.pi*i/k
            for j in range(q):b=2*math.pi*j/q;r=.085+.013*math.cos(b);P.append((s*.16+r*math.cos(a),.155+.013*math.sin(b),1.33+r*math.sin(a)))
        add('r_iron',P,[[i*q+j,i*q+(j+1)%q,((i+1)%k)*q+(j+1)%q,((i+1)%k)*q+j] for i in range(k) for j in range(q)],.7)
    box('r_carve',-1.4,1.4,-.40,.4,-.05,.075);box('r_carve',-1.7,1.7,-.74,-.39,-.05,.0)
if K=='plain':
    cut=[(-.42,.42,4.6,7.1)];wall(-W,W,0,0,H,cut);box('r_mortar',-W,W,.12,.5,0,H,.5,0,0);buttress();merl(-W,W,0,.45,H)
    cx=0;lattice(cx,4.88,.50,1.02,.03);horseshoe(cx,5.92,.27,.40,11,0,.2,.32,True,1)
    for q in(-1,1):box('r_carve',*sorted((cx+q*.27,cx+q*.42)),-.02,.3,4.6,5.82);box('r_carve',*sorted((cx+q*.36,cx+q*.44)),-.05,.2,5.82,6.96,.7)
    box('r_carve',cx-.42,cx+.42,-.06,.3,4.6,4.74);box('r_carve',cx-.42,cx+.42,-.02,.3,4.74,4.88);box('r_carve',cx-.42,cx+.42,.06,.3,5.9,7.1,.45,0,0);box('r_carve',cx-.44,cx+.44,-.05,.2,6.96,7.1)
    for x,e in base():box('r_stone',x+.004,e-.004,-.12+U(-.01,.01),.1,0,.36)
if K=='alc':
    # rammed earth: lifts as high as a shuttering board, the holes where the beams went through, a foot of stone
    z=.82;wall(-HB,HB,0,0,.82,d=.3)
    while z<8.3:
        x=-HB
        while x<HB-.05:
            e=min(HB,x+U(2.0,2.6));e=HB if HB-e<.5 else e;box('r_earth',x+.004,e-.004,.05+U(-.014,.014),.4,z+.005,z+.845,None,.012,.022)
            if not LO:
                for q in np.arange(x+.45,e-.2,.86):box('r_iron',q,q+.085,.022,.03,z+.02,z+.115,.0,.004,0)
            x=e
        z+=.85
    box('r_mortar',-HB,HB,.12,.5,0,8.4,.4,0,0);x=-HB
    while x<HB-.05:e=min(HB,x+U(.6,.9));e=HB if HB-e<.25 else e;box('r_stone',x+.003,e-.003,-.03,.62,z,z+.14);x=e
    for i in range(5):
        cx=-HB+(i+.5)*1.75;box('r_earth',cx-.44,cx+.44,.03,.52,z+.14,z+.92,None,.012,.03);add('r_stone',[(cx-.47,.0,z+.92),(cx+.47,.0,z+.92),(cx+.47,.55,z+.92),(cx-.47,.55,z+.92),(cx,.275,z+1.22)],[[0,1,4],[1,2,4],[2,3,4],[3,0,4],[3,2,1,0]],.6)
if K=='tower':
    # one of the square towers of the Alcazar: 4.75 m across, rammed earth on a foot of ashlar
    T_=2.375;H_=12.3
    def side(q,fn):
        for n_ in G:G[n_]['_']=len(G[n_]['v'])
        fn();c,s_=[(1,0),(0,1),(-1,0),(0,-1)][q]
        for n_ in G:
            g=G[n_];k=g.get('_',0);g['v'][k:]=[(x*c-y*s_,x*s_+y*c,z) for x,y,z in g['v'][k:]];g['_']=len(g['v'])
    def face():
        wall(-T_,T_,-T_,0,1.23,d=.3);z=1.23
        while z<H_-.3:
            m=U(-.5,.5)
            for a,b in((-T_,m),(m,T_)):
                box('r_earth',a+.004,b-.004,-T_+.04+U(-.014,.014),-T_+.4,z+.005,z+.845,None,.012,.022)
                if not LO:
                    for q in np.arange(a+.4,b-.2,.86):box('r_iron',q,q+.085,-T_+.012,-T_+.02,z+.02,z+.115,.0,.004,0)
            z+=.85
        box('r_stone',-T_-.07,T_+.07,-T_-.07,-T_+.4,z,z+.15)
        for i in range(3):
            cx=-T_+.52+i*(T_*2-1.04)/2;box('r_earth',cx-.44,cx+.44,-T_+.02,-T_+.50,z+.15,z+.95,None,.012,.03);y0=-T_-.01;add('r_stone',[(cx-.47,y0,z+.95),(cx+.47,y0,z+.95),(cx+.47,y0+.54,z+.95),(cx-.47,y0+.54,z+.95),(cx,y0+.27,z+1.25)],[[0,1,4],[1,2,4],[2,3,4],[3,0,4],[3,2,1,0]],.6)
    for q in range(4):side(q,face)
    box('r_mortar',-T_+.1,T_-.1,-T_+.1,T_-.1,0,H_-.2,.4,0,0)
if K=='pave':
    X=14.4;Y=8.75;y=0
    while y<Y-.02:
        d=U(.44,.74);d=Y-y if Y-y-d<.25 else d;x=0
        while x<X-.02:
            w=U(.42,1.05);w=X-x if X-x-w<.25 else w;mid=1-min(1,abs(x+w/2-X/2)/(X/2));zz=.012+.035*(1-mid)*1+U(-.006,.006)
            if random.random()>.025:box('r_pave',x+.012,x+w-.012,y+.012,y+d-.012,-.12,zz,None,.012,.02,U(-.012,.012))
            x+=w
        y+=d
    box('r_dust',0,X,0,Y,-.2,-.004,.5,0,0)
A=.8;obs=[]
for n,g in G.items():
    me=bpy.data.meshes.new(n);me.from_pydata(g['v'],[],g['f']);import bmesh;bm=bmesh.new();bm.from_mesh(me);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(me);bm.free();a=me.attributes.new('t','FLOAT','POINT');a.data.foreach_set('value',g['t']);mt=bpy.data.materials.new(n);mt.use_nodes=True;me.materials.append(mt);o=bpy.data.objects.new(n,me);S.collection.objects.link(o)
    if not LO:
        vw=np.array(g['b'],'f');mxb=max(vw.max(),1e-4)
        if mxb>1e-3:
            at=me.attributes.new('bevel_weight_vert','FLOAT','POINT');at.data.foreach_set('value',vw/mxb);ae=me.attributes.new('bevel_weight_edge','FLOAT','EDGE');ei=np.empty(len(me.edges)*2,int);me.edges.foreach_get('vertices',ei);ae.data.foreach_set('value',(vw/mxb)[ei.reshape(-1,2)[:,0]]);b=o.modifiers.new('b','BEVEL');b.width=float(mxb);b.segments=1 if n!='r_pave' else 2;b.limit_method='WEIGHT';b.harden_normals=True
        me.polygons.foreach_set('use_smooth',[True]*len(me.polygons)) if mxb>1e-3 else None
    obs.append(o)
bpy.context.view_layer.update();dg=bpy.context.evaluated_depsgraph_get();E=[]
for o in obs:
    me=bpy.data.meshes.new_from_object(o.evaluated_get(dg));v=np.empty(len(me.vertices)*3,'f');me.vertices.foreach_get('co',v);E.append((o.name,me,v.reshape(-1,3)))
VV=[];FF=[];k=0
for n,me,v in E:VV+=v.tolist();FF+=[[i+k for i in p.vertices] for p in me.polygons];k+=len(v)
# the neighbours shade the ends of the bay too
if K not in('pave','tower'):
    q=len(VV);Q=np.array(VV);n0=len(FF)
    for s in(-1,1):
        P=Q+np.array([s*2*HB,0,0]);m=len(VV);VV+=P.tolist();FF+=[[i+m for i in f] for f in FF[:n0] ]
    m=len(VV);VV+=[(-30,-30,0),(30,-30,0),(30,1,0),(-30,1,0)];FF+=[[m,m+1,m+2,m+3]]
bv=BVHTree.FromPolygons(VV,FF);D=R.normal(size=(30,3));D/=np.linalg.norm(D,axis=1)[:,None]
def ramp(n,t):
    L=np.array(RAMP[n]);u=np.clip(t,0,.9999)*(len(L)-1);i=u.astype(int);f=(u-i)[:,None];return L[i]*(1-f)+L[i+1]*f
tot=0
for n,me,v in E:
    t=np.zeros(len(v),'f');me.attributes['t'].data.foreach_get('value',t);md=.75;nl=len(me.loops);col=np.zeros((nl,3));fa=np.zeros(len(me.polygons));cache={}
    for p in me.polygons:
        c=np.array(p.center);n_=np.array(p.normal);sm=0
        for l,vi in zip(p.loop_indices,p.vertices):
            q=v[vi]+(c-v[vi])*(.30 if p.area>.004 else .5);k=(round(q[0],2),round(q[1],2),round(q[2],2),round(n_[0],1),round(n_[1],1),round(n_[2],1));a=cache.get(k)
            if a is None:
                d=D+n_*1.02;d/=np.linalg.norm(d,axis=1)[:,None]+1e-9;g=Vector(q+n_*.004);a=0
                for w in d:h=bv.ray_cast(g,Vector(w),md);a+=1 if h[3] is None else (h[3]/md)**1.1*.75
                a/=len(d);cache[k]=a
            sm+=a;col[l]=(t[vi],a,0)
        fa[p.index]=sm/len(p.vertices)
    cc=ramp(n,.12+.76*col[:,0])*np.clip(.27+.86*col[:,1],0,1)[:,None]**np.array([1.05,1.2,1.35]);ca=me.color_attributes.new('Color','FLOAT_COLOR','CORNER');ca.data.foreach_set('color',np.c_[np.clip(cc,0,1),np.ones(nl)].astype('f').ravel());me.color_attributes.active_color=ca
    # nothing that nobody can see goes along
    import bmesh
    bm=bmesh.new();bm.from_mesh(me);bm.verts.ensure_lookup_table();kill=[f for f in bm.faces if fa[f.index]<.035 or (K!='tower' and f.normal.y>.9 and f.calc_center_median().y>.25) or (K!='pave' and f.normal.z<-.99 and f.calc_center_median().z<.02) or (K=='pave' and f.normal.z<-.5)];bmesh.ops.delete(bm,geom=kill,context='FACES');bm.to_mesh(me);bm.free()
    for q in [q.name for q in me.attributes if q.name in('t','bevel_weight_vert','bevel_weight_edge')]:me.attributes.remove(me.attributes[q])
    ob=bpy.data.objects[n];ob.modifiers.clear();ob.data=me;ob.scale=(A,A,A);tot+=sum(len(p.vertices)-2 for p in me.polygons)
if K in('gate','plain') and not LO:
    P=[];F_=[]
    for n,me,v in E:
        q=np.empty(len(me.vertices)*3,'f');me.vertices.foreach_get('co',q);k=len(P);P+=q.reshape(-1,3).tolist();F_+=[[i+k for i in p.vertices] for p in me.polygons]
    b2=BVHTree.FromPolygons(P,F_);bad=[];nn={}
    for x in np.arange(-W+.1,W-.1,.13):
        for z in np.arange(.5,H-.3,.13):
            h=b2.ray_cast(Vector((x,-3,z)),Vector((0,1,0)))
            if h[0] is None:bad.append((round(x,2),round(z,2)))
            elif h[1].y>.2:nn['flip']=nn.get('flip',0)+1;bad.append((round(x,2),round(z,2)))
    print('holes',len(bad),bad[:12],nn)
print(K,LO,'triangles',tot);bpy.ops.object.select_all(action='SELECT');bpy.context.view_layer.objects.active=obs[0];bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
OUT=os.path.abspath('m/_raw_west_%s%s.glb'%(K,'_lo' if LO else ''));bpy.ops.export_scene.gltf(filepath=OUT,export_format='GLB',export_texcoords=False,export_vertex_color='ACTIVE',export_all_vertex_colors=False,export_yup=True);sys.stdout.flush();os._exit(0)
