"""Town houses of Athens, about 400 BC, as a street sees them: a foot of field stones, walls of sun-dried brick under clay and lime, a heavy door, small windows high up,
Lakonian roofs (wide shallow pans, round covers).  V=0..4  LO=1.  Made with the tools of chouse.py / west.py.  Front = -Y, 9.2 x 8.1 m, 0.8 game units to the metre, middle of the house in the origin.
After what is known of the houses round the Agora: blank walls to the street, workshops that open on it, upper rooms that lean out over it (which Hippias is said to have taxed), a court behind a wall, a herm by the door."""
import os,sys
V=int(os.environ.get('V','0'));d_=os.path.dirname(os.path.abspath(__file__));cs=open(os.path.join(d_,'chouse.py')).read()
cs=cs.replace("os.path.abspath(__file__)","os.path.join(d_,'x')").replace("HB=5.375;DP=10.","HB=4.6;DP=8.1").replace("K='house%d'%V;random.seed(20+V)","K='gh_%d'%V;random.seed(60+V)")
# what shows where the plaster has come off is sun-dried brick, all the way
cs=cs.replace("hh=.082 if k%2==0 else .30","hh=.105").replace("w=.29 if k%2==0 else U(.4,.7)","w=.44").replace("box('r_brick' if k%2==0 else 'r_stone',x+.006","box('r_brick',x+.006")
i=cs.index("if V==0:\n");j=cs.index("bk=src[b:]");exec(cs[:i])
LIMS=[[(.50,.385,.26),(.58,.455,.315),(.65,.525,.375)],[(.68,.62,.52),(.76,.71,.61),(.82,.78,.69)],[(.55,.43,.28),(.64,.52,.36),(.71,.59,.43)],[(.72,.67,.58),(.80,.76,.67),(.85,.82,.75)],[(.60,.44,.27),(.69,.53,.34),(.75,.60,.41)]][V]
RAMP.update(r_lime=LIMS,r_brick=[(.33,.235,.145),(.42,.31,.20),(.50,.385,.26)],r_tile=[(.115,.060,.042),(.30,.145,.080),(.43,.235,.135),(.50,.315,.195),(.56,.41,.28)],r_red=[(.30,.075,.045),(.37,.10,.06)],r_cloth=[(.55,.47,.34),(.62,.55,.42),(.35,.13,.08),(.20,.22,.25)],r_leaf=[(.05,.085,.02),(.09,.14,.035),(.16,.21,.06)],r_clay=[(.40,.19,.10),(.52,.28,.16),(.60,.36,.22)],r_black=[(.018,.015,.014),(.04,.03,.026)])
SZ=.82
lime_=lime
def lime(x0,x1,z0,z1,cut=[],patch=[],tr=lambda x,y,z:(x,y,z),st=.24,rim=True):# the bricks behind the plaster go with the wall, whichever way it faces
    n0={n:len(m_(n)['v']) for n in('r_brick','r_mortar')};lime_(x0,x1,z0,z1,cut,patch,tr,st,rim)
    for n,k in n0.items():g=m_(n);g['v'][k:]=[tr(*q) for q in g['v'][k:]]
def socle(x0,x1,y,cut,tr=lambda x,y,z:(x,y,z)):# two or three uneven courses of field stones in clay
    if LO:add('r_stone',[tr(x,yy,z) for z in(0,SZ) for yy in(y-.05,y+.2) for x in(x0,x1)],[[0,1,5,4],[4,5,7,6]],.5);return
    z=0
    for c in range(3):
        h=[.31,.28,.23][c];x=x0-U(0,.2)
        while x<x1-.02:
            w=U(.26,.62);a,b=max(x,x0),min(x+w,x1);x+=w
            seg=[(a,b)]
            for q in cut:
                if q[2]<z+h-.02:seg=[s for p,r in seg for s in((p,min(r,q[0]-.14)),(max(p,q[1]+.14),r)) if s[1]-s[0]>.07]
            for a,b in seg:
                n0=len(m_('r_stone')['v']);box('r_stone',a+.008,b-.008,y-.065+U(-.022,.022),y+.2,z+.006+U(0,.02),z+h-.006+U(-.03,.01),None,.022,.03);g=m_('r_stone');g['v'][n0:]=[tr(*p) for p in g['v'][n0:]]
        z+=h
    box('r_mortar',0,0,0,0,0,0,.4,0,0) if False else add('r_mortar',[tr(x,y-.02,zz) for zz in(0,SZ) for x in(x0,x1)],[[0,1,3,2]] if not cut else [],.5)
