"""What stands along the walls of a street in Cordoba about 1180: sacks of grain, baskets of fruit, oil jars, rugs, a handcart, firewood, a trough, a clay oven.
C=0..7  LO=1.  Stones, wood and shade of west.py, jars of chouse.py.  The wall is y=0, everything stands in front of it (-Y); the middle of the group is x=0.  Metres."""
import os
C_=int(os.environ.get('C','0'));os.environ['KIND']='plain';D_=os.path.dirname(os.path.abspath(__file__));src=open(D_+'/west.py').read()
a=src.index("if K in('gate','gateo'):");b=src.index("A=.8;obs=[]");exec(src[:a]);K='clut%d'%C_;random.seed(60+C_);cs,sn,pi=math.cos,math.sin,math.pi
RAMP.update(r_leaf=[(.03,.075,.015),(.06,.13,.03),(.11,.20,.05)],r_red=[(.15,.028,.024),(.24,.045,.034),(.31,.085,.05)],r_cloth=[(.035,.06,.11),(.07,.12,.19),(.42,.36,.27),(.53,.47,.37)],r_flower=[(.62,.05,.05),(.75,.12,.10)],r_sack=[(.30,.22,.13),(.42,.32,.20),(.52,.42,.28)],r_wick=[(.17,.10,.045),(.30,.19,.085),(.42,.29,.14)],r_grain=[(.50,.33,.12),(.66,.47,.20),(.75,.58,.30)],r_olive=[(.05,.065,.02),(.11,.13,.035),(.03,.022,.028)],r_soot=[(.02,.017,.015),(.05,.04,.033)])
def tf(fn,q=0,dx=0,dy=0,dz=0,tilt=0):
    n0={n:len(g['v']) for n,g in G.items()};fn()
    for n,g in G.items():
        for i in range(n0.get(n,0),len(g['v'])):
            x,y,z=g['v'][i];y,z=y*cs(tilt)-z*sn(tilt),y*sn(tilt)+z*cs(tilt);g['v'][i]=(x*cs(q)-y*sn(q)+dx,x*sn(q)+y*cs(q)+dy,z+dz)
def ball(n,x,y,z,r,t):
    k=8 if not LO else 4;q=5 if not LO else 2;lathe(n,x,y,[(r*sn(pi*i/q),z-r*cs(pi*i/q)) for i in range(q+1)],k,t)
