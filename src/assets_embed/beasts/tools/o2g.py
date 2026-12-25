# OGRE xml -> glb.  o2g.py meshxml skelxml out.glb "MAT=tex[,normal];..." [clip=new,...]
import sys,json,struct,math,io,xml.etree.ElementTree as ET
import numpy as np
from PIL import Image
mx,sx,out,mats,clips=sys.argv[1:6]
TEX={a.split('=')[0]:a.split('=')[1].split(',') for a in mats.split(';')}
CL=dict((b.split('=')[0],b.split('=')[1]) for b in clips.split(',')) if clips else None
r=ET.parse(mx).getroot(); sk=ET.parse(sx).getroot()
buf=bytearray(); views=[]; acc=[]
def add(a,typ,ct,target=None,mm=False):
    b=a.tobytes()
    while len(buf)%4: buf.append(0)
    v={'buffer':0,'byteOffset':len(buf),'byteLength':len(b)}
    if target: v['target']=target
    buf.extend(b); views.append(v); d={'bufferView':len(views)-1,'componentType':ct,'count':len(a),'type':typ}
    if mm: aa=a.reshape(len(a),-1); d['min']=aa.min(0).tolist(); d['max']=aa.max(0).tolist()
    acc.append(d); return len(acc)-1
def q(ax,an):
    s=math.sin(an/2); n=np.linalg.norm(ax); ax=ax/n if n>1e-9 else np.array([1,0,0]); return np.array([*(ax*s),math.cos(an/2)])
def qm(a,b):
    x1,y1,z1,w1=a;x2,y2,z2,w2=b
    return np.array([w1*x2+x1*w2+y1*z2-z1*y2,w1*y2-x1*z2+y1*w2+z1*x2,w1*z2+x1*y2-y1*x2+z1*w2,w1*w2-x1*x2-y1*y2-z1*z2])
xyz=lambda e:np.array([float(e.get(k)) for k in 'xyz'])
def rot(e): return q(xyz(e.find('axis')),float(e.get('angle')))
bones=sorted(sk.find('bones'),key=lambda b:int(b.get('id'))); idx={b.get('name'):i for i,b in enumerate(bones)}; bid={int(b.get('id')):i for i,b in enumerate(bones)}
P=[xyz(b.find('position')) for b in bones]; R=[rot(b.find('rotation')) for b in bones]
S=[xyz(b.find('scale')) if b.find('scale') is not None and b.find('scale').get('x') else np.ones(3) for b in bones]
par=[-1]*len(bones)
for h in sk.find('bonehierarchy'): par[idx[h.get('bone')]]=idx[h.get('parent')]
def M(p,qq,s):
    x,y,z,w=qq; m=np.eye(4); m[:3,:3]=np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])*s; m[:3,3]=p; return m
W=[None]*len(bones)
def wm(i):
    if W[i] is None: m=M(P[i],R[i],S[i]); W[i]=m if par[i]<0 else wm(par[i])@m
    return W[i]
IB=np.array([np.linalg.inv(wm(i)).T for i in range(len(bones))],np.float32)
def geom(g):
    o={}
    for vb in g.findall('vertexbuffer'):
        vs=vb.findall('vertex')
        if vb.get('positions')=='true': o['p']=np.array([xyz(v.find('position')) for v in vs],np.float32)
        if vb.get('normals')=='true': o['n']=np.array([xyz(v.find('normal')) for v in vs],np.float32)
        if int(vb.get('texture_coords') or 0): o['t']=np.array([[float(x) for x in (v.find('texcoord').get('u'),v.find('texcoord').get('v'))] for v in vs],np.float32)
    return o
def wts(e,n):
    L=[[] for _ in range(n)]
    for a in (e if e is not None else []): L[int(a.get('vertexindex'))].append((float(a.get('weight')),bid[int(a.get('boneindex'))]))
    J=np.zeros((n,4),np.uint8);Wt=np.zeros((n,4),np.float32)
    for i,l in enumerate(L):
        l=sorted(l,reverse=True)[:4] or [(1,0)]; s=sum(x[0] for x in l) or 1
        for k,(w,b) in enumerate(l): J[i,k]=b;Wt[i,k]=w/s
    return J,Wt
