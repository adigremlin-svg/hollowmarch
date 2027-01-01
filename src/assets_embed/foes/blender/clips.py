import json,sys
from retarget import *
def library():
    d,N=load('warden'); k,K=load('hollowking'); C={}
    C['Idle']=clip(d,N,'Idle',8); C['Walk']=clip(d,N,'Walk',16); C['Attack']=clip(d,N,'Attack',18,.45,1.65); C['Slash']=clip(d,N,'Slash',18,.2,1.35); C['Slam']=clip(k,K,'Slam',16,.75,2.5); C['Cast']=clip(d,N,'Cast',16,0,1.1); C['Raise']=clip(d,N,'Raise',14,0,1.85); C['Thrust']=clip(d,N,'Thrust',16,.25,1.6); C['Bow']=clip(d,N,'Bow',12,.7,3.3); C['Spin']=clip(d,N,'Spin',16,.2,1.7); C['Hit']=clip(d,N,'Hit',14,0,.9); C['Death']=clip(d,N,'Death',16,0,2.15)
    J=run(); fr=J['frames']+[J['frames'][0]]; W0=[R.from_quat(q) for q in J['rest']['q']]; fl=R.from_rotvec([0,np.pi,0]) if J['leftX']<0 else R.identity(); ix=[J['bones'].index(b) for b in BN]; W=[]
    for i,b in enumerate(BN): D=R.from_quat([f['q'][ix[i]] for f in fr])*W0[ix[i]].inv(); W.append(fl*D*fl.inv())
    for i,b in enumerate(BN):
        if 'UpLeg' in b: m=W[i].mean(); rv=(m.inv()*W[i]).as_rotvec()*1.3; W[i]=m*R.from_rotvec(rv)
    L=[W[0] if PAR[i]<0 else W[PAR[i]].inv()*W[i] for i in range(len(BN))]; h=np.array([f['hip'] for f in fr]); h=(h-A_(J['rest']['hip'])); h[:,0]-=h[:,0].mean(); h[:,2]-=h[:,2].mean(); C['Run']=dict(dur=float(J['dur']),q=np.stack([l.as_quat() for l in L],1),p=fl.apply(h)/J['legLen'])
    return C
def A_(v): return np.array(v,float)
if __name__=='__main__':
    import base64,struct; C=library(); out={'bones':BN,'par':PAR,'clips':{}}; buf=b''
    for n,c in C.items(): q=c['q']; q=q*np.sign(q[...,3:]+1e-9); a=np.round(q*32767).astype('<i2').tobytes(); b=np.round(np.clip(c['p'],-1.9,1.9)*16000).astype('<i2').tobytes(); out['clips'][n]=[round(c['dur'],3),len(q),len(buf)//2]; buf+=a+b
    out['data']=base64.b64encode(buf).decode(); json.dump(out,open('/tmp/work/foes/out/human.json','w'),separators=(',',':')); print({k:v[:2] for k,v in out['clips'].items()},len(out['data'])//1024,'KB')
