import subprocess,re,json,base64,io,sys
from PIL import Image
N=re.findall(r'"(\w+)":\[',re.search(r'const DYT=(\{.*?\});',open('_people.js').read()).group(1))
js=open('tools/skin_regions.js').read().replace('__NAMES',json.dumps(N));js=js[js.index('async()'):];open('/tmp/skr.js','w').write(js)
o=subprocess.run(['python3','test/probe.py','index.html','/tmp/skr.js','--wait','300'],capture_output=True,text=True).stdout
O=json.loads(re.search(r'@@(\{.*\})',o).group(1))
for n,r in O.items():
    print(n,r[1:])
    if not r[0]:continue
    a=Image.open(io.BytesIO(base64.b64decode(r[0].split(',')[1]))).convert('L');m=Image.open(f'm/reg_{n}.webp').convert('RGB');_,g,b=m.split()
    Image.merge('RGB',(a.resize(m.size),g,b)).save(f'm/reg_{n}.webp',quality=92,method=6)
# the thin rim along the hair: skin-coloured pixels right beside found skin are skin, whatever the hair mask says
import colorsys
from PIL import ImageFilter
import numpy as np
for n in N:
    m=Image.open(f'm/reg_{n}.webp').convert('RGB');W=m.size;t=np.asarray(Image.open(f'm/cit_{n}_0.webp').convert('RGB').resize(W,Image.LANCZOS)).astype(float)/255;M=np.asarray(m).copy()
    mx=t.max(2);mn=t.min(2);d=mx-mn+1e-5;r,g,b=t[...,0],t[...,1],t[...,2];h=np.where(mx==r,(g-b)/d,np.where(mx==g,(b-r)/d+2,(r-g)/d+4))*60%360;s=d/(mx+1e-5)
    col=((h<40)|(h>352))&(s>.24)&(s<.72)&(mx>.5)
    red=M[...,0]>120
    for _ in range(7):
        k=np.asarray(Image.fromarray((red*255).astype('uint8')).filter(ImageFilter.MaxFilter(3)))>120;red=red|(k&col)
    M[red]=[255,0,0];Image.fromarray(M).save(f'm/reg_{n}.webp',lossless=True)
