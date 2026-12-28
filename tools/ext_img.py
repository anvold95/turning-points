"""take the pictures out of a packed GLB and lay them beside it as small webp files: python3 tools/ext_img.py m/x.glb [size]"""
import sys,json,struct,io,os
from PIL import Image
f=sys.argv[1];S=int(sys.argv[2]) if len(sys.argv)>2 else 768;b=open(f,'rb').read();n=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+n]);B=b[28+n:];N=os.path.basename(f)[:-4];drop=set()
for i,m in enumerate(j.get('images',[])):
    if 'bufferView' not in m:continue
    v=j['bufferViews'][m['bufferView']];o=v.get('byteOffset',0);im=Image.open(io.BytesIO(B[o:o+v['byteLength']])).convert('RGB');im.thumbnail((S,S),Image.LANCZOS);u=f'{N}_{i}.webp';im.save('m/'+u,quality=86,method=6);drop.add(m['bufferView']);j['images'][i]={'name':u[:-5],'uri':u}
out=bytearray();mp={};V=[]
for i,v in enumerate(j['bufferViews']):
    if i in drop:continue
    e=v.get('extensions',{}).get('EXT_meshopt_compression');q=e if e else v
    if q.get('buffer',0)==0:
        o=q.get('byteOffset',0)
        while len(out)%8:out.append(0)
        q['byteOffset']=len(out);out+=B[o:o+q['byteLength']]
    mp[i]=len(V);V.append(v)
j['bufferViews']=V
for a in j['accessors']:
    if 'bufferView' in a:a['bufferView']=mp[a['bufferView']]
j['buffers'][0]['byteLength']=len(out)
while len(out)%4:out.append(0)
J=json.dumps(j,separators=(',',':')).encode();J+=b' '*(-len(J)%4);open(f,'wb').write(struct.pack('<III',0x46546C67,2,28+len(J)+len(out))+struct.pack('<II',len(J),0x4E4F534A)+J+struct.pack('<II',len(out),0x004E4942)+bytes(out));print(N,len(out)//1000,'k',[os.path.getsize('m/'+q['uri'])//1000 for q in j['images']])
