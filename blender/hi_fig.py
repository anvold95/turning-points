'''The close-up body of a named figure: rounder, with single hairs, real eyes and a map of what is skin, cloth and metal.
   node tools/hi_dec.mjs NAME   (the figure without compression, to /tmp/fig)
   python3.11 blender/hi_fig.py NAME [NAME ...] -> m/hi/NAME.bin + three pictures'''
import bpy,sys,math,json,struct,os,numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from mathutils.kdtree import KDTree
from scipy import ndimage as nd
from PIL import Image
# Every face its own. Places are read off a front picture 300 wide that shows half the figure's height round the head (tools: /tmp/fig/eyes.py).
# e: eyes x,y,r   hair/metal/smooth: places whose colour is hair, metal, or something without a weave (plastic, leather, felt)   curl, long: how the hair lies
# iris: how much of the eye; a,b: dark and light colour; up, lo: how far the lids stand open; bag: how full the skin round the eye is; tilt: brows drawn together
BR=dict(a=(.10,.04,.015),b=(.12,.055,.012));DB=dict(a=(.055,.022,.01),b=(.07,.03,.01));AM=dict(a=(.17,.075,.028),b=(.17,.085,.02));BL=dict(a=(.05,.11,.19),b=(.10,.15,.17));GR=dict(a=(.075,.10,.055),b=(.13,.09,.03));GY=dict(a=(.10,.125,.14),b=(.12,.12,.10))
F={
'c2_abubakr':dict(zone=[(60,240,90,222)],e=[(115,145,17),(185,138,16)],hair=[(120,205),(180,108),(95,180)],metal=[(135,235)],up=.62,lo=.68,bag=.12,**DB),
'c2_bai':dict(zone=[(30,270,0,225)],e=[(109,173,20),(184,173,20)],hair=[(150,70),(140,210),(100,135)],up=.62,lo=.62,bag=.07,**DB),
'c2_envoy':dict(zone=[(52,248,120,280)],e=[(112,93,17),(198,92,17)],hair=[(150,200),(110,170)],smooth=[(100,250)],up=.55,lo=.62,bag=.13,long=1.3,**BL),
'c2_hamann':dict(zone=[(20,280,0,224)],e=[(103,140,18),(184,137,18)],hair=[(150,40),(150,205),(100,105)],curl=1,up=.72,lo=.7,bag=.10,**BR),
'c2_ibnrushd':dict(zone=[(40,270,60,222)],e=[(109.4,142.5,17.6),(186,134.5,17.6)],hair=[(80,190),(150,75),(100,115)],metal=[],iris=.62,up=.60,lo=.66,bag=.125,long=1.1,special='ibn',**AM),
'c2_johann':dict(nomus=1,zone=[(10,290,0,212)],e=[(110,148,17),(180,134,16)],hair=[(130,40),(200,60),(110,115)],up=.78,lo=.74,**GR),
'c2_kant':dict(nomus=1,zone=[(20,280,100,216)],e=[(112,152,16),(183,152,16)],hair=[(50,150),(100,120),(250,150)],smooth=[(150,60)],up=.62,lo=.66,bag=.11,**BL),
'c2_lampe':dict(zone=[(10,290,40,250)],e=[(107,113,16),(185,110,16)],hair=[(130,190),(90,75),(40,110)],up=.58,lo=.62,bag=.14,long=1.2,**GY),
'c2_marie':dict(nomus=1,lash=1,zone=[(20,250,40,240)],e=[(108,171,22),(192,169,22)],hair=[(110,80),(40,150)],curl=.6,up=.80,lo=.74,bag=.07,**BR),
'c2_mengzi':dict(tone=(.74,.73,.70),zone=[(30,270,45,262),(105,180,0,60)],e=[(113,182,18),(184,180,18)],hair=[(130,70),(150,245),(60,130),(100,145),(150,213)],up=.50,lo=.58,bag=.14,long=1.4,**DB),
'c2_wen':dict(nomus=1,zone=[(20,280,0,212)],e=[(112,162,17),(180,150,16)],hair=[(120,60),(90,130)],up=.80,lo=.74,**DB),
'c2_yusuf':dict(nomus=1,zone=[(20,280,0,230)],e=[(112,140,17),(180,130,16)],hair=[(100,60),(100,105),(150,220)],up=.76,lo=.72,**AM),
'rg_courier':dict(nomus=1,zone=[(20,230,85,178)],e=[(110,190,24),(208,190,24)],hair=[(130,120),(100,150)],smooth=[(200,60),(150,20),(60,120)],up=.18,lo=.62,bag=.12,**GR),
'rg_euthyphro':dict(zone=[(20,235,0,192)],e=[(130,121,18),(194,112,16)],hair=[(120,30),(170,170),(115,100)],metal=[(198,225)],curl=1,up=.42,lo=.5,bag=.08,**DB),
'rg_galen':dict(zone=[(20,280,0,228)],e=[(108,124,19),(185,124,19)],hair=[(150,30),(150,210),(100,90)],metal=[(90,238)],up=.55,lo=.6,bag=.11,**GY),
'rg_gouges':dict(nomus=1,lash=1,zone=[(0,300,0,280)],e=[(106,184,20),(192,184,20)],hair=[(130,60),(60,100),(250,220)],up=.66,lo=.66,bag=.06,**AM),
'rg_guard':dict(zone=[(60,245,136,292)],e=[(118,179,15),(188,178,15)],hair=[(150,250),(110,150)],smooth=[(150,90),(130,60),(20,230)],up=.46,lo=.55,bag=.13,long=1.3,**GY),
'rg_journalist':dict(zone=[(20,280,0,124),(20,72,0,150),(232,280,0,150)],e=[(108,153,18),(186,153,18)],hair=[(150,60),(110,115)],curl=.8,up=.7,lo=.7,deep=.25,**BR),
'rg_lucius':dict(nomus=1,zone=[(60,240,95,178)],e=[(110,153,16),(181,153,15)],hair=[(130,120)],metal=[(150,50),(60,250),(220,120),(100,55),(205,70),(110,85),(190,90),(150,28)],up=.66,lo=.7,bag=.12,**BL),
'rg_marcus':dict(zone=[(20,280,0,228),(122,238,225,262)],e=[(111,134,15),(181,133,15)],hair=[(150,60),(150,215),(105,108),(90,40)],metal=[(92,250)],curl=.9,up=.50,lo=.6,bag=.16,long=1.2,**DB),
'rg_waiter':dict(zone=[(20,280,0,160),(105,190,172,198)],e=[(106,148,20),(190,147,20)],hair=[(150,40),(105,108),(130,186)],up=.6,lo=.64,bag=.09,**BR),
'rg_woman':dict(nomus=1,zone=[(55,240,15,190)],e=[(101,139,17),(190,139,17)],hair=[(150,45)],metal=[(57,185)],lash=1,up=.68,lo=.7,bag=.08,**BR),
}

