# falling water that is not a plank: each upright sheet of "water_sheet" becomes a veil of ribbons that bend out from the lip, narrow and part from each other
# python3.11 blender/veil.py in.glb out.glb
import bpy,sys,random,math,bmesh
from mathutils import Vector
random.seed(7);bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=sys.argv[1]);made=0
for o in [o for o in bpy.data.objects if o.type=='MESH' and any(m and m.name.startswith('water_sheet') for m in o.data.materials)]:
    print('mesh',o.name,[m.name for m in o.data.materials],len(o.data.vertices));W=o.matrix_world;bm=bmesh.new();bm.from_mesh(o.data);bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-4);seen=set();parts=[]
    for v in bm.verts:
        if v in seen:continue
        S=[v];seen.add(v);C=[]
        while S:
            a=S.pop();C.append(a)
            for e in a.link_edges:
                b=e.other_vert(a)
                if b not in seen:seen.add(b);S.append(b)
        parts.append(C)
    kill=[]
    for C in parts:
        P=[W@v.co for v in C];lo=Vector(map(min,zip(*P)));hi=Vector(map(max,zip(*P)));s=hi-lo
        if len(C)!=8 or s.z<.5:continue
        th=min(s.x,s.y)
        # thickness along any direction: the box may be turned; use the edges at the bottom
        c=(lo+hi)/2;E=sorted([(P[i]-P[0]).length for i in range(1,8)]);
        v0=C[0];ed=sorted([(W@e.other_vert(v0).co-W@v0.co) for e in v0.link_edges],key=lambda q:q.length)
        if len(ed)<3 or ed[0].length>.12:continue
        horiz=[q for q in ed if abs(q.z)<1e-3];horiz.sort(key=lambda q:q.length)
        if len(horiz)<2:continue
        n=horiz[0].normalized();u=horiz[-1].normalized();w=horiz[-1].length;out=Vector((c.x,c.y,0));n=n if n.dot(out)>0 else -n;h=s.z;kill+=C;made+=1;N=13
        for layer in range(2):
            for k in range(N):
                x0=(k+.5)/N-.5+random.uniform(-.02,.02);ww=w/N*random.uniform(.75,1.35)*(1 if layer==0 else .6);reach=(.10+.26*h**.5*random.uniform(.55,1.))*(1-.25*abs(x0)*2)+(.05 if layer else 0);R=[];sg=10;ph=random.uniform(0,6);end=random.uniform(.97,1.) if layer==0 else random.uniform(.55,.95)
                for i in range(sg+1):
                    t=i/sg*end;z=hi.z+.02-h*t;d=reach*t**.5;x=x0*w*(1-.10*t)+math.sin(ph+t*5)*.018*t;q=ww*(1-.45*t)*(1 if i<sg or layer==0 else .15);cc=Vector((c.x,c.y,0))+n*(d-.02)+u*x;cc.z=z
                    R.append([bm.verts.new(W.inverted()@(cc+u*(q/2)+n*(-.012))),bm.verts.new(W.inverted()@(cc+n*.014)),bm.verts.new(W.inverted()@(cc-u*(q/2)+n*(-.012)))])
                for a,b in zip(R,R[1:]):
                    for j in range(2):f=bm.faces.new((a[j],a[j+1],b[j+1],b[j]));f.smooth=True
    bmesh.ops.delete(bm,geom=kill,context='VERTS');bm.normal_update();bm.to_mesh(o.data);bm.free();o.data.update()
print('veils',made);bpy.ops.export_scene.gltf(filepath=sys.argv[2],export_image_format='JPEG',export_yup=True)
