"""Houses of Cordoba, about 1180, as a street sees them: limewashed walls with few and small openings, a studded door, lattices, a room that leans out over the lane,
old tiles, flat roofs with washing.  V=0..4  LO=1.  Built with the stones and the shade of west.py.  Front = -Y, 8.6 x 8 game units, middle of the house in the origin."""
import os,sys
V=int(os.environ.get('V','0'));os.environ['KIND']='plain';src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'west.py')).read()
a=src.index("if K in('gate','gateo'):");b=src.index("A=.8;obs=[]");exec(src[:a]);K='house%d'%V;random.seed(20+V);R=np.random.default_rng(20+V);HB=5.375;DP=10.
LIM=[[(.74,.70,.62),(.82,.79,.72),(.87,.85,.79)],[(.70,.60,.44),(.79,.70,.54),(.84,.77,.63)],[(.76,.72,.66),(.84,.81,.76),(.89,.87,.83)],[(.71,.62,.53),(.79,.71,.62),(.84,.78,.70)],[(.74,.69,.58),(.82,.78,.68),(.87,.84,.76)]][V]
RAMP['r_brick']=[(.25,.115,.07),(.35,.17,.10),(.43,.24,.15)];RAMP.update(r_lime=LIM,r_tile=[(.27,.105,.055),(.42,.185,.10),(.55,.30,.18),(.60,.40,.27)],r_leaf=[(.03,.075,.015),(.06,.13,.03),(.11,.20,.05)],r_red=[(.36,.10,.06),(.44,.14,.08)],r_cloth=[(.16,.24,.36),(.55,.50,.40),(.62,.58,.50)],r_flower=[(.62,.05,.05),(.75,.12,.10)])
P_=R.random((64,64))
def ns(x,z,s):
    x=x*s+13.7*V;z=z*s;i,j=int(math.floor(x)),int(math.floor(z));f,g=x-i,z-j;f=f*f*(3-2*f);g=g*g*(3-2*g);q=lambda a,b:P_[a%64,b%64];return (q(i,j)*(1-f)+q(i+1,j)*f)*(1-g)+(q(i,j+1)*(1-f)+q(i+1,j+1)*f)*g-.5
