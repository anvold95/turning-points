import bpy,math,random,numpy as np,sys
from mathutils import Vector
SM=int(sys.argv[1]);RS=float(sys.argv[2]);random.seed(7);R=np.random.default_rng(7)
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;U=random.uniform
class M:
    def __init__(s):s.v=[];s.f=[];s.c=[]
    def add(s,P,F,c):n=len(s.v);s.v+=[tuple(p) for p in P];s.f+=[[i+n for i in f] for f in F];s.c+=[c]*len(P)
    def box(s,x0,x1,y0,y1,z0,z1,c,j=.008,yaw=0):
        P=[[x+U(-j,j)*(3 if random.random()<.06 else 1),y+U(-j,j)*(3 if random.random()<.06 else 1),z+U(-j,j)] for z in(z0,z1) for y in(y0,y1) for x in(x0,x1)]
        if yaw:
            cx,cy=(x0+x1)/2,(y0+y1)/2;P=[[cx+(p[0]-cx)*math.cos(yaw)-(p[1]-cy)*math.sin(yaw),cy+(p[0]-cx)*math.sin(yaw)+(p[1]-cy)*math.cos(yaw),p[2]] for p in P]
        s.add(P,[[0,2,3,1],[4,5,7,6],[0,1,5,4],[2,6,7,3],[0,4,6,2],[1,3,7,5]],c)
    def wedge(s,cx,cz,r0,r1,a0,a1,y0,y1,c,j=.004):
        P=[[cx+r*math.cos(a)+U(-j,j),y,cz+r*math.sin(a)+U(-j,j)] for y in(y0,y1) for r,a in((r0,a0),(r1,a0),(r1,a1),(r0,a1))];s.add(P,[[0,1,2,3],[7,6,5,4],[0,4,5,1],[1,5,6,2],[2,6,7,3],[3,7,4,0]],c)
    def out(s,n,m,bev=.014,seg=2):
        me=bpy.data.meshes.new(n);me.from_pydata(s.v,[],s.f);me.materials.append(m);a=me.color_attributes.new('C','FLOAT_COLOR','POINT');a.data.foreach_set('color',np.array([(c,random.random(),0,1) if not isinstance(c,tuple) else (*c,1) for c in s.c],'f').ravel());o=bpy.data.objects.new(n,me);S.collection.objects.link(o)
        if bev:b=o.modifiers.new('b','BEVEL');b.width=bev;b.segments=seg;b.limit_method='NONE';me.polygons.foreach_set('use_smooth',[True]*len(me.polygons));w=o.modifiers.new('w','WEIGHTED_NORMAL')
        return o
