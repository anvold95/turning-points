"""The street west of the Great Mosque of Cordoba, stone by stone.  KIND=gate|plain|alc|pave   LO=1: the light body.
Metres in here, 0.8 game units each. Front = -Y. One bay is 8.75 m, from the middle of one buttress to the middle of the next.
The front follows what is described of the Bab al-Wuzara (855) and the gates of al-Hakam II: a door under a lintel of wedges, over it a blind horseshoe arch of
stone and brick in a square frame, a window with a stone lattice on each side, a small blind arcade, an eave on rolled brackets, stepped merlons;
ashlar laid one stretcher, two or three headers. The sizes are fitted to the bay of the game, not taken from a survey."""
import bpy,math,random,os,sys,numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
K=os.environ.get('KIND','gate');LO=os.environ.get('LO')=='1';random.seed({'gate':7,'plain':11,'alc':5,'tower':9,'gateo':13,'minaret':17,'palm':19,'roof':23,'orange':29,'bridge':31,'calah':37,'mill':41,'wheel':43,'fount':47,'pier':53,'ramp':59,'niche':61,'pave':3}[K]);R=np.random.default_rng(7);U=random.uniform
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;HB=4.375;BW=.88;BP=1.0;W=HB-BW;C=.41;H=9.02
RAMP={'r_lime':[(.74,.70,.62),(.82,.79,.72),(.87,.85,.79)],'r_tile':[(.27,.105,.055),(.42,.185,.10),(.55,.30,.18),(.60,.40,.27)],'r_orange':[(.72,.20,.015),(.86,.33,.03)],'r_gold':[(.62,.40,.10),(.80,.56,.18)],'r_leaf':[(.07,.105,.025),(.115,.16,.04),(.19,.235,.075)],'r_stone':[(.30,.215,.135),(.43,.325,.215),(.54,.43,.30),(.64,.545,.41)],'r_carve':[(.50,.41,.29),(.61,.52,.39),(.70,.62,.49)],'r_brick':[(.33,.105,.058),(.45,.155,.085),(.53,.225,.13)],'r_wood':[(.085,.045,.022),(.14,.078,.040),(.21,.125,.068)],'r_iron':[(.03,.028,.026),(.07,.06,.05)],'r_mortar':[(.30,.235,.155),(.40,.32,.22)],'r_pave':[(.15,.115,.08),(.25,.20,.145),(.36,.30,.215)],'r_earth':[(.43,.30,.185),(.53,.385,.25),(.61,.465,.32)],'r_dust':[(.20,.15,.10),(.28,.22,.15)]}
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
                yy=y+(U(.018,.055) if random.random()<.10 else U(-.012,.012));box(n,a+.005,b-.005,yy,y+d,z+.005,ze-.005,None,.008,0 if K=='minaret' else .014)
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
if K in('gate','gateo'):
    OP=K=='gateo';DW=1.45 if OP else 1.12;DH=2.72;AR=1.18;OR=1.92;AX=2.22;CZ=4.28;AT=6.55;wx=2.86;a_=.30
    wall(-W,W,0,0,H,[(-AX,AX,0,AT),(-1.65,1.65,AT+.18,8.08)]+[(s*wx-.42,s*wx+.42,3.0,5.5) for s in(-1,1)]);box('r_mortar',-W,-AX+.05,.12,.5,0,H,.5,0,0);box('r_mortar',AX-.05,W,.12,.5,0,H,.5,0,0);box('r_mortar',-AX,AX,.12,.5,AT,H,.5,0,0);box('r_mortar',-AX,AX,.42,.6,DH+.5 if OP else 0,AT,.5,0,0);buttress();merl(-W,W,0,.45,H);eave(-W,W,0,H-.13-.02)
    # the door: wedges in the lintel, courses of ashlar in the field of the arch, the arch, the frame
    LW=1.75 if OP else 1.42
    for i in range(11):x0=-LW+i*2*LW/11;box('r_carve' if i%2==0 else 'r_brick',x0+.004,x0+2*LW/11-.004,.0+U(-.006,.006),2.0 if OP else .4,DH,DH+.52,None,.004,.008)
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
    n=0 if OP else 8
    if OP:
        for s in(-1,1):
            z=0
            while z<DH-.02:
                y=.40;ze=min(DH,z+C)
                while y<2.0:e=min(2.05,y+U(.35,.8));box('r_stone',*sorted((s*DW,s*(DW+.4))),y+.004,e-.004,z+.004,ze-.004);y=e
                z+=C
    for i in range(n):x0=-DW+i*2*DW/n;box('r_wood',x0+.004,x0+2*DW/n-.004,.20+U(-.004,.004),.30,.07,DH,None,.002,.005)
    for zz in(() if OP else (.40,1.02,1.64,2.26)):
        box('r_iron',-DW+.03,DW-.03,.182,.21,zz-.055,zz+.055,.4,.001,.004)
        if not LO:
            for x in np.arange(-DW+.11,DW-.05,.145):
                P=[(x+.027*math.cos(a)*c,.182-.026*q,zz+.027*math.sin(a)*c) for c,q in((1,0),(.75,.62),(.02,1)) for a in np.linspace(0,2*math.pi,9)[:-1]];add('r_iron',P,[[r*8+i,r*8+(i+1)%8,(r+1)*8+(i+1)%8,(r+1)*8+i] for r in range(2) for i in range(8)],.9)
    for s in(() if OP else (-1,1)):
        P=[];k=14;q=6
        for i in range(k):
            a=2*math.pi*i/k
            for j in range(q):b=2*math.pi*j/q;r=.085+.013*math.cos(b);P.append((s*.16+r*math.cos(a),.155+.013*math.sin(b),1.33+r*math.sin(a)))
        add('r_iron',P,[[i*q+j,i*q+(j+1)%q,((i+1)%k)*q+(j+1)%q,((i+1)%k)*q+j] for i in range(k) for j in range(q)],.7)
    box('r_carve',-1.7,1.7,-.40,2.0 if OP else .4,-.05,.03 if OP else .075)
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
if K=='minaret':
    C=.60;T_=4.25;H1=32.4
    def side(q,fn):
        for n_ in G:G[n_]['_']=len(G[n_]['v'])
        fn();c,s_=[(1,0),(0,1),(-1,0),(0,-1)][q]
        for n_ in G:
            g=G[n_];k=g.get('_',0);g['v'][k:]=[(x*c-y*s_,x*s_+y*c,z) for x,y,z in g['v'][k:]];g['_']=len(g['v'])
    def shift(d,fn):
        for n_ in G:G[n_]['q']=len(G[n_]['v'])
        fn()
        for n_ in G:g=G[n_];k=g.get('q',0);g['v'][k:]=[(x,y+d,z) for x,y,z in g['v'][k:]]
    def f1():
        wall(-T_,T_,0,0,H1-4.4,d=.34);wall(-T_,T_,0,H1-1.5,H1,d=.34)
        for z in(11.4,18.0,24.6):box('r_carve',-T_-.1,T_+.1,-.12,.2,z,z+.26,None,.006,.02)
        z=H1-4.4;box('r_carve',-T_-.1,T_+.1,-.12,.2,z,z+.22);box('r_carve',-T_,T_,.14,.4,z,H1-1.5,.35,0,0)
        for i in range(9):# the row of small arches near the top
            w=2*T_/9;cx=-T_+(i+.5)*w;horseshoe(cx,H1-2.35,.33,.46,11,-.0,.2,.34,True,1)
        for i in range(10):x=min(max(-T_+i*2*T_/9,-T_+.1),T_-.1);lathe('r_carve',x,.02,[(.10,z+.22),(.10,z+.32),(.062,z+.38),(.055,H1-2.9),(.08,H1-2.84),(.12,H1-2.62),(.13,H1-2.55),(0,H1-2.55)],10 if not LO else 5,.8)
        eave(-T_-.1,T_+.1,0,H1+.0);merl(-T_,T_,-.05,.5,H1+.13,8);box('r_stone',-T_-.08,T_+.08,-.16,.1,0,.6)
    for q in range(4):side(q,lambda:shift(-T_,f1))
    box('r_mortar',-T_+.2,T_-.2,-T_+.2,T_-.2,0,H1+.1,.5,0,0);T2=2.4;H2=H1+8.7
    def f2():
        wall(-T2,T2,0,H1,H2,[(-.55,.55,H1+2.4,H1+5.6)],d=.3);horseshoe(0,H1+4.6,.42,.72,11,-.02,.3,.32,True,2);box('r_iron',-.6,.6,.28,.3,H1+2.4,H1+5.6,.1,0,0);box('r_carve',-.75,.75,-.08,.3,H1+2.2,H1+2.4);[box('r_carve',*sorted((s*.42,s*.62)),-.03,.3,H1+2.4,H1+4.5) for s in(-1,1)]
        box('r_carve',-T2-.08,T2+.08,-.1,.2,H2-1.3,H2-1.1);merl(-T2,T2,-.04,.4,H2,5)
    for q in range(4):side(q,lambda:shift(-T2,f2))
    box('r_mortar',-T2+.2,T2-.2,-T2+.2,T2-.2,H1,H2+.1,.5,0,0)
    k=32 if not LO else 12;P=[]
    for i in range(9):
        a=i/8*math.pi/2
        for j in range(k):b=2*math.pi*j/k;r=2.05*math.cos(a)*(1+(.035 if j%4==0 else 0));P.append((r*math.cos(b),r*math.sin(b),H2+.2+2.1*math.sin(a)))
    add('r_lime',P,[[i*k+j,i*k+(j+1)%k,(i+1)*k+(j+1)%k,(i+1)*k+j] for i in range(8) for j in range(k)],.6)
    z=H2+2.3
    for r in(.46,.36,.26):lathe('r_gold',0,0,[(0,z),(r*.7,z+r*.3),(r,z+r),(r*.7,z+1.7*r),(0,z+2*r)],20 if not LO else 8,.6);z+=2*r+.08