def lime(x0,x1,z0,z1,cut=[],patch=[],tr=lambda x,y,z:(x,y,z),st=.24,rim=True):
    st=st if not LO else 9
    ax=lambda a,b,E:sorted(set([round(a,3),round(b,3)]+[round(e,3) for e in E if a<e<b]+[round(q,3) for q in np.arange(a+st,b-.05,st) if all(abs(q-e)>.07 for e in E)]))
    patch=[(p[0],p[1],p[2]*.8,p[3]*.8) for p in patch[:2]] if not LO else []
    fine=lambda c,r_:[round(q,3) for q in np.arange(c-r_*1.4,c+r_*1.4,.095)]
    xs=ax(x0,x1,[q for h in cut for q in h[:2]]);zs_=ax(z0,z1,[q for h in cut for q in h[2:]])
    for p in patch:xs=[q for q in xs if abs(q-p[0])>p[2]*1.45 or any(abs(q-e)<.002 for h in cut for e in h[:2])]+[q for q in fine(p[0],p[2]) if x0<q<x1 and all(abs(q-e)>.03 for h in cut for e in h[:2])];zs_=[q for q in zs_ if abs(q-p[1])>p[3]*1.45 or any(abs(q-e)<.002 for h in cut for e in h[2:]) or q in(z0,z1)]+[q for q in fine(p[1],p[3]) if z0<q<z1 and all(abs(q-e)>.03 for h in cut for e in h[2:])]
    xs=sorted(set(xs));zs_=sorted(set(zs_))
    dy=lambda x,z:0 if LO else (.075*ns(x,z,.45)+.026*ns(x+9,z,2.2))*(1-math.exp(-min([9]+[max(h[0]-x,x-h[1],h[2]-z,z-h[3],0) for h in cut])*4))
    ix={}
    pts=[];F_=[]
    def v(x,z):
        if (x,z) not in ix:ix[(x,z)]=len(pts);pts.append(tr(x,dy(x,z),z))
        return ix[(x,z)]
    inp=lambda x,z:not LO and any(((x-p[0])/p[2])**2+((z-p[1])/p[3])**2+1.1*ns(x,z,2.6)+.9*ns(x+3,z,7.)<1 for p in patch)
    for i in range(len(xs)-1):
        for j in range(len(zs_)-1):
            cx,cz=(xs[i]+xs[i+1])/2,(zs_[j]+zs_[j+1])/2
            if any(h[0]<cx<h[1] and h[2]<cz<h[3] for h in cut) or inp(cx,cz):continue
            F_.append([v(xs[i],zs_[j]),v(xs[i+1],zs_[j]),v(xs[i+1],zs_[j+1]),v(xs[i],zs_[j+1])])
    add('r_lime',pts,F_,.5)
    for h in cut:
        P=[tr(x,y,z) for y in(0,.34) for x,z in((h[0],h[2]),(h[1],h[2]),(h[1],h[3]),(h[0],h[3]))];add('r_lime',P,[[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]],.45)
    if not LO:
        for k,(cx,cz,rx,rz) in enumerate(patch):# where the plaster has come off: brick, or the earth of the wall
            z=max(0.02,cz-rz*1.35)
            while z<min(z1,cz+rz*1.35):
                x=cx-rx*1.35+U(-.2,0);hh=.082 if k%2==0 else .30
                while x<cx+rx*1.35:
                    w=.29 if k%2==0 else U(.4,.7)
                    if x>x0 and x+w<x1 and not any(h[0]-.02<x+w and x<h[1]+.02 and h[2]-.02<z+hh and z<h[3]+.02 for h in cut):box('r_brick' if k%2==0 else 'r_stone',x+.006,x+w-.006,.052+U(-.004,.004),.3,z+.005,z+hh-.005,None,.004,.006)
                    x+=w
                z+=hh
            box('r_mortar',cx-rx*1.4,cx+rx*1.4,.085,.3,max(0,cz-rz*1.4),min(z1,cz+rz*1.4),.4,0,0)
def studs(x0,x1,z,y,s=.15):
    if LO:return
    for x in np.arange(x0+.08,x1-.04,s):
        P=[(x+.026*math.cos(a)*c,y-.024*q,z+.026*math.sin(a)*c) for c,q in((1,0),(.75,.62),(.02,1)) for a in np.linspace(0,2*math.pi,8)[:-1]];add('r_iron',P,[[r*7+i,r*7+(i+1)%7,(r+1)*7+(i+1)%7,(r+1)*7+i] for r in range(2) for i in range(7)],.9)
def door(cx,w,h,arch):
    n=5;H2=h+(w/2 if arch else 0)
    for i in range(n):x0=cx-w/2+i*w/n;box('r_wood',x0+.004,x0+w/n-.004,.20+U(-.004,.004),.27,.09,H2,None,.002,.005)
    for q in range(3):zz=.45+q*(h-.7)/2;box('r_iron',cx-w/2+.02,cx+w/2-.02,.188,.21,zz-.045,zz+.045,.4,0,.003);studs(cx-w/2,cx+w/2,zz,.188)
    if arch:
        horseshoe(cx,h+.02,w/2*1.0,w/2+.30,13,-.0,.3,.22,True,2)
        if not LO:band(cx,h+.02,w/2+.32,.05,-.22,math.pi+.22,-.05,.1,0)
        for s in(-1,1):
            z=0
            while z<h-.12:e=min(h-.12,z+U(.3,.5));box('r_carve',*sorted((cx+s*w/2,cx+s*(w/2+.27))),-.03,.3,z+.003,e-.003);z=e
            box('r_carve',*sorted((cx+s*(w/2-.03),cx+s*(w/2+.31))),-.06,.3,h-.12,h-.02)
    else:
        box('r_wood',cx-w/2-.32,cx+w/2+.32,-.05,.3,h,h+.2,.4,.008,.012)
        for s in(-1,1):box('r_wood',*sorted((cx+s*w/2,cx+s*(w/2+.11))),-.02,.25,.05,h,.5,.004,.008)
    box('r_carve',cx-w/2-.25,cx+w/2+.25,-.36,.3,-.05,.10)