def mat(n,ramp,rough=.9,bump=1.,fine=40,stain=.5,pit=.5,dirt=1.):
    m=bpy.data.materials.new(n);m.use_nodes=True;t=m.node_tree;N=t.nodes;L=t.links;B=N['Principled BSDF']
    def nd(ty,**k):
        q=N.new('ShaderNode'+ty)
        for i,v in k.items():setattr(q,i,v)
        return q
    def ma(op,x,y=0.,cl=False):
        q=nd('Math',operation=op,use_clamp=cl)
        for i,v in enumerate((x,y)):
            if isinstance(v,(int,float)):q.inputs[i].default_value=v
            else:L.new(v,q.inputs[i])
        return q.outputs[0]
    ge=nd('NewGeometry');xy=nd('SeparateXYZ');L.new(ge.outputs['Position'],xy.inputs[0]);at=nd('Attribute',attribute_name='C');sc=nd('SeparateColor');L.new(at.outputs[0],sc.inputs[0])
    def noi(s,d=6,ro=.6,sx=1,sz=1):
        q=nd('TexNoise');q.inputs['Scale'].default_value=s;q.inputs['Detail'].default_value=d;q.inputs['Roughness'].default_value=ro
        mp=nd('Mapping');mp.inputs['Scale'].default_value=(sx,sx,sz);L.new(ge.outputs['Position'],mp.inputs[0]);L.new(mp.outputs[0],q.inputs[0]);return q.outputs[0]
    big,mid,fi,st=noi(.7),noi(5),noi(fine,8,.7),noi(2.2,6,.65,1.6,.16)
    vo=nd('TexVoronoi');vo.inputs['Scale'].default_value=26;L.new(ge.outputs['Position'],vo.inputs[0]);pits=ma('MULTIPLY',ma('SUBTRACT',.22,vo.outputs[0],True),ma('GREATER_THAN',mid,.54))
    r=nd('ValToRGB');e=r.color_ramp.elements;e[0].color=(*ramp[0],1);e[1].color=(*ramp[-1],1);e[0].position=.25;e[1].position=.78
    for i,c in enumerate(ramp[1:-1]):q=e.new(.25+.53*(i+1)/(len(ramp)-1));q.color=(*c,1)
    L.new(ma('ADD',ma('MULTIPLY',sc.outputs[0],.55),ma('ADD',ma('MULTIPLY',mid,.35),ma('MULTIPLY',big,.28))),r.inputs[0])
    # rain, soot at the top, damp at the foot, worn edges
    sm=ma('MULTIPLY',ma('SUBTRACT',st,.46,True),3.2*stain,True);ft=ma('MULTIPLY',ma('SUBTRACT',1.,ma('MULTIPLY',xy.outputs[2],1.5),True),ma('MULTIPLY',mid,1.1*dirt),True)
    d=ma('SUBTRACT',1.,ma('ADD',ma('MULTIPLY',sm,.62),ma('MULTIPLY',ft,.50)),True);d=ma('MULTIPLY',d,ma('ADD',.72,ma('MULTIPLY',fi,.56)));pt=ma('MULTIPLY',ma('SUBTRACT',ge.outputs['Pointiness'],.5),5.);d=ma('ADD',d,ma('MULTIPLY',pt,.5));d=ma('SUBTRACT',d,ma('MULTIPLY',pits,1.4*pit))
    ao=nd('AmbientOcclusion');ao.inputs['Distance'].default_value=.35;ao.samples=6;d=ma('MULTIPLY',d,ma('ADD',.45,ma('MULTIPLY',ao.outputs['AO'],.55)))
    mu=nd('MixRGB',blend_type='MULTIPLY');mu.inputs[0].default_value=1;L.new(r.outputs[0],mu.inputs[1]);cb=nd('CombineColor');L.new(d,cb.inputs[0]);L.new(ma('POWER',ma('MAXIMUM',d,.001),1.06),cb.inputs[1]);L.new(ma('POWER',ma('MAXIMUM',d,.001),1.16),cb.inputs[2]);L.new(cb.outputs[0],mu.inputs[2]);L.new(mu.outputs[0],B.inputs['Base Color']);B.inputs['Roughness'].default_value=rough
    h=ma('ADD',ma('MULTIPLY',mid,.030*bump),ma('ADD',ma('MULTIPLY',fi,.012*bump),ma('MULTIPLY',pits,-.09*pit)));bp=nd('Bump');bp.inputs['Strength'].default_value=1;bp.inputs['Distance'].default_value=1;L.new(h,bp.inputs['Height']);L.new(bp.outputs[0],B.inputs['Normal']);return m