def groof(x0,x1,y0,y1,z,ry,rise,ov=.5,back=True,hip=None):
    """pans .46 wide, a cover over every joint; ry = where the ridge runs (y1: a roof that only falls to the street)"""
    e0=y0-ov;e1=y1+(ov if back else 0);one=ry>=y1-.01;e1=y1 if one else e1;ry=min(ry,e1);zs=lambda y:z-.10+(y-e0)/(ry-e0)*rise if y<=ry else z-.10+(e1-y)/(e1-ry)*rise
    Y=(e0,ry) if one else (e0,ry,e1);k=len(Y)
    P=[(x,y,zs(y)+d) for d in(-.07,-.01) for y in Y for x in(x0,x1)];F_=[]
    for a in range(k-1):F_+=[[2*a,2*a+2,2*a+3,2*a+1]];F_+=[[2*a,2*a+2*k,2*a+2+2*k,2*a+2],[2*a+1,2*a+3,2*a+3+2*k,2*a+1+2*k]]
    F_+=[[0,1,1+2*k,2*k]];add('r_wood',P,F_,.4);add('r_tile' if LO else 'r_mortar',[(x,y,zs(y)+(.06 if LO else .0)) for y in Y for x in(x0,x1)],[[2*a,2*a+1,2*a+3,2*a+2] for a in range(k-1)],.42)
    if LO:return zs
    x=x0+.14
    while x<x1-.05:# rafter ends, adzed
        P=[(xx,y,zs(y)+d) for d in(-.20,-.06) for y in(e0+.06,y0+.3) for xx in(x,x+.10)];add('r_wood',P,[[0,2,3,1],[4,5,7,6],[0,1,5,4],[2,6,7,3],[0,4,6,2],[1,3,7,5]],random.random(),.008);x+=U(.52,.64)
    n=max(2,round((x1-x0)/.46));sp=(x1-x0)/n
    for d,ye in(((1,e0-.05),) if one else ((1,e0-.05),(-1,e1+.05))):
        L=abs(ry-ye);m=int(L/.82)+1
        for r in range(m):
            for i in range(n+1):
                y=ye+d*r*.82+U(-.012,.012);yb=y+d*.90
                if (yb-ry)*d>0:yb=ry
                if (y-ry)*d>-.08:continue
                cl_=lambda q:min(max(q,e0),e1)
                if i<n:
                    cx=x0+(i+.5)*sp;w=sp*.5-.015;t=random.random();li=U(.018,.028);P=[(cx+u*w,yy,zs(cl_(yy))+(li if q==0 else .004)+.050*abs(u)**2.2) for q,yy in((0,y),(1,yb)) for u in(-1,-.5,0,.5,1)]
                    P+=[(p[0],p[1],p[2]-.022) for p in P[:5]];add('r_tile',P,[([a,a+1,a+6,a+5] if d>0 else [a+5,a+6,a+1,a]) for a in range(4)]+[([10+a,11+a,a+1,a] if d>0 else [a,a+1,11+a,10+a]) for a in range(4)],t*.9)
                cx=x0+i*sp+U(-.006,.006);t=random.random();R0=.088;li=.045 if random.random()>.04 else .075;P=[(cx+math.cos(a)*(R0-.010*q),yy,zs(cl_(yy))+.022+(li if q==0 else .016)+math.sin(a)*(R0-.014*q)) for q,yy in((0,y),(1,yb)) for a in np.linspace(0,math.pi,6)]
                add('r_tile',P,[([a,a+6,a+7,a+1] if d>0 else [a+1,a+7,a+6,a]) for a in range(5)],t)
                if r==0 and d>0:# the cover over the eave ends in a small palmette
                    Q=[(cx-.085,0),(cx-.095,.10),(cx-.05,.19),(cx,.225),(cx+.05,.19),(cx+.095,.10),(cx+.085,0)];bz=zs(e0)+.02
                    add('r_tile',[(p,y-.012,bz+q) for p,q in Q]+[(cx,y-.045,bz+.10)]+[(p,y+.03,bz+q) for p,q in Q],[[a+1,a,7] for a in range(6)]+[[a,a+1,a+9,a+8] for a in range(6)],.25+.5*t)
    if not one:
        x=x0-.02
        while x<x1-.05:
            P=[(min(x1+.02,x+q*.62),ry+math.cos(a)*(.16-.015*q),zs(ry)+.05+math.sin(a)*(.14-.012*q)+(.02 if q==0 else 0)) for q in(0,1) for a in np.linspace(0,math.pi,7)];add('r_tile',P,[[a,7+a,8+a,a+1] for a in range(6)],random.random());x+=.55
    for s in(-1,1):# the edge tiles of the gable
        x=x0 if s<0 else x1
        for a in range(k-1):
            y_a,y_b=Y[a],Y[a+1];add('r_tile',[(x+s*o,y,zs(y)+h) for y in(y_a,y_b) for o,h in((-.10,.10),(.05,.10),(.05,-.08),(-.0,-.08))],[[0,1,5,4],[1,2,6,5],[2,3,7,6]] if s>0 else [[4,5,1,0],[5,6,2,1],[6,7,3,2]],.45)
    return zs