def win(cx,z,w,h,kind):
    if kind=='lat':
        box('r_iron',cx-w/2,cx+w/2,.17,.19,z,z+h,0,0,0);s=.075 if not LO else .2
        for x in np.arange(cx-w/2+.02,cx+w/2,s):box('r_wood',x,x+.022,.10,.125,z,z+h,.5,0,0)
        for q in np.arange(z+.02,z+h,s):box('r_wood',cx-w/2,cx+w/2,.085,.11,q,q+.022,.6,0,0)
        for a in((cx-w/2-.05,cx+w/2+.05,z-.07,z),(cx-w/2-.05,cx+w/2+.05,z+h,z+h+.09)):box('r_wood',a[0],a[1],-.03,.2,a[2],a[3],.4,.003,.006)
    elif kind=='shut':
        box('r_iron',cx-w/2,cx+w/2,.24,.26,z,z+h,0,0,0)
        for s in(-1,1):
            for q in range(3):x0=cx+(q-1.5 if s>0 else q-1.5)*w/6+s*w/4;box('r_wood',x0+.003,x0+w/6-.003,.13+(.0),.16,z+.02,z+h-.02,None,.003,.004)
            box('r_wood',*sorted((cx+s*.02,cx+s*(w/2-.02))),.105,.13,z+.18,z+.25,.3,0,.004);box('r_wood',*sorted((cx+s*.02,cx+s*(w/2-.02))),.105,.13,z+h-.25,z+h-.18,.3,0,.004)
        box('r_wood',cx-w/2-.14,cx+w/2+.14,-.03,.3,z+h,z+h+.14,.4,.005,.010);box('r_carve',cx-w/2-.10,cx+w/2+.10,-.07,.3,z-.09,z)
    else:# stone lattice in a small arch
        lattice(cx,z,w,h,.05);horseshoe(cx,z+h,w/2+.01,w/2+.13,9,.0,.2,.28,True,1)
def jar(x,y,h,n='r_tile',t=.6):
    k=16 if not LO else 7;lathe(n,x,y,[(r*h,z*h) for r,z in((.0,.0),(.24,.0),(.34,.12),(.43,.38),(.42,.56),(.30,.78),(.19,.88),(.20,.95),(.25,1.),(.17,.98),(.15,.80))],k,t)
def plant(x,y,z,s,fl=True):
    lathe('r_tile',x,y,[(0,z),(.10*s,z),(.15*s,z+.22*s),(.17*s,z+.23*s),(.17*s,z+.27*s),(.13*s,z+.27*s),(0,z+.24*s)],12 if not LO else 6,.5)
    for i in range(46 if not LO else 7):
        a,b=U(0,6.28),U(.2,1.4);r=U(.10,.30)*s;c=(x+r*math.cos(a)*math.cos(b),y+r*math.sin(a)*math.cos(b),z+.27*s+r*math.sin(b)*1.1);q=.065*s if not LO else .16*s;d=(math.cos(a),math.sin(a));P=[(c[0]-d[1]*q*.4,c[1]+d[0]*q*.4,c[2]),(c[0]+d[0]*q,c[1]+d[1]*q,c[2]+q*.5),(c[0]+d[1]*q*.4,c[1]-d[0]*q*.4,c[2]),(c[0]-d[0]*q*.6,c[1]-d[1]*q*.6,c[2]-q*.3)];add('r_flower' if fl and i%5==0 else 'r_leaf',P,[[0,1,2,3],[3,2,1,0]],random.random())