stone=mat('stone',[(.17,.105,.055),(.31,.21,.115),(.43,.31,.18),(.55,.43,.28)],bump=1.5,stain=1.25,pit=1.,dirt=1.5);cream=mat('cream',[(.40,.31,.20),(.53,.43,.30),(.62,.53,.39)],bump=1.,stain=1.1,pit=.7,dirt=1.4);brick=mat('brick',[(.14,.030,.015),(.25,.055,.026),(.33,.095,.045)],bump=.9,stain=.7);mortar=mat('mortar',[(.24,.18,.115),(.33,.26,.17)],bump=.8,pit=.2);pave=mat('pave',[(.13,.10,.07),(.22,.175,.125),(.32,.265,.19)],rough=.62,bump=.8,stain=.1,dirt=.2);lime=mat('lime',[(.50,.44,.35),(.64,.59,.50),(.72,.68,.60)],bump=1.6,fine=18,stain=1.3,pit=.4,dirt=2.2);tile=mat('tile',[(.17,.055,.025),(.29,.115,.055),(.42,.21,.11)],bump=.5,stain=.4);dust=mat('dust',[(.17,.125,.08),(.26,.20,.135)],bump=1.6,stain=0,dirt=0)
wood=mat('wood',[(.050,.024,.011),(.095,.048,.022),(.15,.080,.038)],rough=.6,bump=.3,stain=.5,pit=.1);iron=mat('iron',[(.03,.028,.026),(.07,.06,.05)],rough=.45,bump=.2);iron.node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value=.8
st,cr,br,mo,pv=M(),M(),M(),M(),M();H=8.4;C=.40;AZ=3.25;AR=1.42;OR=2.36;AX=3.05;AT=6.05
def hole(x,z):return (abs(x)<AX and z<AT)
def course(x0,x1,y,z,h,test=None,depth=.5):
    x=x0;k=random.randrange(4)
    while x<x1-.02:
        w=U(.80,.98) if k%4==0 else U(.25,.34);k+=1;e=min(x+w,x1)
        if x1-e<.16:e=x1
        if not(test and (test(x+.02,z+h/2) or test(e-.02,z+h/2))):st.box(x+.006,e-.006,y+(U(.02,.07) if random.random()<.13 else U(-.014,.014)),y+depth,z+.006,z+h-.006,random.random())
        elif test and not(test(x+.02,z+h/2) and test(e-.02,z+h/2)):
            b=(-AX if x<0 else AX);a0,a1=(x,b) if x<0 else (b,e)
            if a1-a0>.05:st.box(a0+.006,a1-.006,y+U(-.012,.012),y+depth,z+.006,z+h-.006,random.random())
        x=e
z=0
while z<H-.01:
    course(-3.9,3.9,0,z,C,hole)
    for sx in(-1,1):
        a,b=sorted((sx*3.9,sx*5.9));course(a,b,-1.15,z,C)
        y=-1.15
        while y<0:e=min(0,y+U(.3,.8));xx=sx*3.9;st.box(min(xx,xx+sx*.4),max(xx,xx+sx*.4),y+.006,e-.006,z+.006,z+C-.006,random.random());xo=sx*5.9;st.box(min(xo,xo-sx*.4),max(xo,xo-sx*.4),y+.006,e-.006,z+.006,z+C-.006,random.random());y=e
    course(-14,-5.9,.05,z,C)
    z+=C
mo.box(-14,-5.8,.10,.6,0,H,.5,0)
for sx in(-1,1):
    a,b=sorted((sx*3.95,sx*5.85));mo.box(a,b,-1.10,.4,0,H,.5,0);a,b=sorted((sx*AX,sx*3.95));mo.box(a,b,.05,.5,0,H,.5,0)
mo.box(-AX,AX,.05,.5,AT,H,.5,0)
# cornice and stepped merlons
def crown(x0,x1,y,dy):
    n=max(1,int((x1-x0)/1.02));w=(x1-x0)/n
    x=x0
    while x<x1-.05:e=min(x1,x+U(.5,.8));cr.box(x+.004,e-.004,y-.10,y+dy,H,H+.16,random.random());x=e
    for i in range(n):
        cx=x0+(i+.5)*w
        for j in range(5):
            hw=w*.46*(1-j/5.2);cr.box(cx-hw,cx+hw,y+.02,y+.40,H+.16+j*.17,H+.16+(j+1)*.17-.004,random.random(),.005)