if K=='palm':
    n=15;zt=9.6;bend=lambda z:(.55*(z/zt)**2,.2*math.sin(z*.35))
    k=11 if not LO else 5;rows=46 if not LO else 5;P=[];F_=[]
    for i in range(rows+1):
        z=zt*i/rows;r=.23+.10*math.exp(-z*1.6)+(.032 if i%2 else 0)+(.09 if z>zt-.9 else 0);bx,by=bend(z)
        for j in range(k):a=2*math.pi*(j+.5*(i%4>1))/k;q=r*(1+U(-.06,.06));P.append((bx+q*math.cos(a),by+q*math.sin(a),z+(.05*(j%2) if not LO else 0)))
    add('r_wood',P,[[i*k+j,i*k+(j+1)%k,(i+1)*k+(j+1)%k,(i+1)*k+j] for i in range(rows) for j in range(k)],.9)
    bx,by=bend(zt);N_=34 if not LO else 13
    for f in range(N_):
        a=f*2.39996;u=f/N_;el=1.25-1.75*u;L=U(2.7,3.3);S_=9 if not LO else 4;pts=[];x,y,z=bx,by,zt;e=el
        for i in range(S_+1):pts.append((x,y,z));ds=L/S_;x+=math.cos(a)*math.cos(e)*ds;y+=math.sin(a)*math.cos(e)*ds;z+=math.sin(e)*ds;e-=.16+.10*i/S_*3*(9/S_)*.6
        t=.85-.75*u if u<.8 else 0;nm='r_leaf' if u<.86 else 'r_earth';sx,sy=-math.sin(a),math.cos(a)
        for i in range(S_):
            p,q=pts[i],pts[i+1];w0=.028;add(nm,[(p[0]+sx*w0,p[1]+sy*w0,p[2]),(p[0]-sx*w0,p[1]-sy*w0,p[2]),(q[0]-sx*w0*.7,q[1]-sy*w0*.7,q[2]),(q[0]+sx*w0*.7,q[1]+sy*w0*.7,q[2])],[[0,1,2,3],[3,2,1,0]],t)
            for h in range(4 if not LO else 1):
                v=(i+(h+.5)/(4 if not LO else 1))/S_
                if v<.12:continue
                c=[p[j]+(q[j]-p[j])*(h+.5)/(4 if not LO else 1) for j in range(3)];ll=(.62*math.sin(math.pi*min(1,v*.86+.12))**.7+.1)*(1 if not LO else 1.1);d=[(q[j]-p[j])/ (L/S_) for j in range(3)];wd=.050 if not LO else .22
                for s in(-1,1):
                    tx=(c[0]+(sx*s*.80+d[0]*.55)*ll,c[1]+(sy*s*.80+d[1]*.55)*ll,c[2]+d[2]*.5*ll-.16*ll-U(0,.08));m=[(c[j]+tx[j])/2+(0.03 if j==2 else 0) for j in range(3)]
                    P=[tuple(c),(m[0]+d[0]*wd,m[1]+d[1]*wd,m[2]+d[2]*wd),tx,(m[0]-d[0]*wd,m[1]-d[1]*wd,m[2]-d[2]*wd)];add(nm,P,[[0,1,2,3],[3,2,1,0]],min(1,max(0,t+U(-.12,.12))))
