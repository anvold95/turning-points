"""Tiny GLB reader helpers (no dependencies beyond numpy)."""
import json,struct
import numpy as np
CT={5120:np.int8,5121:np.uint8,5122:np.int16,5123:np.uint16,5125:np.uint32,5126:np.float32};NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
def read_glb(p):
    b=open(p,'rb').read();jl=struct.unpack('<I',b[12:16])[0];return json.loads(b[20:20+jl]),b[28+jl:]
def acc(j,bin,i):
    a=j['accessors'][i];bv=j['bufferViews'][a['bufferView']];dt=np.dtype(CT[a['componentType']]);n=NC[a['type']];off=bv.get('byteOffset',0)+a.get('byteOffset',0);st=bv.get('byteStride',0)
    if st and st!=dt.itemsize*n:
        raw=np.frombuffer(bin,dtype=np.uint8,count=(a['count']-1)*st+dt.itemsize*n,offset=off);idx=(np.arange(a['count'])[:,None]*st+np.arange(dt.itemsize*n)[None,:]).ravel();return raw[idx].copy().view(dt).reshape(a['count'],n)
    return np.frombuffer(bin,dtype=dt,count=a['count']*n,offset=off).reshape(a['count'],n).copy()
def tracks(j,bin,ai=0):
    """{(bone, path): (times, values)}"""
    A=j['animations'][ai];out={}
    for c in A['channels']:
        s=A['samplers'][c['sampler']];out[(j['nodes'][c['target']['node']].get('name'),c['target']['path'])]=(acc(j,bin,s['input'])[:,0],acc(j,bin,s['output']))
    return out