crown(-3.9,3.9,0,.5);crown(-14,-5.95,.05,.5)
for s_ in(-5.92,3.88):crown(s_,s_+2.04,-1.17,1.6)
# the great arch: stone and brick by turns, a horseshoe
a0,a1=math.radians(-14),math.radians(194);n=21;da=(a1-a0)/n
for i in range(n):
    b0,b1=a0+i*da,a0+(i+1)*da
    if i%2==0:cr.wedge(0,AZ,AR,OR,b0+.004,b1-.004,-.045+U(-.008,.008),.5,random.random())
    else:
        for k in range(4):q0=b0+(b1-b0)*k/4;q1=b0+(b1-b0)*(k+1)/4;br.wedge(0,AZ,AR+U(0,.012),OR-U(0,.012),q0+.0035,q1-.0035,-.028+U(-.008,.008),.5,random.random(),.003)
mo.v+=[];
# carved band round the arch, then the square frame
nb=120
for i in range(nb):
    b0=a0+(a1-a0)*i/nb;b1=a0+(a1-a0)*(i+1)/nb;cr.wedge(0,AZ,OR+.02,OR+.10,b0,b1,-.075,.3,.8,0)
    if i%2==0:cr.wedge(0,AZ,OR+.12,OR+.20,b0+.004,b1-.004+(a1-a0)/nb*.4,-.055,.3,.6,0)
# spandrels: leaf-work cut in stone, drawn as scrolls
sp=M();back=M()
[back.wedge(0,AZ,OR-.12,4.1,math.radians(-14+i*8),math.radians(-6+i*8.0),.12,.4,.4,0) for i in range(26)]
for sx in(-1,1):
    for gx in np.arange(.12,AX-.32,.19):
        for gz in np.arange(3.0,AT-.40,.19):
            if math.hypot(gx,gz-AZ)<OR+.31 or gz<AZ-.15:continue
            cx,cz=sx*gx,gz;ph=(round(gx/.19)+round(gz/.19))%2
            for k in range(5):
                a=k*2*math.pi/5+ph*.63;r=.062
                px,pz=cx+r*math.cos(a),cz+r*math.sin(a);ln,wd=.040,.021;P=[];
                for u,v in((-1,0),(-.3,1),(.5,.8),(1.15,0),(.5,-.8),(-.3,-1)):P.append((px+(u*ln*math.cos(a)-v*wd*math.sin(a)),pz+(u*ln*math.sin(a)+v*wd*math.cos(a))))
                sp.add([(q[0],.115,q[1]) for q in P]+[(px,.040,pz)]+[(q[0]*.55+px*.45,.050,q[1]*.55+pz*.45) for q in P],[[i,(i+1)%6,7+(i+1)%6,7+i] for i in range(6)]+[[7+i,7+(i+1)%6,6] for i in range(6)],.7)
            sp.wedge(cx,cz,.004,.020,0,2*math.pi*.999,.05,.12,.5,0) if False else None
for x0,x1,z0,z1 in((-AX,AX,AT-.26,AT),(-AX,-AX+.26,0,AT-.26),(AX-.26,AX,0,AT-.26)):
    if x1-x0>1:
        x=x0
        while x<x1-.02:e=min(x1,x+U(.6,1.));cr.box(x+.003,e-.003,-.07,.5,z0,z1,random.random());x=e
        for x in np.arange(x0+.09,x1-.05,.155):cr.box(x,x+.10,-.094,0,z0+.08,z1-.08,.75,.002)
    else:
        z=z0
        while z<z1-.02:e=min(z1,z+U(.45,.8));cr.box(x0,x1,-.07,.5,z+.003,e-.003,random.random());z=e
        for z in np.arange(max(z0,1.0),z1-.05,.155):cr.box(x0+.08,x1-.08,-.094,0,z,z+.10,.75,.002)