def roof(x0,x1,y0,y1,z,ry,rise,ov=.45,verge=(0,0)):
    e0=y0-ov;e1=y1+ov;zs=lambda y:z+(y-e0)/(ry-e0)*rise if y<=ry else z+(e1-y)/(e1-ry)*rise
    P=[(x,y,zs(y)+d) for d in(-.05,0) for y in(e0,ry,e1) for x in(x0,x1)];add('r_wood',P,[[0,2,3,1],[2,4,5,3],[0,1,7,6],[4,10,11,5],[0,6,8,2],[2,8,10,4],[1,3,9,7],[3,5,11,9]]+([] if not LO else []),.4);add('r_tile' if LO else 'r_mortar',[(x,y,zs(y)+.004+(.05 if LO else 0)) for y in(e0,ry,e1) for x in(x0,x1)],[[0,1,3,2],[2,3,5,4]],.35)
    if not LO:
        x=x0+.12
        while x<x1:
            for a,b in((e0+.05,min(y0+.3,ry)),):
                P=[(xx,y,zs(y)+d) for d in(-.17,-.05) for y in(a,b) for xx in(x,x+.09)];add('r_wood',P,[[0,2,3,1],[4,5,7,6],[0,1,5,4],[2,6,7,3],[0,4,6,2],[1,3,7,5]],random.random(),.006)
            x+=.52
        n=int((x1-x0)/.225);sp=(x1-x0)/n
        for d_,ye in((1,e0-.05),(-1,e1+.05)):
            m=int(abs(ry-ye)/.36)+1
            for r in range(m):
                for i in range(n):
                    y=ye+d_*r*.36+U(-.014,.014);yb=y+d_*.44
                    if (yb-ry)*d_>.02:yb=ry
                    if (y-ry)*d_>-.05:continue
                    cx=x0+(i+.5)*sp+U(-.009,.009);t=random.random();P=[];lift=.02 if random.random()>.03 else .045
                    for q,yy in((0,y),(1,yb)):
                        yc=min(max(yy,e0),e1);base=zs(yc)
                        for a in np.linspace(0,math.pi,6):P.append((cx+math.cos(a)*(.108-.014*q),yy,base+math.sin(a)*(.085-.012*q)+(lift if q==0 else .004)))
                    add('r_tile',P,[[j,j+1,7+j,6+j] if d_<0 else [6+j,7+j,j+1,j] for j in range(5)],t)
        x=x0
        while x<x1-.05:
            P=[(min(x1,x+q*.46),ry+math.cos(a)*(.15-.015*q),zs(ry)+.03+math.sin(a)*(.13-.012*q)+(.018 if q==0 else 0)) for q in(0,1) for a in np.linspace(0,math.pi,7)];add('r_tile',P,[[j,7+j,8+j,j+1] for j in range(6)],random.random());x+=.39
    return zs
def shell(h,zs=None):# side and back walls; the gable goes up under the roof
    for s in(-1,1):
        t=lambda x,y,z,s=s:(s*(HB-.02)+0*y,x,z) if True else None
        lime(0.02,DP-.02,0,h,[],[],t,.9);
        if s<0 and G.get('r_lime'):pass
    lime(-HB,HB,0,h,[(-2.6,-1.9,1.2,2.1),(1.2,1.9,1.2,2.1)] if not LO else [],[],lambda x,y,z:(-x,DP-y,z),.8)
    for x in((-2.25,1.55) if not LO else ()):box('r_wood',-x-.35,-x+.35,DP-.2,DP-.15,1.2,2.1,.4,0,0)
def gable(h,zs,ry):
    for s in(-1,1):x=s*(HB-.02);add('r_lime',[(x,0,h),(x,ry,zs(ry)-.06),(x,DP,h)],[[0,1,2]] if s<0 else [[2,1,0]],.5)
