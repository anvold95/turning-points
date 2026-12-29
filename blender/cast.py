# the named people get faces of their own: a head from one body, clothes from another (all have the same skeleton), dyed by part.
# python3.11 blender/cast.py NAME  ->  m/_raw_c2_NAME.glb   (bodies unpacked with tools/unpack.mjs into /tmp/bod)
import bpy,sys,math,numpy as np,colorsys
from mathutils import Vector,Matrix
B='/tmp/bod/';HB={'Head','head_end','headfront'}
# name: (body, head or None, head scale, [body dye rules], [head dye rules], extra)
# a rule: (hue from, hue to, min sat, min val, max val) -> (new hue, sat factor, val factor)
def dark(a,b=0,s=.5,v=1.):return dict(pick='dark',to=a,sat=b,lo=.0,gain=s,v=v)
CAST={
 'johann':('cit_konig_m','cit_child',1.0,[dict(pick='hue',h=(80,190),smin=.16,to=18,ks=1.25,kv=1.55)],[],None),
 'lampe':('cit_konig_m','cit_elder',.98,[dict(pick='hue',h=(80,190),smin=.16,to=28,ks=.9,kv=1.25)],[],'apron'),
 'kant':('cit_konig_m',None,1.0,[dict(pick='hue',h=(80,190),smin=.16,to=215,ks=.32,kv=2.0)],[],None),
 'mengzi':('cit_liang_m',None,1.0,[dict(pick='hue',h=(190,260),smin=.25,to=40,ks=.55,kv=2.5)],[dict(pick='hair',to=(.86,.85,.82))],'beard'),
 'wen':('cit_liang_m','cit_child',.96,[dict(pick='hue',h=(190,260),smin=.25,to=150,ks=.8,kv=1.25)],[dict(pick='hair',to=(.10,.09,.10),vm=.62,sm=.85)],'bun'),
 'bai':('cit_liang_m','cit_liang_g',1.08,[dict(pick='hue',h=(190,260),smin=.25,to=352,ks=1.1,kv=1.35)],[],None),
 'yusuf':('cit_cordoba_m','cit_child',.98,[dict(pick='hue',h=(150,215),smin=.2,to=32,ks=1.0,kv=1.5)],[dict(pick='hair',to=(.07,.06,.06),vm=.62,sm=.85),dict(pick='skin',k=(.80,.68,.58))],None),
 'ibnrushd':('cit_cordoba_m',None,1.0,[dict(pick='hue',h=(150,215),smin=.2,to=225,ks=.9,kv=.8)],[dict(pick='hair',to=(.80,.79,.77))],None),
 'abubakr':('cit_cordoba_g',None,1.05,[dict(pick='hue',h=(90,190),smin=.2,to=350,ks=.9,kv=1.1)],[dict(pick='hair',to=(.42,.40,.39)),dict(pick='white',to=(.60,.20,.18))],None),
 'marie':('cit_p1791_w',None,1.0,[dict(pick='hue',h=(340,360),smin=.45,to=212,ks=.75,kv=.95),dict(pick='hue',h=(0,14),smin=.55,to=212,ks=.75,kv=.95)],[dict(pick='hair',to=(.50,.22,.09))],None),
 'envoy':('rg_guard',None,1.0,[dict(pick='hue',h=(195,260),smin=.30,to=85,ks=.34,kv=.62),dict(pick='hue',h=(335,360),smin=.52,to=24,ks=.50,kv=.62),dict(pick='hue',h=(0,14),smin=.62,to=24,ks=.50,kv=.62)],[],'knot'),
 'hamann':('cit_konig_m','cit_man',.98,[dict(pick='hue',h=(80,190),smin=.16,to=290,ks=.9,kv=1.6)],[],None)}
KZ,KR,KH=.36,1.02,.17
def load(f):
    b=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=B+f+'.glb');n=[o for o in bpy.data.objects if o not in b];A=[o for o in n if o.type=='ARMATURE'][0]
    m=[o for o in n if o.type=='MESH' and len(o.data.vertices)>200][0]
    for o in n:
        if o not in(A,m):
            try:
                if o.type=='MESH':bpy.data.objects.remove(o)
            except Exception:pass
    return A,m
