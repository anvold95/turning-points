"""A grown human being with the right proportions, from the free MakeHuman body (CC0): python3.11 blender/human.py OUT.png [view]
Body = base mesh + shape targets (age, build, face). Clothes are cut from the body's own shape and dropped on it as cloth. Hair is single strands."""
import bpy,sys,os,json,gzip,math,random,numpy as np
from mathutils import Vector
D='/home/claude/makehumancommunity/mpfb2/src/mpfb/data/';out=sys.argv[1];view=sys.argv[2] if len(sys.argv)>2 else 'face';random.seed(3);np.random.seed(3)
V=[];Fs=[];g=''
for l in open(D+'3dobjs/base.obj'):
    if l.startswith('v '):V.append([float(a) for a in l.split()[1:4]])
    elif l.startswith('g '):g=l.split()[1]
    elif l.startswith('f '):Fs.append((g,[int(a.split('/')[0])-1 for a in l.split()[1:]]))
V=np.array(V);B=V.copy()
def tg(n,w):
    global V
    for l in gzip.open(D+'targets/'+n+'.target.gz','rt'):
        a=l.split()
        if len(a)==4 and a[0][0]!='#':V[int(a[0])]+=w*np.array([float(x) for x in a[1:]])
m='macrodetails/';age=.42 # between young and old
tg(m+'caucasian-male-young',(1-age)*.75);tg(m+'caucasian-male-old',age*.75);tg(m+'african-male-young',(1-age)*.25);tg(m+'african-male-old',age*.25)
tg(m+'universal-male-young-averagemuscle-averageweight',1-age);tg(m+'universal-male-old-averagemuscle-averageweight',age)
def has(n):return os.path.exists(D+'targets/'+n+'.target.gz')
for n,w in(('nose/nose-hump-incr',.55),('nose/nose-point-down',.35),('nose/nose-scale-vert-incr',.25),('head/head-rectangular',.25),('head/head-oval',.3),('eyes/l-eye-bag-incr',.55),('eyes/r-eye-bag-incr',.55),('eyes/l-eye-eyefold-down',.4),('eyes/r-eye-eyefold-down',.3),('cheek/l-cheek-bones-incr',.4),('cheek/r-cheek-bones-incr',.5),('eyes/l-eye-scale-decr',.15),('eyes/r-eye-scale-decr',.2)):
    if has(n):tg(n,w)
    else:print('missing',n)
G=json.load(open(D+'mesh_metadata/basemesh_vertex_groups.json'))
ix=lambda n:np.concatenate([np.arange(a,b+1) for a,b in G[n]])
J=lambda n:V[ix('joint-'+n)].mean(0)
# arms down: turned at the shoulder and a little at the elbow, by the weights of the rig
W=json.load(open(D+'rigs/standard/weights.game_engine.json'));W=W.get('weights',W)
def wt(names):
    w=np.zeros(len(V))
    for n in names:
        for i,x in W.get(n,[]):w[int(i)]+=x
    return np.clip(w,0,1)
def rot(ax,a):
    ax=np.array(ax,float);ax/=np.linalg.norm(ax);K=np.array([[0,-ax[2],ax[1]],[ax[2],0,-ax[0]],[-ax[1],ax[0],0]]);return np.eye(3)+math.sin(a)*K+(1-math.cos(a))*K@K
for s,q in(('l',1),('r',-1)):
    fin=[n for n in W if n.endswith('_'+s) and n.split('_')[0] in('thumb','index','middle','ring','pinky')]
    for names,jn,ax,a in((['lowerarm_'+s,'hand_'+s]+fin,s+'-elbow',(1,0,0),-.16),(['upperarm_'+s,'lowerarm_'+s,'hand_'+s]+fin,s+'-shoulder',(0,0,1),-q*.62)):
        w=wt(names)[:,None]
        # the clothes helpers carry no weights of their own here: take them from the nearest skin
        if w[ix('helper-tights')].sum()<1:
            from scipy.spatial import cKDTree
            t=cKDTree(B[:13380]);_,k=t.query(B[13606:]);w=w.copy();w[13606:]=w[k]
        P=J(jn);V=V*(1-w)+((V-P)@rot(ax,a).T+P)*w