def block(x0,x1,y0,y1,h,cut=[],patch=[],back=True,sides=(1,1),base=0,ry=None,rise=1.35,roof_=True,foot=True,ov=.5):
    """a house body: four walls of brick and plaster, gables, roof"""
    lime(x0,x1,base,h,cut,patch,lambda x,y,z:(x,y+y0,z))
    if foot:socle(x0,x1,y0,[c for c in cut if c[2]<SZ])
    t_=lambda s,X:(lambda x,y,z:(X+s*(0-y),x,z))
    for s,X in((-1,x0),(1,x1)):
        if not sides[0 if s<0 else 1]:continue
        lime(y0+.01,y1-.01,base,h,[],[] if LO else [(U(y0+1,y1-1),U(.9,h-.7),.5,.4)],lambda x,y,z,s=s,X=X:(X-s*y,x,z),.5,rim=False)
        if foot and not LO:socle(y0,y1,0,[],lambda x,y,z,s=s,X=X:(X-s*y,x,z))
    if back:lime(x0,x1,base,h,[],[],lambda x,y,z:(x,y1-y,z),.9)
    if not roof_:return None
    ry=(y0+y1)/2 if ry is None else ry;zs=groof(x0-.22,x1+.22,y0,y1,h,ry,rise,ov)
    one=ry>=y1-.01
    for s,X in((-1,x0),(1,x1)):add('r_lime',[(X,y0,h-.02),(X,ry,zs(ry)-.03),(X,y1,h-.02)] if not one else [(X,y0,h-.02),(X,y1,zs(y1)-.03),(X,y1,h-.02)],[[0,1,2]] if s<0 else [[2,1,0]],.5)
    return zs
