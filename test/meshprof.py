"""Print a front silhouette (x by height) of figures in m/, to see their pose. usage: python3 test/meshprof.py name [name...]"""
import json,base64,sys,os
import numpy as np
M=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','m')
def load(n):
    j=json.load(open(f'{M}/{n}.json'));u=j['buffers'][0]['uri'];b=base64.b64decode(u[u.index(',')+1:]);P=[]
    for m in j['meshes']:
        for pr in m['primitives']:
            a=j['accessors'][pr['attributes']['POSITION']];bv=j['bufferViews'][a['bufferView']]
            off=bv.get('byteOffset',0)+a.get('byteOffset',0);st=bv.get('byteStride',12)
            raw=np.frombuffer(b,dtype=np.uint8,count=(a['count']-1)*st+12,offset=off)
            idx=(np.arange(a['count'])[:,None]*st+np.arange(12)[None,:]).ravel()
            P.append(raw[idx].copy().view(np.float32).reshape(-1,3))
    return j,np.concatenate(P)
if __name__=='__main__':
  for n in sys.argv[1:]:
    j,P=load(n);mn,mx=P.min(0),P.max(0);H=mx[1]-mn[1];print(n,len(P),'verts size',np.round(mx-mn,2))
    for k in range(20,0,-1):
        sl=P[(P[:,1]>=mn[1]+H*(k-1)/20)&(P[:,1]<mn[1]+H*k/20)];xs=sl[:,0]-(mn[0]+mx[0])/2
        hist,_=np.histogram(xs,bins=40,range=(-H*0.5,H*0.5))
        print('  %2d'%k,''.join('#' if h>len(sl)*0.012 else ('.' if h>0 else ' ') for h in hist),'depth %.2f'%(sl[:,2].max()-sl[:,2].min()))