sh=r.find('sharedgeometry'); SG=geom(sh) if sh is not None else None; SW=wts(r.find('boneassignments'),len(SG['p'])) if SG else None
prims=[];ml=[];imgs=[]
OPT=json.loads(sys.argv[6]) if len(sys.argv)>6 else {}
def img(path,mode,nrm=None):
    im=Image.open(path).convert(mode); sz=OPT.get('tex',512)
    if max(im.size)>sz: im=im.resize((sz,sz),Image.LANCZOS)
    a=np.asarray(im).astype(np.float32)/255
    if nrm:
        n=np.asarray(Image.open(nrm).convert('RGB').resize(im.size,Image.LANCZOS)).astype(np.float32)/255*2-1
        sh=np.clip(.55+.5*(n[...,2]*.75+n[...,1]*.35-n[...,0]*.25),.35,1.25); a[...,:3]*=sh[...,None]
    c=a[...,:3]; l=(c@np.array([.3,.59,.11]))[...,None]
    if OPT.get('duo'):   # recolour: dark -> mid -> light by luminance
        d,m_,h_=[np.array(x,np.float32) for x in OPT['duo']]; t=np.clip(l*1.1,0,1); c=np.where(t<.5,d+(m_-d)*t*2,m_+(h_-m_)*(t*2-1))
    else: c=l+(c-l)*OPT.get('sat',.8)
    c=np.clip((c-.5)*OPT.get('con',1.12)+.47,0,1); a[...,:3]=c
    im=Image.fromarray((np.clip(a,0,1)*255).astype(np.uint8),mode)
    b=io.BytesIO(); im.save(b,'PNG')
    while len(buf)%4: buf.append(0)
    views.append({'buffer':0,'byteOffset':len(buf),'byteLength':b.tell()}); buf.extend(b.getvalue()); imgs.append({'bufferView':len(views)-1,'mimeType':'image/png'}); return len(imgs)-1
tris=0
for sm in r.find('submeshes'):
    m=sm.get('material'); base=m.split('/')[0]
    if base not in TEX: print('skip',m); continue
    if sm.get('usesharedvertices')=='true': g,(J,Wt)=SG,SW
    else: g=geom(sm.find('geometry')); J,Wt=wts(sm.find('boneassignments'),len(g['p']))
    f=np.array([[int(t.get(k)) for k in('v1','v2','v3')] for t in sm.find('faces')],np.uint16); tris+=len(f)
    if m not in [x['name'] for x in ml]:
        t=TEX[base]; im=Image.open(t[0]); al='A' in im.getbands() and im.getchannel('A').getextrema()[0]<100
        d={'name':m,'pbrMetallicRoughness':{'baseColorTexture':{'index':img(t[0],'RGBA' if al else 'RGB',t[1] if len(t)>1 else None)},'metallicFactor':0,'roughnessFactor':.9}}
        if al: d['alphaMode']='MASK'; d['doubleSided']=True
        if 'TWOSIDE' in m: d['doubleSided']=True
        ml.append(d)
    if not prims: g0,J0,W0=g,J,Wt
    if OPT.get('bloat'):
        q_=g['p']; bw=np.zeros(len(q_)); wn=[b.get('name').lower() for b in bones]
        for a_ in range(4): bw+=Wt[:,a_]*np.array([any(x in wn[z] for x in('spine','breast','hip','pelvis','torso','back','chest','root')) for z in J[:,a_]])
        t_=q_[bw>.5]; print('torso',t_.min(0),t_.max(0),[x for x in wn][:60]); c_=(t_.min(0)+t_.max(0))/2; hh=t_[:,1].max()-t_[:,1].min(); k=bw*np.exp(-((q_[:,1]-(t_[:,1].min()+hh*.45))/(hh*.38))**2)
        n_=g['n']; q_=q_+n_*(.03+.0*k[:,None]); d_=q_-c_; d_[:,1]=0; ax=np.array([1.25,0,1.25]); fw=OPT['bloat']; g['p']=(q_+d_*k[:,None]*fw[0]+np.array([fw[1],0,0])*k[:,None]).astype(np.float32)
    n=g['n']; n=n/np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-6)
    prims.append({'attributes':{'POSITION':add(g['p'],'VEC3',5126,34962,True),'NORMAL':add(n.astype(np.float32),'VEC3',5126,34962),'TEXCOORD_0':add(g['t'],'VEC2',5126,34962),'JOINTS_0':add(J,'VEC4',5121,34962),'WEIGHTS_0':add(Wt,'VEC4',5126,34962)},'indices':add(f.reshape(-1),'SCALAR',5123,34963),'material':[x['name'] for x in ml].index(m)})