V=np.stack([V[:,0],-V[:,2],V[:,1]],1)*.1;V[:,2]-=V[:13380,2].min() # metres, z up, front -y
print('height',V[:13380,2].max())
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene
def mesh(n,v,f,mat=None,sub=0):
    me=bpy.data.meshes.new(n);me.from_pydata([tuple(a) for a in v],[],f);me.update();o=bpy.data.objects.new(n,me);S.collection.objects.link(o);me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    if mat:me.materials.append(mat)
    if sub:x=o.modifiers.new('s','SUBSURF');x.levels=x.render_levels=sub
    return o
def part(gs,keep=None):
    f=[p for g,p in Fs if g in gs and(keep is None or all(keep(V[i]) for i in p))];u=sorted({i for p in f for i in p});r={a:i for i,a in enumerate(u)};return V[u],[[r[i] for i in p] for p in f]
def M(n):
    m=bpy.data.materials.new(n);m.use_nodes=True;t=m.node_tree;return m,t,t.nodes['Principled BSDF']
def node(t,k,**a):
    n=t.nodes.new(k)
    for q,v in a.items():
        if q in n.inputs:n.inputs[q].default_value=v
        else:setattr(n,q,v)
    return n
# skin: pores, blood under it, darker and redder where it is thin
sk,t,b=M('skin');co=node(t,'ShaderNodeTexCoord');vc=node(t,'ShaderNodeVertexColor',layer_name='c')
b.inputs['Subsurface Weight'].default_value=.28;b.inputs['Subsurface Radius'].default_value=(.012,.0045,.0022);b.inputs['Subsurface Scale'].default_value=1;b.inputs['Roughness'].default_value=.47;b.inputs['Specular IOR Level'].default_value=.42
n1=node(t,'ShaderNodeTexNoise',Scale=55.,Detail=9.);mix=node(t,'ShaderNodeMixRGB',blend_type='OVERLAY');mix.inputs[0].default_value=.55;t.links.new(co.outputs['Object'],n1.inputs['Vector']);t.links.new(vc.outputs[0],mix.inputs[1]);t.links.new(n1.outputs['Fac'],mix.inputs[2]);t.links.new(mix.outputs[0],b.inputs['Base Color'])
vo=node(t,'ShaderNodeTexVoronoi',Scale=950.);n2=node(t,'ShaderNodeTexNoise',Scale=260.,Detail=5.);t.links.new(co.outputs['Object'],vo.inputs['Vector']);t.links.new(co.outputs['Object'],n2.inputs['Vector']);ad=node(t,'ShaderNodeMath',operation='MULTIPLY_ADD');ad.inputs[1].default_value=.8;t.links.new(vo.outputs['Distance'],ad.inputs[0]);t.links.new(n2.outputs['Fac'],ad.inputs[2]);bp=node(t,'ShaderNodeBump',Strength=.5,Distance=.0009);t.links.new(ad.outputs[0],bp.inputs['Height']);t.links.new(bp.outputs[0],b.inputs['Normal'])
bv,bf=part(['body']);body=mesh('body',bv,bf,sk,2)
# colour painted by where on the face it is
jm=lambda n:V[ix('joint-'+n)].mean(0)
eL,eR=V[ix('helper-l-eye')].mean(0),V[ix('helper-r-eye')].mean(0);eye=(eL+eR)/2;ipd=abs(eL[0]-eR[0]);fy=bv[:,1].min();print('eye',eye,'ipd',ipd)
base=np.array([.36,.19,.115]);c=np.tile(base,(len(bv),1));X=(bv-eye)/ipd
def blob(x,z,r,col,k,sym=True):
    global c
    for s in((1,-1) if sym and x else (1,)):
        d=((X[:,0]-s*x)/r[0])**2+((X[:,2]-z)/r[1])**2;w=(np.exp(-d)*k*(X[:,1]<.55))[:,None];c=c*(1-w)+np.array(col)*w
