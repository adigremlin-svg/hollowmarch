import json,base64,numpy as np
from scipy.spatial.transform import Rotation as R
HJ=json.load(open('/tmp/work/foes/out/human.json')); HD=np.frombuffer(base64.b64decode(HJ['data']),'<i2')
def hclip(n):
    dur,N,o=HJ['clips'][n]; nb=len(HJ['bones']); q=HD[o:o+N*nb*4].reshape(N,nb,4)/32767; p=HD[o+N*nb*4:o+N*nb*4+N*3].reshape(N,3)/16000; return dur,q,p
def pose(f,V,W,clip,t,extra=None):
    """skinned vertices of figure f at phase t of a clip (the same maths the game uses)"""
    L={b:R.identity() for b in f.bones}; off=np.zeros(3)
    if f.rig=='human':
        src=f.meta.get('swap',{}).get(clip,clip); dur,q,p=hclip(src); i=min(len(q)-1,int(t*(len(q)-1))); leg=f.pos['LeftUpLeg'][1]-f.pos['LeftFoot'][1]
        for j,b in enumerate(HJ['bones']): L[b]=R.from_quat(q[i,j])
        off=p[i]*leg
        for b,e in f.meta.get('pose',{}).items(): L[b]=R.from_euler('xyz',e,degrees=True)*L[b]
        if clip in('Idle','Walk','Run'):
            for b,e in f.meta.get('carry',{}).items(): L[b]=R.from_euler('xyz',e,degrees=True)*L[b]
    else:
        dur,Q,P=f.clips[clip]; 
        for b,a in Q.items(): L[b]=R.from_quat(a[min(len(a)-1,int(t*(len(a)-1)))])
        PP={b:np.asarray(a)[min(len(a)-1,int(t*(len(a)-1)))] for b,a in P.items()}
    G={};X={}; M=np.zeros_like(V)
    for b in f.bones:
        p=f.par[b]; loc=f.pos[b]-(f.pos[p] if p else 0)
        if f.rig=='human' and not p: loc=loc+off
        if f.rig!='human' and b in PP: loc=PP[b]
        G[b]=G[p]*L[b] if p else L[b]; X[b]=X[p]+G[p].apply(loc) if p else loc
    for j,b in enumerate(f.bones):
        w=W[:,j]; I=w>0
        if I.any(): M[I]+=w[I,None]*(G[b].apply(V[I]-f.pos[b])+X[b])
    return M