def gdoor(cx,w,h,y=0,leaves=2):# oak leaves with bosses, a stone sill, a lintel of a whole beam
    k=6
    for i in range(k):
        a=cx-w/2+i*w/k;box('r_wood',a+.004,a+w/k-.004,y+.20+U(-.004,.004),y+.27,.10,h,None,.002,.005)
    box('r_black',cx-.008,cx+.008,y+.192,y+.2,.1,h,.5,0,0)
    for q in range(3):
        zz=.42+q*(h-.75)/2;box('r_wood',cx-w/2+.02,cx+w/2-.02,y+.172,y+.205,zz-.07,zz+.07,.75,.002,.006);studs(cx-w/2+.03,cx+w/2-.03,zz,y+.172,w/8)
    box('r_wood',cx-w/2-.38,cx+w/2+.38,y-.07,y+.3,h,h+.24,.35,.012,.018)
    for s in(-1,1):box('r_carve',*sorted((cx+s*w/2,cx+s*(w/2+.17))),y-.045,y+.28,.08,h,.55,.006,.014)
    box('r_carve',cx-w/2-.30,cx+w/2+.30,y-.42,y+.3,-.05,.11,.5,.008,.02)
    if not LO:
        for s in(-1,1):
            P=[(cx+s*.10+math.cos(a)*r,y+.165-q,1.12+math.sin(a)*r) for r,q in((.055,0),(.075,.018),(.095,0)) for a in np.linspace(0,2*math.pi,13)[:-1]];add('r_gold',P,[[q*12+a,q*12+(a+1)%12,(q+1)*12+(a+1)%12,(q+1)*12+a] for q in range(2) for a in range(12)],.1)
def gwin(cx,z,w,h,y=0,open_=False):# small, high, with a grille of wood or a pair of boards
    box('r_black',cx-w/2,cx+w/2,y+.27,y+.28,z,z+h,.2,0,0);box('r_wood',cx-w/2-.16,cx+w/2+.16,y-.02,y+.3,z+h,z+h+.12,.4,.006,.010);box('r_wood',cx-w/2-.08,cx+w/2+.08,y-.05,y+.3,z-.06,z,.5,.004,.010)
    if open_:
        for s in(-1,1):box('r_wood',*sorted((cx+s*(w/2+.02),cx+s*(w+.0))),y-.06,y-.025,z+.02,z+h-.02,.6,.006,.008)
        for x in np.linspace(cx-w/2,cx+w/2,5)[1:-1]:box('r_wood',x-.018,x+.018,y+.14,y+.175,z,z+h,.5,.002,.004)
    else:
        for i in range(4):a=cx-w/2+i*w/4;box('r_wood',a+.003,a+w/4-.003,y+.12+U(-.004,.004),y+.155,z+.01,z+h-.01,None,.002,.005)
        box('r_wood',cx-w/2+.02,cx+w/2-.02,y+.095,y+.125,z+h*.5-.04,z+h*.5+.04,.7,.002,.006)
def herm(x,y,h=1.35):# the pillar of Hermes by the door
    box('r_carve',x-.24,x+.24,y-.20,y+.20,-.05,.12,.6,.008,.02);box('r_carve',x-.125,x+.125,y-.10,y+.10,.12,h,.85,.004,.014)
    for s in(-1,1):box('r_carve',*sorted((x+s*.12,x+s*.20)),y-.045,y+.045,h-.20,h-.10,.8,.003,.01)
    k=12 if not LO else 6;lathe('r_carve',x,y,[(.065,h-.01),(.06,h+.05),(.098,h+.09),(.118,h+.19),(.112,h+.28),(.07,h+.345),(0,h+.36)],k,.9)
    if LO:return
    lathe('r_carve',x,y-.065,[(0,h-.06),(.04,h-.03),(.072,h+.05),(.07,h+.11),(0,h+.13)],9,.55);box('r_carve',x-.014,x+.014,y-.145,y-.10,h+.12,h+.20,.9,.002,.006)
    for s in(-1,1):box('r_black',*sorted((x+s*.025,x+s*.062)),y-.113,y-.10,h+.175,h+.19,.5,0,0)
    for i in range(16):
        a=math.pi*2*i/16;box('r_carve',x+.112*math.cos(a)-.022,x+.112*math.cos(a)+.022,y+.10*math.sin(a)-.022,y+.10*math.sin(a)+.022,h+.235,h+.28,.3+.3*(i%2),.004,.012)