# jambs
z=0
while z<AZ-.62:
    for sx in(-1,1):
        a,b=sorted((sx*1.36,sx*(AX-.27)));x=a
        while x<b-.02:
            e=min(b,x+U(.35,.8));e=b if b-e<.15 else e;st.box(x+.005,e-.005,-.005+U(-.012,.012),.6,z+.005,z+C-.005,random.random());x=e
    z+=C
for sx in(-1,1):a,b=sorted((sx*1.24,sx*(AX-.26)));cr.box(a,b,-.06,.6,AZ-.65,AZ-.52,.6)
# tympanum with its flat joggled lintel, the doors
ty=M()
for i in range(11):
    x0=-1.42+i*2.84/11;(ty if i%2==0 else br).box(x0+.004,x0+2.84/11-.004,.30+U(-.006,.006),.7,2.62,3.14,random.random(),.003)
for i in range(7):
    b0=math.pi*i/7;b1=math.pi*(i+1)/7;(ty if i%2==0 else br).wedge(0,3.16,.52,1.36,b0+.005,b1-.005,.31,.7,random.random())
ty.box(-1.45,1.45,.36,.7,3.1,4.8,.5,0)
dr=M();ir=M()
for i in range(10):x0=-1.38+i*.276;dr.box(x0+.004,x0+.272,.46+U(-.004,.004),.56,.06,2.62,random.random(),.002)
for zz in(.35,.95,1.55,2.15):
    dr.box(-1.36,1.36,.425,.47,zz-.07,zz+.07,random.random(),.002)
    for x in np.arange(-1.26,1.3,.138):
        P=[(x+.026*math.cos(a)*c,.425-.024*s,zz+.026*math.sin(a)*c) for c,s in((1,0),(.75,.62),(0.02,1)) for a in np.linspace(0,2*math.pi,9)[:-1]];ir.add(P,[[r*8+i,r*8+(i+1)%8,(r+1)*8+(i+1)%8,(r+1)*8+i] for r in range(2) for i in range(8)],.5)
for sx in(-1,1):
    for i in range(20):a=i/20*2*math.pi;ir.box(sx*.18+.085*math.cos(a)-.014,sx*.18+.085*math.cos(a)+.014,.39,.415,1.22+.085*math.sin(a)-.014,1.22+.085*math.sin(a)+.014,.5,0)
cr.box(-1.6,1.6,-.45,.6,-.05,.07,.3);cr.box(-1.9,1.9,-.85,-.44,-.05,-.0,.2)
# street
y=-.9
while y>-13:
    d=U(.42,.72);x=-15+U(0,.5)
    while x<15:w=U(.45,1.1);zz=U(-.018,.012);pv.box(x+.014,x+w-.014,y-d+.014,y-.014,-.3,zz,random.random(),.02,U(-.02,.02));x+=w
    y-=d
g=M();g.box(-30,30,-30,4,-.4,-.022,.5,0)
# the house across: limewash, a lattice window, old tiles
hs=M();hs.box(6.6,16,-3.6,3,-.1,5.9,.6,.03);rf=M()
X0,X1=6.42,16.;E0=-4.02;RY=-.30;SL=.44;ZE=5.80;zs=lambda y:ZE+((y-E0) if y<=RY else (2*RY-E0-y))*SL
hs.add([(x,y,z) for x in(6.6,16.) for y,z in((-3.6,5.6),(-3.6,zs(-3.6)-.13),(RY,zs(RY)-.13),(3.,zs(3.)-.13),(3.,5.6))],[[0,1,2,3,4],[9,8,7,6,5],[0,5,6,1],[1,6,7,2],[2,7,8,3],[3,8,9,4],[4,9,5,0]],.6)
wd=M()
def beam(x0,x1,y0,y1,d0,d1,c):
    P=[(x,y,zs(y)+d) for d in(d0,d1) for y in(y0,y1) for x in(x0,x1)];wd.add(P,[[0,2,3,1],[4,5,7,6],[0,1,5,4],[2,6,7,3],[0,4,6,2],[1,3,7,5]],c)