def rot(q,fn):
    for n_ in list(G):G[n_]['_']=len(G[n_]['v'])
    fn();c,s_=[(1,0),(0,1),(-1,0),(0,-1)][q]
    for n_ in G:
        g=G[n_];k=g.pop('_',0);g['v'][k:]=[(x*c-y*s_,x*s_+y*c,z) for x,y,z in g['v'][k:]]
def move(dx,dy,dz,fn):
    for n_ in list(G):G[n_]['q']=len(G[n_]['v'])
    fn()
    for n_ in G:g=G[n_];k=g.pop('q',0);g['v'][k:]=[(x+dx,y+dy,z+dz) for x,y,z in g['v'][k:]]
def ring(cx,cy,r,z0,z1,d=.35,n='r_stone'):
    z=z0
    while z<z1-.02:
        ze=min(z1,z+C);m=int(2*math.pi*r/(U(.7,.9)));o=U(0,1)
        for i in range(m):
            a0,a1=2*math.pi*(i+o)/m+.004/r,2*math.pi*(i+1+o)/m-.004/r;rr=r+U(-.012,.012);P=[(cx+q*math.cos(a),cy+q*math.sin(a),zz) for zz in(z+.005,ze-.005) for a,q in((a0,rr),((a0+a1)/2,rr+.0),(a1,rr),(a1,rr-d),(a0,rr-d))];add(n,P,[[4,3,2,1,0],[5,6,7,8,9],[0,1,6,5],[1,2,7,6],[2,3,8,7],[3,4,9,8],[4,0,5,9]],random.random(),0)
        z=ze
