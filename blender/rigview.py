"""view a rigged glb: python3 view.py file.glb out.png clipIndex nframes"""
import sys,json,struct,io,numpy as np
from PIL import Image,ImageDraw
from scipy.spatial.transform import Rotation as Q
def glb(f):
    b=open(f,'rb').read();n=struct.unpack('<I',b[12:16])[0];return json.loads(b[20:20+n]),b[28+n:]
def acc(d,B,i):
    a=d['accessors'][i];v=d['bufferViews'][a['bufferView']];n={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}[a['type']];t={5126:'<f4',5121:'u1',5123:'<u2',5125:'<u4'}[a['componentType']]
    st=v.get('byteStride');o=v.get('byteOffset',0)+a.get('byteOffset',0);sz=np.dtype(t).itemsize*n
    if st and st!=sz:return np.array([np.frombuffer(B,t,n,o+k*st) for k in range(a['count'])]).astype(float)
    return np.frombuffer(B,t,a['count']*n,o).reshape(-1,n).astype(float)
def mats(d,ch,t):
    N=d['nodes'];par={c:i for i,n in enumerate(N) for c in n.get('children',[])};W={}
    def loc(i):
        n=N[i]
        if 'matrix' in n:return np.array(n['matrix']).reshape(4,4).T
        v={'translation':[0,0,0],'rotation':[0,0,0,1],'scale':[1,1,1]}
        for k in v:
            v[k]=np.array(n.get(k,v[k]),float)
            if (i,k) in ch:
                ts,o=ch[(i,k)];j=int(np.clip(np.searchsorted(ts,t)-1,0,max(0,len(ts)-2)));v[k]=o[j]
        m=np.eye(4);m[:3,:3]=Q.from_quat(v['rotation']).as_matrix()*v['scale'];m[:3,3]=v['translation'];return m
    def w(i):
        if i not in W:W[i]=(w(par[i]) if i in par else np.eye(4))@loc(i)
        return W[i]
    return [w(i) for i in range(len(N))]
def draw(d,B,W,az,sz=330):
    im=Image.new('RGB',(sz,sz+60),(120,170,220));D=ImageDraw.Draw(im);A=[];C=[]
    for ni,n in enumerate(d['nodes']):
        if 'mesh' not in n:continue
        for p in d['meshes'][n['mesh']]['primitives']:
            a=p['attributes'];P=acc(d,B,a['POSITION']);I=acc(d,B,p['indices']).astype(int).reshape(-1,3);U=acc(d,B,a['TEXCOORD_0'])
            if 'skin' in n:
                s=d['skins'][n['skin']];ib=acc(d,B,s['inverseBindMatrices']).reshape(-1,4,4).transpose(0,2,1);M=np.array([W[j]@ib[k] for k,j in enumerate(s['joints'])]);J=acc(d,B,a['JOINTS_0']).astype(int);w=acc(d,B,a['WEIGHTS_0']);
                if w.max()>1.5:w/=w.sum(1,keepdims=True)
                H=np.c_[P,np.ones(len(P))];X=np.einsum('nk,nkij,nj->ni',w,M[J],H)[:,:3]
            else:X=(W[ni]@np.c_[P,np.ones(len(P))].T).T[:,:3]
            tx=d['materials'][p['material']]['pbrMetallicRoughness'].get('baseColorTexture')
            if tx:
                g=d['images'][d['textures'][tx['index']]['source']];v=d['bufferViews'][g['bufferView']];T=np.array(Image.open(io.BytesIO(B[v.get('byteOffset',0):v.get('byteOffset',0)+v['byteLength']])).convert('RGB'));h,wd=T.shape[:2];u=U[I].mean(1)%1;C.append(T[(u[:,1]*(h-1)).astype(int),(u[:,0]*(wd-1)).astype(int)])
            else:C.append(np.full((len(I),3),200))
            A.append(X[I])
    A=np.concatenate(A);C=np.concatenate(C).astype(float);R=np.array([[np.cos(az),0,-np.sin(az)],[0,1,0],[np.sin(az),0,np.cos(az)]]);A=A@R.T;H=A[:,:,1].max()-0;k=sz/max(1.0,H if H<5 else H)
    nn=np.cross(A[:,1]-A[:,0],A[:,2]-A[:,0]);nn/=np.linalg.norm(nn,axis=1,keepdims=True)+1e-9;C*=(.62+.38*np.clip(nn@np.array([.3,.6,.74]),0,1))[:,None]
    for i in np.argsort(A[:,:,2].mean(1)):
        if nn[i,2]<0:continue
        D.polygon([(sz/2+q[0]*k,sz+20-q[1]*k) for q in A[i]],fill=tuple(int(c) for c in C[i]))
    return im
def chans(d,B,i):
    if i<0:return {},0
    a=d['animations'][i];ch={(c['target']['node'],c['target']['path']):(acc(d,B,a['samplers'][c['sampler']]['input'])[:,0],acc(d,B,a['samplers'][c['sampler']]['output'])) for c in a['channels']};return ch,max(t[-1] for t,_ in ch.values())
if __name__=='__main__':
    f,o=sys.argv[1:3];ci=int(sys.argv[3]) if len(sys.argv)>3 else -1;n=int(sys.argv[4]) if len(sys.argv)>4 else 3;d,B=glb(f);ch,T=chans(d,B,ci);print([a.get('name') for a in d.get('animations',[])],T)
    L=[draw(d,B,mats(d,ch,T*i/n),[.5,-.9,3][i] if ci<0 else .75) for i in range(n)];im=Image.new('RGB',(330*n,390));[im.paste(x,(i*330,0)) for i,x in enumerate(L)];im.save(o)
