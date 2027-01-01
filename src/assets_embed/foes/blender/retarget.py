"""Shared humanoid clip library: world-space retarget of the game's own clips onto a skeleton whose rest rotations are all identity."""
import json, re, sys, numpy as np
from scipy.spatial.transform import Rotation as R, Slerp
S='/tmp/work/skel/'; GJ='/home/user/hollowmarch/src/j109_run_data.js'
BN=['Hips','Spine','Spine1','Spine2','Neck','Head','LeftShoulder','LeftArm','LeftForeArm','LeftHand','RightShoulder','RightArm','RightForeArm','RightHand','LeftUpLeg','LeftLeg','LeftFoot','LeftToeBase','RightUpLeg','RightLeg','RightFoot','RightToeBase']
PAR=[-1,0,1,2,3,4,3,6,7,8,3,10,11,12,0,14,15,16,0,18,19,20]
def load(f):
    d=json.load(open(S+f+'.json')); N={n['name'].replace('mixamorig:',''):n for n in d['nodes']}; by=d['nodes']
    for n in by: n['q']=R.from_quat(n['r'])
    for n in by: n['W']=n['q'] if n['p']<0 else by[n['p']]['W']*n['q']
    return d,N
def dirs(N,by):
    P={}
    for n in by:
        n['P']=np.array(n['t']) if n['p']<0 else by[n['p']]['P']+by[n['p']]['W'].apply(n['t'])
    return {k:v['P'] for k,v in N.items()}
# my T-pose: limb directions per bone; the donor's rest limb directions are corrected to these
def clip(d,N,name,fps=15,t0=0,t1=None):
    ch={(c['n'].replace('mixamorig:',''),c['k']):c for c in d['clips'][name]}; T=max(c['t'][-1] for c in ch.values()); t1=t1 or T; n=max(2,round((t1-t0)*fps)); ts=np.linspace(t0,t1,n+1)
    P=dirs(N,d['nodes']); legL=P['LeftUpLeg'][1]-P['LeftFoot'][1]
    child={'LeftArm':'LeftForeArm','LeftForeArm':'LeftHand','RightArm':'RightForeArm','RightForeArm':'RightHand','LeftUpLeg':'LeftLeg','LeftLeg':'LeftFoot','RightUpLeg':'RightLeg','RightLeg':'RightFoot'}
    fix={}
    for b,c in child.items():
        v=P[c]-P[b]; v/=np.linalg.norm(v); w=np.array([1.,0,0]) if b=='LeftArm' or b=='LeftForeArm' else np.array([-1.,0,0]) if 'Arm' in b else np.array([0,-1.,0]); fix[b]=R.align_vectors([w],[v])[0]   # donor dir -> mine
    W=[]; 
    for i,b in enumerate(BN):
        n_=N[b]; c=ch.get((b,'rotation'))
        if c: q=np.array(c['v']).reshape(-1,4); tt=np.array(c['t']); L=Slerp(tt,R.from_quat(q))(np.clip(ts,tt[0],tt[-1])) if len(tt)>1 else R.from_quat(np.repeat(q,len(ts),0))
        else: L=R.from_quat(np.repeat([n_['r']],len(ts),0))
        if PAR[i]<0:
            a=n_['p']; A=d['nodes'][a]['W'] if a>=0 else R.identity(); w=A*L
        else: w=RAW[PAR[i]]*L
        if i==0: RAW=[]
        RAW.append(w); D=w*n_['W'].inv()
        if b in fix: D=D*fix[b].inv()
        W.append(D)
    loc=[W[0] if PAR[i]<0 else W[PAR[i]].inv()*W[i] for i in range(len(BN))]
    c=ch.get(('Hips','translation')); 
    p=np.array([np.interp(ts,c['t'],np.array(c['v']).reshape(-1,3)[:,k]) for k in range(3)]).T-np.array(N['Hips']['t']) if c else np.zeros((len(ts),3))
    return dict(dur=float(t1-t0),q=np.stack([l.as_quat() for l in loc],1),p=p/legL)
def run():
    s=open(GJ).read(); m=re.search(r'RUN_SRC\s*=\s*',s); J=json.JSONDecoder().raw_decode(s[m.end():])[0]; return J
def fk(c,lens):
    """joint world positions for a clip (for checks)"""
    n=c['q'].shape[0]; W=[];P=[]
    for i,b in enumerate(BN):
        q=R.from_quat(c['q'][:,i])
        if PAR[i]<0: W.append(q);P.append(c['p'].copy())
        else: W.append(W[PAR[i]]*q);P.append(P[PAR[i]]+W[PAR[i]].apply(lens[b]))
    return dict(zip(BN,P)),dict(zip(BN,W))
LEN={'Spine':(0,.14,0),'Spine1':(0,.14,0),'Spine2':(0,.14,0),'Neck':(0,.1,0),'Head':(0,.08,0),'LeftShoulder':(.05,.07,0),'LeftArm':(.15,0,0),'LeftForeArm':(.28,0,0),'LeftHand':(.26,0,0),'LeftUpLeg':(.1,-.05,0),'LeftLeg':(0,-.45,0),'LeftFoot':(0,-.45,0),'LeftToeBase':(0,-.06,.15)}
for k in list(LEN): LEN[k.replace('Left','Right')]=(-LEN[k][0],*LEN[k][1:])
if __name__=='__main__':
    for f in ['warden','hollowking','abbess','frostraider']:
        d,N=load(f)
        for k in d['clips']:
            c=clip(d,N,k); P,W=fk(c,LEN); h=P['RightHand']; v=np.linalg.norm(np.diff(h,axis=0),axis=1)*15; l=np.linalg.norm(np.diff(P['LeftHand'],axis=0),axis=1)*15; t=np.linspace(0,c['dur'],len(v)+1)
            print(f,k,round(c['dur'],2),'Rpeak',round(t[v.argmax()],2),round(v.max(),1),'Lpeak',round(t[l.argmax()],2),round(l.max(),1),'fwd t',round(t[h[:,2].argmax()],2),round(h[:,2].max(),2),'hipmin',P['Hips'][:,1].min().round(2), 'foot0',P['LeftFoot'][0].round(2))
    J=run(); print(J.keys(), J['bones'], J['dur'], J['rest'].keys(), len(J['frames']))
