"""Merchants' houses, a timber-framed house and a warehouse of Koenigsberg about 1784, as the old views show them: narrow, gable to the street, brick or coloured plaster,
sash bars in white, red pantiles.  V=0..7  LO=1.  Front = -Y, 7.75 x 9.5 m, 0.8 game units to the metre, middle of the house in the origin. Tools of chouse.py / west.py."""
import os,sys
V=int(os.environ.get('V','0'));d_=os.path.dirname(os.path.abspath(__file__));cs=open(os.path.join(d_,'chouse.py')).read()
cs=cs.replace("os.path.abspath(__file__)","os.path.join(d_,'x')").replace("HB=5.375;DP=10.","HB=3.875;DP=9.5").replace("K='house%d'%V;random.seed(20+V)","K='kh_%d'%V;random.seed(80+V)")
cs=cs.replace("]][V]","]][V%5]")
i=cs.index("if V==0:\n");j=cs.index("bk=src[b:]");exec(cs[:i]);B0=b
KIND_=['step','curl','eaves','neck','fach','speicher','curl','eaves','pump'][V];BR=KIND_ in('step','speicher')
LIMS=dict(step=(.60,.55,.46),curl=(.60,.41,.18),eaves=(.58,.37,.28),neck=(.40,.44,.34),fach=(.66,.60,.48),speicher=(.6,.55,.46))[KIND_] if V<6 else [(.38,.44,.48),(.70,.62,.46),(.6,.5,.4)][V-6]
q3=lambda c,a=.84,b=1.10:[tuple(x*a for x in c),c,tuple(min(.9,x*b) for x in c)]
DOORC=[(.05,.10,.07),(.055,.085,.12),(.05,.11,.075),(.14,.045,.03),(.10,.06,.03),(.09,.055,.03),(.12,.04,.03),(.055,.08,.13),(.05,.10,.07)][V]
RAMP.update(r_lime=q3(LIMS,.88,1.07),r_brick=[(.22,.070,.040),(.31,.105,.058),(.38,.145,.085),(.30,.13,.10)],r_tile=[(.24,.070,.036),(.36,.115,.058),(.44,.165,.088),(.33,.15,.10)],r_cloth=q3((.66,.63,.56)),r_red=q3(DOORC,.75,1.25),r_glass=[(.012,.018,.024),(.035,.05,.062)],r_sack=[(.30,.22,.12),(.42,.32,.19)],r_carve=[(.40,.36,.29),(.50,.455,.37),(.57,.53,.45)],r_stone=[(.25,.235,.21),(.34,.32,.285),(.42,.40,.36)])
GH=4.15+.25*(V%2);FH=3.3+.15*(V%3);NF=dict(step=3,curl=3,eaves=2,neck=4,fach=3,speicher=4,pump=1)[KIND_]
if KIND_=='speicher':GH=3.5;FH=2.75
HT=GH+(NF-1)*FH;fz=lambda f:GH+(f-1)*FH if f else 0
def addn(n,P,F,t,d,b=0):# sheets: the face looks the way it is told
    d=Vector(d);O=[]
    for f in F:
        a,b_,c=(Vector(P[f[k]]) for k in(0,1,2));O.append(f if (b_-a).cross(c-a).dot(d)>=0 else f[::-1])
    add(n,P,O,t,b)
def tiles(o,u,v,L,S):# pantiles, every one of them: o the corner at the eave, u along it, v up the slope
    o,u,v=Vector(o),Vector(u).normalized(),Vector(v).normalized();n=u.cross(v)
    if n.z<0:n=-n
    at=lambda a,b,c:tuple(o+u*a+v*b+n*c)
    addn('r_tile' if LO else 'r_mortar',[at(0,0,.02),at(L,0,.02),at(0,S,.02),at(L,S,.02)],[[0,1,3,2]],.45,n)
    if LO:return
    m=max(1,round(L/.27));w=L/m;k=max(1,round(S/.36));h=S/k;pr=[(0,.055),(.16,.082),(.34,.050),(.62,.014),(1.04,.052)]
    for r in range(k):
        for i in range(m):
            j_=U(-.010,.010);l=.034+U(-.004,.010);t=random.random()**1.2;P=[at((i+a)*w,r*h+j_,c+l) for a,c in pr]+[at((i+a)*w,min(S,(r+1)*h+.03),c+.004) for a,c in pr]+[at((i+a)*w,r*h+j_,c+l-.030) for a,c in pr]
            addn('r_tile',P,[[a,a+1,a+6,a+5] for a in range(4)],t,n);addn('r_tile',P,[[a,a+1,a+11,a+10] for a in range(4)],t*.6,-v)
def ridge(a,b,r=.16):
    a,b=Vector(a),Vector(b);L=(b-a).length;d=(b-a)/L;s=d.cross(Vector((0,0,1)));k=max(1,round(L/.42)) if not LO else 1
    for i in range(k):
        p0=a+d*(L*i/k-.02);p1=a+d*(L*(i+1)/k+.03);t=random.random();A=np.linspace(0,math.pi,7 if not LO else 4);m=len(A)
        addn('r_tile',[tuple(p+s*math.cos(q)*rr+Vector((0,0,math.sin(q)*rr))) for p,rr in((p0,r),(p1,r*.90)) for q in A],[[x,x+1,x+1+m,x+m] for x in range(m-1)],t,(0,0,1))
def flat(n,x0,x1,z0,z1,cut,tr,d,t=.5):
    xs=sorted({x0,x1,*[q for c in cut for q in c[:2]]});zs=sorted({z0,z1,*[q for c in cut for q in c[2:]]})
    for a,b in zip(xs,xs[1:]):
        for c,e in zip(zs,zs[1:]):
            if not any(h[0]<(a+b)/2<h[1] and h[2]<(c+e)/2<h[3] for h in cut):add(n,[tr(a,0,c),tr(b,0,c),tr(b,0,e),tr(a,0,e),tr(a,.3,c),tr(b,.3,c),tr(b,.3,e),tr(a,.3,e)],[[0,1,2,3],[7,6,5,4],[0,4,5,1],[1,5,6,2],[2,6,7,3],[3,7,4,0]],t)