def parapet(z,h=.75):
    for a in((-HB,HB,-.0,.26),(-HB,HB,DP-.26,DP)):box('r_lime',a[0],a[1],a[2],a[3],z,z+h,.5,.02,.04)
    for s in(-1,1):box('r_lime',*sorted((s*HB,s*(HB-.24))),.26,DP-.26,z,z+h,.5,.02,.04)
    box('r_earth',-HB+.2,HB-.2,.2,DP-.2,z-.1,z+.03,.6,0,0)
def spout(x,z):
    if LO:return
    P=[(x+math.cos(a)*r,y,z+math.sin(a)*r) for y in(.1,-.62) for r in(.085,) for a in np.linspace(math.pi,2*math.pi,7)];add('r_tile',P,[[j,j+1,8+j,7+j] for j in range(6)]+[[7+j,8+j,j+1,j] for j in range(6)],.6)
def ajimez(cx,z,w,h,d):# the room of lattice that leans out over the lane, where one sees without being seen
    s=.085 if not LO else .3
    for x in(cx-w/2+.12,cx,cx+w/2-.12):
        add('r_wood',[(xx,y,zz) for xx in(x-.05,x+.05) for y,zz in((.1,z-.75),(.1,z-.55),(-d+.05,z),(-d+.25,z-.0),(.1,z))],[[0,1,2,3][::-1],[5,6,7,8]]+[[0,5,8,3],[1,2,7,6][::-1],[0,1,6,5]],.4,.0)
        box('r_wood',x-.05,x+.05,-d,.1,z-.10,z,.5,.004,.008)
    box('r_wood',cx-w/2,cx+w/2,-d-.03,.1,z,z+.10,.4,.004,.010);box('r_wood',cx-w/2-.08,cx+w/2+.08,-d-.12,.1,z+h,z+h+.09,.3,.004,.010)
    for x in np.linspace(cx-w/2+.04,cx+w/2-.04,4):box('r_wood',x-.04,x+.04,-d,-d+.08,z+.1,z+h,.5,.003,.006)
    for y in(-d+.04,):
        box('r_iron',cx-w/2+.05,cx+w/2-.05,y+.09,y+.1,z+.1,z+h,.0,0,0)
        for x in np.arange(cx-w/2+.05,cx+w/2-.03,s):box('r_wood',x,x+.022,y+.02,y+.04,z+.62,z+h,.6,0,0)
        for q in np.arange(z+.64,z+h,s):box('r_wood',cx-w/2,cx+w/2,y,y+.02,q,q+.022,.7,0,0)
        for i in range(9):x0=cx-w/2+i*w/9;box('r_wood',x0+.004,x0+w/9-.004,y+.01,y+.05,z+.1,z+.6,None,.002,.004)
    for s_ in(-1,1):
        x=cx+s_*w/2
        for q in np.arange(z+.64,z+h,s):box('r_wood',x-.012,x+.012,-d,0,q,q+.022,.7,0,0)
        for y in np.arange(-d+.05,0,s):box('r_wood',x-.012,x+.012,y,y+.022,z+.62,z+h,.6,0,0)
        box('r_wood',x-.02,x+.02,-d,0,z+.1,z+.6,.45,0,0)
    n=int(w/.24)
    for i in range(n if not LO else 0):
        for r in range(3):
            x=cx-w/2+(i+.5)*w/n;P=[(x+math.cos(a)*(.105-.012*q),-d-.22+r*.3+q*.36,z+h+.10+r*.10+q*.12+math.sin(a)*.08) for q in(0,1) for a in np.linspace(0,math.pi,6)];add('r_tile',P,[[6+j,7+j,j+1,j] for j in range(5)],random.random())
    if LO:add('r_tile',[(cx-w/2-.1,-d-.2,z+h+.12),(cx+w/2+.1,-d-.2,z+h+.12),(cx+w/2+.1,.05,z+h+.5),(cx-w/2-.1,.05,z+h+.5)],[[0,1,2,3]],.5)