if K=='roof':
    # one length of the roof over one aisle: two slopes of old tiles, the ridge, lead in the gutter
    HW=3.4;LN=9.0625;RI=1.95;zs=lambda x:RI*(1-abs(x)/HW)
    for s in(-1,1):add('r_mortar' if not LO else 'r_tile',[(0,0,RI),(s*HW,0,0),(s*HW,LN,0),(0,LN,RI)],[[0,1,2,3] if s<0 else [3,2,1,0]],.35)
    add('r_iron',[(HW-.25,0,.02),(HW+.25,0,.02),(HW+.25,LN,.02),(HW-.25,LN,.02)],[[0,1,2,3]],1.);add('r_wood',[(-HW,0,0),(HW,0,0),(0,0,RI)],[[0,1,2]],.8)
    if not LO:
        n=int(LN/.225);sp=LN/n;m=int(HW/math.cos(math.atan(RI/HW))/.36)
        for s in(-1,1):
            for r_ in range(m+1):
                for i in range(n):
                    x=HW+.03-r_*.36*math.cos(math.atan(RI/HW))+U(-.012,.012);xb=max(0,x-.44*.867);cy=(i+.5)*sp+U(-.009,.009);t=random.random();l=.02 if random.random()>.04 else .05;P=[]
                    if x<.15:continue
                    for q,xx in((0,x),(1,xb)):
                        for a in np.linspace(0,math.pi,5):P.append((s*xx,cy+math.cos(a)*(.108-.014*q),zs(min(xx,HW))+math.sin(a)*(.085-.012*q)+(l if q==0 else .004)))
                    F_=[[j,j+1,6+j,5+j] for j in range(4)];add('r_tile',P,F_ if s>0 else [f[::-1] for f in F_],t)
        y=0
        while y<LN-.05:
            P=[(math.cos(a)*(.15-.015*q),min(LN,y+q*.46),RI+.03+math.sin(a)*(.13-.012*q)+(.018 if q==0 else 0)) for q in(0,1) for a in np.linspace(0,math.pi,7)];add('r_tile',P,[[j,j+1,8+j,7+j] for j in range(6)],random.random());y+=.39
if K=='orange':
    # an old orange tree: a short grey trunk, limbs that fork, a round dark crown with holes in it, fruit
    tips=[]
    def limb(p,d,l,r,lv):
        q=[p[i]+d[i]*l for i in range(3)];k=(9 if lv==0 else 6) if not LO else 4;u=Vector(d).orthogonal().normalized();w=Vector(d).cross(u);m=3 if lv==0 else 2;P=[]
        for i in range(m+1):
            t=i/m;rr=r*(1-.38*t)*(1+.12*math.sin(i*5.3+lv));c=Vector(p)+Vector(d)*l*t+u*.05*l*math.sin(t*3.1)*(1 if lv else .6)
            for j in range(k):a=2*math.pi*j/k;P.append(tuple(c+(u*math.cos(a)+w*math.sin(a))*rr*(1+(U(-.12,.12) if lv==0 else 0))))
        add('r_wood',P,[[i*k+j,i*k+(j+1)%k,(i+1)*k+(j+1)%k,(i+1)*k+j] for i in range(m) for j in range(k)],.95)
        if lv==3 or (LO and lv==2):tips.append(q);return
        n=3 if lv<2 else 2
        for i in range(n):
            a=2*math.pi*(i+U(-.2,.2))/n+lv;v=Vector(d)*(.62 if lv else .55)+(u*math.cos(a)+w*math.sin(a))*(.75 if lv else .85)+Vector((0,0,.18));v.normalize();limb(q,tuple(v),l*U(.62,.82),r*.60,lv+1)
    limb((0,0,-.1),(.03,.02,1),1.55,.17,0);c0=np.mean(tips,0);n=5200 if not LO else 300;T_=np.array(tips)
    for i in range(n):
        b_=T_[R.integers(len(T_))];d=R.normal(size=3);d/=np.linalg.norm(d);p=b_*.93+c0*.07+d*R.uniform(.05,.62)**.8*np.array([1,1,.85]);o=p-c0;o/=np.linalg.norm(o)+1e-6;q=np.linalg.norm(p-c0)
        if p[2]<1.25:continue
        ax=o*.5+R.normal(size=3)*.6+np.array([0,0,-.25]);ax/=np.linalg.norm(ax);sd=np.cross(ax,R.normal(size=3));sd/=np.linalg.norm(sd)+1e-6;nr=np.cross(sd,ax);l=U(.13,.19) if not LO else U(.55,.8);w=l*.27 if not LO else l*.5
        t=np.clip(.12+.55*(q/1.5)+R.normal()*.16,0,1);add('r_leaf',[tuple(p),tuple(p+ax*l*.45+sd*w-nr*l*.06),tuple(p+ax*l),tuple(p+ax*l*.45-sd*w-nr*l*.06)],[[0,1,2],[0,2,3],[2,1,0],[3,2,0]],t)
    for i in range(46 if not LO else 12):
        b_=T_[R.integers(len(T_))];d=R.normal(size=3);d/=np.linalg.norm(d);o=b_-c0;o/=np.linalg.norm(o)+1e-6;p=b_+o*U(.2,.5)+d*.2;rr=.052;k=8 if not LO else 4
        P=[(p[0]+rr*math.sin(a)*math.cos(b),p[1]+rr*math.sin(a)*math.sin(b),p[2]+rr*math.cos(a)) for a in np.linspace(0.05,math.pi-.05,6 if not LO else 3) for b in np.linspace(0,2*math.pi,k+1)[:-1]];h=(6 if not LO else 3)-1
        add('r_orange',P,[[u*k+j,(u+1)*k+j,(u+1)*k+(j+1)%k,u*k+(j+1)%k] for u in range(h) for j in range(k)],random.random())
    if not LO:# the ring of brick that holds the water, earth in it
        for i in range(26):
            a=2*math.pi*i/26;x,y=1.02*math.cos(a),1.02*math.sin(a);c,s_=math.cos(a),math.sin(a);P=[(x+u*c-v*s_,y+u*s_+v*c,z) for z in(-.05,.10+U(-.01,.01)) for u,v in((-.09,-.115),(.09,-.115),(.09,.115),(-.09,.115))];add('r_brick',P,[[3,2,1,0],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]],random.random(),.008)
    k=24;add('r_dust',[(0,0,.07)]+[(.95*math.cos(2*math.pi*i/k),.95*math.sin(2*math.pi*i/k),.045) for i in range(k)],[[0,1+i,1+(i+1)%k] for i in range(k)],0)
