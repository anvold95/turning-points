"""Pictures as they are sent: webp, and a half-size set for phones (they were scaled down to 512 on the phone anyway).
usage: python3 tools/pack_img.py   sources: blender/src/img, blender/src/t"""
import glob,os
from PIL import Image
from concurrent.futures import ThreadPoolExecutor as P
os.makedirs('t/s',exist_ok=True)
def m(f):
    n=os.path.basename(f)[:-4]; i=Image.open(f).convert('RGB'); i.save(f'm/{n}.webp',quality=86,method=6)
def t(f):
    n=os.path.basename(f)[:-4]; i=Image.open(f); i=i.convert('RGB'); q=80 if n.endswith('_n') else 78
    i.save(f't/{n}.webp',quality=q,method=6); i.resize((512,512),Image.LANCZOS).save(f't/s/{n}.webp',quality=q+4,method=6)
with P(2) as e: list(e.map(m,glob.glob('blender/src/img/*.jpg'))); list(e.map(t,glob.glob('blender/src/t/*.jpg')))