def heap(n,x,y,z,R_,r,h,m):# round things lying on each other
    m=m if not LO else max(5,m//7);r=r if not LO else r*2
    for i in range(m):a=i*2.39996;q=R_*math.sqrt((i+.5)/m);ball(n,x+q*cs(a),y+q*sn(a),z+h*(1-(q/R_)**2)+U(-.01,.01),r*U(.9,1.08),random.random())
def jar(x,y,h,n='r_tile',t=.6,z=0):
    k=20 if not LO else 7;lathe(n,x,y,[(r*h,z+q*h) for r,q in((.0,.0),(.16,.0),(.24,.06),(.34,.22),(.40,.42),(.39,.58),(.31,.76),(.17,.88),(.145,.93),(.16,.955),(.205,.985),(.20,1.),(.14,.985),(.12,.85))],k,t)
    if not LO:
        for s in(-1,1):
            P=[(x+s*h*(.15+.13*sn(pi*i/7)+.12*i/7),z+h*(.93-.21*i/7)) for i in range(8)]
            for i in range(7):p,q=P[i],P[i+1];w=.022*h;add(n,[(p[0]-w,y-w,p[1]),(p[0]+w,y-w,p[1]),(p[0]+w,y+w,p[1]),(p[0]-w,y+w,p[1]),(q[0]-w,y-w,q[1]),(q[0]+w,y-w,q[1]),(q[0]+w,y+w,q[1]),(q[0]-w,y+w,q[1])],[[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]],t)
def basket(x,y,R_,h,rim=True):# coils of esparto, one on the other
    if LO:lathe('r_wick',x,y,[(0,0),(R_*.8,0),(R_,h),(R_*.9,h),(R_*.8,h*.7),(0,h*.7)],8,.5);return
    P=[(0,.01),(R_*.78,0)];n=int(h/.035)
    for i in range(n):r=R_*(.78+.22*sn((i+.5)/n*pi/2));z=h*i/n;P+=[(r+.004,z+.004),(r+.016,z+h/n*.5),(r+.004,z+h/n-.003)]
    P+=[(R_+.028,h),(R_+.02,h+.022),(R_-.012,h+.018),(R_*.93,h*.7),(0,h*.66)];g0=len(m_('r_wick')['v']);lathe('r_wick',x,y,P,26,.5);g=G['r_wick'];
    for j in range(g0,len(g['v'])):g['t'][j]=.25+.5*((j%26)%2)+.2*random.random()
def sack(x,y,h,r,op=True,fill='r_grain',q=0):# a full sack: soft, folded, its mouth rolled down
    k=22 if not LO else 7;S=[(.0,.0),(.86,.0),(1.02,.10),(1.08,.32),(1.04,.58),(.93,.80),(.86,.90)];S+=[(.94,.93),(.99,.985),(.93,1.03),(.82,1.0),(.80,.90)] if op else [(.62,.99),(.25,1.04),(.16,1.10),(.30,1.22),(.10,1.20)]
    ph=[U(0,6.28) for _ in range(4)];P=[]
    for rr,zz in S:
        for i in range(k):a=2*pi*i/k;w=1+.05*sn(2*a+ph[0])+.035*sn(5*a+ph[1]+zz*4)*(.4+zz)+.022*sn(9*a+ph[2]+zz*7)*(1 if not LO else 0);P.append((x+r*rr*w*cs(a+q)*1.05,y+r*rr*w*sn(a+q)*.92,h*zz+(.02*sn(3*a+ph[3]) if zz>.5 else 0)))
    F_=[[i*k+j,i*k+(j+1)%k,(i+1)*k+(j+1)%k,(i+1)*k+j] for i in range(len(S)-1) for j in range(k)];add('r_sack',P,F_,random.random())
    if op:
        m=6 if not LO else 2;P=[];
        for i in range(m+1):
            for j in range(k):a=2*pi*j/k;R_=r*.88*(1-i/m);P.append((x+R_*cs(a)*1.05,y+R_*sn(a)*.92,h*(.93+.16*sn(i/m*pi/2))+(U(-.006,.006) if not LO else 0)))
        add(fill,P,[[i*k+j,i*k+(j+1)%k,(i+1)*k+(j+1)%k,(i+1)*k+j] for i in range(m) for j in range(k)],U(.2,.9))
def bar(p,q,w,n='r_wood',t=None,k=6):# a round stick from p to q
    k=k if not LO else 4;d=Vector(q)-Vector(p);u=d.orthogonal().normalized();v=d.normalized().cross(u);P=[tuple(Vector(e)+u*w*cs(2*pi*i/k)+v*w*sn(2*pi*i/k)) for e in(p,q) for i in range(k)];add(n,P,[[i,(i+1)%k,k+(i+1)%k,k+i] for i in range(k)]+[list(range(k))[::-1],list(range(k,2*k))],random.random() if t is None else t)
def rug(P0,U_,V_,w,l,sag=0,tw=0):# stripes and a border, woven
    nx,ny=(14,34) if not LO else (4,8);u=Vector(U_);v=Vector(V_);n=u.cross(v).normalized();o=Vector(P0)
    def p(i,j):s,t=i/nx,j/ny;return tuple(o+u*(w*(s-.5))+v*(l*t)+n*(.018*sn(t*9+s*3+tw)*(0 if LO else 1)+sag*sn(pi*s)))
    for j in range(ny):
        for i in range(nx):
            e=min(i,nx-1-i,j,ny-1-j);h_=abs(i-(nx-1)/2)*1.25;m_j=j%11;dm=h_+abs(m_j-5)*1.05
            c=('r_cloth',.62) if e==0 else ('r_red',.25) if e==1 else ('r_gold',.3) if e==2 and ny>10 else ('r_gold',.55) if dm<1.6 else ('r_cloth',.2) if dm<3.4 else ('r_cloth',.75) if dm<4.4 else ('r_red',.55 if m_j else .15)
            add(c[0],[p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1)],[[0,1,2,3],[3,2,1,0]],min(1,max(0,c[1]+U(-.06,.06))))