if K=='bridge':
    L_=16.25;B_=4.0;DK=5.15;SZ=1.35;ar=1.95;CX=[-13.125+i*5.25 for i in range(6)]
    def sd():
        cut=[(c-ar-.45,c+ar+.45,-2,SZ+ar+.55) for c in CX];wall(-L_,L_,-B_,-1.6,DK,cut,d=.4)
        for c in CX:
            n=17
            for i in range(n):wedge('r_carve',c,SZ,ar,ar+.62,math.pi*i/n+.004,math.pi*(i+1)/n-.004,-B_-.02+U(-.012,.012),-B_+.5,None,.012,1)
            for s in(-1,1):
                z=-1.6
                while z<SZ-.02:e=min(SZ,z+C);box('r_stone',*sorted((c+s*ar,c+s*(ar+.45))),-B_,-B_+.4,z+.005,e-.005);z=e
                P=[(c+s*(ar+.6)*math.cos(a),(SZ+(ar+.6)*math.sin(a))) for a in np.linspace(0,math.pi/2,7)];Q=[(c+s*(ar+.45),SZ)]+[(c+s*(ar+.45),SZ+(ar+.55)*min(1,t*2)) if t<=.5 else (c+s*(ar+.45)*(2-2*t),SZ+ar+.55) for t in np.linspace(0,1,7)][1:]
                for i in range(6):add('r_stone',[(P[i][0],-B_+.03,P[i][1]),(P[i+1][0],-B_+.03,P[i+1][1]),(Q[i+1][0],-B_+.03,Q[i+1][1]),(Q[i][0],-B_+.03,Q[i][1])],[[0,1,2,3] if s<0 else [3,2,1,0]],.3+.1*i)
        x=-L_
        while x<L_-.02:e=min(L_,x+U(.6,1.1));e=L_ if L_-e<.3 else e;box('r_carve',x+.003,e-.003,-B_-.12,-B_+.35,DK,DK+.18);box('r_stone',x+.004,e-.004,-B_+.0,-B_+.36,DK+.18,DK+.98);box('r_carve',x+.003,e-.003,-B_-.05,-B_+.41,DK+.98,DK+1.14);x=e
        for i in range(5):# cutwaters
            c=CX[i]+2.625;z=-1.6
            while z<3.3:
                for s in(-1,1):P=[(c+s*.74,-B_+.05,zz) for zz in(z+.005,z+C-.005)]+[(c,-B_-1.15+U(-.02,.02),zz) for zz in(z+.005,z+C-.005)]+[(c,-B_+.05,zz) for zz in(z+.005,z+C-.005)];add('r_stone',P,[[0,2,3,1],[1,3,5],[0,4,2]] if s>0 else [[1,3,2,0],[5,3,1],[2,4,0]],random.random(),0)
                z+=C
            add('r_carve',[(c-.78,-B_+.03,z),(c,-B_-1.2,z),(c+.78,-B_+.03,z),(c,-B_+.03,z+.75)],[[0,1,3],[1,2,3]],.6)
    for q in(0,2):rot(q,sd)
    for c in CX:
        n=16 if not LO else 7;P=[(c+ar*math.cos(math.pi*i/n),y,SZ+ar*math.sin(math.pi*i/n)) for y in(-B_+.1,B_-.1) for i in range(n+1)];add('r_stone',P,[[i,i+1,n+2+i,n+1+i] for i in range(n)],.5)
        for s in(-1,1):add('r_stone',[(c+s*ar,-B_+.1,-1.6),(c+s*ar,B_-.1,-1.6),(c+s*ar,B_-.1,SZ),(c+s*ar,-B_+.1,SZ)],[[0,1,2,3]],.4)
    y=-B_+.4
    while y<B_-.42:
        d=min(U(.45,.75),B_-.4-y);x=-L_
        while x<L_-.02:e=min(L_,x+U(.45,1.0));box('r_pave',x+.01,e-.01,y+.01,y+d-.01,DK-.1,DK+.06+U(-.01,.01),None,.01,.015);x=e
        y+=d
    box('r_mortar',-L_,L_,-B_+.2,B_-.2,DK-.2,DK+.02,.3,0,0)