def dom(m):
    g={i.index:i.name for i in m.vertex_groups};R=[]
    for v in m.data.vertices:R.append(g[max(v.groups,key=lambda q:q.weight).group] if v.groups else '')
    return R
def cut(m,keep,z):
    import bmesh
    d=dom(m);bm=bmesh.new();bm.from_mesh(m.data);bm.verts.ensure_lookup_table();bmesh.ops.delete(bm,geom=[f for f in bm.faces if not keep([d[v.index] for v in f.verts],(m.matrix_world@f.calc_center_median()).z-z)],context='FACES');bm.to_mesh(m.data);bm.free()
def img(m):return [n.image for n in m.data.materials[0].node_tree.nodes if n.type=='TEX_IMAGE'][0]
def mask(m,W,H,sel):
    # which points of the picture belong to the faces chosen
    import cv2
    M=np.zeros((H,W),np.uint8);uv=m.data.uv_layers[0].data;P=[]
    for p in m.data.polygons:
        if sel(p):P.append(np.array([[uv[i].uv[0]*W,uv[i].uv[1]*H] for i in p.loop_indices],np.int32))
    cv2.fillPoly(M,P,255) if P else 0
    for q in P:cv2.fillPoly(M,[q],255)
    return cv2.dilate(M,np.ones((5,5),np.uint8))>0
def hsv(a):
    mx=a.max(-1);mn=a.min(-1);d=mx-mn+1e-9;r,g,b=a[...,0],a[...,1],a[...,2]
    h=np.where(mx==r,((g-b)/d)%6,np.where(mx==g,(b-r)/d+2,(r-g)/d+4))*60;return h%360,np.where(mx>0,(mx-mn)/(mx+1e-9),0),mx
def rgb(h,s,v):
    h=(h%360)/60;i=np.floor(h);f=h-i;p=v*(1-s);q=v*(1-s*f);t=v*(1-s*(1-f));i=i.astype(int)%6
    return np.stack([np.choose(i,[v,q,p,p,t,v]),np.choose(i,[t,v,v,q,p,p]),np.choose(i,[p,p,t,v,v,q])],-1)
def dye(m,rules,sel,hz=None):
    if not rules:return
    I=img(m);W,H=I.size;a=np.empty(W*H*4,np.float32);I.pixels.foreach_get(a);a=a.reshape(H,W,4);c=a[...,:3].copy();M=mask(m,W,H,sel)
    if hz:# the eyes and what lies above the brow
        co=[m.matrix_world@v.co for v in m.data.vertices];X,Y,Z=hz;C=lambda p:sum((co[i] for i in p.vertices),Vector())/len(p.vertices)
        EY=mask(m,W,H,lambda p:sel(p) and (lambda c:abs(c.x-X)<.17 and c.y<Y-.10 and Z+.03<c.z<Z+.215)(C(p)));UP=mask(m,W,H,lambda p:sel(p) and (lambda c:c.z>Z+.235 or c.y>Y+.03)(C(p)))
    for r in rules:
        h,s,v=hsv(c)
        if r['pick']=='hue':
            lo,hi=r['h'];k=M&(h>=lo)&(h<=hi)&(s>=r['smin']);n=rgb(np.full_like(h,r['to']),np.clip(s*r['ks'],0,1),np.clip(v*r['kv'],0,.95));c[k]=n[k]
        elif r['pick']=='hair':
            k=M&(v<r.get('vm',.36))&(s<r.get('sm',.62));L=np.clip(.80+v*1.4,0,1.25)[...,None];n=np.clip(np.array(r['to'])*L,0,1);
            k&=~EY;c[k]=n[k]
        elif r['pick']=='skin':
            k=M&(h>5)&(h<45)&(s>.18)&(v>.45);c[k]=np.clip(c[k]*np.array(r['k']),0,1)
        elif r['pick']=='white':
            k=UP&(v>.45)&(s<.22);n=np.clip(np.array(r['to'])*(v[...,None]*1.25),0,1);k2=k&True;c[k2]=n[k2]
    a[...,:3]=c;J=bpy.data.images.new(I.name+'_d',W,H);J.pixels.foreach_set(a.ravel());J.update();J.file_format='JPEG';J.pack()
    for n in m.data.materials[0].node_tree.nodes:
        if n.type=='TEX_IMAGE' and n.image==I:n.image=J
