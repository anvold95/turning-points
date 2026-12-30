'''The close-up body of a named figure: rounder, with single hairs, real eyes and a map of what is skin, cloth and thread.
   python3.11 blender/hi_fig.py c2_ibnrushd   (reads /tmp/fig/NAME.glb = the figure without compression, tools/hi_dec.mjs) -> m/hi/NAME.bin + two pictures'''
import bpy,sys,math,json,numpy as np,re
from mathutils import Vector
from mathutils.bvhtree import BVHTree
FN=sys.argv[1];
# every face its own: iris (size, darker and lighter colour), how far the lids stand open above and below, how full the skin round the eye is
EYE={'c2_ibnrushd':dict(iris=.66,a=(.17,.075,.028),b=(.17,.085,.02),up=.60,lo=.66,bag=.125)}.get(sys.argv[1],dict(iris=.68,a=(.10,.04,.015),b=(.12,.055,.012),up=.74,lo=.72,bag=.085));IS=EYE['iris']
HN=15000;HI=1;R=np.random.default_rng(2)
from scipy import ndimage as nd
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene
bpy.ops.import_scene.gltf(filepath='/tmp/fig/'+FN+'.glb')
a=bpy.data.objects['Armature'];a.data.pose_position='REST';bpy.data.objects['Icosphere'].hide_render=True;o=bpy.data.objects['char1']
im=[i for i in bpy.data.images if i.size[0]==1024][0];px=np.empty(1024*1024*4,'f');im.pixels.foreach_get(px);px=px.reshape(1024,1024,4)
def curves(name,P,rad,m):
    n,k=P.shape[:2];h=bpy.data.hair_curves.new(name);h.add_curves([k]*n);h.attributes['position'].data.foreach_set('vector',P.astype('f').ravel())
    r=h.attributes.get('radius') or h.attributes.new('radius','FLOAT','POINT');r.data.foreach_set('value',np.repeat(rad[None],n,0).astype('f').ravel());h.materials.append(m);ob=bpy.data.objects.new(name,h);S.collection.objects.link(ob)
def pm(n,c,r=.5,**k):
    m=bpy.data.materials.new(n);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*c,1);b.inputs['Roughness'].default_value=r
    for q,v in k.items():b.inputs[q.replace('_',' ')].default_value=v
    return m