if K=='calah':
    C=.58;hx,hy=6.25,5.6;HT=15.
    def f1(w,d,door):
        def g():
            wall(-w,w,-d,0,HT,[(-1.9,1.9,0,5.4)] if door else [],d=.4)
            if door:
                horseshoe(0,3.55,1.5,2.35,17,-d,.5,.28,True,3,False);box('r_iron',-1.95,1.95,-d+.8,-d+.85,0,5.6,.1,0,0);box('r_wood',-1.5,1.5,-d+.55,-d+.65,0,4.9,.5,0,0)
                for s in(-1,1):
                    box('r_stone',*sorted((s*1.45,s*1.95)),-d,-d+.6,0,3.1,.5);box('r_stone',*sorted((s*1.9,s*1.0)),-d+.2,-d+.6,4.6,5.5,.4)
            for z in(6.2,10.6):
                for x in(-w*.55,0,w*.55):box('r_iron',x-.09,x+.09,-d-.012,-d+.02,z,z+1.1,.1,0,0);box('r_carve',x-.22,x+.22,-d-.03,-d+.1,z+1.1,z+1.3)
            box('r_carve',-w-.1,w+.1,-d-.12,-d+.3,HT,HT+.22);merl(-w,w,-d-.02,.5,HT+.2)
        return g
    rot(0,f1(hx,hy,True));rot(2,f1(hx,hy,True));rot(1,f1(hy,hx,False));rot(3,f1(hy,hx,False));box('r_mortar',-hx+.2,hx-.2,-hy+.9,hy-.9,0,HT+.05,.5,0,0)
    for s in(-1,1):
        ring(s*7.,0,3.1,0,16.2,.4);box('r_mortar',s*7-2.1,s*7+2.1,-2.1,2.1,16.0,16.2,.5,0,0)
        for i in range(14):a=2*math.pi*i/14;c,s_=math.cos(a),math.sin(a);x,y=s*7+2.85*c,2.85*s_;P=[(x+u*c-v*s_,y+u*s_+v*c,z) for z in(16.2,17.2) for u,v in((-.22,-.38),(.22,-.38),(.22,.38),(-.22,.38))];add('r_stone',P,[[3,2,1,0],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]],random.random(),.014)
if K=='mill':
    C=.5;hx,hy,HT=5.6,4.4,8.7
    def f1(w,d,o):
        def g():
            wall(-w,w,-d,0,HT,[(-.8,.8,0,2.9)] if o else [(-.35,.35,4.8,6.2)],d=.35)
            if o:horseshoe(0,2.1,.62,1.05,13,-d,.4,.25,True,2);box('r_wood',-.8,.8,-d+.3,-d+.36,0,2.9,.5,0,0);[box('r_stone',*sorted((q*.62,q*.85)),-d,-d+.4,0,1.95,.5) for q in(-1,1)]
            else:lattice(0,4.85,.6,1.0,-d+.05);horseshoe(0,5.85,.31,.48,11,-d,.2,.3,True,1)
            merl(-w,w,-d,.4,HT)
        return g
    rot(0,f1(hx,hy,True));rot(2,f1(hx,hy,False));rot(1,f1(hy,hx,False));rot(3,f1(hy,hx,False));box('r_mortar',-hx+.2,hx-.2,-hy+.4,hy-.4,0,HT+.05,.5,0,0)
if K=='ramp':
    # broad steps from the bank up to the deck of the bridge, parapets on both sides
    n=17;H_=5.21;D_=.62;B_=4.0
    for i in range(n):
        x0=-n*D_+i*D_;h=H_*(i+1)/n;y=-B_+.4
        while y<B_-.42:d=min(U(.7,1.2),B_-.4-y);d=B_-.4-y if B_-.4-y-d<.35 else d;box('r_pave',x0+.004,x0+D_+.05,y+.006,y+d-.006,max(0,h-.34),h+U(-.006,.006),None,.006,.02);y+=d
    for s in(-1,1):
        for i in range(n):
            x0=-n*D_+i*D_;h=H_*(i+1)/n+.80;z=0
            while z<h-.03:e=min(h,z+C);e=h if h-e<.12 else e;o=(i*7+int(z/C)*3)%2;box('r_stone',x0+.004,x0+D_-.004,*sorted((s*(B_-.36),s*(B_+.0))),z+.004,e-.004);z=e
            box('r_carve',x0-.02,x0+D_+.02,*sorted((s*(B_-.41),s*(B_+.05))),h,h+.15)
    for s in(-1,1):box('r_carve',-n*D_-.5,-n*D_-.02,*sorted((s*(B_-.45),s*(B_+.1))),0,1.45,None,.004,.03);box('r_carve',-n*D_-.56,-n*D_+.04,*sorted((s*(B_-.51),s*(B_+.16))),1.45,1.62,None,.004,.03)
