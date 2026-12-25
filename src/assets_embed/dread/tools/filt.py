# filt.py in.glb out.glb regex  : keeps the triangles whose vertices belong to matching bones.  regex 'static:Head' -> rigid mesh in that bone's rest space
import sys,json,struct,re,numpy as np
i,o,rx=sys.argv[1:4]; d=open(i,'rb').read(); n=struct.unpack('<I',d[12:16])[0]; j=json.loads(d[20:20+n]); b=bytearray(d[28+n:])
CT={5121:np.uint8,5123:np.uint16,5125:np.uint32,5126:np.float32}; NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
def rd(k):
    a=j['accessors'][k]; v=j['bufferViews'][a['bufferView']]; c=NC[a['type']]; off=v.get('byteOffset',0)+a.get('byteOffset',0); return np.frombuffer(bytes(b),CT[a['componentType']],a['count']*c,off).reshape(-1,c).copy()
def put(a,typ,ct,mm=False):
    while len(b)%4: b.append(0)
    s=a.tobytes(); j['bufferViews'].append({'buffer':0,'byteOffset':len(b),'byteLength':len(s)}); b.extend(s); x={'bufferView':len(j['bufferViews'])-1,'componentType':ct,'count':len(a),'type':typ}
    if mm: x['min']=a.min(0).tolist(); x['max']=a.max(0).tolist()
    j['accessors'].append(x); return len(j['accessors'])-1
st=rx.startswith('static:'); rx=rx[7:] if st else rx; sk=j['skins'][0]; names=[j['nodes'][k].get('name','') for k in sk['joints']]; ok=np.array([bool(re.search(rx,x)) for x in names])
for m in j['meshes']:
    for p in m['primitives']:
        A=p['attributes']; J=rd(A['JOINTS_0']); W=rd(A['WEIGHTS_0']); dom=J[np.arange(len(J)),W.argmax(1)]; F=rd(p['indices']).reshape(-1,3); F=F[ok[dom][F].all(1)]
        if st:
            u,inv=np.unique(F,return_inverse=True); P=rd(A['POSITION'])[u]; N=rd(A['NORMAL'])[u]; T=rd(A['TEXCOORD_0'])[u]; M=rd(sk['inverseBindMatrices'])[names.index(rx.strip('^$').split('|')[0])].reshape(4,4).T
            P=(np.c_[P,np.ones(len(P))]@M.T)[:,:3]; N=N@M[:3,:3].T; N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-9
            p['attributes']={'POSITION':put(P.astype(np.float32),'VEC3',5126,True),'NORMAL':put(N.astype(np.float32),'VEC3',5126),'TEXCOORD_0':put(T.astype(np.float32),'VEC2',5126)}; F=inv.reshape(-1,3); print('box',P.min(0),P.max(0))
        p['indices']=put(F.astype(np.uint32).reshape(-1,1),'SCALAR',5125); print(o,len(F),'tris')
if st:
    j['nodes']=[{'name':'Part','mesh':0}]; j['scenes']=[{'nodes':[0]}]; j['scene']=0; j.pop('skins'); j.pop('animations',None)
j['buffers'][0]['byteLength']=len(b)
while len(b)%4: b.append(0)
s=json.dumps(j).encode(); s+=b' '*(-len(s)%4); open(o,'wb').write(struct.pack('<4sII',b'glTF',2,28+len(s)+len(b))+struct.pack('<I4s',len(s),b'JSON')+s+struct.pack('<I4s',len(b),b'BIN\0')+bytes(b))
