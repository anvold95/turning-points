"""Trees with real boughs and leaves.  T=plane|olive|broad|cypress  LO=1.  Made with the tools of west.py.  Metres, 0.8 game units each, foot of the trunk in the origin."""
import os,sys
T=os.environ.get('T','plane');os.environ['KIND']='orange';d_=os.path.dirname(os.path.abspath(__file__));src=open(os.path.join(d_,'west.py')).read()
a=src.index("if K in('gate','gateo'):");b=src.index("A=.8;obs=[]");exec(src[:a]);K='orange';random.seed({'plane':3,'olive':5,'broad':8,'cypress':11}[T]);R=np.random.default_rng({'plane':3,'olive':5,'broad':8,'cypress':11}[T])
#        bark ramp, leaf ramp, first bough, girth, spread, forks, leaves, leaf length, width, cloud of leaves round each twig, droop
C_={'plane':([(.20,.17,.12),(.33,.29,.20),(.50,.46,.33)],[(.030,.060,.014),(.070,.120,.026),(.135,.195,.050)],2.05,.30,.66,(4,3,3),9600,(.20,.30),.46,.82,-.30),
    'broad':([(.10,.075,.05),(.17,.13,.09),(.25,.20,.145)],[(.022,.055,.012),(.050,.105,.022),(.105,.175,.042)],1.75,.27,.85,(4,3,3),10400,(.16,.24),.40,.78,-.25),
    'olive':([(.13,.11,.085),(.22,.19,.15),(.33,.29,.235)],[(.050,.066,.036),(.105,.128,.080),(.205,.225,.155)],1.05,.30,1.0,(3,3,3),11500,(.12,.19),.20,.62,-.05),
    'cypress':([(.11,.08,.055),(.18,.13,.09)],[(.012,.030,.010),(.026,.056,.018),(.052,.090,.030)],0,.16,0,0,7000,(.16,.27),.28,0,0)}[T]
RAMP['r_wood'],RAMP['r_leaf']=C_[0],C_[1];tips=[]
def limb(p,d,l,r,lv):
    k=(11 if lv==0 else 7 if lv<3 else 5) if not LO else 4;u=Vector(d).orthogonal().normalized();w=Vector(d).cross(u);m=(6 if lv==0 else 3) if not LO else 2;P=[];cur=Vector(p);dr=Vector(d);S_=[]
    bend=Vector((U(-1,1),U(-1,1),U(-.2,.5)))*(.16 if T!='olive' else .42)
    for i in range(m+1):
        t=i/m;rr=r*(1-.36*t)
        if lv==0:rr*=1+.75*math.exp(-t*l*3.2)
        S_.append((cur.copy(),rr));cur=cur+dr*(l/m);dr=(dr+bend/m+Vector((0,0,.10/m if lv else 0))).normalized()
    for i,(c,rr) in enumerate(S_):
        for j in range(k):
            q=2*math.pi*j/k;f=1+(.16*math.sin(j*2.4+i*(1.1 if T=='olive' else .3))*(1 if lv==0 else .3)+(U(-.07,.07) if lv==0 else 0))*(1.6 if T=='olive' else 1);P.append(tuple(c+(u*math.cos(q)+w*math.sin(q))*rr*f))
    tt=U(.25,.95);n0=len(m_('r_wood')['v']);add('r_wood',P,[[i*k+j,i*k+(j+1)%k,(i+1)*k+(j+1)%k,(i+1)*k+j] for i in range(m) for j in range(k)],tt)
    if T=='plane' and lv<2 and not LO:g=m_('r_wood');g['t'][n0:]=[float(np.clip(.5+.5*math.sin(q[0]*17+q[2]*6.5)*math.sin(q[1]*15-q[2]*4.3)+U(-.2,.2),0,1)) for q in P]# the bark comes off in patches
    q=S_[-1][0]
    if lv==3 or (LO and lv==2):tips.append(tuple(q));return
    n=C_[5][lv]
    for i in range(n):
        an=2*math.pi*(i+U(-.25,.25))/n+lv*1.3;v=dr*U(.45,.75)+(u*math.cos(an)+w*math.sin(an))*C_[4]*U(.85,1.15)+Vector((0,0,.40 if T=='plane' else .24));v.normalize();limb(tuple(q-dr*r*.3),tuple(v),l*U(.60,.84) if lv else max(l,1.35)*U(.62,.86),r*.60,lv+1)