blob(.95,-.62,(.45,.35),(.47,.19,.12),.55);blob(0,-.72,(.24,.22),(.46,.18,.115),.6);blob(.5,-.17,(.34,.15),(.27,.125,.10),.55);blob(0,1.05,(1.0,.5),(.40,.22,.14),.5);blob(0,-1.17,(.38,.10),(.36,.125,.095),.9)
at=body.data.color_attributes.new('c','FLOAT_COLOR','POINT');at.data.foreach_set('color',np.c_[c,np.ones(len(c))].ravel())
def shoe(j,sg):
    an=V[ix('joint-'+j)].mean(0);f=bv[(np.abs(bv[:,0]-an[0])<.09)&(bv[:,2]<.085)];lx=f[:,0].mean();vs=[];n_=40;y0,y1=f[:,1].min()-.012,f[:,1].max()+.008
    for k in range(9):
        h=[0,.004,.02,.035,.05,.062,.07,.072,.071][k];w=[1.0,1.04,1.05,1.0,.93,.84,.74,.70,.66][k]
        for i in range(n_):a=2*math.pi*i/n_;x_=math.cos(a);y_=math.sin(a);sl=1-.55*max(0,-y_)*(h/.072);vs.append((lx+x_*.049*w*(1+.10*(-y_)),(y0+y1)/2+y_*(y1-y0)/2*(w if k<3 else w*.985),h*(1-.50*max(0,-y_)**1.2)))
    return mesh('shoe',vs,[[k*n_+i,k*n_+(i+1)%n_,(k+1)*n_+(i+1)%n_,(k+1)*n_+i] for k in range(8) for i in range(n_)]+[list(range(n_))[::-1]],LE,2)
LE,t,b=M('leather');a=node(t,'ShaderNodeTexNoise',Scale=40.,Detail=8.);r_0=node(t,'ShaderNodeValToRGB');r_0.color_ramp.elements[0].color=(.07,.032,.014,1);r_0.color_ramp.elements[1].color=(.20,.10,.045,1);t.links.new(a.outputs['Fac'],r_0.inputs['Fac']);t.links.new(r_0.outputs[0],b.inputs['Base Color']);b.inputs['Roughness'].default_value=.55
shoe('l-ankle',1);shoe('r-ankle',-1)
# eyes: a white ball with veins, iris, a wet front
def eyemat():
    m,t,b=M('eye');co=node(t,'ShaderNodeVertexColor',layer_name='c');t.links.new(co.outputs[0],b.inputs['Base Color']);b.inputs['Roughness'].default_value=.06;b.inputs['Coat Weight'].default_value=1;b.inputs['Coat Roughness'].default_value=.02;return m
em=eyemat()
for side in('l','r'):
    ev=V[ix('helper-%s-eye'%side)];ce=ev.mean(0);r=np.linalg.norm(ev-ce,axis=1).max()*.985
    bpy.ops.mesh.primitive_uv_sphere_add(segments=96,ring_count=64,radius=r,location=ce);o=bpy.context.object;o.data.materials.append(em);o.data.polygons.foreach_set('use_smooth',[True]*len(o.data.polygons))
    P=np.array([v.co[:] for v in o.data.vertices])/r;gz=np.array([.05,-1,-.02]);gz/=np.linalg.norm(gz);an=np.arccos(np.clip(P@gz,-1,1));ph=np.arctan2(P[:,2],P[:,0]);C=np.tile([.70,.62,.55],(len(P),1));vn=np.clip((an-.55)/.9,0,1);C=C*(1-vn[:,None]*[.05,.34,.36])
    ir=.47;f=np.clip((ir-an)/.03,0,1)[:,None];st=.5+.5*np.sin(ph*37+np.sin(ph*11)*2)*np.sin(ph*71);q=np.clip(an/ir,0,1);I=np.outer(1-.75*np.clip((q-.72)/.28,0,1),[1,1,1])*(np.array([.115,.055,.022])*(.5+.9*st[:,None])+np.array([.10,.05,.01])*np.exp(-((q-.48)/.12)**2)[:,None]);C=C*(1-f)+I*f;p=np.clip((.175-an)/.02,0,1)[:,None];C=C*(1-p)+.002*p
    a=o.data.color_attributes.new('c','FLOAT_COLOR','POINT');a.data.foreach_set('color',np.c_[C,np.ones(len(C))].ravel());V_=P*r;k=an<ir;V_[k]+=gz*(r*.0);o.data.vertices.foreach_set('co',V_.ravel())
