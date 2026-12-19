"""Turn a generated photo into a game texture: t/<name>.jpg (albedo), t/<name>_h.jpg (height), t/<name>_n.jpg (OpenGL normal map).
usage: python3 tools/texmaps.py <photo.png> <name> [--crop 0.06] [--seam] [--sigma 28] [--gamma 1.0] [--soft]
The height comes from local contrast: joints, cracks and ruts are darker than their surroundings."""
import sys, os, numpy as np, cv2
args=[a for a in sys.argv[1:] if not a.startswith('--')];opt={}
i=1
while i<len(sys.argv):
    if sys.argv[i].startswith('--'):
        k=sys.argv[i][2:];v=sys.argv[i+1] if i+1<len(sys.argv) and not sys.argv[i+1].startswith('--') else '1';opt[k]=v;i+=2 if v!='1' or (i+1<len(sys.argv) and sys.argv[i+1]=='1') else 1
    else:i+=1
src,name=args[0],args[1];out=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'t')
def gb(x,s):
    H,W=x.shape;p=min(H,W)//2;t=np.pad(x,p,mode='wrap');return cv2.GaussianBlur(t,(0,0),s)[p:p+H,p:p+W]
a=cv2.imread(src)
c=float(opt.get('crop',0))
if c:H,W=a.shape[:2];a=a[int(H*c):H-int(H*c),int(W*c):W-int(W*c)]
if 'seam' in opt:
    f=a.astype(np.float32);H,W,_=f.shape;R=np.roll(np.roll(f,H//2,0),W//2,1)
    y=np.minimum(np.arange(H),H-1-np.arange(H))/(0.18*H);x=np.minimum(np.arange(W),W-1-np.arange(W))/(0.18*W)
    w=np.clip(np.minimum(y[:,None],x[None,:]),0,1);w=w*w*(3-2*w);a=(f*w[...,None]+R*(1-w[...,None])).clip(0,255).astype(np.uint8)
a=cv2.resize(a,(1024,1024),interpolation=cv2.INTER_AREA)
cv2.imwrite(f'{out}/{name}.jpg',a,[cv2.IMWRITE_JPEG_QUALITY,84])
L=cv2.cvtColor(a,cv2.COLOR_BGR2GRAY).astype(np.float32)/255;sig=float(opt.get('sigma',28));gam=float(opt.get('gamma',1))
hp=L-gb(L,sig);stone=gb((hp>-0.04).astype(np.float32),sig/5);h=0.55*stone+0.45*np.clip(hp*4+0.5,0,1)
if 'soft' in opt:h=gb(h,1.5)
lo,hi=np.percentile(h,1),np.percentile(h,99);h=np.clip((h-lo)/(hi-lo+1e-6),0,1)**gam
cv2.imwrite(f'{out}/{name}_h.jpg',(h*255).astype(np.uint8),[cv2.IMWRITE_JPEG_QUALITY,88])
k=6.0;dx=(np.roll(h,-1,1)-np.roll(h,1,1))*k;dy=(np.roll(h,-1,0)-np.roll(h,1,0))*k
N=np.dstack([-dx,dy,np.ones_like(h)]);N/=np.linalg.norm(N,axis=2,keepdims=True)
cv2.imwrite(f'{out}/{name}_n.jpg',((N*0.5+0.5)*255).astype(np.uint8)[...,::-1],[cv2.IMWRITE_JPEG_QUALITY,90])
print(name,'ok')