# the people of the towns: their hair and skin are dyed in the game, so here they are only light and dark (dy=1)
def C_(hair,zone,**k):return dict(dict(hair=hair,zone=zone,n=12000,dy=1,**BR),**k)
W_=dict(nomus=1,lash=1,up=.78,lo=.72,bag=.06);M_=dict(nomus=1,up=.70,lo=.70,bag=.09)
F.update({
'cit_child':C_([(120,60),(100,95)],[(10,290,0,212)],nomus=1,up=.82,lo=.76,bag=.06),
'cit_cordoba_g':C_([(120,200),(180,105),(90,180)],[(60,250,80,222)],dy=0,up=.58,lo=.62,bag=.12,**DB),
'cit_cordoba_m':C_([(120,205),(180,105),(80,190)],[(50,250,60,222)],up=.64,lo=.66,bag=.10),
'cit_cordoba_w':C_([(140,40)],[(97,205,10,172)],**W_),
'cit_elder':C_([(130,190),(60,90),(90,65)],[(10,290,30,235)],up=.52,lo=.6,bag=.15,long=1.2,hdy=0),
'cit_jeru_g':C_([(215,80),(110,95)],[(40,270,68,165)],dy=0,nomus=1,up=.6,lo=.66,bag=.11),
'cit_jeru_m':C_([(100,30)],[(20,280,0,92),(20,60,0,130),(225,280,0,130)],deep=.25,**M_),
'cit_jeru_w':C_([(150,50),(60,160)],[(20,280,0,195)],**W_),
'cit_konig_g':C_([(110,117),(150,185),(65,230)],[(20,275,95,215),(20,100,205,280)],dy=0,sk=[(150,100),(90,190),(150,150)],up=.52,lo=.6,bag=.14,**BL),
'cit_konig_m':C_([(50,140),(105,118)],[(15,285,95,190)],nomus=1,up=.62,lo=.66,bag=.11,**BL),
'cit_konig_w':C_([(120,50),(70,165)],[(50,225,30,195)],**dict(W_,**BL)),
'cit_liang_g':C_([(150,60),(100,125),(150,195)],[(30,270,0,215)],dy=0,up=.55,lo=.58,bag=.09,**DB),
'cit_liang_m':C_([(150,60),(150,245),(100,145)],[(30,270,40,262)],up=.58,lo=.6,bag=.08,**DB),
'cit_liang_w':C_([(100,60),(80,170)],[(20,262,0,200)],**dict(W_,**DB)),
'cit_man':C_([(150,50),(150,205),(100,100)],[(20,280,0,228)],curl=1,up=.68,lo=.68,bag=.10),
'cit_p1791_g':C_([(65,190),(100,125)],[(40,270,110,245)],dy=0,nomus=1,up=.62,lo=.66,bag=.10),
'cit_p1791_m':C_([(150,115),(50,170),(100,135)],[(20,280,100,242)],curl=.5,**M_),
'cit_p1791_w':C_([(110,80),(40,150)],[(20,255,40,235)],curl=.5,**W_),
'cit_p1943_g':C_([(40,120),(105,105),(150,185)],[(20,280,92,200)],dy=0,up=.58,lo=.64,bag=.11),
'cit_p1943_m':C_([(50,130),(100,105)],[(30,270,88,150)],**M_),
'cit_p1943_w':C_([(200,70),(60,200)],[(10,275,30,235)],curl=.3,**W_),
'cit_rome_m':C_([(120,40),(105,92)],[(20,280,0,165)],**M_),
'cit_rome_w':C_([(130,50),(80,180)],[(20,270,0,195)],**W_),
'cit_today_g':C_([(50,130),(110,130),(50,210)],[(20,280,110,235)],dy=0,smooth=[(200,40)],**dict(W_,bag=.09)),
'cit_today_m':C_([(150,50),(100,118)],[(20,280,0,165)],**dict(M_,**DB)),
'cit_today_w':C_([(60,150),(150,30),(100,105)],[(0,300,0,262)],curl=.8,**W_),
'cit_woman':C_([(150,50),(70,180),(105,110)],[(20,270,0,205)],curl=.3,**W_)})
BOX={}
for f_ in('c2_abubakr','cit'):BOX.update(json.load(open('/tmp/fig/eyes_%s.json'%f_)))
for k_,v_ in F.items():
    if 'e' not in v_:b_=BOX[k_];v_['e']=[((x-b_['x0'])/b_['S']*300,300-(z-b_['z0'])/b_['S']*300,min(20.5,r/b_['S']*300*1.04)) for x,z,r in b_['eyes']]