# strands of hair: ribbons too thin to see as such
from mathutils.bvhtree import BVHTree
dg=bpy.context.evaluated_depsgraph_get();be=body.evaluated_get(dg).to_mesh();be.calc_loop_triangles();bvh=BVHTree.FromPolygons([v.co[:] for v in be.vertices],[p.vertices[:] for p in be.polygons])
tv=np.array([v.co[:] for v in be.vertices]);tt=np.array([t.vertices[:] for t in be.loop_triangles]);tc=tv[tt].mean(1);ta=np.linalg.norm(np.cross(tv[tt[:,1]]-tv[tt[:,0]],tv[tt[:,2]]-tv[tt[:,0]]),axis=1)/2;tn=np.array([t.normal[:] for t in be.loop_triangles]);Tc=(tc-eye)/ipd
def strands(name,w,n,L,dirf,rad,col,curl=.25):
    p=w*ta;p/=p.sum();k=np.random.choice(len(tt),n,p=p);u=np.random.rand(n,2);u[u.sum(1)>1]=1-u[u.sum(1)>1];A=tv[tt[k]];P=A[:,0]+(A[:,1]-A[:,0])*u[:,:1]+(A[:,2]-A[:,0])*u[:,1:];vs=[];fs=[];cs=[]
    for i in range(n):
        q=P[i]-tn[k[i]]*.0006;nn=tn[k[i]];x=(q-eye)/ipd;l=L(x)*random.uniform(.6,1.15);d=np.array(dirf(x,nn),float)+np.random.randn(3)*.16;d/=np.linalg.norm(d);sg=6;pts=[q];cr=np.random.randn(3)*curl
        for j in range(sg):d=d+np.array([0,0,-.10])*(j/sg)+cr*(.16*math.sin(j*1.7+i));d/=np.linalg.norm(d);q=q+d*l/sg;pts.append(q)
        sd=np.cross(d,[0.3,-1,.2]);sd/=np.linalg.norm(sd)+1e-9;b0=len(vs);g_=random.random()
        for j,z in enumerate(pts):r=rad*(1-(j/sg)**2*.85);vs+=[z-sd*r,z+sd*r]
        fs+=[[b0+2*j,b0+2*j+1,b0+2*j+3,b0+2*j+2] for j in range(sg)];cs+=[col(x,g_)]*(2*(sg+1))
    m,t,b=M(name);a=node(t,'ShaderNodeVertexColor',layer_name='c');t.links.new(a.outputs[0],b.inputs['Base Color']);b.inputs['Roughness'].default_value=.38;b.inputs['Specular IOR Level'].default_value=.35;o=mesh(name,vs,fs,m);a=o.data.color_attributes.new('c','FLOAT_COLOR','POINT');a.data.foreach_set('color',np.c_[np.array(cs),np.ones(len(cs))].ravel())
x,y,z=Tc.T;sm=lambda a,b,v:np.clip((v-a)/(b-a),0,1)
mouth=np.exp(-((x/.44)**2+((z+1.17)/.13)**2)*1.5);ax=np.abs(x)
jaw=sm(.0,.35,(-.95+.62*sm(.55,1.25,ax))-z+.12)*sm(-2.6,-2.15,z)*(y<1.25)*(1-np.clip(mouth*1.8,0,1));mus=np.exp(-((z+.93)/.10)**2)*(ax<.62)*(y<.4);side=np.exp(-((ax-1.28)/.16)**2)*(z<.25)*(z>-1.2)*(y<1.3)*(y>.45)
front=(tn[:,1]<.55)*1.
bw=np.clip(jaw+mus*1.1+side,0,1)*front*(z<.3)
gray=lambda x,g:np.array([.018,.012,.009])*(.7+.8*g) if g>.16+.16*(x[2]<-1.5 and abs(x[0])<.35) else np.array([.30,.28,.26])*(.6+.6*g)
strands('beard',bw,26000,lambda x:.011+.016*max(0,min(1,(-x[2]-1.1)/.7))*(1 if abs(x[0])<.9 else .6),lambda x,n:(n[0]*.35+x[0]*.10,n[1]*.45,-.95+n[2]*.2),.000075,gray)
br=np.exp(-((z-(.245+.085*sm(.15,.6,ax)-.20*sm(.7,1.05,ax)))/.052)**2)*(ax>.17)*(ax<1.02)*front
strands('brow',br,1500,lambda x:.0078,lambda x,n:(math.copysign(.9,x[0]),n[1]*.25,.35-.45*abs(x[0])),.00008,gray,.1)
# lashes stand on the edge of the lids
ls=np.zeros(len(tt))
for s in(1,-1):
    e=(eL if s>0 else eR);d=np.linalg.norm(tc-e,axis=1)/np.linalg.norm(V[ix('helper-l-eye')]-eL,axis=1).max();ls+=((d<1.10)*(d>.99)*(tc[:,1]<e[1]-.006)*(tc[:,2]>e[2]+.001))*1.
