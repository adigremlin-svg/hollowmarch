import xml.etree.ElementTree as ET,numpy as np
r=ET.parse('/tmp/w/sw/gobDog/gobDog.mesh.xml').getroot(); s=ET.parse('/tmp/w/sw/gobDog/gobDog.skeleton.xml').getroot()
nm={int(b.get('id')):b.get('name') for b in s.find('bones')}
sm=r.find('submeshes')[0]; g=sm.find('geometry') or r.find('sharedgeometry')
if g is None: g=r.find('sharedgeometry')
P=[];T=[]
for vb in g.findall('vertexbuffer'):
    for v in vb.findall('vertex'):
        if v.find('position') is not None: P.append([float(v.find('position').get(k)) for k in'xyz'])
        if v.find('texcoord') is not None: T.append([float(v.find('texcoord').get(k)) for k in'uv'])
P=np.array(P);T=np.array(T); W=np.zeros(len(P)); ba=sm.find('boneassignments')
if ba is None: ba=r.find('boneassignments')
for a in ba:
    if nm[int(a.get('boneindex'))] in('crown','jawBase','jawTip','neck'): W[int(a.get('vertexindex'))]+=float(a.get('weight'))
F=np.array([[int(f.get(k)) for k in('v1','v2','v3')] for f in sm.find('faces')])
print(len(P),P.min(0),P.max(0)); keep=(W>.5)[F].all(1); F=F[keep]; u,inv=np.unique(F,return_inverse=True); p=P[u];t=T[u]; F=inv.reshape(-1,3)
print('head',len(p),len(F),p.min(0),p.max(0))
# sumwars: y up, faces +z? -> blender z up, faces -y
q=np.stack([-p[:,2],-p[:,0],p[:,1]],1); L=q[:,1].max()-q[:,1].min(); c=np.array([0,q[:,1].max(),(q[:,2].min()+q[:,2].max())/2]); q=(q-c)*(.78/L); q[:,0]*=1.3; q+=[0,.14,2.36]
np.savez('/tmp/w/wolfhead.npz',p=q,f=F,t=t); print(q.min(0),q.max(0))