if OPT.get('quills'):
    rs=np.random.RandomState(4); p=g0['p'];nn=g0['n']; up=np.array(OPT['up']);bk=np.array(OPT['back']); L_=OPT['len']; yy=p@bk
    c=[i for i in range(len(p)) if (nn[i]@up)>.15 and np.quantile(yy,.22)<yy[i]<np.quantile(yy,.80)]; c=rs.choice(c,min(OPT['quills'],len(c)),False)
    VP=[];VN=[];VT=[];VJ=[];VW=[];FF=[]
    for i in c:
        d=nn[i]*.75+bk*.75+rs.normal(0,.12,3); d/=np.linalg.norm(d); a=np.cross(d,[.3,.5,.8]); a/=np.linalg.norm(a); b=np.cross(d,a); ln=L_*rs.uniform(.6,1.15); b0=len(VP); w=L_*.055
        for k in range(3): an=k*2.0944; o=a*math.cos(an)+b*math.sin(an); VP.append(p[i]-d*L_*.1+o*w);VN.append(o);VT.append([.5,0])
        VP.append(p[i]+d*ln);VN.append(d);VT.append([.5,1]); VJ+= [J0[i]]*4; VW+=[W0[i]]*4; FF+=[[b0,b0+1,b0+3],[b0+1,b0+2,b0+3],[b0+2,b0,b0+3]]
    gr=np.zeros((32,4,3),np.uint8); t=np.linspace(0,1,32)[:,None,None]; gr[:]=np.array([28,20,15])*(1-t)+np.array([196,176,136])*t; bb=io.BytesIO(); Image.fromarray(gr).save(bb,'PNG')
    while len(buf)%4: buf.append(0)
    views.append({'buffer':0,'byteOffset':len(buf),'byteLength':bb.tell()}); buf.extend(bb.getvalue()); imgs.append({'bufferView':len(views)-1,'mimeType':'image/png'})
    ml.append({'name':'Quill','doubleSided':True,'pbrMetallicRoughness':{'baseColorTexture':{'index':len(imgs)-1},'metallicFactor':0,'roughnessFactor':.7}})
    f4=lambda x:np.array(x,np.float32)
    prims.append({'attributes':{'POSITION':add(f4(VP),'VEC3',5126,34962,True),'NORMAL':add(f4(VN),'VEC3',5126,34962),'TEXCOORD_0':add(f4(VT),'VEC2',5126,34962),'JOINTS_0':add(np.array(VJ,np.uint8),'VEC4',5121,34962),'WEIGHTS_0':add(f4(VW),'VEC4',5126,34962)},'indices':add(np.array(FF,np.uint16).reshape(-1),'SCALAR',5123,34963),'material':len(ml)-1})
nodes=[{'name':b.get('name').replace('.','_').replace(' ','_'),'translation':P[i].tolist(),'rotation':R[i].tolist(),'scale':S[i].tolist(),'children':[j for j in range(len(bones)) if par[j]==i]} for i,b in enumerate(bones)]
for n in nodes:
    if not n['children']: del n['children']
nodes.append({'name':'Mesh','mesh':0,'skin':0}); roots=[i for i in range(len(bones)) if par[i]<0]
nodes.append({'name':'Root','children':roots+[len(bones)]})
an=[]
for a in sk.find('animations'):
    nm=a.get('name')
    if CL and nm not in CL: continue
    ch=[];sa=[]
    for t in a.find('tracks'):
        i=idx.get(t.get('bone'))
        ks=t.find('keyframes').findall('keyframe')
        if i is None or not ks: continue
        T=[];Q=[];X=[];Sc=[]
        for k in ks:
            tt=round(float(k.get('time')),5)
            if T and tt<=T[-1]: continue
            T.append(tt); Q.append(qm(R[i],rot(k.find('rotate')) if k.find('rotate') is not None else np.array([0,0,0,1.]))); X.append(P[i]+(xyz(k.find('translate')) if k.find('translate') is not None else 0))
            s=k.find('scale'); Sc.append(S[i]*(xyz(s) if s is not None and s.get('x') else 1))
        for j in range(1,len(Q)):
            if np.dot(Q[j],Q[j-1])<0: Q[j]=-Q[j]
        ti=add(np.array(T,np.float32),'SCALAR',5126,None,True)
        for path,v,ty in(('rotation',Q,'VEC4'),('translation',X,'VEC3'),('scale',Sc,'VEC3')):
            v=np.array(v,np.float32)
            if path=='scale' and np.abs(v-S[i]).max()<1e-3: continue
            if path=='translation' and np.abs(v-P[i]).max()<1e-5: continue
            sa.append({'input':ti,'output':add(v,ty,5126),'interpolation':'LINEAR'}); ch.append({'sampler':len(sa)-1,'target':{'node':i,'path':path}})
    if ch: an.append({'name':CL[nm] if CL else nm,'channels':ch,'samplers':sa})
G={'asset':{'version':'2.0'},'scene':0,'scenes':[{'nodes':[len(nodes)-1]}],'nodes':nodes,'meshes':[{'primitives':prims}],'skins':[{'joints':list(range(len(bones))),'inverseBindMatrices':add(IB,'MAT4',5126)}],'materials':ml,'textures':[{'source':i} for i in range(len(imgs))],'images':imgs,'animations':an}
G['accessors']=acc;G['bufferViews']=views
while len(buf)%4: buf.append(0)
G['buffers']=[{'byteLength':len(buf)}]
js=json.dumps(G).encode(); js+=b' '*(-len(js)%4)
open(out,'wb').write(struct.pack('<III',0x46546C67,2,20+len(js)+8+len(buf))+struct.pack('<II',len(js),0x4E4F534A)+js+struct.pack('<II',len(buf),0x004E4942)+buf)
print(out.split('/')[-1],'tris',tris,'bones',len(bones),[a['name'] for a in an])