strands('lash',ls+1e-12,420,lambda x:.0075,lambda x,n:(x[0]*.3,-1,.35),.00007,lambda x,g:np.array([.012,.009,.008]),.05)
hv=sm(.5,.9,z)*0+np.exp(-((ax-1.36)/.18)**2)*(z>-.2)*(z<.9)*(y>.7)*(y<2.2)
strands('temple',hv+1e-12,5000,lambda x:.014,lambda x,n:(n[0]*.4,.5,-.7),.00008,gray)
# ---- the cloth: a long tunic cut from the body's own shape, and dropped on it
def cloth(n,cols,scale,bump):
    m,t,b=M(n);co=node(t,'ShaderNodeTexCoord');a=node(t,'ShaderNodeTexNoise',Scale=7.,Detail=8.);r=node(t,'ShaderNodeValToRGB');r.color_ramp.elements[0].color=(*cols[0],1);r.color_ramp.elements[1].color=(*cols[1],1);r.color_ramp.elements[0].position=.35;r.color_ramp.elements[1].position=.7;t.links.new(co.outputs['Object'],a.inputs['Vector']);t.links.new(a.outputs['Fac'],r.inputs['Fac']);t.links.new(r.outputs[0],b.inputs['Base Color'])
    w1=node(t,'ShaderNodeTexWave',Scale=scale,bands_direction='X',Distortion=.6);w2=node(t,'ShaderNodeTexWave',Scale=scale,bands_direction='Z',Distortion=.6);q=node(t,'ShaderNodeMath',operation='MULTIPLY');[t.links.new(co.outputs['Object'],w.inputs['Vector']) for w in(w1,w2)];t.links.new(w1.outputs['Fac'],q.inputs[0]);t.links.new(w2.outputs['Fac'],q.inputs[1]);bp=node(t,'ShaderNodeBump',Strength=bump,Distance=.0006);t.links.new(q.outputs[0],bp.inputs['Height']);t.links.new(bp.outputs[0],b.inputs['Normal']);b.inputs['Roughness'].default_value=.9;b.inputs['Sheen Weight'].default_value=.25;return m
neck=jm('neck');wl,wr=jm('l-hand'),jm('r-hand')
tv_,tf=part(['helper-tights'],lambda p:p[2]>.95 and p[2]<neck[2]+.035);sv,sf=part(['helper-skirt'])
def solid(n,v,f):
    o=mesh(n,v,f);bpy.context.view_layer.objects.active=o;o.select_set(True);return o
hull=solid('h',np.r_[tv_,sv],tf+[[i+len(tv_) for i in p] for p in sf]);x_=hull.modifiers.new('a','SOLIDIFY');x_.thickness=.05;x_.offset=1;x_=hull.modifiers.new('r','REMESH');x_.mode='VOXEL';x_.voxel_size=.0125;x_=hull.modifiers.new('sm','SMOOTH');x_.iterations=6;x_.factor=.5
dg=bpy.context.evaluated_depsgraph_get();h=hull.evaluated_get(dg).to_mesh();hv_=np.array([v.co[:] for v in h.vertices]);hf=[list(p.vertices) for p in h.polygons];hc=np.array([p.center[:] for p in h.polygons]);hn=np.array([p.normal[:] for p in h.polygons])
# keep only the outside, open at neck, wrists and hem
keep=[];SC=np.array([0,sv[:,1].mean()]);hypot2=lambda q:np.linalg.norm(q[:2]-SC)
zmin=.055
for i,p in enumerate(hf):
    q=hc[i];lo,nn,ii,dd=bvh.find_nearest(Vector(q));sk_=q[2]<.93 and abs(q[0])<.36 and np.linalg.norm(q-wl)>.13 and np.linalg.norm(q-wr)>.13;out_=(np.dot(hn[i][:2],(q[:2]-SC)*[1,1.6])>0 and hypot2(q)>.02) if sk_ else dd>.022 and (Vector(q)-lo).dot(Vector(hn[i]))>0
    nk=math.hypot(q[0],q[1]-neck[1])<.078 and q[2]>neck[2]-.045;wr_=any(np.linalg.norm(q-w)<.17 and np.dot(q-w,(w-jm(s+'-elbow'))/np.linalg.norm(w-jm(s+'-elbow')))>-.015 for s,w in(('l',wl),('r',wr)))
    if out_ and not nk and not wr_ and q[2]>zmin+.02:keep.append(p)
