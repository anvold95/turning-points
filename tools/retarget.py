"""World-space retargeting between two Meshy rigs (same bone names, different rest poses).
world_target(t) = world_source(t) * inverse(world_source_rest) * world_target_rest, then back to local."""
import numpy as np
def qm(a,b):
    ax,ay,az,aw=a.T;bx,by,bz,bw=b.T
    return np.stack([aw*bx+ax*bw+ay*bz-az*by, aw*by-ax*bz+ay*bw+az*bx, aw*bz+ax*by-ay*bx+az*bw, aw*bw-ax*bx-ay*by-az*bz],1)
def qi(a): return a*np.array([-1.,-1.,-1.,1.])
def rig(j):
    """names, parent-by-name, rest local rotation by name, in hierarchy order"""
    par={};
    for i,n in enumerate(j['nodes']):
        for c in n.get('children',[]): par[c]=i
    name=lambda i:j['nodes'][i].get('name')
    order=[];seen=set()
    def visit(i):
        if i in seen:return
        if i in par:visit(par[i])
        seen.add(i);order.append(i)
    for i in range(len(j['nodes'])):visit(i)
    return [name(i) for i in order],{name(i):name(par[i]) if i in par else None for i in order},{name(i):np.array(j['nodes'][i].get('rotation',[0,0,0,1]),dtype=float) for i in order}
def world(order,par,loc):
    """loc: {bone: (n,4)} -> world rotations {bone:(n,4)}"""
    W={}
    for b in order:
        W[b]=loc[b] if par[b] is None or par[b] not in W else qm(W[par[b]],loc[b])
    return W
def retarget(src_rig,tgt_rig,src_rot,n):
    """src_rot: {bone:(n,4)} local rotations of the source clip. Returns {bone:(n,4)} for the target."""
    so,sp,sr=src_rig;to,tp,tr=tgt_rig
    rep=lambda q:np.repeat(q[None,:],n,0)
    sl={b:(src_rot[b] if b in src_rot else rep(sr[b])) for b in so}
    Ws=world(so,sp,sl);Wsr=world(so,sp,{b:rep(sr[b]) for b in so});Wtr=world(to,tp,{b:rep(tr[b]) for b in to})
    out={};Wt={}
    for b in to:
        if b not in Ws: Wt[b]=Wtr[b];continue
        Wt[b]=qm(qm(Ws[b],qi(Wsr[b])),Wtr[b])
        p=tp[b];out[b]=Wt[b] if p is None or p not in Wt else qm(qi(Wt[p]),Wt[b])
        out[b]/=np.linalg.norm(out[b],axis=1,keepdims=True)
    return {b:v for b,v in out.items() if b in src_rot}