if K=='niche':
    # the back of the prayer niche: it stands out of the south wall, under a small roof of its own
    def f():wall(-2.2,2.2,-1.35,0,5.4,[],d=.32);[box('r_carve',-2.32+i*1.16,-1.17+i*1.16,-1.50,-1.05,5.4,5.58) for i in range(4)]
    def e():wall(-1.35,1.35,-2.2,0,5.4,[],d=.32);[box('r_carve',-1.5+i*1.5,-.01+i*1.5,-2.32,-1.9,5.4,5.58) for i in range(2)]
    rot(0,f);rot(1,e);rot(3,e);box('r_mortar',-2.0,2.0,-1.15,1.3,0,5.56,.5,0,0)
    for r_ in range(6):
        y0=-1.62+r_*.5;z0=5.60+r_*.17
        for i in range(17 if not LO else 6):
            w_=4.76/(17 if not LO else 6);x=-2.38+w_*(i+.5);q=6 if not LO else 2;P=[(x+w_*.52*math.cos(math.pi*j/q),y0+dy,z0+dz+w_*.42*math.sin(math.pi*j/q)+U(-.006,.006)) for dy,dz in((0,.035),(.56,.19)) for j in range(q+1)];add('r_tile',P,[[j+1,j,q+1+j,q+2+j] for j in range(q)]+[list(range(q+1))],random.random())
if K=='pier':
    # the wall beside the wheel that carries its axle, with an arch the water runs through
    def f():wall(-5.6,5.6,-.88,0,11.2,[(-1.6,1.6,0,4.4)],d=.40);horseshoe(0,3.0,1.25,1.95,17,-.88,.42,.3,False);merl(-5.6,5.6,-.88,.4,11.2)
    def e():wall(-.88,.88,-5.6,0,11.2,[],d=.38);merl(-.88,.88,-5.6,.4,11.2)
    rot(0,f);rot(2,f);rot(1,e);rot(3,e)
    for q in(-1,1):box('r_mortar',*sorted((q*1.62,q*5.4)),-.70,.70,0,11.2,.5,0,0)
    box('r_mortar',-1.7,1.7,-.70,.70,4.42,11.2,.5,0,0)
    for i in range(9):
        a=math.pi*i/8;box('r_stone',1.30*math.cos(a)-.2,1.30*math.cos(a)+.2,-.6,.6,3.0+1.30*math.sin(a)-.05,3.0+1.30*math.sin(a)+.45,.45,0,0)
    for y in(-1,1):box('r_wood',-.45,.45,*sorted((y*.86,y*1.12)),9.05,9.95,.5)
if K=='fount':
    # where one washes before prayer: an eight-sided basin on a step, a bowl on a stem, spouts
    for q in range(8):
        a=q*math.pi/4;c,s_=math.cos(a),math.sin(a);R_=2.15;h=R_*math.tan(math.pi/8);tr=lambda u,v,z:(u*c-v*s_,u*s_+v*c,z)
        def bx(n,u0,u1,v0,v1,z0,z1,b=.012):
            k=lambda u:v0*0+ (u if u<R_ else u);P=[tr(u,v*(u/R_),z+U(-.004,.004)) for z in(z0,z1) for u,v in((u0,v0),(u1,v0),(u1,v1),(u0,v1))];add(n,P,[[3,2,1,0],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]],random.random(),0 if LO else b)
        for i in range(3):bx('r_stone',R_-.05,R_+.55,-h+i*2*h/3+.004,-h+(i+1)*2*h/3-.004,0,.15)
        for i in range(2):bx('r_carve',R_-.32,R_,-h+i*h+.003,-h+(i+1)*h-.003,.15,.72)
        bx('r_carve',R_-.40,R_+.07,-h,h,.72,.84)
        if not LO:
            for i in range(5):v=-h*.8+i*h*.4;bx('r_carve',R_,R_+.022,v-.09,v+.09,.28,.60,.006)
    lathe('r_carve',0,0,[(.42,0),(.42,.25),(.24,.34),(.17,.6),(.20,1.0),(.30,1.12),(.72,1.28),(.86,1.42),(.86,1.48),(.78,1.48),(.55,1.36),(0,1.33)],32 if not LO else 10,.8)
    lathe('r_carve',0,0,[(.10,1.33),(.07,1.5),(.09,1.75),(.14,1.80),(.04,1.92),(0,1.95)],14 if not LO else 6,.8)