u=sorted({i for p in keep for i in p});r_={a:i for i,a in enumerate(u)};KF=[[r_[i] for i in p] for p in keep];RV=hv_[u].copy();ec={}
for p in KF:
    for a,b_ in zip(p,p[1:]+p[:1]):k=(min(a,b_),max(a,b_));ec[k]=ec.get(k,0)+1
nb={}
for(a,b_),n_ in ec.items():
    if n_==1:nb.setdefault(a,[]).append(b_);nb.setdefault(b_,[]).append(a)
for _ in range(30):# the seams run evenly
    Q=RV.copy()
    for a,l in nb.items():RV[a]=Q[a]*.4+.6*Q[l].mean(0)
robe=mesh('robe',RV,KF,cloth('wool',((.055,.115,.10),(.085,.16,.135)),330.,.35));bpy.data.objects.remove(hull);print('robe',len(u))
body.modifiers.new('c','COLLISION');body.collision.thickness_outer=.004;body.collision.cloth_friction=18
cl=robe.modifiers.new('cl','CLOTH');s_=cl.settings;s_.quality=7;s_.mass=.25;s_.tension_stiffness=18;s_.compression_stiffness=18;s_.shear_stiffness=6;s_.bending_stiffness=.25;s_.shrink_min=-.055;cl.collision_settings.use_self_collision=False;cl.collision_settings.distance_min=.004;s_.air_damping=2
# a belt draws it in
wz=neck[2]-.455;
S.frame_start=1;S.frame_end=42;cl.point_cache.frame_end=42
pin=robe.vertex_groups.new(name='shr')
for v in robe.data.vertices:
    k=math.exp(-((v.co.z-wz)/.020)**2)
    if k>.05 and abs(v.co.x)<.25:pin.add([v.index],k,'ADD')
s_.vertex_group_shrink='shr';s_.shrink_min=-.05;s_.shrink_max=.42
for f in range(1,43):S.frame_set(f)
dg=bpy.context.evaluated_depsgraph_get();q=robe.evaluated_get(dg).to_mesh();rv=np.array([v.co[:] for v in q.vertices]);band=rv[(abs(rv[:,2]-wz)<.035)*(abs(rv[:,0])<.24)];cy=band[:,1].mean();vs=[];fs=[];seg=140
for i in range(seg):# the belt lies on the cloth as it fell
    a=2*math.pi*i/seg;an=np.arctan2(band[:,1]-cy,band[:,0]);dd=np.abs((an-a+math.pi)%(2*math.pi)-math.pi);rr=np.hypot(band[:,0],band[:,1]-cy);R0=np.sort(rr[dd<.09])[-8:].mean() if (dd<.09).sum()>8 else .16;vs.append(R0)
vs=np.array(vs);vs=np.array([np.mean(np.take(vs,range(i-7,i+8),mode='wrap')) for i in range(seg)]);P=[]
for i in range(seg):
    a=2*math.pi*i/seg
    for j in range(9):f=j/8*2-1;P.append((( vs[i]+.003+.004*math.sqrt(1-f*f*.9)+.0012*math.sin(j*2.3+a*9))*math.cos(a),cy+(vs[i]+.003+.004*math.sqrt(1-f*f*.9)+.0012*math.sin(j*2.3+a*9))*math.sin(a),wz+f*.027+.004*math.sin(a*2+1)))