def amph(x,y,h,n='r_clay',t=.6,lean=0):
    k=16 if not LO else 7;n0=len(m_(n)['v']);lathe(n,x,y,[(r*h,z*h) for r,z in((0,0),(.045,.01),(.06,.06),(.17,.24),(.235,.46),(.235,.58),(.18,.70),(.085,.78),(.075,.92),(.11,.945),(.11,.985),(.07,.985),(.06,.85))],k,t)
    if not LO:
        for s in(-1,1):
            Q=[(.075,.90),(.15,.90),(.175,.84),(.17,.74),(.155,.68)]
            for a,b in zip(Q,Q[1:]):box(n,*sorted((x+s*a[0]*h-.0,x+s*b[0]*h+s*.022)),y-.018,y+.018,*sorted((a[1]*h-.012,b[1]*h+.012)),t,.001,.006)
    if lean:g=m_(n);g['v'][n0:]=[(p[0],p[1]+p[2]*lean,p[2]*math.sqrt(1-lean*lean)) for p in g['v'][n0:]]
def pot(x,y,z,s,n='r_black',t=.5):# a vase on a shelf: an unpainted band in the black
    k=12 if not LO else 5;pr=random.choice([[(0,0),(.16,0),(.13,.05),(.30,.30),(.33,.48),(.22,.68),(.11,.74),(.11,.92),(.17,1.),(.12,.99)],[(0,0),(.20,0),(.08,.08),(.09,.25),(.42,.40),(.46,.52),(.42,.50),(0,.42)],[(0,0),(.17,0),(.30,.28),(.32,.55),(.25,.72),(.20,.78),(.25,.92),(.22,.92)]])
    lathe(n,x,y,[(r*s,z+q*s) for r,q in pr],k,t);lathe('r_clay',x,y,[(.302*s,z+.33*s),(.338*s,z+.46*s)],k,.8) if n=='r_black' and pr[2][0]==.13 else None
def bench(x0,x1,y):
    box('r_carve',x0,x1,y-.42,y,.38,.50,None,.010,.02);[box('r_stone',x,x+.24,y-.38,y,0,.38,None,.014,.02) for x in(x0+.1,x1-.34)]
def wood_pile(x0,x1,y,h):
    r=.055 if not LO else .14;z=r
    while z<h:
        x=x0+U(0,.05)
        while x<x1:
            q=r*U(.75,1.15);k=7 if not LO else 4;L=U(.5,.62);P=[(x+math.cos(a)*q,yy,z+math.sin(a)*q) for yy in(y-L,y) for a in np.linspace(0,2*math.pi,k+1)[:-1]];add('r_wood',P,[[a,(a+1)%k,k+(a+1)%k,k+a] for a in range(k)]+[list(range(k))[::-1]],random.random());x+=q*2.05
        z+=r*1.85
