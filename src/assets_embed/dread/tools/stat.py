# stat.py ogre.xml texture[,normal] out.glb : static OGRE mesh -> glb
import sys,json,struct,io,xml.etree.ElementTree as ET,numpy as np
from PIL import Image
x,t,o=sys.argv[1:4]; r=ET.parse(x).getroot(); V=[];N=[];T=[];F=[]; sh=r.find('sharedgeometry')
def g(e):
    P,Q,U=[],[],[]
    for vb in e.findall('vertexbuffer'):
        for v in vb.findall('vertex'):
            for tag,l in(('position',P),('normal',Q)):
                q=v.find(tag)
                if q is not None: l.append([float(q.get(k)) for k in 'xyz'])
            q=v.find('texcoord')
            if q is not None: U.append([float(q.get('u')),float(q.get('v'))])
    return P,Q,U
if sh is not None: V,N,T=g(sh)
for s in r.find('submeshes'):
    b=0
    if s.get('usesharedvertices')!='true': P,Q,U=g(s.find('geometry')); b=len(V); V+=P;N+=Q;T+=U
    F+=[[int(f.get(k))+b for k in('v1','v2','v3')] for f in s.find('faces')]
V=np.array(V,np.float32);N=np.array(N,np.float32);T=np.array(T,np.float32);F=np.array(F,np.uint32); print(o,V.min(0),V.max(0),len(F))
im=Image.open(t.split(',')[0]).convert('RGB').resize((512,512),Image.LANCZOS); f=io.BytesIO(); im.save(f,'PNG'); b=bytearray(); bv=[];ac=[]
def add(a,ty,ct,mm=False):
    while len(b)%4: b.append(0)
    bv.append({'buffer':0,'byteOffset':len(b),'byteLength':a.nbytes}); b.extend(a.tobytes()); d={'bufferView':len(bv)-1,'componentType':ct,'count':len(a) if ty!='SCALAR' else a.size,'type':ty}
    if mm: d['min']=a.min(0).tolist(); d['max']=a.max(0).tolist()
    ac.append(d); return len(ac)-1
p={'attributes':{'POSITION':add(V,'VEC3',5126,True),'NORMAL':add(N,'VEC3',5126),'TEXCOORD_0':add(T,'VEC2',5126)},'indices':add(F,'SCALAR',5125),'material':0}
while len(b)%4: b.append(0)
bv.append({'buffer':0,'byteOffset':len(b),'byteLength':f.tell()}); b.extend(f.getvalue())
while len(b)%4: b.append(0)
j={'asset':{'version':'2.0'},'scene':0,'scenes':[{'nodes':[0]}],'nodes':[{'name':'Part','mesh':0}],'meshes':[{'primitives':[p]}],'materials':[{'pbrMetallicRoughness':{'baseColorTexture':{'index':0},'metallicFactor':0,'roughnessFactor':.8}}],'textures':[{'source':0}],'images':[{'bufferView':len(bv)-1,'mimeType':'image/png'}],'accessors':ac,'bufferViews':bv,'buffers':[{'byteLength':len(b)}]}
s=json.dumps(j).encode(); s+=b' '*(-len(s)%4); open(o,'wb').write(struct.pack('<4sII',b'glTF',2,28+len(s)+len(b))+struct.pack('<I4s',len(s),b'JSON')+s+struct.pack('<I4s',len(b),b'BIN\0')+bytes(b))