def grp(m,name):
    g=m.vertex_groups.get(name) or m.vertex_groups.new(name=name);return g
def solid(name,col,mk,bone,A,body):
    mk();o=bpy.context.object;o.name=name;bpy.ops.object.transform_apply(location=False,rotation=True,scale=True);t=bpy.data.materials.new(name);t.use_nodes=True;b=t.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*col,1);b.inputs['Roughness'].default_value=.85;o.data.materials.clear();o.data.materials.append(t);bpy.ops.object.shade_smooth();g=o.vertex_groups.new(name=bone);g.add(range(len(o.data.vertices)),1.,'REPLACE');return o
def make(n):
    body,head,ks,rb,rh,ex=CAST[n];bpy.ops.wm.read_factory_settings(use_empty=True);A,m=load(body);hb=lambda A,q:A.matrix_world@A.data.bones[q].head_local
    D=dom(m);ish=lambda m,D:(lambda p:sum(D[v] in HB for v in p.vertices)>=2)
    dye(m,rb,(lambda p:True) if ex=='knot' else (lambda f:(lambda p:not f(p)))(ish(m,D)));mats=[m]
    if head:
        A2,h=load(head);D2=dom(h);dye(h,rh,ish(h,D2),hb(A2,'Head'));p0=hb(A2,'Head');p1=hb(A,'Head');zc=hb(A2,'neck').z-.02
        cut(m,lambda g,z:sum(x in HB for x in g)<2 or z<.035,hb(A,'neck').z);cut(h,lambda g,z:sum(x in HB or x=='neck' for x in g)>=2 and z>-.035,hb(A2,'neck').z)
        h.parent=None
        for md in list(h.modifiers):h.modifiers.remove(md)
        w=Matrix.Translation(p1)@Matrix.Scale(ks,4)@Matrix.Translation(-p0)@(A2.matrix_world@Matrix.Identity(4) if False else h.matrix_world);h.data.transform(m.matrix_world.inverted()@w);h.matrix_world=m.matrix_world.copy();bpy.data.objects.remove(A2)
        for g in list(h.vertex_groups):
            if g.name not in m.vertex_groups:m.vertex_groups.new(name=g.name)
        mats.append(h)
    else:dye(m,rh,ish(m,D),hb(A,'Head'))
    H=hb(A,'Head');S2=hb(A,'Spine02')
    if ex:
        import mathutils
        dg=bpy.context.evaluated_depsgraph_get();V=[(m.matrix_world@v.co) for v in m.data.vertices]
        if ex=='apron':
            # a leather apron: the front of the coat from the chest to the knee, lifted off a little
            z0,z1=.26,.70;N=14;R=22;P=[];F=[]
            for i in range(R+1):
                z=z1+(z0-z1)*i/R;wd=(.085 if z>.60 else .085+(.60-z)*.55 if z>.46 else .165+(.46-z)*.12)
                for j in range(N+1):
                    x=wd*(j/N*2-1);c=[q for q in V if abs(q.z-z)<.035 and abs(q.x-x)<.035 and abs(q.x)<.24];y=(min(q.y for q in c) if c else -.12)-.024;P.append([x,y,z])
            P=np.array(P).reshape(R+1,N+1,3)
            for _ in range(5):
                Q=P[...,1].copy();Q[1:-1]=(P[:-2,:,1]+P[2:,:,1]+P[1:-1,:,1])/3;Q[:,1:-1]=np.minimum(Q[:,1:-1],(Q[:,:-2]+Q[:,2:]+Q[:,1:-1])/3);P[...,1]=np.minimum(P[...,1],Q)
            me=bpy.data.meshes.new('apron');me.from_pydata([tuple(q) for q in P.reshape(-1,3)],[],[(i*(N+1)+j,i*(N+1)+j+1,(i+1)*(N+1)+j+1,(i+1)*(N+1)+j) for i in range(R) for j in range(N)]);o=bpy.data.objects.new('apron',me);bpy.context.scene.collection.objects.link(o);t=bpy.data.materials.new('leather');t.use_nodes=True;b=t.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(.23,.115,.05,1);b.inputs['Roughness'].default_value=.9;me.materials.append(t);md=o.modifiers.new('s','SOLIDIFY');md.thickness=.012;bpy.context.view_layer.objects.active=o;o.select_set(True);bpy.ops.object.modifier_apply(modifier='s')
            # it moves as the coat under it does
            from mathutils.kdtree import KDTree
            K=KDTree(len(V));[K.insert(q,i) for i,q in enumerate(V)];K.balance()
            for v in o.data.vertices:
                _,i,_=K.find(v.co)
                for g in m.data.vertices[i].groups:
                    nm=m.vertex_groups[g.group].name;(o.vertex_groups.get(nm) or o.vertex_groups.new(name=nm)).add([v.index],g.weight,'REPLACE')
            o.data.transform(m.matrix_world.inverted());o.matrix_world=m.matrix_world.copy();o.data.uv_layers.new(name=m.data.uv_layers[0].name);mats.append(o)
        if ex=='knot':
            # a man from beyond the Danube: no cap, the hair combed over to the right temple and tied there in a knot, as on Trajan's column and on the head from Osterby
            import bmesh
            zb=H.z+KZ;bm=bmesh.new();bm.from_mesh(m.data);bm.verts.ensure_lookup_table();W=m.matrix_world;hd=lambda f:all(D[v.index] in HB for v in f.verts)
            hat=[f for f in bm.faces if hd(f) and (W@f.calc_center_median()).z>zb and abs((W@f.calc_center_median()).x)<.34];hv=[W@v.co for f in hat for v in f.verts];lo=[q for q in hv if q.z<zb+.05]
            x0,x1=min(q.x for q in lo),max(q.x for q in lo);y0,y1=min(q.y for q in lo),max(q.y for q in lo);bmesh.ops.delete(bm,geom=hat,context='FACES');bm.to_mesh(m.data)
            cx,cy=(x0+x1)/2,(y0+y1)/2;rx,ry=(x1-x0)/2*KR,(y1-y0)/2*KR;kn=Vector((-rx*.93,cy-ry*.18,zb+.055));nu,nv=150,60
            def hair(o,c=(.20,.145,.10)):
                o.data.transform(W.inverted());o.matrix_world=W.copy();t=bpy.data.materials.get('envhair') or bpy.data.materials.new('envhair');t.use_nodes=True;b=t.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*c,1);b.inputs['Roughness'].default_value=.8;o.data.materials.clear();o.data.materials.append(t)
                for q in o.data.polygons:q.use_smooth=True
                g=o.vertex_groups.new(name='Head');g.add(range(len(o.data.vertices)),1.,'REPLACE');o.data.uv_layers.new(name=m.data.uv_layers[0].name) if not o.data.uv_layers else 0;mats.append(o)
            P=[];F=[]
            for j in range(nv+1):
                ph=-.62+j/nv*(math.pi*.5+.62)
                for i in range(nu):
                    a=i/nu*math.tau;q=Vector((math.cos(a)*math.cos(ph),math.sin(a)*math.cos(ph),math.sin(ph)))
                    # strands run in great arcs from the left ear to the knot on the right: their number is the angle round that axis
                    ax=Vector((-.95,-.17,.22)).normalized();u=Vector((0,1,0));u=(u-ax*u.dot(ax)).normalized();w=ax.cross(u);d=q-ax*q.dot(ax);th=math.atan2(d.dot(w),d.dot(u));gr=min(1,d.length*1.6)
                    r=1+gr*(.058*abs(math.sin(th*8+math.sin(q.x*3)*.5))**.6+.020*math.sin(th*29+q.x*2))
                    low=(1-j/nv)**2*(-.02*max(0,math.sin(a))+.095*max(0,-math.sin(a)))
                    P.append((cx+q.x*rx*r,cy+q.y*ry*r,zb+low+q.z*KH*r))
            for j in range(nv):
                for i in range(nu):F.append((j*nu+i,j*nu+(i+1)%nu,(j+1)*nu+(i+1)%nu,(j+1)*nu+i))
            me=bpy.data.meshes.new('cap');me.from_pydata(P,[],F);o=bpy.data.objects.new('cap',me);bpy.context.scene.collection.objects.link(o);hair(o)
            # the knot itself: three strands twisted into a rope that goes round once and is pulled through
            def rope(path,R,n=140,tw=7.):
                P=[];F=[];K=22;pts=[path(i/n) for i in range(n+1)]
                for i,c in enumerate(pts):
                    t=(pts[min(n,i+1)]-pts[max(0,i-1)]).normalized();u=t.cross(Vector((.3,.9,.2))).normalized();v=t.cross(u);k=i/n;rr=R*(1 if k<.8 else 1-.75*((k-.8)/.2)**1.5)
                    for j in range(K):b=j/K*math.tau;q=rr*(.80+.24*abs(math.cos((b+k*tw*2)*1.5)));P.append(c+u*(math.cos(b)*q)+v*(math.sin(b)*q))
                for i in range(n):
                    for j in range(K):F.append((i*K+j,i*K+(j+1)%K,(i+1)*K+(j+1)%K,(i+1)*K+j))
                me=bpy.data.meshes.new('rope');me.from_pydata([tuple(q) for q in P],[],F);o=bpy.data.objects.new('rope',me);bpy.context.scene.collection.objects.link(o);hair(o)
            rope(lambda k:kn+Vector((-.012-.030*math.sin(k*math.pi),math.cos(k*math.tau*1.25+1.2)*.052,math.sin(k*math.tau*1.25+1.2)*.052)),.030)
            rope(lambda k:kn+Vector((-.045-.018*math.sin(k*3),.01+.03*math.sin(k*2.2),.045-.17*k)),.026,80,5.)
        if ex=='bun':
            top=max(q.z for q in [(mats[1].matrix_world@v.co) for v in mats[1].data.vertices]);o=solid('bun',(.012,.010,.012),lambda:bpy.ops.mesh.primitive_uv_sphere_add(radius=.09,segments=20,ring_count=12,location=(0,0,0)),'Head',A,m);o.data.transform(m.matrix_world.inverted()@Matrix.Translation((H.x,H.y+.02,top-.045)));o.matrix_world=m.matrix_world.copy();mats.append(o)
        if ex=='beard':
            c=[q for q in V if q.z>H.z-.12 and q.z<H.z+.05];y=min(q.y for q in c)
            o=solid('beard',(.80,.78,.74),lambda:bpy.ops.mesh.primitive_cone_add(radius1=.055,radius2=.006,depth=.20,vertices=16,location=(0,0,0),rotation=(math.pi,0,0)),'Head',A,m)
            for v in o.data.vertices:v.co.y*=.55
            fr=[q for q in V if abs(q.x-H.x)<.03 and H.z-.02<q.z<H.z+.06];ch=min(q.y for q in fr);o.data.transform(m.matrix_world.inverted()@Matrix.Translation((H.x,ch+.045,H.z-.055))@Matrix.Rotation(-.18,4,'X'));o.matrix_world=m.matrix_world.copy();mats.append(o)
    bpy.ops.object.select_all(action='DESELECT')
    for o in mats:
        if not o.data.uv_layers:o.data.uv_layers.new(name=m.data.uv_layers[0].name)
        o.data.uv_layers[0].name=m.data.uv_layers[0].name;o.select_set(True)
    bpy.context.view_layer.objects.active=m
    if len(mats)>1:bpy.ops.object.join()
    for a in list(bpy.data.actions):
        if a.name.endswith('.001') or '.0' in a.name:bpy.data.actions.remove(a)
    bpy.ops.object.select_all(action='DESELECT');A.select_set(True)
    for o in bpy.data.objects:
        if o.parent==A:o.select_set(True)
    bpy.ops.export_scene.gltf(filepath=f'm/_raw_c2_{n}.glb',use_selection=True,export_animation_mode='ACTIONS',export_image_format='JPEG',export_jpeg_quality=88,export_yup=True)
    print('CAST',n,len(m.data.vertices),[a.name for a in bpy.data.actions],[x.name for x in m.data.materials])
if __name__=='__main__':
    for n in sys.argv[1:]:make(n)