def vine(x0,x1,y0,y1,z,n=420,hang=.5):
    for i in range(n if not LO else n//14):
        x,y=U(x0,x1),U(y0,y1);zz=z+U(-.06,.16)-(hang*random.random()**2 if y<y0+.5 else 0);s=U(.09,.15)*(1 if not LO else 2.6);a=U(0,6.28);b=U(-.5,.5);P=[]
        for q,rr in((0,1),(1.05,.62),(2.1,.95),(3.14,.5),(4.2,.95),(5.25,.62)):P.append((x+s*rr*math.cos(a+q),y+s*rr*math.sin(a+q)*math.cos(b),zz+s*rr*math.sin(a+q)*math.sin(b)-.03*rr))
        add('r_leaf',P,[[0,1,2,3,4,5],[5,4,3,2,1,0]],random.random())
def stem(P,r,n='r_wood'):
    k=7 if not LO else 4
    for i in range(len(P)-1):
        a,b=Vector(P[i]),Vector(P[i+1]);d=(b-a).normalized();u=d.cross(Vector((.3,.9,.1))).normalized();v=d.cross(u);r0=r*(1-.5*i/len(P));r1=r*(1-.5*(i+1)/len(P));Q=[tuple(c+(u*math.cos(q)+v*math.sin(q))*rr) for c,rr in((a,r0),(b,r1)) for q in np.linspace(0,2*math.pi,k+1)[:-1]];add(n,Q,[[q,(q+1)%k,k+(q+1)%k,k+q] for q in range(k)],.3+.1*(i%3))
if V==0:# a plain house: one floor, a bench and a herm by the door
    c=[(-1.75,-.65,0,2.2),(1.15,1.6,2.25,2.75),(3.0,3.45,2.25,2.75),(-3.75,-3.35,2.3,2.75)];block(-HB,HB,0,DP,3.35,c,[(2.3,1.45,.95,.5),(-3.9,1.35,.45,.5),(.3,2.9,.5,.28)]);gdoor(-1.2,1.1,2.2);gwin(1.375,2.25,.45,.5);gwin(3.225,2.25,.45,.5);gwin(-3.55,2.3,.4,.45)
    bench(.75,2.45,-.08);herm(.1,-.36);amph(3.75,-.20,.95,lean=.13);amph(4.15,-.22,.9,t=.3,lean=.15);jar(2.85,-.42,.55,'r_clay',.8)
if V==1:# two floors; the upper room leans out over the street on its beams
    h=5.9;c=[(1.25,2.45,0,2.25),(-3.2,-2.75,2.0,2.5),(2.9,3.4,4.2,4.8),(1.1,1.6,4.2,4.8)];block(-HB,HB,0,DP,h,c,[(-1.9,1.35,.8,.5),(3.9,3.2,.5,.5),(.45,5.2,.4,.3)]);gdoor(1.85,1.2,2.25);gwin(-2.975,2.0,.45,.5);gwin(3.15,4.2,.5,.6,0,True);gwin(1.35,4.2,.5,.6)
    a0,a1,d,z0,z1=-4.1,.2,.95,3.05,5.55
    for x in np.linspace(a0+.15,a1-.15,8 if not LO else 4):box('r_wood',x-.075,x+.075,-d-.16,.1,z0-.19,z0,None,.010,.014)
    for x in(a0+.35,a1-.35):add('r_wood',[(xx,y,z) for xx in(x-.06,x+.06) for y,z in((-.02,1.95),(-.02,2.20),(-d+.02,z0-.18),(-d+.24,z0-.18))],[[0,1,3,2][::-1],[4,5,7,6],[0,2,6,4],[1,5,7,3]],.4)
    box('r_wood',a0-.04,a1+.04,-d-.06,.05,z0,z0+.07,.5,.006,.012);cc=[(-3.35,-2.75,z0+1.05,z0+1.75),(-1.15,-.55,z0+1.05,z0+1.75)];lime(a0,a1,z0+.07,z1,cc,[(-2.0,z0+.55,.5,.3)],lambda x,y,z:(x,y-d,z));gwin(-3.05,z0+1.05,.6,.7,-d,True);gwin(-.85,z0+1.05,.6,.7,-d)
    for s,X in((-1,a0),(1,a1)):lime(-d,.02,z0+.07,z1+.25,[],[],lambda x,y,z,s=s,X=X:(X-s*y,x,z),.5)
    groof(a0-.2,a1+.2,-d,.0,z1+.02,.0,.50,.38,False);jar(-.35,-.40,.7,'r_clay',.5);amph(.15,-.2,.9,lean=.14);wood_pile(-3.9,-1.3,-.07,.95)
if V==2:# a potter's shop, open on the street
    h=3.7;c=[(-3.75,-.55,.72,2.7),(2.0,3.0,0,2.2),(.55,1.0,2.35,2.85)];block(-HB,HB,0,DP,h,c,[(1.1,1.35,.5,.45),(3.9,1.6,.45,.6)]);gdoor(2.5,1.0,2.2);gwin(.775,2.35,.45,.5)
    box('r_black',-3.85,-.45,1.35,1.4,.7,2.8,.2,0,0);box('r_wood',-3.9,-.4,-.5,.4,.68,.76,.5,.008,.014);box('r_wood',-3.95,-.35,-.05,.3,2.7,2.93,.3,.012,.018)
    for s,X in((-1,-3.78),(1,-.52)):box('r_lime',*sorted((X,X+s*.06)),.3,1.4,.7,2.75,.2,0,0)
    for x in(-3.7,-2.15,-.6):box('r_wood',x-.05,x+.05,-.46,-.36,0,.68,.4,.008,.010)
    for z in(1.25,1.80,2.30):box('r_wood',-3.78,-.52,.80,1.30,z,z+.05,.5,.006,.010)
    for z in(1.30,1.85,2.35):
        x=-3.5
        while x<-.75:s=U(.28,.42);pot(x,1.0,z,s,'r_black' if random.random()<.62 else 'r_clay',random.random());x+=s*1.05
    for x,s in((-3.4,.48),(-2.85,.36),(-2.3,.52),(-1.7,.38),(-1.05,.46)):pot(x,-.10,.76,s,random.choice(['r_black','r_black','r_clay']),random.random())
    q=10 if not LO else 3;P=[(-4.05+3.9*i/q,-1.55*j/q-.03,2.98-.60*j/q-.07*math.sin(math.pi*i/q)*math.sin(math.pi*j/q)-.03*math.sin(i*2.1)*(j/q)) for j in range(q+1) for i in range(q+1)];F_=[[a*(q+1)+i,a*(q+1)+i+1,(a+1)*(q+1)+i+1,(a+1)*(q+1)+i] for a in range(q) for i in range(q)];add('r_cloth',P,F_+[f[::-1] for f in F_],.2)
    for x in(-4.0,-.2):stem([(x,-1.5,0),(x+.02,-1.49,1.2),(x-.01,-1.5,2.42)],.045)
    for x,s in((.25,.95),(.62,.8),(1.05,.9)):amph(x,-.20,s,t=random.random(),lean=.14)
    jar(3.75,-.48,.95,'r_clay',.3);jar(4.3,-.38,.6,'r_clay',.8)
if V==3:# a court behind a wall: a gate, a vine on poles, a gallery of wood above
    hw=2.45;c=[(-.75,.75,0,2.2)];lime(-HB,HB,0,hw,c,[(-3.1,1.3,.8,.45),(3.2,1.7,.6,.35)]);socle(-HB,HB,0,c);gdoor(0,1.5,2.2)
    add('r_lime',[(-HB,.34,0),(HB,.34,0),(HB,.34,hw),(-HB,.34,hw)],[[3,2,1,0]],.4);groof(-HB-.05,HB+.05,0,.34,hw+.16,.17,.16,.14)
    for s,X in((-1,-HB),(1,HB)):lime(.01,4.2,0,hw,[],[],lambda x,y,z,s=s,X=X:(X-s*y,x,z),.6);add('r_lime',[(X-s*.3,y,z) for z in(0,hw) for y in(.3,4.2)],[[0,1,3,2] if s>0 else [2,3,1,0]],.4);add('r_lime',[(x,y,hw) for y in(0,4.2) for x in(X,X-s*.3)],[[0,1,3,2] if s<0 else [2,3,1,0]],.6)
    add('r_earth',[(-HB,.3,.03),(HB,.3,.03),(HB,4.3,.03),(-HB,4.3,.03)],[[0,1,2,3]],.5)
    h=6.0;y0=4.2;c2=[(-3.3,-2.3,0,2.2),(1.2,2.2,0,2.2),(-2.9,-2.3,3.6,4.4),(1.5,2.1,3.3,5.0)];block(-HB,HB,y0,DP,h,c2,[(3.4,2.1,.5,.4)],ry=y0+1.95,rise=.95,foot=False);gdoor(-2.8,1.0,2.2,y0);gdoor(1.7,1.0,2.2,y0);gwin(-2.6,3.6,.6,.8,y0,True);box('r_black',1.5,2.1,y0+.27,y0+.28,3.3,5.0,.1,0,0)
    for x in np.linspace(-4.3,4.3,5):box('r_wood',x-.085,x+.085,y0-1.35,y0-1.18,0,5.55,None,.008,.016)
    for z,t in((2.85,.22),(5.45,.16)):box('r_wood',-4.45,4.45,y0-1.37,y0-1.16,z,z+t,.4,.008,.016)
    for x in np.arange(-4.35,4.4,.55 if not LO else 2.2):box('r_wood',x-.05,x+.05,y0-1.45,y0+.05,3.02,3.13,None,.008,.010)
    box('r_wood',-4.45,4.45,y0-1.40,y0+.02,3.13,3.19,.55,.004,.01);box('r_wood',-4.35,4.35,y0-1.31,y0-1.22,4.05,4.13,.5,.005,.01)
    for x in np.arange(-4.2,4.25,.17 if not LO else .7):box('r_wood',x-.02,x+.02,y0-1.285,y0-1.245,3.19,4.05,None,.003,.004)
    groof(-HB-.1,HB+.1,y0-1.35,y0,5.62,y0,.50,.35,False)
    for x in(-2.4,0,2.4):box('r_wood',x-.05,x+.05,.2,3.0,2.72,2.81,.5,.01,.012)
    for y in(.7,1.4,2.1,2.7):box('r_wood',-3.4,3.4,y-.035,y+.035,2.81,2.87,None,.01,.008)
    stem([(3.3,.75,0),(3.42,.85,.8),(3.2,.95,1.7),(3.1,1.1,2.6),(2.2,1.4,2.85),(.8,1.3,2.9)],.10);vine(-2.6,3.5,.15,2.8,2.92,620,.75)
    amph(-3.9,1.0,1.0);jar(-3.6,1.7,.8,'r_clay');pot(3.9,y0-.9,3.19,.5,'r_clay');plant(-4.0,y0-1.15,3.19,1.2);herm(1.45,-.36)
if V==4:# a tower room over a low house
    h=7.1;tw=-.9;c=[(-3.7,-2.7,0,2.2),(-2.1,-1.65,2.3,2.8),(-3.5,-2.95,4.75,5.5),(-2.25,-1.7,4.75,5.5)];block(-HB,tw,0,4.4,h,c,[(-4.0,3.5,.4,.6),(-1.5,4.1,.4,.35)],ry=2.2,rise=.85);gdoor(-3.2,1.0,2.2);gwin(-1.875,2.3,.45,.5);gwin(-3.225,4.75,.55,.75,0,True);gwin(-1.975,4.75,.55,.75)
    block(-HB,tw,4.4,DP,3.0,[],[],ry=6.25,rise=.6);c=[(.0,.45,2.0,2.45),(2.9,3.35,2.0,2.45)];block(tw,HB,.35,DP,2.95,c,[(1.6,1.45,.8,.45),(4.0,2.2,.4,.4)],ry=4.2,rise=1.25);gwin(.225,2.0,.45,.45,.35);gwin(3.125,2.0,.45,.45,.35)
    wood_pile(1.9,4.2,.27,.85);bench(-.5,1.1,.27)
    for s in(-1,1):stem([(-.25+s*.23,.05,0),(-.25+s*.215,.30,2.3),(-.25+s*.20,.46,3.75)],.035)
    for i in range(9):box('r_wood',-.47,-.03,.085+i*.042,.12+i*.042,.35+i*.38,.39+i*.38,None,.006,.006)
    jar(-4.25,-.36,.55,'r_clay',.7);amph(-.85,-.20,.95,lean=.14)
    # figs and herbs drying on the low roof
    plant(4.25,.05,0,1.3)
bk=src[b:].replace("K!='tower' and f.normal.y>.9","False and f.normal.y>.9").replace("_raw_west_%s%s.glb'%(K","_raw_%s%s.glb'%(K").replace("(K!='pave' and f.normal.z<-.99 and f.calc_center_median().z<.02)","(f.normal.z<-.99 and f.calc_center_median().z<.05)")
for g in G.values():g['v']=[(x,y-DP/2,z) for x,y,z in g['v']]
exec(bk)
