"""Pack a Meshy rigged GLB plus animation GLBs into the game's model format:
  m/<name>.json  (glTF JSON, geometry+clips as one base64 buffer)   m/<name>_0.jpg (texture, 1024px)
usage: python3 tools/glb2m.py <rigged.glb> <name> clip=<file.glb> [clip=<file.glb> ...]
Keeps rotation tracks for every bone and translation only for Hips; drops tangents and scale tracks."""
import sys,os,io,json,base64
import numpy as np
from PIL import Image
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from glbio import read_glb,tracks
M=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','m')
def main(src,name,clips,tex=1024):
    j,b=read_glb(src);assert not j.get('extensionsRequired'),j.get('extensionsRequired')
    for i,im in enumerate(j.get('images',[])):
        bv=j['bufferViews'][im['bufferView']];o=bv.get('byteOffset',0);img=Image.open(io.BytesIO(b[o:o+bv['byteLength']])).convert('RGB')
        if max(img.size)>tex:img=img.resize((tex,tex),Image.LANCZOS)
        fn=f'{name}_{i}.jpg';img.save(os.path.join(M,fn),quality=86);j['images'][i]={'name':im.get('name','Image'),'mimeType':'image/jpeg','uri':fn}
    for m in j['meshes']:
        for p in m['primitives']:p['attributes'].pop('TANGENT',None)
    for mt in j.get('materials',[]):
        mt.pop('normalTexture',None);pbr=mt.setdefault('pbrMetallicRoughness',{});pbr['metallicFactor']=0;pbr['roughnessFactor']=0.8;pbr.pop('metallicRoughnessTexture',None)
    j['animations']=[]
    used=set()
    for m in j['meshes']:
        for p in m['primitives']:
            used.update(p['attributes'].values());used.add(p['indices'])
    for s in j.get('skins',[]):used.add(s['inverseBindMatrices'])
    # repack the buffer with only what is used
    out=bytearray();nbv=[];nacc=[];amap={}
    for ai in sorted(used):
        a=dict(j['accessors'][ai]);bv=dict(j['bufferViews'][a['bufferView']]);o=bv.get('byteOffset',0)+a.pop('byteOffset',0)
        from glbio import CT,NC
        size=np.dtype(CT[a['componentType']]).itemsize*NC[a['type']];st=bv.get('byteStride',0)
        if st and st!=size:
            raw=np.frombuffer(b,dtype=np.uint8,count=(a['count']-1)*st+size,offset=o);idx=(np.arange(a['count'])[:,None]*st+np.arange(size)[None,:]).ravel();data=raw[idx].tobytes()
        else:data=b[o:o+a['count']*size]
        while len(out)%4:out.append(0)
        nb={'buffer':0,'byteOffset':len(out),'byteLength':len(data)}
        if 'target' in bv:nb['target']=bv['target']
        out+=data;a['bufferView']=len(nbv);nbv.append(nb);amap[ai]=len(nacc);nacc.append(a)
    for m in j['meshes']:
        for p in m['primitives']:
            p['attributes']={k:amap[v] for k,v in p['attributes'].items()};p['indices']=amap[p['indices']]
    for s in j.get('skins',[]):s['inverseBindMatrices']=amap[s['inverseBindMatrices']]
    def push(arr,typ):
        nonlocal out
        arr=np.ascontiguousarray(arr,dtype=np.float32)
        while len(out)%4:out.append(0)
        nbv.append({'buffer':0,'byteOffset':len(out),'byteLength':arr.nbytes});out+=arr.tobytes()
        a={'bufferView':len(nbv)-1,'componentType':5126,'count':len(arr),'type':typ}
        if typ=='SCALAR':a['min']=[float(arr.min())];a['max']=[float(arr.max())]
        nacc.append(a);return len(nacc)-1
    nid={n.get('name'):i for i,n in enumerate(j['nodes'])}
    for cname,cfile in clips:
        cj,cb=read_glb(cfile);T=tracks(cj,cb);A={'name':cname,'channels':[],'samplers':[]};times={}
        for (bone,path),(t,v) in T.items():
            if bone not in nid or path=='scale' or (path=='translation' and bone!='Hips'):continue
            k=t.tobytes()
            if k not in times:times[k]=push(t,'SCALAR')
            A['samplers'].append({'input':times[k],'output':push(v,'VEC4' if path=='rotation' else 'VEC3'),'interpolation':'LINEAR'})
            A['channels'].append({'sampler':len(A['samplers'])-1,'target':{'node':nid[bone],'path':path}})
        j['animations'].append(A)
    j['accessors']=nacc;j['bufferViews']=nbv
    j['buffers']=[{'byteLength':len(out),'uri':'data:application/octet-stream;base64,'+base64.b64encode(bytes(out)).decode()}]
    json.dump(j,open(os.path.join(M,name+'.json'),'w'),separators=(',',':'))
    print(name,'%.0f kB'%(os.path.getsize(os.path.join(M,name+'.json'))/1e3),[ (a['name'],len(a['channels'])) for a in j['animations']])
if __name__=='__main__':
    main(sys.argv[1],sys.argv[2],[tuple(a.split('=',1)) for a in sys.argv[3:]])