if K=='wheel':
    # the wheel of the Albolafia: its axle along X; pots on the rim, paddles between two rings, many thin spokes
    R0=9.0;n=32 if not LO else 16;rn=lambda r,x,w,t:[box_a(r,x,w,t,2*math.pi*i/n,2*math.pi*(i+1)/n) for i in range(n)]
    def bar(p,q,w,t=.5):
        p,q=Vector(p),Vector(q);d=(q-p).normalized();u=Vector((1,0,0)) if abs(d.x)<.9 else Vector((0,1,0));v=d.cross(u).normalized();u=v.cross(d);P=[tuple(e+u*a*w+v*b*w) for e in(p,q) for a,b in((-1,-1),(1,-1),(1,1),(-1,1))];add('r_wood',P,[[3,2,1,0],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]],t if t is not None else random.random(),.008)
    pt=lambda x,r,a:(x,r*math.cos(a),r*math.sin(a))
    for x in(-.75,.75):
        for r_ in(R0,R0-.75,R0*.36):
            for i in range(n):bar(pt(x,r_,2*math.pi*i/n),pt(x,r_,2*math.pi*(i+1.02)/n),.075,None)
        for i in range(n//2):a=2*math.pi*i/(n//2);bar(pt(x*.55,.35,a+.10),pt(x,R0,a),.055,None);bar(pt(x*.55,.35,a-.10),pt(x,R0,a+.19),.045,None)
    for i in range(n):
        a=2*math.pi*i/n;c,s_=math.cos(a),math.sin(a);P=[(x,r_*c-t*s_,r_*s_+t*c) for x in(-.9,.9) for r_,t in((R0-.62,-.03),(R0+.42,-.03),(R0+.42,.03),(R0-.62,.03))];add('r_wood',P,[[3,2,1,0],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]],random.random(),.008);bar(pt(-.75,R0,a),pt(.75,R0,a),.05,None)
        a+=math.pi/n;k=10 if not LO else 5;prf=[(0,-.32),(.13,-.30),(.17,-.05),(.13,.12),(.09,.18),(.12,.24)];cy,cz=(R0-.35)*math.cos(a),(R0-.35)*math.sin(a);tx,tz=-math.sin(a),math.cos(a);P=[(1.0+rr*math.cos(b),cy+tx*h+math.cos(a)*rr*math.sin(b),cz+tz*h+math.sin(a)*rr*math.sin(b)) for rr,h in prf for b in np.linspace(0,2*math.pi,k+1)[:-1]];add('r_tile',P,[[u*k+j,u*k+(j+1)%k,(u+1)*k+(j+1)%k,(u+1)*k+j] for u in range(len(prf)-1) for j in range(k)],random.random())
    P=[(x,.42*math.cos(a),.42*math.sin(a)) for x in(-2.,2.) for a in np.linspace(0,2*math.pi,17)[:-1]];add('r_wood',P,[[j,(j+1)%16,16+(j+1)%16,16+j] for j in range(16)]+[list(range(16))[::-1],list(range(16,32))],.4)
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
    me=bpy.data.meshes.new(n);me.from_pydata(g['v'],[],g['f']);import bmesh;bm=bmesh.new();bm.from_mesh(me);n in('r_leaf','r_flower','r_cloth') or K in('palm','orange') or bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(me);bm.free();a=me.attributes.new('t','FLOAT','POINT');a.data.foreach_set('value',g['t']);mt=bpy.data.materials.new(n);mt.use_nodes=True;me.materials.append(mt);o=bpy.data.objects.new(n,me);S.collection.objects.link(o)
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
if K in('gate','gateo','plain','alc'):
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
    bm=bmesh.new();bm.from_mesh(me);bm.verts.ensure_lookup_table();kill=[] if K in('palm','orange','wheel') else [f for f in bm.faces if fa[f.index]<.035 or (K in('gate','gateo','plain','alc') and f.normal.y>.9 and f.calc_center_median().y>.25) or (K not in('pave','roof','wheel') and f.normal.z<-.99 and f.calc_center_median().z<.02) or (K=='pave' and f.normal.z<-.5)];bmesh.ops.delete(bm,geom=kill,context='FACES');bm.to_mesh(me);bm.free()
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
for n,me,v in E:# round things round, edges sharp
    m2=bpy.data.objects[n].data;m2.polygons.foreach_set('use_smooth',[n not in('r_leaf','r_flower')]*len(m2.polygons));m2.set_sharp_from_angle(angle=.66)
print(K,LO,'triangles',tot);bpy.ops.object.select_all(action='SELECT');bpy.context.view_layer.objects.active=obs[0];bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
OUT=os.path.abspath('m/_raw_west_%s%s.glb'%(K,'_lo' if LO else ''));bpy.ops.export_scene.gltf(filepath=OUT,export_format='GLB',export_texcoords=False,export_vertex_color='ACTIVE',export_all_vertex_colors=False,export_yup=True);sys.stdout.flush();os._exit(0)