R=np.random.default_rng(2);lin=lambda c:np.where(c<=.04045,c/12.92,((np.maximum(c,0)+.055)/1.055)**2.4)
def run(FN):
    cfg=dict(iris=.63,up=.74,lo=.72,bag=.085,curl=0,long=1.,metal=[],smooth=[],deep=0.,special=None,lash=0,tone=None,nomus=0,n=26000,dy=0);cfg.update(F[FN]);EYE=cfg;IS=cfg['iris'];HN=cfg['n']
    bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath='/tmp/fig/'+FN+'.glb')
    for a in bpy.data.objects:
        if a.type=='ARMATURE':a.data.pose_position='REST'
    o=[q for q in bpy.data.objects if q.type=='MESH' and len(q.data.vertices)>200][0];bpy.context.view_layer.update()
    dg=bpy.context.evaluated_depsgraph_get();me=o.evaluated_get(dg).to_mesh();BW0=np.empty(len(me.vertices)*3,'f');me.vertices.foreach_get('co',BW0);W=np.array(o.matrix_world);BW0=BW0.reshape(-1,3)@W[:3,:3].T+W[:3,3]
    # all its pictures side by side in one
    TS=1024;TX=[]
    for m in o.data.materials:
        im=next((q.image for q in m.node_tree.nodes if q.type=='TEX_IMAGE' and q.image),None)
        if im is None:TX.append(np.ones((TS,TS,3),'f')*np.array(m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value[:3])**(1/2.2));continue
        w,h=im.size;p=np.empty(w*h*4,'f');im.pixels.foreach_get(p);p=p.reshape(h,w,4)[...,:3]
        TX.append(p if (h,w)==(TS,TS) else np.asarray(Image.fromarray((p*255).astype('u1')).resize((TS,TS)),'f')/255)
    nT=len(TX);px=np.concatenate(TX,1);
    b=BOX[FN];S_=b['S'];pt=lambda x,y:(b['x0']+x/300*S_,b['z0']+(300-y)/300*S_);EY=[(*pt(x,y),r/300*S_) for x,y,r in cfg['e']];H=b['H'];HZ=b['z0'];k0=H/1.4
    # the paint at a place of the front picture
    def tris(me):
        me.calc_loop_triangles();n=len(me.loop_triangles);V=np.empty(len(me.vertices)*3,'f');me.vertices.foreach_get('co',V);V=V.reshape(-1,3)@W[:3,:3].T+W[:3,3];tv=np.empty(n*3,int);me.loop_triangles.foreach_get('vertices',tv);tl=np.empty(n*3,int);me.loop_triangles.foreach_get('loops',tl);mi=np.empty(n,int);me.loop_triangles.foreach_get('material_index',mi);U=np.zeros(len(me.loops)*2,'f')
        if me.uv_layers:me.uv_layers[0].data.foreach_get('uv',U)
        U=U.reshape(-1,2)[tl].reshape(-1,3,2);U-=np.floor(U.mean(1,keepdims=True));U=np.clip(U,0,1);U[...,0]=(U[...,0]*.998+.001+mi[:,None])/nT;return V,tv.reshape(-1,3),U
    V,tv,U=tris(me);b0=BVHTree.FromPolygons(V.tolist(),tv.tolist());hh,ww=px.shape[:2]
    def at(x,y):
        X,Z=pt(x,y);q=b0.ray_cast(Vector((X,V[:,1].min()-1,Z)),Vector((0,1,0)))
        if q[2] is None:return None
        t=q[2];M=np.stack([V[tv[t][1]]-V[tv[t][0]],V[tv[t][2]]-V[tv[t][0]]],1);w=np.linalg.lstsq(M,np.array(q[0])-V[tv[t][0]],rcond=None)[0];u=U[t][0]*(1-w.sum())+U[t][1]*w[0]+U[t][2]*w[1];j,i=int(u[1]*(hh-1)),int(u[0]*(ww-1));return np.median(px[max(0,j-3):j+4,max(0,i-3):i+4].reshape(-1,3),0)
    med=np.stack([nd.median_filter(px[...,i],5) for i in range(3)],-1).astype('f');lum=med.mean(-1);mx,mn=med.max(-1),med.min(-1);sat=(mx-mn)/(mx+1e-3)
    def like(P_,tol):
        m=np.zeros((hh,ww),bool)
        for x,y in P_:
            c_=at(x,y)
            if c_ is None:print('  nothing at',x,y);continue
            l_=c_.mean();ch=med/(lum[...,None]+.12)-c_/(l_+.12);m|=(np.linalg.norm(ch,axis=2)<tol*1.9)&(lum<l_*1.55+.10)&(lum>l_*.45-.06)
        return m
    (x1,y1,r1),(x2,y2,r2)=cfg['e'];sr=[at(*q) for q in cfg['sk']] if cfg.get('sk') else [q for q in(at((x1+x2)/2,(y1+y2)/2+r1*.9),at(x1,y1+r1*2.0),at(x2,y2+r2*2.0)) if q is not None];sc_=np.median(sr,0)
    ch=np.linalg.norm(med/(lum[...,None]+.1)-sc_/(sc_.mean()+.1),axis=2);skin=(ch<.42)&(lum>sc_.mean()*.5)&(med[...,0]>med[...,2]*1.15);skin=nd.binary_closing(skin,iterations=3)
    hair=like(cfg['hair'],.13)&~(skin&(ch<.25)&(lum>sc_.mean()*.62));hair=nd.binary_closing(hair,iterations=5);hair=nd.binary_opening(hair,iterations=1);metal=like(cfg['metal'],.12)&~hair&~skin;smooth=like(cfg['smooth'],.12)&~hair&~skin&~metal;skin&=~hair
    c=med.copy()
    if cfg['special']=='ibn':
        r,g,b_=[px[...,i] for i in range(3)];robe=nd.binary_closing((b_>r+.06)&(b_>g*1.05)|((g>r+.05)&(px.mean(-1)<.45)),iterations=8);thr=robe&(px.mean(-1)>.33);dark=nd.binary_closing((px.max(-1)<.27)&(r>=b_-.02),iterations=9);hair=nd.binary_opening(dark,iterations=2);skin&=~hair&~robe;metal=thr;smooth[:]=0;c[robe&~thr]=c[robe&~thr]*.5+np.array([.075,.11,.27])*.5;c[thr]=px[thr]*np.array([1.05,.92,.62]);c[hair]=(.16,.085,.06)
    sk=c[skin];g0=sk.mean(-1,keepdims=True);c[skin]=sk if cfg['dy'] else np.clip((g0+(sk-g0)*.74)*np.array([.93,.88,.86]),0,1)
    # the drawn eyes go: real ones come in their place
    if not cfg.get('keep'):
        t_=V[tv];cen=t_.mean(1);nn_=np.cross(t_[:,1]-t_[:,0],t_[:,2]-t_[:,0]);wt=np.linalg.norm(nn_,axis=1);ok=(cen[:,1]<np.median(V[:,1]))&(np.min([np.hypot(cen[:,0]-ex,cen[:,2]-ez)/er for ex,ez,er in EY],0)<2.6)
        i=R.choice(np.where(ok)[0],500000,p=wt[ok]/wt[ok].sum());q=R.random((len(i),2));q[q.sum(1)>1]=1-q[q.sum(1)>1];w=np.c_[1-q.sum(1),q];p=(t_[i]*w[:,:,None]).sum(1);uv=(U[i]*w[:,:,None]).sum(1);pm=np.zeros((hh,ww),bool);y,x=(uv[:,1]*(hh-1)).astype(int),(uv[:,0]*(ww-1)).astype(int)
        for ex,ez,er in EY:
            d_=np.hypot(p[:,0]-ex,p[:,2]-ez)/er;f_=np.array([b0.ray_cast(Vector((v_[0],V[:,1].min()-1,v_[2])),Vector((0,1,0)))[0].y for v_ in p[:1]]);k=(d_<1.22);pm[y[k],x[k]]=1
        pm=nd.binary_dilation(nd.binary_closing(pm,iterations=2),iterations=2);sc2=np.array(sc_)*1.;sg=nd.gaussian_filter(pm.astype('f'),1.5)[...,None];c=c*(1-sg)+(sc2 if cfg['dy'] else ((sc2.mean()+(sc2-sc2.mean())*.74)*np.array([.90,.84,.82])))*sg;skin|=pm;hair&=~pm;metal&=~pm;smooth&=~pm
    # one skin, rounded
    bpy.context.view_layer.objects.active=o;o.select_set(True);bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.remove_doubles(threshold=.004*(1 if W[0,0]<.5 and abs(np.linalg.norm(W[:3,0])-.01)<.005 else .01));bpy.ops.object.mode_set(mode='OBJECT')
    if 'custom_normal' in o.data.attributes:o.data.attributes.remove(o.data.attributes['custom_normal'])
    o.data.polygons.foreach_set('use_smooth',[True]*len(o.data.polygons));M=o.modifiers.new('s','SUBSURF');M.levels=M.render_levels=1
    c0_=c;DC=o.modifiers.new('d','DECIMATE');DC.ratio=.36
    for LO in ((0,1) if os.environ.get("LOW") else (0,)):
        HN=cfg['n'] if not LO else 3800;DC.show_viewport=DC.show_render=bool(LO)
        bpy.context.view_layer.update();dg=bpy.context.evaluated_depsgraph_get();me=o.evaluated_get(dg).to_mesh();V,tv,U=tris(me)
        bv=BVHTree.FromPolygons(V.tolist(),tv.tolist());A,B,C=V[tv[:,0]],V[tv[:,1]],V[tv[:,2]];NN=np.cross(B-A,C-A);ar=np.linalg.norm(NN,axis=1);NN/=ar[:,None]+1e-12
        VN=np.zeros_like(V);np.add.at(VN,tv.ravel(),np.repeat(np.cross(B-A,C-A),3,0));VN/=np.linalg.norm(VN,axis=1,keepdims=True)+1e-12
        # ---------- hair by hair ----------
        head=(V[tv][:,:,2].mean(1)>HZ+S_*.02);pr_=ar*head;i=R.choice(len(tv),420000,p=pr_/pr_.sum());q=R.random((len(i),2));q[q.sum(1)>1]=1-q[q.sum(1)>1];w=np.c_[1-q.sum(1),q];p=A[i]*w[:,:1]+B[i]*w[:,1:2]+C[i]*w[:,2:];n=(VN[tv[i]]*w[:,:,None]).sum(1);n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-9;uv=(U[i]*w[:,:,None]).sum(1);y,x=(uv[:,1]*(hh-1)).astype(int),(uv[:,0]*(ww-1)).astype(int)
        hs=nd.binary_erosion(hair,iterations=3);qz=np.min([np.where(abs(p[:,0]-ex)<er*1.9,abs((p[:,2]-ez)/er-1.9),9) for ex,ez,er in EY],0);k=hs[y,x]|(nd.binary_erosion(hair)[y,x]&(qz<1.0));ez0=(EY[0][1]+EY[1][1])/2;er0=(EY[0][2]+EY[1][2])/2;cx=(EY[0][0]+EY[1][0])/2;fy=min(b0.ray_cast(Vector((ex,-9,ez)),Vector((0,1,0)))[0].y for ex,ez,_ in EY)-S_*.03
        for ex,ez,er in EY:k&=~((np.hypot(p[:,0]-ex,p[:,2]-ez)<er*1.4)&(p[:,1]<np.median(V[:,1])))
        qx,qy=(p[:,0]-b['x0'])/S_*300,300-(p[:,2]-b['z0'])/S_*300;zo=np.zeros(len(p),bool)
        for u0,u1,v0_,v1_ in cfg['zone']:zo|=(qx>u0)&(qx<u1)&(qy>v0_)&(qy<v1_)
        k&=zo
        if cfg['nomus']:k&=~((p[:,1]<np.median(V[:,1]))&(abs(p[:,0]-cx)<er0*2.0)&((p[:,2]-ez0)/er0<-1.3)&((p[:,2]-ez0)/er0>-3.6))
        p,n,y,x=p[k],n[k],y[k],x[k];Z=(p[:,2]-ez0)/er0;dx=np.min([abs(p[:,0]-e_[0]) for e_ in EY],0)/er0;brow=(n[:,1]<-.1)&(Z>1.0)&(Z<2.9)&(dx<1.6)&(p[:,1]<fy+S_*.16)&(qz[k]<1.0);hc=lin(c0_[y,x]) if cfg['tone'] is None else np.tile(lin(np.array(cfg['tone'])),(len(y),1));bi=R.permutation(np.where(brow)[0]);hi_=R.permutation(np.where(~brow)[0])[:HN]
        if len(bi):bi=bi[np.arange(1300 if LO else 3400)%len(bi)]
        if not LO:
            bm=np.zeros((hh,ww),bool);bm[y[brow],x[brow]]=1;bm=nd.binary_dilation(nd.binary_closing(bm,iterations=3),iterations=2);bg_=nd.gaussian_filter(bm.astype('f'),2.)[...,None]*.62;sc3=np.array(sc_)*(1. if cfg['dy'] else np.array([.9,.84,.82]));c=c*(1-bg_)+sc3*bg_;hm_=hair&~bm
        sel=np.concatenate([bi,hi_]);nb=len(bi);p,n,hc=p[sel]+(np.r_[R.normal(size=(nb,3))*.0014*k0*np.array([1,0,1]),np.zeros((len(hi_),3))]),n[sel],hc[sel];N=len(p);print(FN,'hairs',N,'of',len(k),'skin %.2f metal %.2f smooth %.2f'%(skin.mean(),metal.mean(),smooth.mean()))
        X=p[:,0]-cx;Z=(p[:,2]-ez0)/er0;sd=np.sign(X);front=n[:,1]<-.1;dx=np.min([abs(p[:,0]-e_[0]) for e_ in EY],0)/er0
        brow=np.arange(N)<nb
        D=np.tile([0,-.12,-1.],(N,1));D[:,0]=X/S_*1.6;top=Z>2.2;D[top&~brow]+=np.c_[X/S_*2.5,-.55*np.where(front,1,-1),0*X][top&~brow]
        D[brow]=np.c_[sd,0*sd,.25-np.clip(dx-.2,0,2)*.35][brow];mus=front&(Z<-1.6)&(Z>-3.0)&(abs(X)<er0*1.9);D[mus]=np.c_[sd*1.2,0*sd-.1,-.35-abs(X)/er0*.35][mus]
        Ln=np.where(brow,.0135,np.where(mus,.019,np.where(Z<-1.2,.036,.034)))*cfg['long']*k0*R.uniform(.6,1.15,N);sp=p/k0;cl=np.stack([np.sin(sp@np.array([95,70,60.])),np.sin(sp@np.array([60,95,80.])+2),0*X],1)*.16
        D=D-n*(D*n).sum(1,keepdims=True)*.92;D/=np.linalg.norm(D,axis=1,keepdims=True)+1e-9;D+=n*np.where(brow,.07,np.where(mus,.10,.15))[:,None]+cl*(~brow)[:,None]*.8+R.normal(size=(N,3))*np.where(brow,.05,.055)[:,None];K=4;P=np.empty((N,K,3));P[:,0]=p-n*.001*k0;cu=R.normal(size=(N,3))*.13;cz=cfg['curl']*(~brow)*(~mus);ph0=(sp@np.array([55.,40,70]))+R.normal(size=N)*.35;t1=np.cross(n,D);t1/=np.linalg.norm(t1,axis=1,keepdims=True)+1e-9
        for j in range(1,K):
            a_=ph0+j*1.9;P[:,j]=P[:,j-1]+(D+np.array([0,0,-.10])*j*(~brow)[:,None]+cu*np.sin(j*1.1)+cz[:,None]*(t1*np.sin(a_)[:,None]*1.1+n*np.cos(a_)[:,None]*.45))*(Ln/(K-1))[:,None]
        # ---------- out of Blender: everything in the space of the figure's own points, hung on its own bones ----------
        g=open('/tmp/fig/'+FN+'.glb','rb').read();jl=struct.unpack('<I',g[12:16])[0];G=json.loads(g[20:20+jl]);bn=g[28+jl:]
        def acc(i):
            c_=G['accessors'][i];v=G['bufferViews'][c_['bufferView']];ty={5126:'<f4',5123:'<u2',5121:'u1',5122:'<i2'}[c_['componentType']];k={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[c_['type']];o_=v.get('byteOffset',0)+c_.get('byteOffset',0);st_=v.get('byteStride',0);d=np.dtype(ty).itemsize*k
            if st_ and st_!=d:return np.stack([np.frombuffer(bn,ty,k,o_+q*st_) for q in range(c_['count'])])
            return np.frombuffer(bn,ty,c_['count']*k,o_).reshape(-1,k)
        ni=next(i for i,q in enumerate(G['nodes']) if 'skin' in q);prs=[q['attributes'] for q in G['meshes'][G['nodes'][ni]['mesh']]['primitives']];us=[];[us.append(q) for q in prs if q['POSITION'] not in [z['POSITION'] for z in us]];O,OW,OJ=[np.concatenate([acc(q[z]) for q in us]) for z in('POSITION','WEIGHTS_0','JOINTS_0')];O=O.astype(float);OW=OW.astype(float);OJ=OJ.astype(int);jn=[G['nodes'][q]['name'] for q in G['skins'][G['nodes'][ni]['skin']]['joints']]
        if OW.max()>1.5:OW/=OW.max()
        bw=BW0;assert len(bw)==len(O),(FN,len(bw),len(O));X4=np.c_[bw,np.ones(len(bw))];AF,rs,_,_=np.linalg.lstsq(X4,O,rcond=None);er_=abs(X4@AF-O).max()/np.ptp(O);assert er_<.004
        toO=lambda p:np.c_[p,np.ones(len(p))]@AF;LN=np.linalg.inv(AF[:3]).T
        def toN(n_):q=n_@LN;return q/(np.linalg.norm(q,axis=1,keepdims=True)+1e-12)
        from mathutils.kdtree import KDTree
        kd=KDTree(len(bw));[kd.insert(v,i) for i,v in enumerate(bw)];kd.balance();hb_=jn.index('Head')
        # the rounded body, one step finer than the figure itself, a point per corner of the paint
        key=np.c_[tv.ravel(),(U.reshape(-1,2)*1e5).astype(int)];_,fi,iv=np.unique(key,axis=0,return_index=True,return_inverse=True);vi=tv.ravel()[fi];BP=V[vi];BU=U.reshape(-1,2)[fi];BN=VN[vi]
        J=np.zeros((len(V),4),int);Wt=np.zeros((len(V),4))
        for i,v in enumerate(V):
            ac={}
            for _,k_,d_ in kd.find_n(v,4):
                f_=1/(d_+.002*k0)
                for j_,w_ in zip(OJ[k_],OW[k_]):
                    if w_>0:ac[j_]=ac.get(j_,0)+w_*f_
            T4=sorted(ac.items(),key=lambda q:-q[1])[:4];s_=sum(w_ for _,w_ in T4)
            for q,(j_,w_) in enumerate(T4):J[i,q]=j_;Wt[i,q]=w_/s_
        q=R.normal(size=(56,3));q/=np.linalg.norm(q,axis=1,keepdims=True);ao=np.zeros(len(V));tp=np.vstack([V[VN[:,2]<9]]);md=.16*k0
        for i,(v_,m_) in enumerate(zip(V,VN)):
            d_=q+m_*1.02;d_/=np.linalg.norm(d_,axis=1,keepdims=True)+1e-9;g_=Vector(v_+m_*.0016*k0);a_=0.
            for w_ in d_[:34]:
                h_=bv.ray_cast(g_,Vector(w_),md)
                a_+=1. if h_[3] is None else (h_[3]/md)**1.5*.8
            ao[i]=a_/34
        ed_=tv[:,[0,1,1,2,2,0]].reshape(-1,2);sm_=ao.copy();ct=np.ones(len(V))
        np.add.at(sm_,ed_[:,0],ao[ed_[:,1]]);np.add.at(ct,ed_[:,0],1);ao=sm_/ct;BC=np.repeat(ao[vi][:,None],3,1)**2
        parts=[('body',BP,BN,BU,BC,J[vi],Wt[vi],iv.reshape(-1,3))]
        # hair: flat ribbons that lie along the skin, dark at the root, warmer at the tip
        N,K=P.shape[:2];tg=np.gradient(P,axis=1);sd_=np.cross(tg,n[:,None,:]);sd_/=np.linalg.norm(sd_,axis=2,keepdims=True)+1e-9;wd_=np.array([1.,.95,.7,.05])*np.where(brow,.62,1.)[:,None]*(.0020 if LO else .00062 if HN>13000 else .00090)*k0*R.uniform(.7,1.25,(N,1));L2=np.stack([P-sd_*wd_[...,None],P+sd_*wd_[...,None]],2).reshape(-1,3)
        HNm=np.repeat((n[:,None,:]+np.array([0,-.05,.1])+R.normal(size=(N,1,3))*.07)*np.ones((1,K,1)),2,1).reshape(-1,3);HNm/=np.linalg.norm(HNm,axis=1,keepdims=True)
        tn=R.uniform(.78,1.25,(N,1,1));
        if cfg['dy'] and cfg.get('hdy',1):g_=hc.mean(1);hc=np.where(brow[:,None],hc*.9,np.repeat((np.clip(g_/(np.median(g_[~brow])+1e-4 if (~brow).any() else 1),.55,1.5)*.30)[:,None],3,1))
        HC=(hc[:,None,:]*np.linspace(.42,1.25,K)[None,:,None]*tn);HC=np.repeat(HC,2,1).reshape(-1,3)
        one=lambda n_:(np.tile([hb_,0,0,0],(n_,1)),np.tile([1.,0,0,0],(n_,1)))
        nv_=nb*K*2;t_=lambda q:np.concatenate([np.c_[q,q+1,q+2],np.c_[q+1,q+3,q+2]]);parts.append(('hair',L2[nv_:],HNm[nv_:],None,HC[nv_:],*one(len(L2)-nv_),None));nb and parts.append(('brow',L2[:nv_],HNm[:nv_],None,HC[:nv_],*one(nv_),None))
        # eyes, lids, lashes
        LS=[];EP,EN,EU,EF,LP,LN_,LF,SP,SF=[],[],[],[],[],[],[],[],[];ne=nl_=ns=0
        for ex,ez,er in EY:
            hit=bv.ray_cast(Vector((ex,-2,ez)),Vector((0,1,0)))[0].y;er*=1.10;c0=np.array([ex,hit+er*(.66+cfg['deep']),ez]);a1,b1=np.meshgrid(np.linspace(0,1.65,22),np.linspace(0,2*math.pi,40),indexing='ij');d=np.stack([np.sin(a1)*np.cos(b1),-np.cos(a1),np.sin(a1)*np.sin(b1)],-1).reshape(-1,3);EP.append(c0+d*er);EN.append(d);EU.append(np.c_[d[:,0]*.5*er/(er/1.0)+.5,d[:,2]*.5*er/(er/1.0)+.5]);q=np.array([[i*40+j,i*40+(j+1)%40,(i+1)*40+(j+1)%40,(i+1)*40+j] for i in range(21) for j in range(39)]);q=np.concatenate([q[:,[0,2,1]],q[:,[0,3,2]]]);EF.append(q+ne);ne+=len(d)
            for up in(1,-1):
                VV_=[];ed=[]
                for th_ in np.linspace(-1.42,1.42,29):
                    op=(EYE['up'] if up>0 else EYE['lo'])*math.cos(th_*1.12)**.8 if abs(th_*1.12)<1.57 else 0
                    for j in range(8):
                        ph=op+(1.42-op)*max(0,j-1)/6;rd=er*(1.012 if j==0 else 1.05+EYE['bag']*math.sin(min(1,(j-1)/2.4)*1.57)-.10*max(0,(j-4)/3));VV_.append(c0+rd*np.array([math.sin(th_)*math.cos(ph),-math.cos(th_)*math.cos(ph),up*math.sin(ph)]))
                    for j in range(3,8):
                        q=VV_[len(VV_)-8+j];h2=bv.ray_cast(Vector((q[0],-9,q[2])),Vector((0,1,0)))[0]
                        if h2 is not None:t_=min(1,(j-2)/4.);t_=t_*t_*(3-2*t_);q[1]+=(min(h2.y+.0012*k0,c0[1]+er*.3)-q[1])*t_
                    ed.append((c0+er*1.07*np.array([math.sin(th_)*math.cos(op),-math.cos(th_)*math.cos(op),up*math.sin(op)]),th_))
                VV_=np.array(VV_).reshape(29,8,3);nm=np.cross(np.gradient(VV_,axis=0),np.gradient(VV_,axis=1));nm/=np.linalg.norm(nm,axis=2,keepdims=True)+1e-9;s_=np.sign((nm*(VV_-c0)).sum(-1,keepdims=True));nm*=np.where(s_==0,1,s_);LP.append(VV_.reshape(-1,3));LS.append(np.tile(np.array([.35,.62,.9,1.,.97,.93,.96,1.]),29));LN_.append(nm.reshape(-1,3));q=np.array([[i*8+j,i*8+j+1,(i+1)*8+j+1,(i+1)*8+j] for i in range(28) for j in range(7)]);q=np.concatenate([q[:,[0,1,2]],q[:,[0,2,3]]]);z_=VV_.reshape(-1,3)[q];g_=np.cross(z_[:,1]-z_[:,0],z_[:,2]-z_[:,0]);w_=(g_*nm.reshape(-1,3)[q[:,0]]).sum(1)<0;q[w_]=q[w_][:,[0,2,1]];LF.append(q+nl_);nl_+=232
                for i in range((64 if cfg['lash'] else 40) if up>0 else (22 if cfg['lash'] else 0)):
                    z0=R.uniform(1,27);i0=int(z0);u=z0-i0;p0=ed[i0][0]*(1-u)+ed[i0+1][0]*u;th_=ed[i0][1];l=(.013 if up>0 else .005)*k0*R.uniform(.7,1.1);d=np.array([math.sin(th_)*.9+R.normal()*.08,-1.,up*.1]);C5=[p0+d*l*t_+np.array([0,0,up*l*.75*t_**2]) for t_ in(0,.4,.75,1)]
                    for t_,q in enumerate(C5):w_=.0005*k0*(1-t_*.3);SP+=[q-[w_,0,0],q+[w_,0,0]]
                    for t_ in range(3):z=ns+t_*2;SF+=[[z,z+1,z+2],[z+1,z+3,z+2]]
                    ns+=8
        EP,EN,EU,EF,LP,LN_,LF,SP=[np.concatenate(q) for q in(EP,EN,EU,EF,LP,LN_,LF)]+[np.array(SP)];parts.append(('eye',EP,EN,EU,None,*one(len(EP)),EF))
        lc=np.clip(lin(np.clip((sc_.mean()+(sc_-sc_.mean())*.9)*np.array([.97,.86,.84]),0,1)),0,1)
        parts.append(('lid',LP,LN_,None,np.tile([1.,1,1] if cfg['dy'] else lc,(len(LP),1))*np.concatenate(LS)[:,None],*one(len(LP)),LF));parts.append(('lash',SP,np.tile([0,-1.,0],(len(SP),1)),None,np.tile([.012,.008,.007],(len(SP),1)),*one(len(SP)),np.array(SF)))
        lo=O.min(0);hi=O.max(0);out=[];H_=[];rng=(hi-lo).max();ln=[0]
        def put(A_):
            r_=[ln[0],A_.size];q=A_.tobytes();q+=b'\0'*(-len(q)%4);out.append(q);ln[0]+=len(q);return r_
        for nm_,p_,n_,u_,c_,j_,w_,f_ in parts:
            q=toO(p_);h_=dict(n=nm_,p=put(np.clip((q-lo)/rng*50000+5000,0,65535).astype('<u2')),N=put(np.c_[toN(n_)*127,np.zeros(len(n_))].astype('i1')))
            if nm_=='body':h_.update(j=put(j_.astype('u1')),w=put(np.round(w_*255).astype('u1')))
            else:h_['b']=int(hb_)
            if f_ is None:h_['K']=K
            else:h_['i']=put(f_.astype('<u4').ravel()) if len(p_)>65535 else put(f_.astype('<u2').ravel());h_['i16']=int(len(p_)<=65535)
            if u_ is not None:h_['u']=put(np.clip(np.round(u_*65535),0,65535).astype('<u2'))
            if c_ is not None:h_['c']=put(np.clip(np.sqrt(np.c_[c_,np.ones(len(c_))])*255,0,255).astype('u1'))
            H_.append(h_)
        os.makedirs('m/hi/lo' if LO else 'm/hi',exist_ok=True);h_=json.dumps(dict(v=2,dy=cfg['dy'],hdy=cfg.get('hdy',1),hl=float(np.median(lin(c0_[hm_]).mean(-1))) if hm_.any() else .02,lo=lo.tolist(),hi=hi.tolist(),rng=rng,joints=jn,parts=H_,m=float(1.4/H/np.linalg.norm(AF[0])))).encode();h_+=b' '*(-len(h_)%4);open('m/hi/'+('lo/' if LO else '')+FN+'.bin','wb').write(struct.pack('<I',len(h_))+h_+b''.join(out))
        im2=np.ones((512,512,4),'f');yy,xx=np.mgrid[-1:1:512j,-1:1:512j];rr=np.hypot(xx,yy);an=np.arctan2(yy,xx);fb=nd.gaussian_filter1d(R.random(1440),1.2,mode='wrap');fb=(fb-fb.min())/np.ptp(fb);q=fb[((an+math.pi)/(2*math.pi)*1439).astype(int)]
        ir=np.array(EYE['a'])*(.45+1.5*q)[...,None]*(np.clip((IS-rr)*3.2+.35,.3,1.25))[...,None];ir+=np.array(EYE['b'])*(np.exp(-((rr-IS*.56)/.05)**2)*q)[...,None];ir*=(1.25-.6*yy)[...,None];sc=np.array([.62,.565,.525])-np.clip(rr-IS,0,1)[...,None]*np.array([.10,.32,.32]);q2=1/(1+np.exp((rr-IS+.02)*28));A2=sc*(1-q2[...,None])+ir*q2[...,None];A2*=(1/(1+np.exp((IS*.45-rr)*70)))[...,None];A2*=(1-.45*np.clip((yy-.35)*1.6,0,1))[...,None]
        gl_=np.exp(-(((xx+.30)/.15)**2+((yy-.36)/.17)**2)**3)+.35*np.exp(-(((xx-.26)/.09)**2+((yy+.34)/.08)**2));A2=A2*(1-np.clip(gl_,0,1)[...,None])+np.clip(gl_,0,1)[...,None]*.80
        f=lambda m:nd.gaussian_filter(m.astype('f'),1.)
        def sv(A_,f_,q,z):
            im=Image.fromarray((np.clip(A_,0,1)[::-1]*255).astype('u1'))
            if LO:im=im.resize((int(im.width*z*(.75 if nT>1 and f_!='_e.webp' else 1)),int(im.height*z*(.75 if nT>1 and f_!='_e.webp' else 1))),Image.LANCZOS)
            im.save('m/hi/'+('lo/' if LO else '')+FN+f_,quality=q,method=6)
        sv(c,'.webp',80 if LO else 90,1.);sv(np.stack([f(skin|hair),f(smooth),f(hm_ if cfg['dy'] else metal)],-1),'_m.webp',80 if LO else 88,.5);sv(np.clip(A2,0,1)**(1/2.2),'_e.webp',85,.5)
        d_='m/hi/'+('lo/' if LO else '')+FN;print('  ',FN,LO,sum(len(q[7]) if q[7] is not None else len(q[1])*3//4 for q in parts),'triangles',sum(os.path.getsize(d_+q) for q in('.bin','.webp','_m.webp','_e.webp'))//1000,'k',flush=True)
import traceback
for FN in sys.argv[1:]:
    try:run(FN)
    except Exception:traceback.print_exc();print('FAILED',FN,flush=True)