def bwall(x0,x1,z0,z1,cut=[],hw=None):# brickwork in cross bond: a course of stretchers, a course of headers
    if LO:
        if hw is None:flat('r_brick',x0,x1,z0,z1,cut,lambda x,y,z:(x,y,z),(0,-1,0))
        return
    flat('r_mortar',x0,x1,z0,z1,cut,lambda x,y,z:(x,y+.022,z),(0,-1,0)) if hw is None else None
    ch=.096;k=0;z=z0
    while z<z1-.02:
        a0,a1=(x0,x1) if hw is None else (-hw(z+ch/2),hw(z+ch/2));st=.305 if k%2 else .155;x=a0-(st/2 if (k//2)%2 and k%2 else .0)
        while x<a1-.01:
            a,b=max(a0,x),min(a1,x+st);x+=st;seg=[(a,b)]
            for c in cut:
                if z+ch>c[2]+.03 and z<c[3]-.03:seg=[s for p,r in seg for s in((p,min(r,c[0])),(max(p,c[1]),r)) if s[1]-s[0]>.03]
            for a,b in seg:
                if b-a>.03:
                    y=U(-.006,.006);t=random.random()*.72+(.25 if random.random()<.06 else 0);P=[(a+.005,y,z+.005),(b-.005,y,z+.005),(b-.005,y,z+ch-.005),(a+.005,y,z+ch-.005)];P+=[(p[0],.05,p[2]) for p in P];add('r_brick',P,[[0,1,2,3],[4,5,1,0],[5,6,2,1],[6,7,3,2],[7,4,0,3],[7,6,5,4]],t)
        z+=ch;k+=1
def bbar(x0,x1,y0,y1,z0,z1,n='r_brick'):# the same, seen from the side: courses only
    if LO or n!='r_brick':box(n,x0,x1,y0,y1,z0,z1,.5,0,0);return
    z=z0
    while z<z1-.01:box(n,x0+U(-.004,.004),x1+U(-.004,.004),y0,y1,z,min(z1,z+.092),None,0,0);z+=.096
def slab(a,b,th,y0,y1,n='r_carve',ext=.03):
    a,b=Vector((a[0],0,a[1])),Vector((b[0],0,b[1]));d=(b-a).normalized();m=Vector((-d.z,0,d.x));m=-m if m.z<-1e-6 else m;a=a-d*ext;b=b+d*ext
    add(n,[tuple(p+m*h+Vector((0,y,0))) for y in(y0,y1) for p,h in((a,0),(b,0),(b,th),(a,th))],[[0,1,2,3],[7,6,5,4],[0,4,5,1],[1,5,6,2],[2,6,7,3],[3,7,4,0]],random.random()*.5+.3,.010)
def pwin(cx,z,w,h,y=0,sur=1,sh=0,bars=3,n='r_carve'):
    a,b=cx-w/2,cx+w/2;box('r_glass',a,b,y+.19,y+.20,z,z+h,random.random(),0,0);f=.075
    for s in((a,a+f,z,z+h),(b-f,b,z,z+h),(a,b,z,z+f),(a,b,z+h-f,z+h),(cx-.035,cx+.035,z,z+h)):box('r_cloth',s[0],s[1],y+.11,y+.17,s[2],s[3],.6,0,.005)
    if not LO:
        box('r_cloth',a,b,y+.10,y+.17,z+h*.62-.035,z+h*.62+.035,.7,0,.005)
        for q in range(1,bars+1):
            zz=z+h*.62*q/(bars+.0) if q<bars else None
            if zz:box('r_cloth',a,b,y+.13,y+.165,zz-.014,zz+.014,.5,0,0)
        for s in(-1,1):box('r_cloth',cx+s*w*.25-.013,cx+s*w*.25+.013,y+.13,y+.165,z,z+h,.5,0,0)
    if sur:
        for s in(-1,1):box(n,*sorted((cx+s*w/2,cx+s*(w/2+.17))),y-.055,y+.12,z,z+h,.6,.002,.010)
        box(n,a-.17,b+.17,y-.055,y+.12,z+h,z+h+.19,.7,.002,.010)
        if not LO:box(n,cx-.11,cx+.11,y-.095,y+.05,z+h-.01,z+h+.26,.8,.002,.012)
    box('r_carve',a-.23,b+.23,y-.14,y+.12,z-.13,z,.45,.002,.012)
    if sh:
        for s in(-1,1):
            x0,x1=sorted((cx+s*(w/2+.19),cx+s*(w/2+.19+w*.5)));box('r_red',x0,x1,y-.075,y-.035,z+.01,z+h-.01,.5,.002,.006)
            if not LO:
                for p,q in((.06,.46),(.54,.94)):
                    for k in range(7):zz=z+h*(p+(q-p)*(k+.5)/7);box('r_red',x0+.06,x1-.06,y-.094,y-.07,zz-.030,zz+.020,.35+.5*random.random(),0,.003)
                for p in(.12,.88):box('r_iron',x0,x1,y-.10,y-.075,z+h*p-.018,z+h*p+.018,.4,0,0)
def arches(cx,z,w,n='r_brick',y=0):# a flat arch of bricks on edge over an opening
    k=max(5,round((w+.3)/.10));
    if LO:return
    for i in range(k):x=cx-(w+.3)/2+i*(w+.3)/k;box(n,x+.004,x+(w+.3)/k-.004,y-.018,y+.08,z,z+.29,random.random(),.002,0)
def kdoor(cx,w,h,y=0,fan=True,st=2):
    H2=h+(.55 if fan else 0)
    for s in(-1,1):
        x0,x1=sorted((cx+s*.012,cx+s*w/2));box('r_red',x0,x1,y+.20,y+.26,.30,h,.5,0,0)
        for p,q in((.06,.28),(.34,.62),(.68,.94)):
            if not LO:z0,z1=.30+(h-.3)*p,.30+(h-.3)*q;box('r_red',x0+.07,x1-.07,y+.165,y+.21,z0,z1,.75,0,.014);box('r_red',x0+.14,x1-.14,y+.150,y+.18,z0+.08,z1-.08,.35,0,.008)
    if fan:
        box('r_glass',cx-w/2,cx+w/2,y+.20,y+.21,h+.07,H2,.5,0,0);box('r_red',cx-w/2,cx+w/2,y+.14,y+.26,h,h+.08,.6,0,.006)
        for k in range(1,5):
            if not LO:x=cx-w/2+w*k/5;box('r_cloth',x-.014,x+.014,y+.16,y+.20,h+.08,H2,.5,0,0)
    for s in(-1,1):
        box('r_carve',*sorted((cx+s*w/2,cx+s*(w/2+.30))),y-.10,y+.26,.30,H2,.6,.002,.014);box('r_carve',*sorted((cx+s*(w/2-.03),cx+s*(w/2+.34))),y-.15,y+.1,.30,.62,.5,.002,.012);box('r_carve',*sorted((cx+s*(w/2-.03),cx+s*(w/2+.34))),y-.15,y+.1,H2-.16,H2,.7,.002,.010)
    box('r_carve',cx-w/2-.38,cx+w/2+.38,y-.16,y+.26,H2,H2+.26,.6,.002,.012);box('r_carve',cx-w/2-.50,cx+w/2+.50,y-.30,y+.1,H2+.26,H2+.36,.75,.002,.014)
    if fan:# a broken pediment of a segment
        k=6 if not LO else 3;r=(w/2+.5)/math.sin(.95);cz=H2+.36-r*math.cos(.95)
        for i in range(k):a=math.pi/2-.95+1.9*i/k;wedge('r_carve',cx,cz,r-.03,r+.11,a,a+1.9/k,y-.28,y+.1,.6,.006)
        lune(cx,cz,r-.02,.95,y-.06,y+.1,'r_lime' if not BR else 'r_carve')
    for q in range(st):box('r_stone',cx-w/2-.45+.0*q,cx+w/2+.45,y-.78+q*.34,y+.26,q*.15-.02,(q+1)*.15,None,.006,.02)
    box('r_gold',cx+.05,cx+.09,y+.11,y+.17,1.32,1.40,.5,0,.006)
def plinth(cut,h=.62):
    x=-HB
    while x<HB-.01:
        w=U(.55,.95) if not LO else 9;e=min(HB,x+w);e=HB if HB-e<.3 else e;seg=[(x,e)];x=e
        for c in cut:seg=[s for p,r in seg for s in((p,min(r,c[0]-.34)),(max(p,c[1]+.34),r)) if s[1]-s[0]>.05]
        for a,b in seg:box('r_stone',a+.004,b-.004,-.075+U(-.008,.008),.2,-.02,h,None,.005,.014)
    for a,b in [(-HB,min([c[0] for c in cut]+[HB])-.34),(max([c[1] for c in cut]+[-HB])+.34,HB)]:
        if b-a>.1:box('r_carve',a,b,-.11,.1,h,h+.09,.4,.002,.012)
def lune(cx,cz,r,q,y0,y1,n='r_lime',k=10):# what fills an arch: the arc and its chord
    k=k if not LO else 4;L=[(cx+r*math.cos(a),cz+r*math.sin(a)) for a in np.linspace(math.pi/2-q,math.pi/2+q,k+1)];solid(L,0,n,y0,y1)
def quoins(z0,z1):
    z=z0;k=0
    while z<z1-.05:
        h=min(.42,z1-z);w=.52 if k%2 else .34
        for s in(-1,1):box('r_carve',*sorted((s*(HB-w),s*(HB+.035))),-.045,.2,z+.006,z+h-.006,None,.003,.014)
        z+=.42;k+=1
def coping(L,z0,y0=-.10,y1=.46,th=.11):
    for a,b in zip(L,L[1:]):
        if math.hypot(b[0]-a[0],b[1]-a[1])>.03:slab((a[0],a[1]+z0),(b[0],b[1]+z0),th,y0,y1)
def solid(L,z0,n,y0=0,y1=.40):
    m=len(L);add(n,[(x,y,z+z0) for y in(y0,y1) for x,z in L],[list(range(m)),list(range(2*m-1,m-1,-1))]+[[i,i+m,(i+1)%m+m,(i+1)%m] for i in range(m)],.5)
def sm(P,k=5):# a curve through the points of a gable
    if LO:return P
    O=[]
    for i in range(len(P)-1):
        p0,p1,p2,p3=(np.array(P[max(0,min(len(P)-1,i+q))]) for q in(-1,0,1,2))
        for t in np.linspace(0,1,k,endpoint=False):O.append(tuple(.5*((2*p1)+(-p0+p2)*t+(2*p0-5*p1+4*p2-p3)*t*t+(-p0+3*p1-3*p2+p3)*t**3)))
    return O+[P[-1]]
def chimney(x,y,z):
    bbar(x-.36,x+.36,y-.36,y+.36,z-2.4,z);box('r_brick',x-.43,x+.43,y-.43,y+.43,z-.25,z-.13,.3,0,.01);box('r_carve',x-.45,x+.45,y-.45,y+.45,z,z+.10,.4,.003,.015)
    for s in(-1,1):lathe('r_tile',x+s*.17,y,[(.13,z+.1),(.115,z+.42),(.14,z+.44),(.14,z+.50),(.09,z+.5),(.09,z+.2)],12 if not LO else 5,.4)
def ball(x,y,z,r):lathe('r_carve',x,y,[(0,z)]+[(r*math.sin(a),z+r-r*math.cos(a)) for a in np.linspace(.35,math.pi-.01,8 if not LO else 4)],14 if not LO else 6,.6)
def body(cut,side='r_lime'):
    for s in(-1,1):
        if BR:bbar(*sorted((s*HB,s*(HB-.3))),.05,DP,0,HT)
        else:lime(.0,DP,0,HT,[],[],lambda x,y,z,s=s:(s*HB-s*y,x,z),.9,rim=False)
    bc=[(x-.5,x+.5,fz(f)+1.1,fz(f)+2.6) for f in range(NF) for x in(-2.2,0,2.2) if f or x]
    flat('r_brick' if BR else 'r_lime',-HB,HB,0,HT,bc,lambda x,y,z:(x,DP-y,z),(0,1,0))
    n0={n:len(g['v']) for n,g in G.items()}
    for c in bc:pwin(-(c[0]+c[1])/2,c[2],1.,1.5,0,0 if BR else 1,0,2)
    for q in range(6):box('r_red',-.54+q*.18+.004,-.36+q*.18-.004,-.03,.03,.16,2.2,None,.003,.006)
    for z in(.5,1.75):box('r_iron',-.52,.52,-.05,-.02,z-.035,z+.035,.4,0,0)
    box('r_carve',-.72,.72,-.08,.1,2.2,2.42,.5,.003,.012);[box('r_carve',*sorted((s*.55,s*.72)),-.07,.1,0,2.2,.5,.003,.012) for s in(-1,1)];box('r_stone',-.8,.8,-.42,.1,-.02,.16,.5,.006,.016)
    for a,b in((-HB,-.74),(.74,HB)):box('r_stone',a,b,-.06,.1,-.02,.55,.5,.004,.014)
    for f in range(1,NF):box('r_brick' if BR else 'r_carve',-HB,HB,-.05,.1,fz(f)-.02,fz(f)+.12,.4,.002,.010)
    lathe('r_iron',HB-.18,-.10,[(.06,.1),(.06,HT-.3)],8 if not LO else 4,.5)
    for n,g in G.items():k=n0.get(n,0);g['v'][k:]=[(-x,DP-y,z) for x,y,z in g['v'][k:]]
def gable_roof(rh,y0=.38,ov=.28,back=True):
    S=math.hypot(HB+ov,rh*(HB+ov)/HB);dz=rh*ov/HB
    for s in(-1,1):
        tiles((s*(HB+ov),y0,HT-dz),(0,1,0),(-s*(HB+ov),0,rh+dz),DP+.25-y0,S)
        box('r_wood',*sorted((s*(HB-.1),s*(HB+.22))),y0,DP+.2,HT-.30,HT-.08,.4,0,.01);box('r_iron',*sorted((s*(HB+ov-.02),s*(HB+ov+.12))),y0,DP+.2,HT-dz-.10,HT-dz+.0,.6,0,.02)
    ridge((0,y0-.02,HT+rh+.03),(0,DP+.27,HT+rh+.03))
    solid([(-HB,0),(0,rh-.04),(HB,0)],HT-.01,'r_brick' if BR else 'r_lime',DP-.3,DP)
fr=lambda n:[-HB+2*HB*(i+.5)/n for i in range(n)]
if KIND_=='step':
    X=fr(4);dx=X[1];c=[(dx-.62,dx+.62,0,3.05)];WN=[]
    for f in range(NF):
        for x in X:
            if f or x!=dx:w,h=1.02,(1.75 if f<2 else 1.5);z=fz(f)+(.95 if f else 1.15);WN.append((x,z,w,h));c.append((x-w/2,x+w/2,z,z+h))
    bwall(-HB,HB,0,HT,c);body(c);plinth(c[:1]);kdoor(dx,1.24,2.5)
    for x,z,w,h in WN:pwin(x,z,w,h,0,0);arches(x,z+h,w)
    for f in range(1,NF+1):
        z=fz(f)-.02;box('r_brick',-HB-.03,HB+.03,-.05,.1,z,z+.09,.2,0,.006);box('r_carve',-HB-.05,HB+.05,-.08,.1,z+.09,z+.19,.5,.002,.012)
        if not LO:# a frieze of bricks set cornerwise
            for k in range(46):x=-HB+.08+k*(2*HB-.16)/45;box('r_brick',x-.05,x+.05,-.045,.05,z-.14,z-.02,None,.002,0,math.pi/4)
    rh=7.0;n=6;st=rh/n;hw=lambda z:HB+.02-min(n-1,int((z-HT)/st+1e-6))*HB/(n+.25);gc=[]
    N_=[(k,(k-3)*HB*.285,rh*(.86-abs(k-3)*.235)-.5) for k in range(7)];N_=[q for q in N_ if q[2]>.7]
    for k,x,h in N_:gc.append((x-.31,x+.31,HT+.42,HT+.42+h))
    bwall(-HB,HB,HT,HT+rh,gc,hw)
    O=[];
    for k in range(n):a=HB+.02-k*HB/(n+.25);O+=[(-a,k*st),(-a,(k+1)*st)]
    O+=[(-x,z) for x,z in O[::-1]];solid(O,HT,'r_brick',.05,.42)
    for x0,x1,z0,z1 in gc:# tall blind niches, whitewashed
        x=(x0+x1)/2;box('r_lime',x0,x1,.02,.055,z0,z1,.5,0,0);wedge('r_brick',x,z1-.0,.0,.33,0,math.pi,.0-.004,.05,.3,0,6) if False else None
        if not LO:
            for q in range(9):wedge('r_brick',x,z1-.05,.31,.47,math.pi*q/9+.02,math.pi*(q+1)/9-.02,-.028,.04,None,0)
            wedge('r_lime',x,z1-.05,0,.30,0,math.pi,-.006,.04,.5,0,8)
        for q in range(int((z1-z0-.5)/1.9)+1 if abs(x)<1.3 else 0):zz=z0+.25+q*1.9;box('r_glass',x-.2,x+.2,.0,.02,zz,zz+.95,.5,0,0);box('r_cloth',x-.02,x+.02,-.015,.01,zz,zz+.95,.5,0,0);box('r_cloth',x-.2,x+.2,-.015,.01,zz+.45,zz+.49,.5,0,0)
    for k in range(n):
        a=HB+.02-k*HB/(n+.25);b_=a-HB/(n+.25) if k<n-1 else 0
        for s in(-1,1):box('r_carve',*sorted((s*(b_-.04 if k<n-1 else 0),s*(a+.07))),-.09,.50,HT+(k+1)*st,HT+(k+1)*st+.11,.5,.003,.014);(ball(s*(a-.25),.2,HT+(k+1)*st+.1,.17) if k in(0,2) else None)
    gable_roof(rh*.80);chimney(1.7,5.5,HT+rh*.80+.4)
    lathe('r_iron',0,.2,[(.02,HT+rh),(.02,HT+rh+1.3),(0,HT+rh+1.3)],6,.5);box('r_gold',-.05,.62,.19,.21,HT+rh+.9,HT+rh+1.18,.5,0,.01)
if KIND_ in('curl','neck'):
    X=fr(3);dx=X[1] if V!=3 else X[0];c=[(dx-.66,dx+.66,0,3.15)];WN=[]
    for f in range(NF):
        for x in X:
            if f or x!=dx:
                w,h=1.05,([1.95,2.05,1.75,1.35][f]);z=fz(f)+(.85 if f else 1.05);WN.append((x,z,w,h,f));c.append((x-w/2,x+w/2,z,z+h))
    lime(-HB,HB,0,HT,c,[(-1.29,1.5,.30,.34)] if V==6 else [(1.29,2.9,.26,.3)]);body(c);plinth(c[:1]);kdoor(dx,1.32,2.6);quoins(.72,HT-.25)
    for x,z,w,h,f in WN:pwin(x,z,w,h,0,1,1 if V in(1,3) and 0<f<3 else 0)
    for f in range(1,NF):box('r_carve',-HB-.03,HB+.03,-.07,.1,fz(f)-.02,fz(f)+.16,.5,.002,.012);box('r_carve',-HB-.06,HB+.06,-.12,.1,fz(f)+.16,fz(f)+.24,.65,.002,.014)
    box('r_carve',-HB-.05,HB+.05,-.10,.1,HT-.22,HT-.02,.5,.002,.012);box('r_carve',-HB-.14,HB+.14,-.26,.1,HT-.02,HT+.11,.65,.002,.02)
    if not LO:
        for k in range(22):x=-HB+.1+k*(2*HB-.2)/21;box('r_carve',x-.055,x+.055,-.20,.05,HT-.14,HT-.02,.6,.002,.008)
    rh=6.3 if KIND_=='curl' else 5.8;T=2*HB
    if KIND_=='curl':
        PP=[[(-.5,0),(-.5,.10)],[(-.47,.11),(-.48,.17),(-.455,.24),(-.395,.29),(-.335,.315),(-.315,.36),(-.325,.42)],[(-.325,.45),(-.335,.51),(-.315,.59),(-.26,.635),(-.205,.655),(-.19,.70),(-.19,.78)],[(-.21,.79),(-.21,.82),(-.15,.90),(-.075,.965),(0,.985)]]
    else:PP=[[(-.5,0),(-.5,.07)],[(-.47,.08),(-.46,.14),(-.41,.20),(-.345,.225),(-.29,.28),(-.265,.36),(-.25,.44)],[(-.25,.45),(-.25,.74)],[(-.275,.75),(-.275,.785),(-.19,.85),(-.10,.895),(0,.91)]]
    hl=[]
    for q in PP:hl+=sm(q) if len(q)>2 else q
    L=[(x*T,z*rh) for x,z in hl];L+=[(-x,z) for x,z in L[::-1][1:]];solid(L,HT+.1,'r_lime');coping(L,HT+.1)
    for s in(-1,1):# scrolls where the curves turn
        for cx,cz,r in(((-.415,.185,.30),(-.275,.535,.26)) if KIND_=='curl' else ((-.385,.13,.36),)):
            if LO:continue
            Q=[(s*(cx*T+r*(1-i/26)*math.cos(i*.36+2.2)),cz*rh+HT+.1+r*(1-i/26)*math.sin(i*.36+2.2)) for i in range(25)]
            for a,b in zip(Q,Q[1:]):slab(a,b,.05,-.055,.05,'r_carve',.01)
        ball(s*(HB-.15),.18,HT+.1+rh*(.11 if KIND_=='curl' else .08),.20);ball(s*.315*T,.18,HT+.1+rh*.44,.13) if KIND_=='curl' else None
    top=(.985 if KIND_=='curl' else .91)*rh+HT+.2;lathe('r_carve',0,.18,[(0,top),(.16,top),(.10,top+.14),(.08,top+.2),(.21,top+.32),(.24,top+.46),(.16,top+.62),(.05,top+.72),(0,top+.9)],14 if not LO else 6,.6)
    z2=HT+.1+rh*(.445 if KIND_=='curl' else .445)
    box('r_carve',-T*(.33 if KIND_=='curl' else .26),T*(.33 if KIND_=='curl' else .26),-.09,.1,z2-.1,z2+.06,.6,.002,.012)
    for x in((-.95,.95) if KIND_=='curl' else (-.72,.72)):pwin(x,HT+.55,.84 if KIND_=='curl' else .78,1.45,-.20,1)
    pwin(0,z2+.38,.78,1.15,-.20,1)
    for p in np.linspace(0,2*math.pi,13 if not LO else 7)[:-1]:wedge('r_carve',0,z2+2.25 if KIND_=='curl' else z2+2.05,.20,.32,p,p+2*math.pi/(12 if not LO else 6),-.07,.05,.6,0)
    lathe_=None;box('r_glass',-.19,.19,-.015,.01,(z2+2.25 if KIND_=='curl' else z2+2.05)-.19,(z2+2.25 if KIND_=='curl' else z2+2.05)+.19,.4,0,0)
    gable_roof(rh*.74);chimney(-1.7,5.8,HT+rh*.74+.5)
    if V in(1,3,6):# the Beischlag: a terrace before the door
        for s in(-1,1):box('r_carve',*sorted((dx+s*1.22,dx+s*1.40)),-1.02,-.08,-.02,1.10,.5,.003,.016);box('r_carve',*sorted((dx+s*1.14,dx+s*1.48)),-1.16,-.80,-.02,1.28,.6,.003,.02);box('r_carve',*sorted((dx+s*1.10,dx+s*1.52)),-1.20,-.76,1.28,1.38,.7,.003,.014);ball(dx+s*1.31,-.98,1.37,.20)
if KIND_=='eaves':
    X=fr(4);dx=X[2];c=[(dx-.64,dx+.64,0,3.1)];WN=[]
    for f in range(NF):
        for x in X:
            if f or x!=dx:w,h=1.10,(1.95 if f==0 else 1.85);z=fz(f)+(.85 if f else 1.05);WN.append((x,z,w,h,f));c.append((x-w/2,x+w/2,z,z+h))
    lime(-HB,HB,0,HT,c,[]);body(c);plinth(c[:1]);kdoor(dx,1.28,2.55)
    for x,z,w,h,f in WN:pwin(x,z,w,h,0,1,0)
    box('r_carve',-HB-.03,HB+.03,-.07,.1,GH-.02,GH+.2,.5,.002,.014);box('r_carve',-HB-.05,HB+.05,-.12,.2,HT-.3,HT-.05,.5,.002,.012);box('r_carve',-HB-.12,HB+.12,-.36,.3,HT-.05,HT+.10,.65,.002,.022)
    lo,hi=2.7,1.75;a=1.15;Y=(-.34,a,DP/2)
    for s in(1,-1):
        m=lambda y:y if s>0 else DP-y
        for (y0,z0),(y1,z1) in(((Y[0],HT+.1),(Y[1],HT+lo)),((Y[1]-.12,HT+lo-.02),(Y[2],HT+lo+hi))):tiles((-HB-.05,m(y0),z0),(1,0,0),(0,(y1-y0)*s,z1-z0),2*HB+.1,math.hypot(y1-y0,z1-z0))
        box('r_tile',-HB-.07,HB+.07,*sorted((m(Y[1]-.14),m(Y[1]+.06))),HT+lo-.04,HT+lo+.05,.3,0,.03)
    ridge((-HB-.08,DP/2,HT+lo+hi+.03),(HB+.08,DP/2,HT+lo+hi+.03))
    for s in(-1,1):add('r_lime',[(s*(HB-q),y,z) for q in(0,.3) for y,z in((.02,HT-.02),(a,HT+lo-.05),(DP/2,HT+lo+hi-.05),(DP-a,HT+lo-.05),(DP-.02,HT-.02))],[[0,1,2,3,4],[9,8,7,6,5]]+[[i,(i+1)%5,(i+1)%5+5,i+5] for i in range(5)],.5);slab_=0
    for x in((-2.35,0,2.35) if V==2 else (-2.2,2.2)):# dormers
        z=HT+.55;box('r_lime',x-.62,x-.42,-.02,1.6,z-.1,z+1.65,.5,0,.008);box('r_lime',x+.42,x+.62,-.02,1.6,z-.1,z+1.65,.5,0,.008);pwin(x,z+.06,.84,1.42,-.02,0);box('r_carve',x-.72,x+.72,-.12,1.5,z+1.55,z+1.68,.6,.002,.014)
        r=.95;cz=z+1.68-r*.52;k=8 if not LO else 4
        for i in range(k):q=math.pi/2-.95+1.9*i/k;wedge('r_tile',x,cz,r-.02,r+.07,q,q+1.9/k,-.20,2.3,random.random(),.004)
        lune(x,cz,r-.01,.86,-.05,2.2)
    if V==7:# a little pediment in the middle
        zz=HT+.1;solid([(-1.35,0),(-1.35,1.9),(0,3.0),(1.35,1.9),(1.35,0)],zz,'r_lime',-.03,1.9);pwin(0,zz+.35,.95,1.45,-.22,1)
        for s in(-1,1):slab((s*1.5,zz+1.80),(0,zz+3.02),.14,-.18,.4);tiles((s*1.5,.3,zz+1.83),(0,1,0),(-s*1.5,0,1.22),2.9,math.hypot(1.5,1.22))
    chimney(2.4,DP/2+.3,HT+lo+hi+.9);chimney(-2.4,DP/2+.3,HT+lo+hi+.9)
if KIND_=='fach':
    X=fr(4);dx=X[1];J=[0,-.24,-.48];c0=[(dx-.55,dx+.55,0,2.4)]
    for f in range(NF):
        z0=fz(f);z1=fz(f+1);c=c0[:] if not f else [];w,h=.94,1.45;y=J[f]
        for x in X:
            if f or x!=dx:c.append((x-w/2,x+w/2,z0+1.05,z0+1.05+h))
        lime(-HB,HB,z0,z1,c,[],lambda x,yy,z,y=y:(x,yy+y,z))
        for cc in c:
            if cc[2]>0:pwin((cc[0]+cc[1])/2,cc[2],w,h,y,0,0)
        B_=lambda a,b,z2,z3,d=.05,t=None:box('r_wood',a,b,y-d,y+.10,z2,z3,t,.006,.010)
        B_(-HB-.02,HB+.02,z1-.26,z1-.02,.06);
        if f:B_(-HB-.02,HB+.02,z0,z0+.24,.07);B_(-HB,HB,z0+.84,z0+.98)
        B_(-HB,HB,z0+2.55,z0+2.69)
        for x in [-HB+.1]+[(a+b)/2 for a,b in zip(X,X[1:])]+[HB-.1]:B_(x-.10,x+.10,z0+.1,z1-.1,.055)
        for cc in c:
            for xx in(cc[0]-.14,cc[1]):B_(xx,xx+.14,z0+(.9 if cc[2]>0 else 0),z0+2.6,.052)
        if f:
            for s in(-1,1):
                for q,(u0,u1) in enumerate(((HB-.15,HB-1.0),)):slab((s*u0,z0+.25),(s*u1,z0+.92),.13,y-.045,y+.08,'r_wood',.05)
            for a,b in zip(X,X[1:]):
                m=(a+b)/2
                for s in(-1,1):slab((m+s*.06,z0+.25),(m+s*.62,z0+.88),.11,y-.04,y+.08,'r_wood',.04)# the wild man under the sill
            for x in np.linspace(-HB+.12,HB-.12,13 if not LO else 5):box('r_wood',x-.085,x+.085,y-.10,y+.5,z0-.20,z0+.01,None,.008,.02)
    body(c);plinth(c0,.5);H2=2.4
    for q in range(2):
        x0=dx+(q-1)*.55;box('r_red',x0+.01,x0+.54,.2,.26,.3,H2,.5,0,0)
        for k in range(3):box('r_red',x0+.005+k*.18,x0+.17+k*.18,.16,.21,.3,H2,None,.002,.006) if not LO else None
    for q in range(2):box('r_stone',dx-.85,dx+.85,-.70+q*.34,.26,q*.15-.02,(q+1)*.15,None,.006,.02)
    rh=5.4;y=J[2];solid([(-HB,0),(0,rh),(HB,0)],HT-.01,'r_lime',y,y+.3)
    for s in(-1,1):slab((s*HB,HT-.05),(0,HT+rh-.13),.20,y-.06,y+.1,'r_wood');slab((s*(HB+.35),HT-.42),(0,HT+rh+.06),.15,y-.42,y-.34,'r_wood',.0)
    for z,k in((1.5,.70),(3.1,.40)):box('r_wood',-HB*k-.1,HB*k+.1,y-.05,y+.1,HT+z,HT+z+.17,None,.006,.01)
    for x in(-2.3,-1.25,-.55,.55,1.25,2.3):box('r_wood',x-.08,x+.08,y-.045,y+.1,HT,HT+rh*(1-abs(x)/HB)-.05,None,.006,.01)
    for x in(-.9,.9):pwin(x,HT+.40,.56,.95,y-.22,0)
    pwin(0,HT+1.95,.7,.95,y-.22,0);box('r_wood',-.10,.10,y-1.0,y+.1,HT+rh-.75,HT+rh-.55,.4,.006,.012)
    HT_=HT;gable_roof(rh,y-.40,.36);chimney(1.5,5.2,HT+rh+.5)
if KIND_=='speicher':
    X=[-2.55,0,2.55];c=[(-.95,.95,0,2.75)];WN=[];D=[]
    for f in range(NF):
        for x in X:
            z=fz(f)+(.75 if f else 1.2)
            if x==0:
                if f:D.append((0,fz(f)+.25,1.45,2.05));c.append((-.725,.725,fz(f)+.25,fz(f)+2.3))
            else:
                for s in(-.55,.55):WN.append((x+s,z,.66,1.1));c.append((x+s-.33,x+s+.33,z,z+1.1))
    bwall(-HB,HB,0,HT,c);body(c);plinth(c[:1],.5)
    for x,z,w,h in WN:
        if random.random()<.5:pwin(x,z,w,h,0,0,0,2)
        else:
            for q in range(3):box('r_wood',x-w/2+q*w/3+.004,x-w/2+(q+1)*w/3-.004,.06,.11,z,z+h,None,.003,.005)
            box('r_iron',x-w/2,x+w/2,.04,.07,z+.2,z+.25,.4,0,0);box('r_iron',x-w/2,x+w/2,.04,.07,z+h-.25,z+h-.2,.4,0,0);box('r_carve',x-w/2-.1,x+w/2+.1,-.08,.1,z-.1,z,.5,.002,.01)
        arches(x,z+h,w)
    def hatch(x,z,w,h,y=0):
        for q in range(8 if not LO else 2):k=8 if not LO else 2;box('r_wood',x-w/2+q*w/k+.004,x-w/2+(q+1)*w/k-.004,y+.12,y+.17,z,z+h,None,.003,.006)
        for p in(.16,.84):box('r_iron',x-w/2,x+w/2,y+.095,y+.125,z+h*p-.035,z+h*p+.035,.4,0,.003)
        box('r_wood',x-w/2-.15,x+w/2+.15,-.20,.2,z-.16,z,.4,.006,.014);arches(x,z+h,w)
    for d in D:hatch(*d)
    for s in(-1,1):
        for q in range(5):box('r_wood',*sorted((s*(q*.19+.006),s*((q+1)*.19-.004))),.14,.20,.05,2.75,None,.003,.006)
        for z in(.5,1.4,2.3):box('r_iron',*sorted((s*.1,s*.92)),.115,.145,z-.04,z+.04,.4,0,.003);studs(*sorted((s*.1,s*.92)),z,.115)
        box('r_carve',*sorted((s*.95,s*1.18)),-.06,.2,0,2.75,.5,.003,.014)
    box('r_carve',-1.25,1.25,-.07,.2,2.75,3.02,.5,.003,.014);box('r_stone',-1.3,1.3,-.5,.2,-.02,.12,.5,.006,.02)
    for f in range(1,NF+1):
        box('r_brick',-HB-.03,HB+.03,-.045,.1,fz(f)-.06,fz(f)+.04,.2,0,.006)
        for x in(-3.55,-1.5,1.5,3.55):# iron anchors that hold the beams
            if f<=NF:slab((x-.16,fz(f)-.38),(x+.16,fz(f)+.14),.055,-.06,.0,'r_iron',0);slab((x+.16,fz(f)-.38),(x-.16,fz(f)+.14),.055,-.06,.0,'r_iron',0)
    rh=6.0;hw=lambda z:HB*(1-(z-HT)/rh)+.0;gc=[(-.7,.7,HT+.3,HT+2.2)];bwall(-HB,HB,HT,HT+rh-.25,gc,hw);solid([(-HB,0),(0,rh),(HB,0)],HT,'r_brick',.05,.42);hatch(0,HT+.3,1.4,1.9,-.24);L=[(-HB-.1,-.15),(0,rh),(HB+.1,-.15)];coping(L,HT,-.08,.5,.14)
    for x in(-1.7,1.7):pwin(x,HT+.5,.6,.9,-.22,0,0,2)
    pwin(0,HT+3.1,.6,.9,-.22,0,0,2)
    box('r_wood',-.13,.13,-1.55,.3,HT+2.62,HT+2.86,.4,.008,.016);lathe('r_wood',0,-1.3,[(0,HT+2.36),(.17,HT+2.36),(.17,HT+2.58),(0,HT+2.58)],12 if not LO else 6,.6);lathe('r_sack',0,-1.42,[(.022,2.2),(.022,HT+2.5)],5,.5)
    for zz in(1.75,):box('r_wood',-.38,.38,-1.75,-1.1,1.35,2.02,.5,.01,.02);box('r_sack',-.40,.40,-1.46,-1.38,1.34,2.04,.5,0,0);box('r_sack',-.04,.04,-1.77,-1.08,1.34,2.04,.5,0,0)
    gable_roof(rh-.08,.40,.2);chimney(-1.9,6.5,HT+rh*.75)
if KIND_=='pump':# the market pump: a bored trunk in a case of boards, iron handle, a stone trough
    y=DP/2;box('r_stone',-.85,.85,y-1.5,y+.55,-.02,.14,.5,.01,.03);w=.27
    for q in range(3):
        for s in(-1,1):box('r_wood',*sorted((s*w,s*(w-.04))),y-w+q*.18+.004,y-w+(q+1)*.18-.004,.14,2.05,None,.003,.006);box('r_wood',-w+q*.18+.004,-w+(q+1)*.18-.004,*sorted((y+s*w,y+s*(w-.04))),.14,2.05,None,.003,.006)
    for z in(.32,1.05,1.86):box('r_iron',-w-.02,w+.02,y-w-.02,y+w+.02,z,z+.07,.5,0,.006)
    box('r_carve',-w-.08,w+.08,y-w-.08,y+w+.08,2.05,2.15,.5,.003,.014);add('r_wood',[(s*(w+.04),y+q*(w+.04),2.15) for s,q in((-1,-1),(1,-1),(1,1),(-1,1))]+[(0,y,2.52)],[[0,1,4],[1,2,4],[2,3,4],[3,0,4],[3,2,1,0]],.4,.01);ball(0,y,2.48,.085)
    sp=[(y-.2,1.28),(y-.45,1.30),(y-.62,1.25),(y-.70,1.12)]
    for (a,c),(b,d) in zip(sp,sp[1:]):slab_=None;P=[(x,yy,zz+h) for yy,zz in((a,c),(b,d)) for x,h in((-.06,-.06),(.06,-.06),(.06,.06),(-.06,.06))];add('r_iron',P,[[i,(i+1)%4,(i+1)%4+4,i+4] for i in range(4)]+[[4,5,6,7],[3,2,1,0]],.5,.012)
    hd=[(.20,1.62),(.55,1.70),(.95,1.55),(1.18,1.05),(1.22,.72)]
    for a,b in zip(hd,hd[1:]):slab(a,b,.055,y-.03,y+.03,'r_iron',.02)
    ball(1.235,y,.60,.06);box('r_iron',.2,.36,y-.06,y+.06,1.5,1.72,.5,0,.01)
    for a in((-.62,.62,y-1.32,y-1.20),(-.62,.62,y-.58,y-.46),(-.62,-.50,y-1.2,y-.58),(.50,.62,y-1.2,y-.58)):box('r_stone',*a,.14,.66,None,.005,.018)
    box('r_stone',-.5,.5,y-1.2,y-.58,.14,.24,.3,0,0);box('r_glass',-.5,.5,y-1.2,y-.58,.52,.54,.5,0,0)
bk=src[B0:].replace("n in('r_leaf','r_flower','r_cloth')","n in('r_leaf','r_flower','r_tile')").replace("K!='tower' and f.normal.y>.9","False and f.normal.y>.9").replace("_raw_west_%s%s.glb'%(K","_raw_%s%s.glb'%(K").replace("(K!='pave' and f.normal.z<-.99 and f.calc_center_median().z<.02)","(f.normal.z<-.99 and f.calc_center_median().z<.05)")
for n,g in G.items():
    if n=='r_tile':g['f']=g['f']
    g['v']=[(x,y-DP/2,z) for x,y,z in g['v']]
exec(bk)