RAMP['r_gold']=[(.33,.20,.06),(.47,.31,.12)]
def roll(x,y,z,l,r,ax,c):# a rolled rug
    k=16 if not LO else 7;m=9 if not LO else 2
    for i in range(m):
        n,t=[('r_red',.6),('r_cloth',.15),('r_red',.3),('r_gold',.4)][(i+c)%4] if i%2 else [('r_red',.5),('r_cloth',.2),('r_cloth',.85)][c%3];P=[]
        for e in(i/m,(i+1)/m):
            for j in range(k):a=2*pi*j/k;R_=r*(1+.03*sn(3*a+c));q=(R_*cs(a),R_*sn(a));P.append((x+(e-.5)*l,y+q[0],z+q[1]) if ax==0 else (x+q[0],y+q[1]-.18*e*l,z+e*l))
        add(n,P,[[j,(j+1)%k,k+(j+1)%k,k+j] for j in range(k)],t)
    for e in(0,1):
        P=[];q=26 if not LO else 7
        for j in range(q*2):a=(j//2)*4*pi/q;R_=r*(1-(j//2)/q*.92);R2=R_-r*.05*(j%2);P.append((x+(e-.5)*l+(0 if j%2 else (.006 if e else -.006)),y+R2*cs(a),z+R2*sn(a)) if ax==0 else (x+R2*cs(a),y+R2*sn(a)-.18*e*l,z+e*l+(0 if j%2 else .006)))
        add('r_cloth',P,[[2*j,2*j+1,2*j+3,2*j+2] for j in range(q-1)]+[[2*j+2,2*j+3,2*j+1,2*j] for j in range(q-1)],.8)
        lathe_=[(x+(e-.5)*l+(-.004 if e else .004),y+r*.97*cs(2*pi*j/k),z+r*.97*sn(2*pi*j/k)) if ax==0 else (x+r*.97*cs(2*pi*j/k),y+r*.97*sn(2*pi*j/k)-.18*e*l,z+e*l-.004) for j in range(k)];add('r_red',lathe_,[list(range(k)),list(range(k))[::-1]],.2)
def wheel(x,y,r,side):
    k=20 if not LO else 8
    for i in range(k):
        a,b2=2*pi*i/k,2*pi*(i+1)/k;P=[(x+R_*cs(c),y+yy,r+R_*sn(c)) for yy in(-.035,.035) for c in(a,b2) for R_ in(r*.86,r)];add('r_wood',P,[[0,1,3,2],[4,6,7,5],[1,5,7,3],[0,2,6,4]],.4+.3*(i//3%2));P=[(x+R_*cs(c),y+yy,r+R_*sn(c)) for yy in(-.037,.037) for c in(a,b2) for R_ in(r,r*1.018)];add('r_iron',P,[[0,1,3,2],[4,6,7,5],[1,5,7,3]],.5)
    for i in range(8 if not LO else 4):a=2*pi*i/(8 if not LO else 4)+.2;bar((x+.05*cs(a),y,r+.05*sn(a)),(x+r*.88*cs(a),y,r+r*.88*sn(a)),.022)
    bar((x,y-.10,r),(x,y+.10,r),.075,k=10)
if C_==0:
    sack(-.95,-.42,.78,.31);sack(-.28,-.38,.86,.33,True,'r_olive');sack(.42,-.36,.80,.32,True,'r_grain');sack(1.05,-.40,.95,.31,False);sack(.12,-1.0,.52,.29,True,'r_grain',.6);sack(-.62,-1.02,.50,.27,True,'r_sack',.2)
    lathe('r_wood',.17,-1.02,[(0,.55),(.07,.56),(.085,.60),(.075,.60),(0,.575)],12,.8);bar((.22,-1.05,.59),(.42,-1.18,.66),.012)
if C_==1:
    for x,y,R_,h,n,r,m in((-.85,-.45,.34,.36,'r_orange',.055,64),(-.08,-.42,.36,.34,'r_olive',.020,190),(.68,-.44,.33,.40,'r_flower',.048,72),(-.42,-1.12,.30,.24,'r_orange',.055,46),(.36,-1.10,.31,.24,'r_leaf',.06,48)):basket(x,y,R_,h);heap(n,x,y,h*.80,R_*.86,r,h*.34,m)
    box('r_wood',1.10,1.55,-.75,-.15,0,.05);[box('r_wood',1.10,1.55,-.75+q*.56,-.71+q*.56,z,z+.09,None,.004,.004) for q in(0,1) for z in(.06,.18,.30)];[box('r_wood',1.10+q*.41,1.14+q*.41,-.75,-.15,z,z+.09,None,.004,.004) for q in(0,1) for z in(.06,.18,.30)];heap('r_orange',1.325,-.45,.33,.20,.055,.05,22);ball('r_orange',.02,-1.5,.052,.052,.6);ball('r_orange',.9,-1.02,.052,.052,.3)
if C_==2:
    for i,(x,y,h,t) in enumerate(((-1.1,-.40,1.15,.5),(-.32,-.38,1.05,.75),(.42,-.42,1.2,.35),(1.15,-.38,.98,.65))):jar(x,y,h,'r_tile',t)
    jar(-.72,-.98,.62,'r_tile',.95);jar(.05,-.95,.50,'r_carve',.6);jar(.72,-1.0,.72,'r_tile',.45);tf(lambda:jar(0,0,.60,'r_tile',.8),.4,1.35,-1.05,.24,pi/2*.97)
    lathe('r_wood',-1.1,-.40,[(0,1.17),(.21,1.17),(.21,1.21),(0,1.21)],14,.7);bar((-1.1,-.40,1.2),(-1.1,-.40,1.28),.03);lathe('r_cloth',.42,-.42,[(.25,1.12),(.255,1.19),(.18,1.225),(0,1.235)],16,.9)
if C_==3:
    bar((-1.5,-.16,0),(-1.5,-.16,2.05),.04);bar((.35,-.16,0),(.35,-.16,2.05),.04);bar((-1.62,-.16,2.0),(.47,-.16,2.0),.035);rug((-.98,-.205,2.045),(1,0,0),(0,-.07,-1),.92,1.72);rug((-.02,-.205,2.045),(1,0,0),(0,-.05,-1),.62,1.35,0,2);rug((-.98,-.115,2.045),(1,0,0),(0,.02,-1),.92,.9)
    for i,(x,z,r) in enumerate(((1.15,.13,.125),(1.15,.13,.12),(1.15,.13,.115))):roll(x,-.2-.27*i,z,1.5,r,0,i)
    roll(1.12,-.33,.36,1.46,.12,0,3);roll(1.18,-.60,.355,1.4,.115,0,4);roll(1.1,-.46,.58,1.42,.115,0,5);roll(.62,-.98,0,1.25,.11,1,1);roll(.92,-1.02,0,1.05,.10,1,2)
if C_==4:
    def cart():
        for y in(-.45,.45):box('r_wood',-1.05,1.0,y-.035,y+.035,.62,.72,.5)
        for i in range(11):x=-1.0+i*.182;box('r_wood',x+.004,x+.176,-.52,.52,.72,.755)
        for s in(-1,1):
            for x in(-.95,-.3,.35,.93):box('r_wood',x-.025,x+.025,s*.52-.025,s*.52+.025,.70,1.12,None,.003,.005)
            for z in(.84,1.01):box('r_wood',-1.0,.98,s*.50-.015,s*.50+.015,z,z+.10,None,.004,.005)
            bar((-1.0,s*.38,.67),(-2.15,s*.33,.84),.032);wheel(.12,s*.68,.56,s)
        bar((.12,-.72,.56),(.12,.72,.56),.04);bar((-1.85,-.34,.80),(-1.85,-.34,0),.03);bar((-1.85,.34,.80),(-1.85,.34,0),.03)
        basket_=lambda x,y,z,R_,h,n,r,m:(tf(lambda:(basket(0,0,R_,h),heap(n,0,0,h*.8,R_*.86,r,h*.34,m)),0,x,y,z));basket_(-.62,.12,.755,.31,.30,'r_orange',.055,52);basket_(.05,-.14,.755,.30,.28,'r_leaf',.06,40)
        for i in range(5):tf(lambda:sack(0,0,.62,.20,False),.3*i,.55+.22*(i%2),-.28+.17*i,.755) if i in(0,3) else None
        jar(-.15,.33,.45,'r_tile',.6,.755)
    tf(cart,0,.2,-.98)
if C_==5:
    r=.058
    for row in range(8 if not LO else 5):
        rr=r if not LO else r*1.6
        for i in range(int(1.55/(2*rr))-row%2):x=-1.45+rr+(row%2)*rr+i*2*rr;q=rr*U(.82,1.0);y0=-.62+U(-.05,.05);bar((x,y0,rr+row*rr*1.74),(x+U(-.01,.01),-.02,rr+row*rr*1.74),q,'r_wood',U(0,.9),9);add('r_wick',[(x+q*.86*cs(2*pi*k/9),y0-.004,rr+row*rr*1.74+q*.86*sn(2*pi*k/9)) for k in range(9)],[list(range(9)),list(range(9))[::-1]],U(.5,1))
    for s in(-.22,.22):bar((.75+s,-.75,0),(.75+s*.86,-.07,2.75),.032,k=8)
    for i in range(9):f=(i+.7)/9.6;bar((.75-.23*(1-.14*f),-.75+.68*f,2.75*f),(.75+.23*(1-.14*f),-.75+.68*f,2.75*f),.018)
    for x,y,h,f in((1.35,-.38,.36,1),(1.42,-.86,.30,0)):
        n=16 if not LO else 7;lathe('r_wood',x,y,[(0,.02),(h*.38,.02),(h*.46,h),(h*.40,h),(h*.36,.08),(0,.08)],n,.6);[lathe('r_iron',x,y,[(h*(.385+.08*q),h*q-.012),(h*(.40+.08*q),h*q),(h*(.387+.08*q),h*q+.012)],n,.5) for q in(.25,.78)];lathe('r_leaf',x,y,[(h*.42,h*.8),(0,h*.8)],n,.0)
        P=[(x+h*.45*cs(pi*i/8),y,h+h*.42*sn(pi*i/8)) for i in range(9)];[bar(P[i],P[i+1],.008,'r_iron') for i in range(8)]
    bar((-1.62,-.32,.42),(-1.70,-.05,1.65),.015);[bar((-1.62+U(-.02,.02),-.32,.45),(-1.60+U(-.13,.13),-.40+U(-.06,.06),.02),.007,'r_wick') for _ in range(38 if not LO else 7)]
if C_==6:
    for i in range(3):box('r_carve',-1.2+i*.8+.004,-1.2+(i+1)*.8-.004,-.78,-.66,0,.58);box('r_carve',-1.2+i*.8+.004,-1.2+(i+1)*.8-.004,-.12,0,0,.58)
    for s in(-1,1):box('r_carve',*sorted((s*1.2,s*1.08)),-.66,-.12,0,.58)
    box('r_carve',-1.24,1.24,-.82,-.66,.58,.66);box('r_carve',-1.24,1.24,-.12,.0,.58,.66);[box('r_carve',*sorted((s*1.24,s*1.08)),-.66,-.12,.58,.66) for s in(-1,1)];box('r_mortar',-1.1,1.1,-.67,-.11,0,.10);box('r_water',-1.1,1.1,-.67,-.11,.10,.47,.5,0,0)
    box('r_stone',-.55,.55,-.14,.02,.66,1.75);box('r_carve',-.63,.63,-.18,.02,1.75,1.86);horseshoe(0,1.28,.24,.36,11,-.16,.10,.3,True,1);box('r_wood',-.02,.02,-.34,-.12,.98,1.02,.2);lathe('r_gold',0,-.2,[(.0,1.0),(.05,1.0),(.05,1.03),(0,1.03)],8,.4)
    jar(1.55,-.40,.75,'r_tile',.6);jar(1.45,-.98,.48,'r_tile',.9);jar(-.72,-.40,.50,'r_carve',.5,.42)
    RAMP['r_water']=[(.05,.08,.075),(.06,.10,.09)]
if C_==7:
    k=30 if not LO else 9;P=[];S7=[(1.0,0),(1.03,.18),(1.0,.45),(.90,.75),(.72,1.02),(.46,1.20),(.24,1.27),(.20,1.36),(.13,1.36),(.12,1.2)]
    for rr,z in S7:
        for i in range(k):a=2*pi*i/k;w=1+.012*sn(3*a+z*4)+.010*sn(7*a+z*9);P.append((-.35+.86*rr*w*cs(a),-.95+.86*rr*w*sn(a),z))
    F_=[]
    for i in range(len(S7)-1):
        for j in range(k):
            am=(2*pi*(j+.5)/k-1.5*pi+pi)%(2*pi)-pi
            if i in(1,2) and abs(am)<.36:continue
            F_.append([i*k+j,i*k+(j+1)%k,(i+1)*k+(j+1)%k,(i+1)*k+j])
    add('r_earth',P,F_,.5);n=11
    for i in range(n):a,b2=pi*i/(n-1)*1.0,0;x=-.35+.36*cs(a);z=.40+.36*sn(a);box('r_brick',x-.065,x+.065,-1.90,-1.66,z-.055,z+.055,None,.006,.01,0)
    for s in(-1,1):[box('r_brick',-.35+s*.36-.07,-.35+s*.36+.07,-1.90,-1.66,z,z+.095) for z in(.0,.105,.21,.315)]
    box('r_soot',-.66,-.04,-1.68,-1.0,.13,.17,.2,0,0);box('r_soot',-.72,.02,-1.12,-1.08,.13,.85,.2,0,0);box('r_carve',-.85,.15,-2.12,-1.66,.05,.14)
    for i in range(6):bar((-.55+U(0,.4),-1.6,.20+.03*(i%3)),(-.6+U(0,.5),-1.2,.22+.03*(i%3)),.03,'r_soot' if i%2 else 'r_wood',.1)
    box('r_wood',.85,1.75,-1.35,-.65,.62,.67);[box('r_wood',x-.03,x+.03,y-.03,y+.03,0,.62) for x in(.92,1.68) for y in(-1.28,-.72)]
    for i in range(16 if not LO else 5):x=1.08+.22*(i%3)+U(-.03,.03);y=-1.18+.18*(i//3%3);z=.67+.045*(i//9);lathe('r_grain',x,y,[(0,z),(.10,z),(.115,z+.02),(.095,z+.045),(.05,z+.04),(0,z+.045)],12 if not LO else 6,U(.1,.9))
    bar((.62,-.12,.05),(.66,-.06,1.75),.018);box('r_wood',.50,.78,-.12,-.09,1.62,2.0,.7,0,.006)
if C_ in(8,9):# a market stall: crooked poles, sailcloth that sags between them, a table of planks with goods in baskets and jars
    PX=1.55;h0,h1=2.15,2.62;P4=[(-PX,-1.55,h0),(PX,-1.55,h0+.07),(PX,-.10,h1),(-PX,-.10,h1-.05)]
    for x,y,z in P4:bar((x+U(-.05,.05),y+U(-.04,.04),0),(x,y,z+.10),.036,k=9)
    bar(P4[0],P4[1],.027,k=8);bar(P4[3],P4[2],.027,k=8);bar(P4[0],P4[3],.024,k=8);bar(P4[1],P4[2],.024,k=8)
    for x,y,z in P4:
        for q in range(4):lathe('r_wick',x,y,[(.03,z-.05+q*.028),(.047,z-.04+q*.028),(.03,z-.024+q*.028)],9 if not LO else 5,.6)
    nx,ny=(30,18) if not LO else (8,5);n='r_cloth';V=[]
    for j in range(ny+1):
        for i in range(nx+1):
            s_,t=i/nx,j/ny;a_=[P4[0][k]*(1-s_)+P4[1][k]*s_ for k in range(3)];b_=[P4[3][k]*(1-s_)+P4[2][k]*s_ for k in range(3)];q=[a_[k]*(1-t)+b_[k]*t for k in range(3)]
            z=q[2]+.045-.20*sn(pi*s_)*sn(pi*t)**.8+.014*sn(s_*31+t*4)*sn(pi*t)+.010*sn(t*23+s_*7);V.append((q[0]*1.06,q[1]-(.10 if j==0 else 0),z))
    for j in range(ny):
        for i in range(nx):
            A0=j*(nx+1)+i;k=int((i+.5)/nx*9);t=(.95 if k%2 else .12) if C_==8 else (.9 if k%3 else .70);m='r_cloth' if C_==8 or k%3 else 'r_red';f=[V[A0],V[A0+1],V[A0+nx+2],V[A0+nx+1]];add(m,f,[[0,1,2,3],[3,2,1,0]],min(1,max(0,t+U(-.03,.03))))
    for i in range(nx):# the front hangs over, frayed
        a_,b_=V[i],V[i+1];k=int((i+.5)/nx*9);t=(.95 if k%2 else .12) if C_==8 else (.9 if k%3 else .70);m='r_cloth' if C_==8 or k%3 else 'r_red';d1,d2=[.27+.03*sn(q*1.9)+.015*sn(q*5.3) for q in(i,i+1)];w1,w2=[.03*sn(q*1.3) for q in(i,i+1)];add(m,[a_,b_,(b_[0],b_[1]-.02+w2,b_[2]-d2),(a_[0],a_[1]-.02+w1,a_[2]-d1)],[[0,1,2,3],[3,2,1,0]],t)
    for q in range(5):box('r_wood',-1.42,1.42,-1.42+q*.176+.004,-1.42+(q+1)*.176-.004,.80+U(-.004,.004),.845,None,.004,.006)
    for x in(-1.25,1.25):
        for y in(-1.36,-.60):bar((x*1.06,y,0),(x,y,.80),.036,k=8)
        bar((x*1.03,-1.36,.32),(x*1.03,-.60,.32),.022)
    nx=34 if not LO else 8
    for i in range(nx if C_==8 else 0):# a cloth over the front of the table, in folds
        x0,x1=-1.44+2.88*i/nx,-1.44+2.88*(i+1)/nx;f=lambda x,z:(x,-1.445-.030*(1+sn(x*13))*(1-z/.85)-.012*sn(x*29)*(1-z/.85),z);L=[.852,.6,.35,.13]
        for a_,b_ in zip(L,L[1:]):add('r_cloth',[f(x0,a_),f(x1,a_),f(x1,b_),f(x0,b_)],[[0,1,2,3],[3,2,1,0]],.22 if b_>.2 else .3)
        add('r_cloth',[(x0,-1.445,.853),(x1,-1.445,.853),(x1,-1.05,.853),(x0,-1.05,.853)],[[0,1,2,3]],.24)
    at=lambda fn,x,y,z=.855:tf(fn,0,x,y,z)
    def bk_(n,r,m,R_=.21,h=.14):return lambda:(basket(0,0,R_,h),heap(n,0,0,h*.8,R_*.84,r,h*.5,m))
    if C_==8:
        for i,(n,r,m) in enumerate((('r_orange',.048,30),('r_grain',.016,90),('r_leaf',.045,26),('r_flower',.040,34),('r_olive',.018,100))):at(bk_(n,r,m),-1.18+i*.47,-1.20)
        for i,(n,r,m) in enumerate((('r_olive',.020,80),('r_orange',.048,30),('r_grain',.016,90))):at(bk_(n,r,m),-.98+i*.50,-.78)
        at(lambda:jar(0,0,.34,'r_tile',.6),.62,-.76);at(lambda:jar(0,0,.27,'r_carve',.8),.90,-.72);at(lambda:jar(0,0,.30,'r_tile',.9),1.17,-.80)
        bar((-.9,-.14,2.34),(.9,-.14,2.38),.018)
        for i in range(7):
            x=-.8+i*.26
            for q in range(7 if not LO else 2):ball('r_flower' if i%2 else 'r_grain',x+.025*cs(q*2.4),-.16+.025*sn(q*2.4),2.28-q*.045,.026,U(.2,.9))
    else:
        for i in range(5):roll(-.85+i*.02,-1.28+.16*(i%4),.92+(.13 if i>3 else 0),.85,.066,0,i)
        for i in range(6):# folded cloth, one on the other
            for q in range(4):n,t=[('r_cloth',.1),('r_cloth',.9),('r_red',.5),('r_gold',.4),('r_cloth',.3)][(i*2+q)%5];x=.02+.40*(i%3);y=-1.22+.42*(i//3);box(n,x-.17+U(-.01,.01),x+.17+U(-.01,.01),y-.13,y+.13,.855+q*.05,.855+q*.05+.046,t,.002,.018)
        rug((-.75,-.17,2.48),(1,0,0),(0,-.03,-1),.62,1.1);rug((.05,-.17,2.48),(1,0,0),(0,-.03,-1),.62,1.25,0,2);at(lambda:jar(0,0,.30,'r_tile',.5),1.22,-.78);at(lambda:jar(0,0,.24,'r_carve',.8),1.26,-1.18)
    basket(1.95,-.9,.27,.30);heap('r_orange',1.95,-.9,.24,.23,.05,.10,36);sack(-1.98,-.85,.62,.24)
bk=src[b:].replace("K!='tower' and f.normal.y>.9","False and f.normal.y>.9").replace("_raw_west_%s%s.glb'%(K","_raw_%s%s.glb'%(K").replace("(K!='pave' and f.normal.z<-.99 and f.calc_center_median().z<.02)","(f.normal.z<-.99 and f.calc_center_median().z<.03)")
for q in('r_sack','r_wick','r_grain','r_olive','r_soot','r_water'):RAMP.setdefault(q,[(.05,.08,.075),(.06,.10,.09)])
exec(bk)