for ya,yb in((E0,RY),(RY,2*RY-E0)):
    x=X0
    for k in range(12):y0=ya+(yb-ya)*k/12;y1=ya+(yb-ya)*(k+1)/12;beam(X0,X1,y0+.003,y1-.003,-.055,-.03,random.random())
x=X0+.05
while x<X1:beam(x,x+.10,E0+.06,RY,-.17,-.055,random.random());beam(x,x+.10,RY,2*RY-E0-.06,-.17,-.055,random.random());x+=.52
def pan(x,y,dirn,up,ln=.44,r=.098):
    P=[]
    for t in(0,1):
        for a in np.linspace(0,math.pi,9):yy=y+dirn*t*ln;P.append((x+math.cos(a)*(r-.012*t),yy,zs(yy)+up*(math.sin(a)*(.080-.01*t))+(.012 if up>0 else .045)+(.014 if t==0 else 0)))
    rf.add(P,[[j,j+1,10+j,9+j] for j in range(8)],random.random())
nr=int((RY-E0)/.36)+1
for sd_,d_ in((E0-.05,1),(2*RY-E0+.05,-1)):
    for row in range(nr):
        for i in range(int((X1-X0)/.205)+1):
            xx=X0+.06+i*.205+U(-.007,.007);yy=sd_+d_*row*.36+U(-.012,.012)
            if (yy+d_*.44-RY)*d_>.05:continue
            pan(xx,yy,d_,1);pan(xx+.1025,yy+d_*.02,d_,-1)
x=X0-.02
while x<X1:
    P=[(x+t*.46,RY+math.cos(a)*(.15-.015*t),zs(RY)+.03+math.sin(a)*(.13-.012*t)+(.018 if t==0 else 0)) for t in(0,1) for a in np.linspace(0,math.pi,9)];rf.add(P,[[j,j+1,10+j,9+j] for j in range(8)],random.random());x+=.38+U(-.01,.01)
la=M();x0,x1,z0,z1=6.42,6.6,3.0,4.5
for yy in np.arange(-3.0,-1.85,.058):la.box(6.36,6.375,yy,yy+.018,z0,z1,.5,0)
for zz in np.arange(z0,z1,.058):la.box(6.345,6.362,-3.0,-1.85,zz,zz+.018,.6,0)
for a in((6.30,6.62,-3.08,-3.0,z0-.08,z1+.08),(6.30,6.62,-1.87,-1.79,z0-.08,z1+.08),(6.24,6.64,-3.14,-1.73,z0-.17,z0-.08),(6.24,6.64,-3.14,-1.73,z1+.08,z1+.17)):la.box(*a,.4,.003)
sh=M();[sh.box(-30+i*2.1,-30+i*2.1+2.1,-26,-16.5,0,6.3+(i*37%5)*.55,.5,0) for i in range(22)];sh.box(-22,-13.0,-16.6,-1.6,0,5.2,.5,0);sh.out('sh',lime,0)
# pots, a jar
def jar(x,y,h,m):
    pr=[(0,.0),(.30,.0),(.36,.10),(.47,.35),(.46,.55),(.33,.78),(.20,.88),(.21,.95),(.26,1.),(.22,1.),(.16,.93)];n=40;P=[(x+r*h*math.cos(a),y+r*h*math.sin(a),z*h) for r,z in pr for a in np.linspace(0,2*math.pi,n+1)[:-1]];q=M();q.add(P,[[i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j] for i in range(len(pr)-1) for j in range(n)],random.random());o=q.out('jar',m,0);o.data.polygons.foreach_set('use_smooth',[True]*len(o.data.polygons));o.modifiers.new('s','SUBSURF').render_levels=2