if HI:
    dg=bpy.context.evaluated_depsgraph_get();e=o.evaluated_get(dg);me=e.to_mesh();BW0=np.empty(len(me.vertices)*3,'f');me.vertices.foreach_get('co',BW0);W=np.array(o.matrix_world);BW0=BW0.reshape(-1,3)@W[:3,:3].T+W[:3,3]
    # clean paint, and maps of what is skin, hair, cloth, thread
    r,g,b=[px[...,i] for i in range(3)];mx=px[...,:3].max(-1);mn=px[...,:3].min(-1);lum=px[...,:3].mean(-1)
    dark=(mx<.27)&(r>=b-.02);hair=nd.binary_closing(dark,iterations=9);hair=nd.binary_opening(hair,iterations=2)
    c=np.stack([nd.median_filter(px[...,i],5) for i in range(3)],-1);bluec=(b>r+.06)&(b>g*1.05)|((g>r+.05)&(lum<.45));robe=nd.binary_closing(bluec,iterations=8)
    thr=robe&(lum>.33);skin=(r>.6)&(r>b+.22)&~robe;skin=nd.binary_closing(skin,iterations=3)&~hair&~robe;white=(mn>.6)&~robe&~skin
    ey=np.zeros_like(hair)
    c[hair]=(.16,.085,.06);sk=c[skin];g0=sk.mean(-1,keepdims=True);c[skin]=np.clip((g0+(sk-g0)*.72)*np.array([.90,.84,.82]),0,1)
    c[robe&~thr]=c[robe&~thr]*.5+np.array([.075,.11,.27])*.5;c[thr]=px[...,:3][thr]*np.array([1.05,.92,.62])
    def img(n,A,cs):
        i=bpy.data.images.new(n,1024,1024,float_buffer=False);i.colorspace_settings.name=cs;B=np.ones((1024,1024,4),'f');B[...,:3]=A;i.pixels.foreach_set(B.ravel());i.update();return i
    f=lambda m:nd.gaussian_filter(m.astype('f'),1.);IC=img('c',c,'sRGB');IM=img('m',np.stack([f(skin|hair),f(robe),f(thr)],-1),'Non-Color')
    # one skin, rounded
    bpy.context.view_layer.objects.active=o;o.select_set(True);bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.remove_doubles(threshold=.004);bpy.ops.object.mode_set(mode='OBJECT')
    for l in o.data.edges:l.use_edge_sharp=False
    if 'custom_normal' in o.data.attributes:o.data.attributes.remove(o.data.attributes['custom_normal'])
    o.data.polygons.foreach_set('use_smooth',[True]*len(o.data.polygons));M=o.modifiers.new('s','SUBSURF');M.levels=M.render_levels=1
    bpy.context.view_layer.update();dg=bpy.context.evaluated_depsgraph_get();e=o.evaluated_get(dg);me=e.to_mesh();me.calc_loop_triangles();W=np.array(o.matrix_world)
    V=np.empty(len(me.vertices)*3,'f');me.vertices.foreach_get('co',V);V=V.reshape(-1,3)@W[:3,:3].T+W[:3,3];tv=np.empty(len(me.loop_triangles)*3,int);me.loop_triangles.foreach_get('vertices',tv);tv=tv.reshape(-1,3);tl=np.empty_like(tv).ravel();me.loop_triangles.foreach_get('loops',tl);tl=tl.reshape(-1,3);U=np.empty(len(me.loops)*2,'f');me.uv_layers[0].data.foreach_get('uv',U);U=U.reshape(-1,2)
    bv=BVHTree.FromPolygons(V.tolist(),tv.tolist());A,B,C=V[tv[:,0]],V[tv[:,1]],V[tv[:,2]];NN=np.cross(B-A,C-A);ar=np.linalg.norm(NN,axis=1);NN/=ar[:,None]+1e-12
    def scat(n):
        i=R.choice(len(tv),n,p=ar/ar.sum());q=R.random((n,2));q[q.sum(1)>1]=1-q[q.sum(1)>1];w=np.c_[1-q.sum(1),q];p=A[i]*w[:,:1]+B[i]*w[:,1:2]+C[i]*w[:,2:];uv=(U[tl[i]]*w[:,:,None]).sum(1)%1;return p,NN[i],(uv[:,1]*1023).astype(int),(uv[:,0]*1023).astype(int)
    EY=[(-.0912,1.0418,.043),(.0906,1.0598,.043)]
    # beard and brows, hair by hair
    p,n,y,x=scat(900000);k=hair[y,x]&(p[:,2]>.8)&(p[:,1]<.12)&~((p[:,2]>1.14)&(p[:,0]<-.09))
    for ex,ez,er in EY:k&=np.hypot(p[:,0]-ex,p[:,2]-ez)>er*1.45
    p,n=p[k],n[k];sel=R.permutation(len(p))[:HN];p,n=p[sel],n[sel];N=len(p);X,Z=p[:,0],p[:,2];sd=np.sign(X)
    brow=(Z>1.095)&(p[:,1]<-.08)&(abs(X)<.16);mus=(Z>.952)&(Z<.985)&(abs(X)<.08);D=np.tile([0,-.25,-1.],(N,1));D[:,0]=X*1.2
    D[brow]=np.c_[sd,0*sd,.28-(abs(X)-.03)*5][brow];D[mus]=np.c_[sd*1.2,0*sd-.1,-.35-abs(X)*4][mus]
    Ln=np.where(brow,.021,np.where(mus,.026,np.clip((.96-Z)*.36,.016,.038)))*R.uniform(.6,1.15,N)
    cl=nd.gaussian_filter1d(np.sin(p*[160,140,90]).sum(1),1)[:,None]*np.array([.12,.05,0]);D=D-n*(D*n).sum(1,keepdims=True)*.9;D/=np.linalg.norm(D,axis=1,keepdims=True)+1e-9;D+=n*np.where(brow,.22,.32)[:,None]+cl+R.normal(size=(N,3))*.10;K=5;P=np.empty((N,K,3));P[:,0]=p-n*.001;cu=R.normal(size=(N,3))*.13
    for j in range(1,K):P[:,j]=P[:,j-1]+(D+np.array([0,0,-.12])*j*(~brow)[:,None]+cu*np.sin(j*1.1))*(Ln/(K-1))[:,None]

    # ---------- out of Blender: everything in the space of the figure's own points, hung on its own bones ----------
    import struct,os
    g=open('/tmp/fig/'+FN+'.glb','rb').read();jl=struct.unpack('<I',g[12:16])[0];G=json.loads(g[20:20+jl]);bn=g[28+jl:]
    def acc(i):
        c_=G['accessors'][i];v=G['bufferViews'][c_['bufferView']];ty={5126:'<f4',5123:'<u2',5121:'u1',5122:'<i2'}[c_['componentType']];k={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[c_['type']];o_=v.get('byteOffset',0)+c_.get('byteOffset',0);st_=v.get('byteStride',0);d=np.dtype(ty).itemsize*k
        if st_ and st_!=d:return np.stack([np.frombuffer(bn,ty,k,o_+q*st_) for q in range(c_['count'])])
        return np.frombuffer(bn,ty,c_['count']*k,o_).reshape(-1,k)
    ni=next(i for i,q in enumerate(G['nodes']) if 'skin' in q);pr=G['meshes'][G['nodes'][ni]['mesh']]['primitives'][0]['attributes'];O=acc(pr['POSITION']).astype(float);OW=acc(pr['WEIGHTS_0']).astype(float);OJ=acc(pr['JOINTS_0']).astype(int);jn=[G['nodes'][q]['name'] for q in G['skins'][G['nodes'][ni]['skin']]['joints']]
    if OW.max()>1.5:OW/=OW.max()
    bw=BW0;assert len(bw)==len(O),(len(bw),len(O));X4=np.c_[bw,np.ones(len(bw))];AF,rs,_,_=np.linalg.lstsq(X4,O,rcond=None);er_=abs(X4@AF-O).max()/np.ptp(O);print('fit',er_);assert er_<.004
    toO=lambda p:np.c_[p,np.ones(len(p))]@AF;LN=np.linalg.inv(AF[:3]).T
    def toN(n_):q=n_@LN;return q/(np.linalg.norm(q,axis=1,keepdims=True)+1e-12)
    from mathutils.kdtree import KDTree
    kd=KDTree(len(bw));[kd.insert(v,i) for i,v in enumerate(bw)];kd.balance();hb_=jn.index('Head')
    # the rounded body, one step finer than the figure itself, a point per corner of the paint
    ut=np.round(U,5);key=np.c_[tv.ravel(),(ut[tl.ravel()]*1e5).astype(int)];_,fi,iv=np.unique(key,axis=0,return_index=True,return_inverse=True);vi=tv.ravel()[fi];BP=V[vi];BU=U[tl.ravel()[fi]];VN=np.zeros_like(V);np.add.at(VN,tv.ravel(),np.repeat(np.cross(B-A,C-A),3,0));VN/=np.linalg.norm(VN,axis=1,keepdims=True)+1e-12;BN=VN[vi]
    J=np.zeros((len(V),4),int);Wt=np.zeros((len(V),4))
    for i,v in enumerate(V):
        ac={}
        for _,k_,d_ in kd.find_n(v,4):
            f_=1/(d_+.002)
            for j_,w_ in zip(OJ[k_],OW[k_]):
                if w_>0:ac[j_]=ac.get(j_,0)+w_*f_
        T4=sorted(ac.items(),key=lambda q:-q[1])[:4];s_=sum(w_ for _,w_ in T4)
        for q,(j_,w_) in enumerate(T4):J[i,q]=j_;Wt[i,q]=w_/s_
    parts=[('body',BP,BN,BU,None,J[vi],Wt[vi],iv.reshape(-1,3))]
    # hair: flat ribbons that lie along the skin, dark at the root, warmer at the tip
    N,K=P.shape[:2];tg=np.gradient(P,axis=1);sd_=np.cross(tg,n[:,None,:]);sd_/=np.linalg.norm(sd_,axis=2,keepdims=True)+1e-9;wd_=np.array([1.,.95,.8,.5,.06])*.00115*R.uniform(.7,1.25,(N,1));L2=np.stack([P-sd_*wd_[...,None],P+sd_*wd_[...,None]],2).reshape(-1,3)
    HNm=np.repeat((n[:,None,:]*.8+np.array([0,-.15,.3])+R.normal(size=(N,1,3))*.18)*np.ones((1,K,1)),2,1).reshape(-1,3);HNm/=np.linalg.norm(HNm,axis=1,keepdims=True)
    tn=R.uniform(.65,1.5,(N,1,1));HC=(np.array([.0125,.0072,.0052])*np.linspace(.6,1.7,K)[None,:,None]*tn);HC=np.repeat(HC,2,1).reshape(-1,3)
    b_=np.arange(N)[:,None]*K*2+np.arange(K-1)[None]*2;b_=b_.reshape(-1);HF=np.concatenate([np.c_[b_,b_+1,b_+2],np.c_[b_+1,b_+3,b_+2]])
    one=lambda n_:(np.tile([hb_,0,0,0],(n_,1)),np.tile([1.,0,0,0],(n_,1)))
    parts.append(('hair',L2,HNm,None,HC,*one(len(L2)),HF))
    # eyes, lids, lashes
    EP,EN,EU,EF,LP,LN_,LF,SP,SF=[],[],[],[],[],[],[],[],[];ne=nl_=ns=0
    for ex,ez,er in EY:
        hit=bv.ray_cast(Vector((ex,-2,ez)),Vector((0,1,0)))[0].y;er*=1.10;c0=np.array([ex,hit+er*.66,ez]);a1,b1=np.meshgrid(np.linspace(0,1.65,22),np.linspace(0,2*math.pi,40),indexing='ij');d=np.stack([np.sin(a1)*np.cos(b1),-np.cos(a1),np.sin(a1)*np.sin(b1)],-1).reshape(-1,3);EP.append(c0+d*er);EN.append(d);EU.append(np.c_[d[:,0]*.5*er/.047+.5,d[:,2]*.5*er/.047+.5]);q=np.array([[i*40+j,i*40+(j+1)%40,(i+1)*40+(j+1)%40,(i+1)*40+j] for i in range(21) for j in range(39)]);q=np.concatenate([q[:,[0,2,1]],q[:,[0,3,2]]]);EF.append(q+ne);ne+=len(d)
        for up in(1,-1):
            VV_=[];ed=[]
            for th_ in np.linspace(-1.42,1.42,29):
                op=(EYE['up'] if up>0 else EYE['lo'])*math.cos(th_*1.12)**.8 if abs(th_*1.12)<1.57 else 0
                for j in range(8):
                    ph=op+(1.42-op)*max(0,j-1)/6;rd=er*(1.012 if j==0 else 1.05+EYE['bag']*math.sin(min(1,(j-1)/2.4)*1.57)-.10*max(0,(j-4)/3));VV_.append(c0+rd*np.array([math.sin(th_)*math.cos(ph),-math.cos(th_)*math.cos(ph),up*math.sin(ph)]))
                ed.append((c0+er*1.07*np.array([math.sin(th_)*math.cos(op),-math.cos(th_)*math.cos(op),up*math.sin(op)]),th_))
            VV_=np.array(VV_).reshape(29,8,3);nm=np.cross(np.gradient(VV_,axis=0),np.gradient(VV_,axis=1));nm/=np.linalg.norm(nm,axis=2,keepdims=True)+1e-9;s_=np.sign((nm*(VV_-c0)).sum(-1,keepdims=True));nm*=np.where(s_==0,1,s_);LP.append(VV_.reshape(-1,3));LN_.append(nm.reshape(-1,3));q=np.array([[i*8+j,i*8+j+1,(i+1)*8+j+1,(i+1)*8+j] for i in range(28) for j in range(7)]);q=np.concatenate([q[:,[0,1,2]],q[:,[0,2,3]]]);z_=VV_.reshape(-1,3)[q];g_=np.cross(z_[:,1]-z_[:,0],z_[:,2]-z_[:,0]);w_=(g_*nm.reshape(-1,3)[q[:,0]]).sum(1)<0;q[w_]=q[w_][:,[0,2,1]];LF.append(q+nl_);nl_+=232
            for i in range(60 if up>0 else 24):
                z0=R.uniform(1,27);i0=int(z0);u=z0-i0;p0=ed[i0][0]*(1-u)+ed[i0+1][0]*u;th_=ed[i0][1];l=(.013 if up>0 else .005)*R.uniform(.7,1.1);d=np.array([math.sin(th_)*.9+R.normal()*.08,-1.,up*.1]);C5=[p0+d*l*t_+np.array([0,0,up*l*.75*t_**2]) for t_ in(0,.4,.75,1)]
                for t_,q in enumerate(C5):w_=.0009*(1-t_*.3);SP+=[q-[w_,0,0],q+[w_,0,0]]
                for t_ in range(3):z=ns+t_*2;SF+=[[z,z+1,z+2],[z+1,z+3,z+2]]
                ns+=8
    EP,EN,EU,EF,LP,LN_,LF,SP=[np.concatenate(q) for q in(EP,EN,EU,EF,LP,LN_,LF)]+[np.array(SP)];parts.append(('eye',EP,EN,EU,None,*one(len(EP)),EF))
    sm=c[skin].mean(0);parts.append(('lid',LP,LN_,None,np.tile(np.array([.45,.155,.072]),(len(LP),1)),*one(len(LP)),LF));parts.append(('lash',SP,np.tile([0,-1.,0],(len(SP),1)),None,np.tile([.012,.008,.007],(len(SP),1)),*one(len(SP)),np.array(SF)))
    lo=O.min(0);hi=O.max(0);out=b'';H_=[];rng=(hi-lo).max()
    def put(A_):
        global out
        r_=[len(out),A_.size];out+=A_.tobytes();out+=b'\0'*(-len(out)%4);return r_
    for nm_,p_,n_,u_,c_,j_,w_,f_ in parts:
        q=toO(p_);h_=dict(n=nm_,p=put(np.clip((q-lo)/rng*50000+5000,0,65535).astype('<u2')),N=put(np.c_[toN(n_)*127,np.zeros(len(n_))].astype('i1')),j=put(j_.astype('u1')),w=put(np.round(w_*255).astype('u1')),i=put(f_.astype('<u4').ravel()),u=u_ is not None and put(u_.astype('<f4')),c=c_ is not None and put(np.clip(np.c_[c_,np.ones(len(c_))]*255*4,0,255).astype('u1')));H_.append(h_);print(nm_,len(p_),'points',len(f_),'triangles')
    os.makedirs('m/hi',exist_ok=True);h_=json.dumps(dict(lo=lo.tolist(),hi=hi.tolist(),rng=rng,joints=jn,parts=H_,m=float(1/np.linalg.norm(AF[0])),up=toN(np.array([[0,0,1.]]))[0].tolist())).encode();h_+=b' '*(-len(h_)%4);open('m/hi/'+FN+'.bin','wb').write(struct.pack('<I',len(h_))+h_+out)
    im2=np.ones((512,512,4),'f');yy,xx=np.mgrid[-1:1:512j,-1:1:512j];rr=np.hypot(xx,yy);an=np.arctan2(yy,xx);fb=nd.gaussian_filter1d(R.random(1440),1.2,mode='wrap');fb=(fb-fb.min())/np.ptp(fb);q=fb[((an+math.pi)/(2*math.pi)*1439).astype(int)]
    ir=np.array(EYE['a'])*(.45+1.5*q)[...,None]*(np.clip((IS-rr)*3.2+.35,.3,1.25))[...,None];ir+=np.array(EYE['b'])*(np.exp(-((rr-IS*.56)/.05)**2)*q)[...,None];ir*=(1.25-.6*yy)[...,None];sc=np.array([.80,.74,.69])-np.clip(rr-IS,0,1)[...,None]*np.array([.10,.32,.32]);q2=1/(1+np.exp((rr-IS+.02)*45));A2=sc*(1-q2[...,None])+ir*q2[...,None];A2*=(1/(1+np.exp((IS*.45-rr)*70)))[...,None];A2*=(1-.45*np.clip((yy-.35)*1.6,0,1))[...,None]
    gl_=np.exp(-(((xx+.30)/.15)**2+((yy-.36)/.17)**2)**3)+.35*np.exp(-(((xx-.26)/.09)**2+((yy+.34)/.08)**2));A2=A2*(1-np.clip(gl_,0,1)[...,None])+np.clip(gl_,0,1)[...,None]*.95
    from PIL import Image
    sv=lambda A_,f_,q:Image.fromarray((np.clip(A_,0,1)[::-1]*255).astype('u1')).save('m/hi/'+FN+f_,quality=q,method=6)
    sv(c,'.webp',90);sv(np.stack([f(skin|hair),f(robe),f(thr)],-1),'_m.webp',88);sv(np.clip(A2,0,1)**(1/2.2),'_e.webp',88)
    print(os.path.getsize('m/hi/'+FN+'.bin')//1000,'k')
