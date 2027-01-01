"""Surfaces scanned from real stone, plaster, clay and wood (Poly Haven, CC0), made ready for the PC version.
Colour is stored as the ratio to its own mean (sqrt, 1.0 = half way), so the modelled stones keep their tone and get the scan's variation. _n holds slope x, slope y and roughness."""
import subprocess,io,sys,numpy as np
from PIL import Image
L=[l.rstrip('\n').split('\t') for l in open('/tmp/ph.tsv')];R='/home/claude/zuujis-cc0/polyhaven-textures-'
S=['worn_rock_natural_01','rock_2','sandstone_cracks','white_rough_plaster','grey_plaster_03','clay_plaster','rough_wood','red_sand','beige_wall_002','dirt_floor']
def get(t,k):
    r,p=next((a,b) for a,b in L if b.startswith(t+'/2k/') and ('_%s_'%k) in b);return Image.open(io.BytesIO(subprocess.check_output(['git','-C',R+r,'show','HEAD:'+p]))).convert('RGB')
for i,t in enumerate(S):
    n=1024;d=np.asarray(get(t,'diff').resize((n,n),3)).astype(float)/255;a=np.asarray(get(t,'arm').resize((n,n),3)).astype(float)/255;q=np.asarray(get(t,'nor_gl').resize((n,n),3))
    lin=np.where(d<=.04045,d/12.92,((d+.055)/1.055)**2.4);m=lin.mean((0,1));
    # take out the slow drift of light across the scan, so that it does not show as squares
    z=Image.fromarray(np.uint8(np.clip((lin/m/4)**.5,0,1)*255));lo=np.asarray(Image.fromarray(np.tile(np.asarray(z),(3,3,1))).resize((96,96),4).resize((n*3,n*3),3))[n:2*n,n:2*n].astype(float)/127.5
    o=(lin/m)/np.clip(lo,.5,1.6)**1.3;o=o/o.mean((0,1))*(.45+.55*a[...,:1]/a[...,:1].mean());print(i,t,(m*255).astype(int),'rough',round(a[...,1].mean(),2),'std',round(o.std(),2))
    Image.fromarray(np.uint8(np.clip((o/4)**.5,0,1)*255)).save('m/scan/%d.webp'%i,quality=88,method=6)
    Image.fromarray(np.dstack([q[...,0],q[...,1],np.uint8(a[...,1]*255)])).save('m/scan/%d_n.webp'%i,quality=92,method=6)