jar(6.05,-3.2,.85,tile);jar(5.85,-2.35,.55,tile);jar(-3.45,-.42,.6,tile)
# an orange tree over the wall
lf=bpy.data.materials.new('leaf');lf.use_nodes=True;b=lf.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(.035,.095,.018,1);b.inputs['Roughness'].default_value=.38;b.inputs['Transmission Weight'].default_value=.12
T=np.array([-9.2,2.6,9.6]);n=26000;d=R.normal(size=(n,3));d/=np.linalg.norm(d,axis=1)[:,None];cl=R.normal(size=(60,3));cl/=np.linalg.norm(cl,axis=1)[:,None];ci=R.integers(0,60,n);p=T+cl[ci]*np.array([2.5,1.9,1.7])*R.uniform(.55,1,(60,1))[ci]+d*R.uniform(.2,.62,(n,1));u=R.normal(size=(n,3));u/=np.linalg.norm(u,axis=1)[:,None];w=np.cross(u,d);w/=np.linalg.norm(w,axis=1)[:,None]+1e-9
V=np.stack([p,p+u*.05+w*.026,p+u*.115,p+u*.05-w*.026],1).reshape(-1,3);me=bpy.data.meshes.new('l');me.from_pydata(V.tolist(),[],np.arange(n*4).reshape(-1,4).tolist());me.materials.append(lf);S.collection.objects.link(bpy.data.objects.new('l',me))
og=bpy.data.materials.new('og');og.use_nodes=True;og.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(.85,.24,.015,1)
for i in range(46):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=16,ring_count=10,radius=.055,location=T+cl[i]*np.array([2.7,2.1,1.8])*U(.8,1.12));bpy.context.object.data.materials.append(og);bpy.ops.object.shade_smooth()
st.out('st',stone,.017);cr.out('cr',cream,.008);br.out('br',brick,.006);mo.out('mo',mortar,0);back.out('bk',cream,0);sp.out('sp',cream,0);ty.out('ty',cream,.006);dr.out('dr',wood,.006);ir.out('ir',iron,0);pv.out('pv',pave,.022,3);g.out('g',dust,0);hs.out('hs',lime,.05,3);rf.out('rf',tile,0).modifiers.new('s','SOLIDIFY').thickness=.014;la.out('la',wood,0);wd.out('wd',wood,.004)
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;t=w.node_tree;sk=t.nodes.new('ShaderNodeTexSky')
for q in('NISHITA','MULTIPLE_SCATTERING','SINGLE_SCATTERING'):
    try:sk.sky_type=q;break
    except Exception:pass
sk.sun_disc=False;sk.sun_elevation=.62;sk.sun_rotation=2.2;t.links.new(sk.outputs[0],t.nodes['Background'].inputs[0]);t.nodes['Background'].inputs[1].default_value=.10
l=bpy.data.lights.new('s','SUN');l.energy=5.6;l.angle=.009;l.color=(1,.83,.61);o=bpy.data.objects.new('s',l);S.collection.objects.link(o);o.rotation_euler=(Vector((.80,.52,-.62))).to_track_quat('-Z','Y').to_euler()
c=bpy.data.cameras.new('c');q=bpy.data.objects.new('c',c);S.collection.objects.link(q);S.camera=q;q.location=(-2.6,-9.9,1.55);q.rotation_euler=(Vector((.95,0,3.55))-q.location).to_track_quat('-Z','Y').to_euler();c.lens=23
S.render.engine='CYCLES';S.cycles.samples=SM;S.cycles.use_denoising=True;S.cycles.max_bounces=4;S.render.resolution_x=int(1600*RS);S.render.resolution_y=int(1100*RS);S.view_settings.view_transform='AgX';S.view_settings.look='AgX - Medium High Contrast';S.view_settings.exposure=-.15;S.render.filepath=sys.argv[3]
if len(sys.argv)>4:S.render.use_border=True;S.render.border_min_x,S.render.border_max_x,S.render.border_min_y,S.render.border_max_y=[float(q) for q in sys.argv[4:8]]
print('faces',sum(len(o.data.polygons) for o in bpy.data.objects if o.type=='MESH'));bpy.ops.render.render(write_still=True)