def plinth(cut):
    x=-HB
    while x<HB-.02:
        e=min(HB,x+U(.4,.85));e=HB if HB-e<.2 else e
        if not any(h[0]-.3<e and x<h[1]+.3 for h in cut if h[2]<.3):box('r_stone',x+.004,e-.004,-.055+U(-.012,.012),.2,0,U(.30,.40),None,.010,.018)
        x=e
def washing(x0,x1,y,z):
    q=9 if not LO else 4;box('r_wood',x0-.04,x0+.04,y-.04,y+.04,z-1.6,z+.1,.5,.004,.006);box('r_wood',x1-.04,x1+.04,y-.04,y+.04,z-1.6,z+.1,.5,.004,.006);sag=lambda x:-.18*(1-((x-(x0+x1)/2)/((x1-x0)/2))**2)
    for i in range(16):a=x0+(x1-x0)*i/16;b=x0+(x1-x0)*(i+1)/16;add('r_wood',[(a,y,z+sag(a)),(b,y,z+sag(b)),(b,y,z+sag(b)+.012),(a,y,z+sag(a)+.012)],[[0,1,2,3],[3,2,1,0]],.9)
    x=x0+.25
    while x<x1-.9:
        w=U(.55,.95);h=U(.6,1.15);t=random.choice([.0,.55,.8,1.]);P=[(x+w*i/q,y+.05*math.sin(i*1.9+x)*(j/q),z+sag(x+w*i/q)-h*j/q) for j in range(q+1) for i in range(q+1)];F_=[[j*(q+1)+i,j*(q+1)+i+1,(j+1)*(q+1)+i+1,(j+1)*(q+1)+i] for j in range(q) for i in range(q)];add('r_cloth',P,F_+[f[::-1] for f in F_],t);x+=w+U(.12,.3)
if V==0:
    h=4.1;cut=[(-1.05,.05,0,2.25),(2.2,2.95,1.75,2.6),(-3.6,-3.05,2.2,2.75)];lime(-HB,HB,0,h,cut,[(1.1,.55,.8,.42),(-2.4,3.3,.55,.45),(4.4,2.6,.5,.7)]);door(-.5,1.1,2.25,False);win(2.575,1.75,.75,.85,'shut');win(-3.325,2.2,.55,.55,'lat');plinth(cut);shell(h);zs=roof(-HB,HB,0,DP,h,DP/2,1.95);gable(h+.1,zs,DP/2)
    box('r_carve',.75,2.0,-.42,.0,.40,.50);[box('r_stone',x,x+.25,-.38,.0,0,.40) for x in(.85,1.65)];jar(-1.75,-.32,.62);plant(3.4,-.30,0,1.5);plant(3.85,-.26,0,1.1)
if V==1:
    h=7.6;cut=[(1.35,2.65,0,2.6),(-3.35,-2.75,2.2,2.95),(-2.9,-.1,4.1,6.2),(3.0,3.6,4.6,5.35)];lime(-HB,HB,0,h,cut,[(-4.4,.8,.6,.75),(.55,3.35,.6,.4),(4.6,6.3,.5,.55)]);door(2.0,1.3,2.0,True);win(-3.05,2.2,.6,.75,'lat');win(3.3,4.6,.6,.75,'lat');ajimez(-1.5,4.0,2.9,1.75,.75);box('r_iron',-2.9,-.1,.3,.32,4.1,6.2,0,0,0);plinth(cut);shell(h);zs=roof(-HB,HB,0,DP,h,DP/2,1.95);gable(h+.1,zs,DP/2);jar(.6,-.35,.75);jar(.05,-.28,.5,'r_tile',.3);plant(3.55,-.3,0,1.4)