mesh('belt',P,[[i*9+j,((i+1)%seg)*9+j,((i+1)%seg)*9+j+1,i*9+j+1] for i in range(seg) for j in range(8)],cloth('sash',((.34,.07,.045),(.50,.16,.08)),420.,.4),1)
x_=robe.modifiers.new('sol','SOLIDIFY');x_.thickness=.0025;x_=robe.modifiers.new('ss','SUBSURF');x_.levels=x_.render_levels=1
# ---- the turban: one long strip of thin cotton wound round the head
hd=(Tc[:,2]>.55);hp=tc[hd];cen=np.array([0,hp[:,1].mean(),0]);vs=[];fs=[];wind=7;seg=150;cot=cloth('cotton',((.60,.54,.44),(.72,.67,.57)),420.,.45);top=hp[:,2].max();z0=eye[2]+ipd*.95
for w in range(wind):
    b0=len(vs);tl=random.uniform(-.28,.28);ph=random.uniform(0,6.28);zc=z0+.014+(top+.006-z0)*(w/(wind-1))*.86;rw=.030
    for i in range(seg):
        a=2*math.pi*i/seg;d_=np.array([math.cos(a),math.sin(a),0]);zz=zc+tl*.075*math.sin(a+ph);o_=cen+np.array([0,0,min(zz,top-.03)])
        hit=bvh.ray_cast(Vector(o_+d_*.4),Vector(-d_));R0=.4-hit[3] if hit[0] else .07;R0=max(R0,.045)
        lay=.010+.016*math.sin(math.pi*min(1,(w+.6)/wind))+.004*math.sin(a*3+ph)
        for j in range(17):
            f=j/16*2-1;pr=math.sqrt(max(0,1-f*f*.94));fold=.0032*math.sin(j*2.1+a*2+ph*3+math.sin(a*5+w)*1.2)+.0015*math.sin(j*4.7-a*7)
            p=o_+d_*(R0+lay*(.30+.95*pr)+fold)+np.array([0,0,zz-o_[2]+f*rw]);k_=max(0,(p[2]-(top-.012))/.05);p[:2]=cen[:2]+(p[:2]-cen[:2])*(1-min(.8,k_*.7));vs.append(p)
    fs+=[[b0+i*17+j,b0+((i+1)%seg)*17+j,b0+((i+1)%seg)*17+j+1,b0+i*17+j+1] for i in range(seg) for j in range(16)]
mesh('turban',vs,fs,cot,1)
bpy.ops.mesh.primitive_uv_sphere_add(segments=48,ring_count=24,radius=1,location=(cen[0],cen[1],top-.022));o=bpy.context.object;o.scale=(.083,.098,.052);o.data.materials.append(cot);o.data.polygons.foreach_set('use_smooth',[True]*len(o.data.polygons))
# light as in the street: low sun, blue sky, warm ground
S.render.engine='CYCLES';S.cycles.samples=int(os.environ.get('SPP','48'));S.cycles.use_denoising=True;S.render.threads_mode='AUTO';S.view_settings.view_transform='AgX';S.view_settings.look='AgX - Medium High Contrast'
wd=bpy.data.worlds.new('w');S.world=wd;wd.use_nodes=True;wd.node_tree.nodes['Background'].inputs[0].default_value=(.50,.62,.85,1);wd.node_tree.nodes['Background'].inputs[1].default_value=.55
su=bpy.data.lights.new('s','SUN');su.energy=4.2;su.angle=.01;su.color=(1,.89,.74);so=bpy.data.objects.new('s',su);so.rotation_euler=(.95,.12,-.75);S.collection.objects.link(so)
wm,t,b=M('wall');a=node(t,'ShaderNodeTexNoise',Scale=3.,Detail=9.);r=node(t,'ShaderNodeValToRGB');r.color_ramp.elements[0].color=(.30,.24,.17,1);r.color_ramp.elements[1].color=(.50,.43,.33,1);t.links.new(a.outputs['Fac'],r.inputs['Fac']);t.links.new(r.outputs[0],b.inputs['Base Color']);b.inputs['Roughness'].default_value=.95
mesh('wall',[(-6,2.2,0),(6,2.2,0),(6,2.2,5),(-6,2.2,5),(-6,-6,0),(6,-6,0)],[[0,1,2,3],[4,5,1,0]],wm)
ca=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',ca);S.collection.objects.link(co);S.camera=co
if view=='face':ca.lens=85;co.location=(-.38,-1.35,eye[2]+.02);lk=Vector((0,eye[1]+.05,eye[2]-.035));S.render.resolution_x,S.render.resolution_y=900,1000
else:ca.lens=50;co.location=(-1.15,-3.7,1.35);lk=Vector((0,0,.90));S.render.resolution_x,S.render.resolution_y=640,1000
ca.dof.use_dof=True;ca.dof.focus_distance=(Vector((0,eye[1]-.05,eye[2]))-co.location).length if view=='face' else 3.7;ca.dof.aperture_fstop=4
co.rotation_euler=(lk-co.location).to_track_quat('-Z','Y').to_euler();S.render.filepath=out;bpy.ops.render.render(write_still=True)