n=C_[6]
if T!='cypress':
    limb((0,0,-.12),(.05,.03,1),C_[2],C_[3],0);T_=np.array(tips);c0=T_.mean(0);ext=np.abs(T_-c0).max(0)+.5;n=n if not LO else 1000
    for i in range(n):
        b_=T_[R.integers(len(T_))];d=R.normal(size=3);d/=np.linalg.norm(d);p=b_*.95+c0*.05+d*C_[9]*R.uniform(.02,1)**.7*np.array([1,1,.72]);o=(p-c0)/ext;q=np.linalg.norm(o);o=o/(q+1e-6)
        if p[2]<C_[2]*.85:continue
        ax=o*.55+R.normal(size=3)*.6+np.array([0,0,C_[10]]);ax/=np.linalg.norm(ax);sd=np.cross(ax,R.normal(size=3)*.6+np.array([0,0,1]));sd/=np.linalg.norm(sd)+1e-6;nr=np.cross(sd,ax);l=U(*C_[7])*(1 if not LO else 2.7);w=l*C_[8]*(1 if not LO else 1.25)
        t=np.clip(.10+.45*q+.20*o[2]+R.normal()*.15,0,1)
        if LO or T!='plane':add('r_leaf',[tuple(p),tuple(p+ax*l*.45+sd*w*.5-nr*l*.06),tuple(p+ax*l-nr*l*.05),tuple(p+ax*l*.45-sd*w*.5-nr*l*.06)],[[0,1,2],[0,2,3],[2,1,0],[3,2,0]],t)
        else:# a hand of three lobes
            pt=lambda u,v,z=0:tuple(p+ax*l*u+sd*l*v-nr*l*z);add('r_leaf',[pt(0,0),pt(.25,.45,.10),pt(.45,.16,.02),pt(1,0,.14),pt(.45,-.16,.02),pt(.25,-.45,.10)],[[0,1,2],[0,2,4],[2,3,4],[0,4,5],[2,1,0],[4,2,0],[4,3,2],[5,4,0]],t)
else:
    H_=7.5;k=8 if not LO else 4;P=[((.15*(1-z/H_)+.01)*math.cos(q),(.15*(1-z/H_)+.01)*math.sin(q),z) for z in(-.1,.5,3,7.2) for q in np.linspace(0,2*math.pi,k+1)[:-1]];add('r_wood',P,[[i*k+j,i*k+(j+1)%k,(i+1)*k+(j+1)%k,(i+1)*k+j] for i in range(3) for j in range(k)],.5)
    for i in range(n if not LO else 800):
        z=.45+(H_-.5)*R.uniform()**1.15;f=(z-.45)/(H_-.5);an=R.uniform(0,6.283);rr=(.78*math.sin(math.pi*min(1,.18+f*.9))**.75*(1-f**4)+.02)*(1+.16*math.sin(an*5+z*2.2)+.10*math.sin(an*3-z*3.7));r=rr*R.uniform(.35,1)**.45;p=np.array([r*math.cos(an),r*math.sin(an),z]);ax=np.array([.38*math.cos(an),.38*math.sin(an),1])+R.normal(size=3)*.24;ax/=np.linalg.norm(ax);sd=np.cross(ax,R.normal(size=3));sd/=np.linalg.norm(sd)+1e-6;l=U(*C_[7])*(1 if not LO else 2.8);w=l*C_[8]*.5*(1 if not LO else 1.3);t=np.clip(.08+.72*(r/max(rr,.05))**2+R.normal()*.14,0,1)
        add('r_leaf',[tuple(p),tuple(p+ax*l*.45+sd*w),tuple(p+ax*l),tuple(p+ax*l*.45-sd*w)],[[0,1,2],[0,2,3],[2,1,0],[3,2,0]],t)
Z=np.array(m_('r_leaf')['v']);print(T,'size',Z.min(0).round(2),Z.max(0).round(2))
bk=src[b:].replace("_raw_west_%s%s.glb'%(K","_raw_tr_%s%s.glb'%(T").replace("(K!='pave' and f.normal.z<-.99 and f.calc_center_median().z<.02)","False");bk=bk.replace("a/=len(d);","a=max(.5,a/len(d)) if n=='r_wood' else a/len(d);");exec(bk)