if V==2:
    h=7.0;cut=[(-3.05,-1.95,0,2.3),(.2,.75,2.4,3.0),(2.6,3.25,2.3,3.0),(-2.8,-2.2,4.7,5.4),(-.3,.3,4.7,5.4),(2.2,2.8,4.7,5.4)];lime(-HB,HB,0,h,cut,[(1.7,.9,.9,.5),(4.3,4.2,.5,.8),(-4.5,2.8,.5,.5)]);door(-2.5,1.1,2.3,False);win(.475,2.4,.55,.6,'lat');win(2.925,2.3,.65,.7,'shut')
    for x in(-2.5,0,2.5):win(x,4.7,.6,.42,'st')
    plinth(cut);shell(h);parapet(h);spout(-3.9,h-.05);spout(1.3,h-.05);spout(4.6,h-.05);washing(-3.6,2.6,3.2,h+2.0);jar(3.6,1.4,.8);H_=2.4;box('r_lime',2.7,HB-.3,6.2,DP-.3,h,h+H_,.5,.03,.05);box('r_tile',2.5,HB-.1,6.0,DP-.1,h+H_,h+H_+.09,.5,.01,.02)
    [box('r_wood',x,x+.1,-.30,.1,3.75,3.87,None,.005,.01) for x in np.arange(-4.6,4.6,.62)];plant(-3.55,-.28,0,1.3);plant(1.2,-.3,0,1.6)
if V==3:
    h=6.6;cut=[(-3.7,-.9,.75,2.75),(1.7,2.75,0,2.25),(-2.7,-2.0,4.3,5.1),(1.2,1.9,4.3,5.1)];lime(-HB,HB,0,h,cut,[(3.9,1.5,.6,.9),(.35,.6,.6,.5),(-4.6,5.0,.4,.7)]);door(2.225,1.05,2.25,False);win(-2.35,4.3,.7,.8,'shut');win(1.55,4.3,.7,.8,'shut');plinth(cut);shell(h);zs=roof(-HB,HB,0,DP,h,DP/2,1.95);gable(h+.1,zs,DP/2)
    # a shop: a hatch that folds down into a counter, shelves behind, jars, cloth, an awning
    box('r_iron',-3.75,-.85,1.15,1.2,.7,2.8,.2,0,0);box('r_wood',-3.8,-.8,-.55,.35,.70,.77,.5,.004,.010);box('r_wood',-3.85,-.75,-.03,.3,2.75,2.92,.3,.006,.012)
    for x in(-3.6,-2.3,-1.0):box('r_wood',x-.04,x+.04,-.5,-.42,0,.7,.4,.004,.006)
    for z in(1.15,1.65,2.15):box('r_wood',-3.7,-.9,.75,1.12,z,z+.05,.5,.003,.006)
    for z in(1.20,1.70,2.20):
        x=-3.5
        while x<-1.05:s=U(.26,.42);n=random.choice(['r_tile','r_tile','r_carve']);lathe(n,x,.92,[(r*s,z+q*s) for r,q in((0,0),(.26,0),(.42,.4),(.36,.7),(.18,.9),(.22,1),(0,.98))],10 if not LO else 5,random.random());x+=s*.95
    for i in range(6):
        x=-3.45+i*.46;t=random.random();lathe('r_wood',x,-.28,[(0,.77),(.17,.77),(.20,.90),(.18,.90),(.15,.86),(0,.86)],12 if not LO else 6,.8)
        for k in range(16 if not LO else 3):a=U(0,6.28);r=U(0,.13);c=(x+r*math.cos(a),-.28+r*math.sin(a),.90+U(0,.05));q=.042 if not LO else .09;lathe(['r_flower','r_leaf','r_earth','r_flower','r_brick','r_leaf'][i],c[0],c[1],[(0,c[2]-q),(q*.8,c[2]-q*.5),(q*.8,c[2]+q*.4),(0,c[2]+q)],6 if not LO else 4,U(.3,1))
    q=10 if not LO else 3;P=[(-4.0+3.4*i/q,-1.5*j/q-.03,2.98-.62*j/q-.06*math.sin(math.pi*i/q)*math.sin(math.pi*j/q)-.03*math.sin(i*2.1)*(j/q)) for j in range(q+1) for i in range(q+1)];F_=[[j*(q+1)+i,j*(q+1)+i+1,(j+1)*(q+1)+i+1,(j+1)*(q+1)+i] for j in range(q) for i in range(q)]
    for i in range(q):
        for t in(0,1):pass
    add('r_cloth',P,F_+[f[::-1] for f in F_],.0)
    for x in(-3.95,-.65):box('r_wood',x-.03,x+.03,-1.5,-1.44,0,2.36,.5,.004,.006)
    jar(-4.4,-.4,.85);jar(-.35,-.42,.55,'r_tile',.9)
if V==4:
    h=7.9;cut=[(-.65,.65,0,2.6),(-3.4,-2.85,2.0,2.65),(2.85,3.4,2.0,2.65),(-2.6,2.6,5.0,7.0)];lime(-HB,HB,0,h,cut,[(3.9,.7,.7,.5),(-1.7,3.6,.7,.4),(-4.6,6.0,.5,.7)]);door(0,1.3,2.0,True);win(-3.125,2.0,.55,.65,'lat');win(3.125,2.0,.55,.65,'lat');plinth(cut);shell(h);zs=roof(-HB,HB,0,DP,h,DP/2,1.95);gable(h+.1,zs,DP/2)
    # an open gallery upstairs: four small arches on thin columns, a rail of turned wood, a room in shade behind
    box('r_lime',-2.6,2.6,1.9,2.0,5.0,7.0,.2,0,0);box('r_wood',-2.6,2.6,.0,2.0,4.93,5.02,.4,0,.0)
    for i in range(4):
        cx=-1.95+i*1.3;horseshoe(cx,6.28,.48,.63,11,.0,.24,.30,True,1)
        for q in range(8):a0=math.pi*q/8;a1=math.pi*(q+1)/8;add('r_lime',[(cx+.63*math.cos(a0),.03,6.28+.63*math.sin(a0)),(cx+.63*math.cos(a1),.03,6.28+.63*math.sin(a1)),(cx+.65*math.cos(a1),.03,7.0),(cx+.65*math.cos(a0),.03,7.0)],[[0,1,2,3][::-1]],.5)
    for i in range(5):
        x=-2.6+i*1.3;x=min(max(x,-2.52),2.52);lathe('r_carve',x,.12,[(.11,5.0),(.11,5.08),(.07,5.12),(.06,5.95),(.10,5.99),(.14,6.12),(.14,6.16),(0,6.16)],12 if not LO else 5,.8)
    box('r_wood',-2.6,2.6,.05,.13,5.72,5.80,.4,.003,.008)
    for x in np.arange(-2.45,2.5,.15 if not LO else .5):lathe('r_wood',x,.09,[(.018,5.02),(.034,5.2),(.018,5.38),(.034,5.55),(.018,5.72)],6 if not LO else 4,.6)
    plant(-1.35,-.32,0,1.7);plant(1.4,-.32,0,1.5);plant(1.95,-.27,0,1.1);[plant(x,.08,5.82,.7) for x in(-1.3,1.25)]
bk=src[b:].replace("K!='tower' and f.normal.y>.9","False and f.normal.y>.9").replace("_raw_west_%s%s.glb'%(K","_raw_%s%s.glb'%('c'+K").replace("(K!='pave' and f.normal.z<-.99 and f.calc_center_median().z<.02)","(f.normal.z<-.99 and f.calc_center_median().z<.05)")
for g in G.values():g['v']=[(x,y-DP/2,z) for x,y,z in g['v']]
exec(bk)
