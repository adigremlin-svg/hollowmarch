"""Hollowmarch foe kit (v140): sculpts a creature from soft volumes, hands it to Blender for materials, decimation, UVs and Cycles baking,
skins it and writes a GLB. Model space: y up, z forward, feet at y=0, humanoids in a T-pose. In Blender the figure stands on the XY plane."""
import numpy as np, math, json, struct, os, io, sys
from scipy.ndimage import map_coordinates, gaussian_filter
from skimage.measure import marching_cubes
A=lambda *v: np.array(v,dtype=float)
_r=np.random.default_rng(7); _N=[gaussian_filter(_r.standard_normal((48,48,48)),s,mode='wrap') for s in (1.0,1.0,1.0)]; _N=[n/n.std() for n in _N]
def noise(P,f,i=0):
    c=(np.asarray(P)*f*1.7).T%48; return map_coordinates(_N[i%3],c,order=1,mode='grid-wrap')
def fbm(P,f,o=3): return sum(noise(P+i*3.1,f*2**i,i)*.5**i for i in range(o))
def rotm(rx=0,ry=0,rz=0):
    x,y,z=(math.radians(v) for v in (rx,ry,rz)); cx,sx,cy,sy,cz,sz=math.cos(x),math.sin(x),math.cos(y),math.sin(y),math.cos(z),math.sin(z)
    return A([cz,-sz,0],[sz,cz,0],[0,0,1])@A([cy,0,sy],[0,1,0],[-sy,0,cy])@A([1,0,0],[0,cx,-sx],[0,sx,cx])
def look(d,up=(0,1,0)):
    d=np.array(d,float); d/=np.linalg.norm(d); u=np.array(up,float)
    if abs(d@u)/np.linalg.norm(u)>.97: u=A(0,0,1) if abs(d[2])<.9 else A(1,0,0)
    x=np.cross(u,d); x/=np.linalg.norm(x); return np.stack([x,np.cross(d,x),d],1)   # columns: side, up, along
def spline(pts,n):
    p=np.array(pts,float)
    if len(p)==2: return p[0]+(p[1]-p[0])*np.linspace(0,1,n)[:,None]
    q=np.vstack([2*p[0]-p[1],p,2*p[-1]-p[-2]]); t=np.linspace(0,len(p)-1-1e-6,n); i=t.astype(int); u=(t-i)[:,None]; a,b,c,d=q[i],q[i+1],q[i+2],q[i+3]
    return .5*(2*b+(c-a)*u+(2*a-5*b+4*c-d)*u*u+(3*b-a-3*c+d)*u**3)
SH={'H':'Hips','S':'Spine','S1':'Spine1','S2':'Spine2','N':'Neck','HD':'Head'}
for s,n in (('L','Left'),('R','Right')): SH.update({s+'sh':n+'Shoulder',s+'a':n+'Arm',s+'f':n+'ForeArm',s+'h':n+'Hand',s+'u':n+'UpLeg',s+'l':n+'Leg',s+'t':n+'Foot',s+'o':n+'ToeBase'})
class Fig:
    def __init__(s,key,vox=.0095,tris=2800,tex=512,**meta):
        s.key=key;s.vox=vox;s.tris=tris;s.tex=tex;s.meta=dict(key=key,chains=[],spin=[],**meta); s.layers={}; s.hard=[]; s.bones=[]; s.par={}; s.pos={}; s.cur='body'; s.rig=None; s.soft=.035; s.lw={}; s.wfn={}; s.clips=None
    # ---- skeleton
    def bone(s,n,par,p):
        par=s.b(par) if par else None; s.bones.append(n); s.par[n]=par; s.pos[n]=np.array(p,float); return n
    def b(s,n): return SH.get(n,n) if SH.get(n,n) in s.pos else n
    def J(s,n): return s.pos[s.b(n)]
    def human(s,H=1.9,leg=.49,sh=.19,hip=.095,arm=(.29,.27),neck=.085,chestz=0,foot=.15,lz=0):
        s.rig='human'; s.H=H; L=leg*H; top=H-L; B=s.bone; T=top*.60; h=L+.02*H
        B('Hips',None,(0,h,0)); B('Spine','Hips',(0,h+T*.2,0)); B('Spine1','Spine',(0,h+T*.45,chestz*.5)); B('Spine2','Spine1',(0,h+T*.7,chestz)); ny=h+T*1.02; B('Neck','Spine2',(0,ny,chestz)); B('Head','Neck',(0,ny+neck*H*.55,chestz+.01*H))
        sy=h+T*.93
        for q,n in ((1,'Left'),(-1,'Right')):
            x=sh*H*.5; B(n+'Shoulder','Spine2',(q*x*.3,sy-.01*H,chestz)); B(n+'Arm',n+'Shoulder',(q*x*1.05,sy,chestz)); a,f=arm[0]*H*.55,arm[1]*H*.55
            B(n+'ForeArm',n+'Arm',(q*(x*1.05+a),sy,chestz)); B(n+'Hand',n+'ForeArm',(q*(x*1.05+a+f),sy,chestz))
        for q,n in ((1,'Left'),(-1,'Right')):
            x=hip*H; B(n+'UpLeg','Hips',(q*x*.8,L,lz)); B(n+'Leg',n+'UpLeg',(q*x*.95,L*.52,lz+.01*H)); B(n+'Foot',n+'Leg',(q*x*1.05,.045*H,lz-.015*H)); B(n+'ToeBase',n+'Foot',(q*x*1.1,.018*H,lz-.015*H+foot*H*.55))
        return s
    # ---- volumes. every call appends to the current layer; bone may be a name or a list [(bone,weight point)...]
    def layer(s,n,soft=None,share=1.0):
        s.cur=n; s.layers.setdefault(n,[]); s.lw[n]=(soft or s.soft,share); return s
    def _p(s,f,lo,hi,bone,mat,k,op): s.layers.setdefault(s.cur,[]); s.lw.setdefault(s.cur,(s.soft,1.0)); s.layers[s.cur].append((f,np.array(lo,float),np.array(hi,float),s.b(bone) if bone else None,mat,k,op))
    def cap(s,a,b,ra,rb,bone,mat,k=.02,op='+',flat=None):
        """tapered capsule; flat=(sx,sy,sz) squashes space around its middle"""
        a=np.array(a,float);b=np.array(b,float); m=(a+b)/2; F=np.array(flat or (1,1,1),float)
        def f(P):
            Q=(P-m)/F; u=(a-m)/F; d=(b-m)/F-u; l=max(d@d,1e-9); t=np.clip(((Q-u)@d)/l,0,1); return (np.linalg.norm(Q-u-t[...,None]*d,axis=-1)-(ra+(rb-ra)*t))*F.min()
        r=max(ra,rb)*F.max(); s._p(f,np.minimum(a,b)-r,np.maximum(a,b)+r,bone,mat,k,op)
    def ell(s,c,r,bone,mat,k=.02,op='+',rot=None,cut=None):
        """ellipsoid; cut=(normal, offset) keeps the side below the plane"""
        c=np.array(c,float); r=np.array(r if np.ndim(r) else (r,)*3,float); M=rotm(*rot) if rot is not None and np.ndim(rot)==1 else (np.eye(3) if rot is None else rot)
        cu=[(np.array(n,float)/np.linalg.norm(n),o) for n,o in (cut if isinstance(cut,list) else [cut])] if cut else []
        def f(P):
            Q=(P-c)@M; n=np.linalg.norm(Q/r,axis=-1); g=np.linalg.norm(Q/(r*r),axis=-1)+1e-9; d=n*(n-1)/g; d=np.where(n<.15,-r.min()*.85,d)
            for nn,o in cu: d=np.maximum(d,(P-c)@nn-o)
            return d
        R=np.sqrt((M**2)@(r**2)); s._p(f,c-R,c+R,bone,mat,k,op)
    def box(s,c,h,bone,mat,k=.006,op='+',rot=None,rd=.01):
        c=np.array(c,float);h=np.array(h,float); M=rotm(*rot) if rot is not None and np.ndim(rot)==1 else (np.eye(3) if rot is None else rot)
        def f(P): q=np.abs((P-c)@M)-h+rd; return np.linalg.norm(np.maximum(q,0),axis=-1)+np.minimum(q.max(-1),0)-rd
        R=np.abs(M)@h; s._p(f,c-R,c+R,bone,mat,k,op)
    def tube(s,pts,r0,r1,bone,mat,k=.01,n=None,op='+'):
        q=spline(pts,n or max(2,(len(pts)-1)*4+1)); m=len(q)-1
        for i in range(m):
            t0,t1=i/m,(i+1)/m; bn=bone if isinstance(bone,str) else bone[min(len(bone)-1,int(t0*len(bone)))]; s.cap(q[i],q[i+1],r0+(r1-r0)*t0,r0+(r1-r0)*t1,bn,mat,k,op)
    def skirt(s,y0,y1,r0,r1,bone,mat,k=.01,z=0,hem=0,seed=1,folds=9,fd=.06,split=None,cx=0):
        """cloth cone: r0 at y0 (top) -> r1 at y1 (bottom), (rx,rz) pairs, folded, with a torn hem"""
        r0=np.array(r0,float);r1=np.array(r1,float); rn=np.random.default_rng(abs(int(seed))); ph=rn.uniform(0,6.28,4)
        z0,z1=(z if np.ndim(z) else (z,z))
        def f(P):
            t=np.clip((y0-P[...,1])/(y0-y1),0,1); rx=r0[0]+(r1[0]-r0[0])*t; rz=r0[1]+(r1[1]-r0[1])*t; x=(P[...,0]-cx)/rx; zz=(P[...,2]-(z0+(z1-z0)*t))/rz; a=np.arctan2(zz,x); R=np.hypot(x,zz)
            w=1+fd*t*(np.sin(a*folds+ph[0])+.5*np.sin(a*(folds*2-3)+ph[1])); d=(R-w)*np.minimum(rx,rz)*.9
            hm=hem*(.5+.5*np.sin(a*5+ph[2]))*(.5+.5*np.sin(a*11+ph[3])) if hem else 0
            return np.maximum(np.maximum(d,P[...,1]-y0),y1+hm-P[...,1])
        R=np.maximum(r0,r1)*(1+2*fd); s._p(f,(cx-R[0],y1,min(z0,z1)-R[1]),(cx+R[0],y0,max(z0,z1)+R[1]),bone,mat,k,'+')
    # ---- hard parts: real polygon meshes (horns, blades, spikes, rags)
    def mesh(s,V,F,mat,bone,Vh=None,Fh=None,W=None,smooth=True,two=False): s.hard.append(dict(two=two,V=np.array(V,float),F=F,mat=mat,bone=bone if W is not None else s.b(bone),Vh=np.array(Vh if Vh is not None else V,float),Fh=Fh or F,W=W,smooth=smooth))
    def horn(s,pts,r0,r1,bone,mat,rad=5,seg=6,ridge=.1,flat=1,tw=0):
        def g(rad,seg,ridge):
            q=spline(pts,seg+1); V=[];F=[]; T=np.gradient(q,axis=0); X=None
            for i in range(seg+1):
                d=T[i]/np.linalg.norm(T[i])
                if X is None: X=look(d)[:,0]
                X=X-d*(X@d); X/=np.linalg.norm(X); Y=np.cross(d,X); t=i/seg; r=(r0+(r1-r0)*t**1.1)*(1+(ridge if i%2 else -ridge)*(1-t))
                for j in range(rad): a=j/rad*2*math.pi+tw*t; V.append(q[i]+X*math.cos(a)*r+Y*math.sin(a)*r*flat)
            V.append(q[-1]+(q[-1]-q[-2])*.2)
            for i in range(seg):
                for j in range(rad): a=i*rad+j;b=i*rad+(j+1)%rad; F.append((a,b,b+rad,a+rad))
            e=len(V)-1
            for j in range(rad): F.append((seg*rad+j,seg*rad+(j+1)%rad,e))
            F.append(tuple(range(rad))[::-1]); return V,F
        V,F=g(rad,seg,0); Vh,Fh=g(12,seg*4,ridge)
        W=None
        if not isinstance(bone,str): W=s.chainw(bone)
        s.mesh(V,F,mat,bone,Vh,Fh,W)
    def chainw(s,chain):
        ch=[s.b(c) for c in chain]; P=np.array([s.pos[c] for c in ch])
        def w(V):
            out=[]
            for v in V:
                best=(1e9,0,0)
                for i in range(len(P)-1):
                    d=P[i+1]-P[i]; t=np.clip((v-P[i])@d/max(d@d,1e-9),0,1); e=np.linalg.norm(v-P[i]-d*t)
                    if e<best[0]-1e-6: best=(e,i,t)
                _,i,t=best; u=max(0,t*2-1)*.5 if i<len(P)-2 else 0; lo=max(0,1-t*2)*.5 if i>0 else 0
                e={ch[i]:1-u-lo}; 
                if u: e[ch[i+1]]=e.get(ch[i+1],0)+u
                if lo: e[ch[i-1]]=e.get(ch[i-1],0)+lo
                out.append(e)
            return out
        return w
    def chain(s,name,par,pts,n,amp=6,freq=1.7,trail=0,atk=0,ax='xz',bend=0):
        """a limb that the game sways by itself; returns its bone names"""
        q=spline(pts,n+1); out=[]; p=s.b(par)
        for i in range(n+1): p=s.bone(f'{name}{i}',p,q[i]); out.append(p)
        s.meta['chains'].append(dict(n=name,c=n,amp=amp,freq=freq,trail=trail,atk=atk,ax=ax)); return out
    def spike(s,at,d,l,r,bone,mat,n=5,mid=.3,flat=1,tip=0):
        M=look(d); V=[];F=[]; at=np.array(at,float)
        for h,q in ((0,.72),(mid,1)):
            for j in range(n): a=j/n*2*math.pi; V.append(at+M@A(math.cos(a)*r*q,math.sin(a)*r*q*flat,h*l))
        V.append(at+M@A(0,0,l))
        for j in range(n): k=(j+1)%n; F+= [(j,k,n+k,n+j),(n+j,n+k,2*n)]
        s.mesh(V,F,mat,bone,smooth=False)
    def blade(s,at,d,up,prof,th,bone,mat,ridge=True):
        """flat blade. prof: outline [(along, across)...] closed polygon, drawn in the plane of d (along) and up (across); th: half thickness"""
        M=look(d,up); at=np.array(at,float); V=[];F=[]; n=len(prof); P=np.array(prof,float); c=P.mean(0)
        for x,y in prof: V.append(at+M@A(0,y,x))
        q=[(c+(p-c)*.72) for p in P]
        for sd in (1,-1):
            for x,y in q: V.append(at+M@A(sd*th,y,x))
        for j in range(n):
            k=(j+1)%n; F.append((j,k,n+k,n+j)); F.append((k,j,2*n+j,2*n+k))
        F.append(tuple(range(n,2*n))); F.append(tuple(range(2*n,3*n))[::-1]); s.mesh(V,F,mat,bone,smooth=False)
    def rag(s,a,b,w0,w1,bone,mat,seed=0,nx=4,ny=5,n=(0,0,1),belly=.03,th=.004,side=None,torn=.25):
        """hanging cloth between a (top middle) and b (bottom middle)"""
        rn=np.random.default_rng(abs(int(seed))); a=np.array(a,float);b=np.array(b,float); d=b-a; L=np.linalg.norm(d); nn=np.array(n,float); X=np.cross(d/L,nn) if side is None else np.array(side,float); X/=np.linalg.norm(X); nn=np.cross(X,d/L); jag=[rn.uniform(0,torn) for _ in range(nx+1)]
        def g(nx2,ny2,th):
            V=[];F=[]
            for sd in (1,-1):
                for j in range(ny2+1):
                    for i in range(nx2+1):
                        u=i/nx2; t=j/ny2; jg=np.interp(u*nx,range(nx+1),jag); tt=t*(1-jg); w=w0+(w1-w0)*tt**.8; V.append(a+d*tt+X*(u*2-1)*w+nn*(belly*math.sin(tt*2.6)*(1-(u*2-1)**2*.6)+.012*math.sin(u*9+seed)*tt+sd*th))
            m=(nx2+1)*(ny2+1); q=lambda i,j,o: o+j*(nx2+1)+i
            for j in range(ny2):
                for i in range(nx2): F.append((q(i,j,m),q(i,j+1,m),q(i+1,j+1,m),q(i+1,j,m))); F.append((q(i,j,0),q(i+1,j,0),q(i+1,j+1,0),q(i,j+1,0)))
            return V,F
        V,F=g(nx,ny,th); Vh,Fh=g(nx*4,ny*4,th); s.mesh(V,F,mat,bone,Vh,Fh,None if isinstance(bone,str) else s.chainw(bone),two=True)
    def ball(s,c,r,bone,mat):
        V=[np.array(c,float)+np.array(r)*A(*p) for p in ((1,0,0),(-1,0,0),(0,1,0),(0,-1,0),(0,0,1),(0,0,-1))]; s.mesh(V,[(0,2,4),(2,1,4),(1,3,4),(3,0,4),(2,0,5),(1,2,5),(3,1,5),(0,3,5)],mat,bone)
    # ---- meshing
    def _grid(s,pr):
        add=[p for p in pr if p[6]=='+']; lo=np.min([p[1] for p in add],0)-.03; hi=np.max([p[2] for p in add],0)+.03; h=s.vox; n=np.ceil((hi-lo)/h).astype(int)+1
        D=np.full(n,.06,np.float32); ax=[lo[i]+h*np.arange(n[i]) for i in range(3)]
        for f,a,b,bn,mt,k,op in pr:
            m=max(.02,k*1.2)+2*h; i0=np.maximum(0,np.floor((a-m-lo)/h).astype(int)); i1=np.minimum(n,np.ceil((b+m-lo)/h).astype(int)+1)
            if (i1<=i0).any(): continue
            sl=tuple(slice(x,y) for x,y in zip(i0,i1)); G=np.stack(np.meshgrid(*[ax[i][sl[i]] for i in range(3)],indexing='ij'),-1); d=f(G).astype(np.float32); c=D[sl]
            if op=='+': hh=np.maximum(k-np.abs(d-c),0)/max(k,1e-6); D[sl]=np.minimum(d,c)-hh*hh*k*.25
            else: d=-d; hh=np.maximum(k-np.abs(d-c),0)/max(k,1e-6); D[sl]=np.maximum(d,c)+hh*hh*k*.25
        V,F,N,_=marching_cubes(D,0,spacing=(h,)*3); return V+lo,F,N
    def attr(s,pr,V,soft):
        """per vertex: material and bone weights, from the nearest volumes"""
        nb=len(s.bones); DB=np.full((len(V),nb),9.,np.float32); best=np.full(len(V),9.); mat=np.empty(len(V),object)
        for f,a,b,bn,mt,k,op in pr:
            I=np.where(((V>a-.09)&(V<b+.09)).all(1))[0]
            if not len(I): continue
            d=f(V[I])
            if op=='+':
                if bn: j=s.bones.index(bn); DB[I,j]=np.minimum(DB[I,j],d)
                u=d<best[I]-1e-6; best[I[u]]=d[u]; mat[I[u]]=mt
            elif mt: u=np.abs(d)<s.vox*1.3; mat[I[u]]=mt; best[I[u]]=-9
        j=DB.argmin(1); d0=DB[np.arange(len(V)),j]; W=np.exp(-np.clip((DB-d0[:,None])/soft,0,30)**1.0*2.2)
        near=np.zeros((nb,nb),bool); pi=[s.bones.index(s.par[b]) if s.par[b] else -1 for b in s.bones]
        for i in range(nb):
            near[i,i]=1
            if pi[i]>=0: near[i,pi[i]]=near[pi[i],i]=1
        near2=(near.astype(int)@near.astype(int))>0
        for a in range(nb):       # left and right thigh share the hips, never each other
            for b in range(nb):
                if a!=b and s.bones[a][:4]!=s.bones[b][:4] and {s.bones[a][:4],s.bones[b][:4]}=={'Left','Righ'}: near2[a,b]=0
        W*=near2[j]; W[W<.04]=0; return mat,W/W.sum(1,keepdims=True)
    def weights(s,V,layer):
        if layer in s.wfn: return s.wfn[layer](V)
        pr=s.layers[layer]; return s.attr(pr,V,s.lw[layer][0])[1]
# ---------- GLB
def glb(path,f,V,N,UV,W,F,tex,emi,clips):
    """V,N,UV,W: per corner vertex; clips: {name:(dur,{bone:(quats)},{bone:pos})}"""
    nb=len(f.bones); idx=np.argsort(-W,1)[:,:4]; w=np.take_along_axis(W,idx,1); w=np.round(w/w.sum(1,keepdims=True)*255).astype(int); w[:,0]+=255-w.sum(1); idx[w==0]=0
    B=bytearray(); bv=[]; ac=[]
    def acc(a,ct,ty,tgt=None,mm=False,norm=False):
        while len(B)%4: B.append(0)
        a=np.ascontiguousarray(a); bv.append({'buffer':0,'byteOffset':len(B),'byteLength':a.nbytes,**({'target':tgt} if tgt else {})}); B.extend(a.tobytes()); d={'bufferView':len(bv)-1,'componentType':ct,'count':len(a),'type':ty}
        if norm: d['normalized']=True
        if mm: d['min']=np.atleast_1d(a.min(0)).tolist(); d['max']=np.atleast_1d(a.max(0)).tolist()
        ac.append(d); return len(ac)-1
    at={'POSITION':acc(V.astype('<f4'),5126,'VEC3',34962,True),'NORMAL':acc(N.astype('<f4'),5126,'VEC3',34962),'TEXCOORD_0':acc(UV.astype('<f4'),5126,'VEC2',34962),'JOINTS_0':acc(idx.astype('<u1'),5121,'VEC4',34962),'WEIGHTS_0':acc(w.astype('<u1'),5121,'VEC4',34962,norm=True)}
    ix=acc(F.astype('<u2' if len(V)<65536 else '<u4').ravel(),5123 if len(V)<65536 else 5125,'SCALAR',34963); M=np.tile(np.eye(4,dtype='<f4'),(nb,1,1))
    for i,b in enumerate(f.bones): M[i,3,:3]=-f.pos[b]
    ib=acc(M.reshape(nb,16),5126,'MAT4'); nodes=[{'name':'Figure','children':[1]+[i+2 for i,b in enumerate(f.bones) if not f.par[b]]},{'name':'body','mesh':0,'skin':0}]
    for i,b in enumerate(f.bones):
        p=f.par[b]; t=f.pos[b]-(f.pos[p] if p else 0); n={'name':b,'translation':[round(float(x),5) for x in t]}; ch=[j+2 for j,c in enumerate(f.bones) if f.par[c]==b]
        if ch: n['children']=ch
        nodes.append(n)
    img=[];tx=[]
    for t in (tex,emi):
        if t is None: continue
        while len(B)%4: B.append(0)
        bv.append({'buffer':0,'byteOffset':len(B),'byteLength':len(t)}); B.extend(t); img.append({'bufferView':len(bv)-1,'mimeType':'image/webp'}); tx.append({'sampler':0,'extensions':{'EXT_texture_webp':{'source':len(img)-1}}})
    mat={'name':f.key,'pbrMetallicRoughness':{'baseColorTexture':{'index':0},'metallicFactor':0,'roughnessFactor':.85}}
    if emi is not None: mat['emissiveTexture']={'index':1}; mat['emissiveFactor']=[1,1,1]
    an=[]
    for nm,(dur,Q,P) in clips.items():
        sm=[];chn=[]
        for path_,D in (('rotation',Q),('translation',P)):
            for b,a in D.items():
                a=np.asarray(a,'<f4'); t=acc(np.linspace(0,dur,len(a)).astype('<f4'),5126,'SCALAR',mm=True); sm.append({'input':t,'output':acc(a,5126,'VEC4' if path_=='rotation' else 'VEC3'),'interpolation':'LINEAR'}); chn.append({'sampler':len(sm)-1,'target':{'node':f.bones.index(b)+2,'path':path_}})
        an.append({'name':nm,'samplers':sm,'channels':chn})
    J={'asset':{'version':'2.0','generator':'Hollowmarch foe kit, Blender'},'scene':0,'scenes':[{'nodes':[0],'extras':f.meta}],'nodes':nodes,'meshes':[{'primitives':[{'attributes':at,'indices':ix,'material':0}]}],'skins':[{'joints':[i+2 for i in range(nb)],'inverseBindMatrices':ib}],'materials':[mat],'textures':tx,'images':img,'samplers':[{'magFilter':9729,'minFilter':9987}],'accessors':ac,'bufferViews':bv,'buffers':[{'byteLength':0}],'extensionsUsed':['EXT_texture_webp'],'extensionsRequired':['EXT_texture_webp']}
    if an: J['animations']=an
    while len(B)%4: B.append(0)
    J['buffers'][0]['byteLength']=len(B); j=json.dumps(J,separators=(',',':')).encode(); j+=b' '*(-len(j)%4)
    open(path,'wb').write(struct.pack('<III',0x46546C67,2,28+len(j)+len(B))+struct.pack('<II',len(j),0x4E4F534A)+j+struct.pack('<II',len(B),0x004E4942)+bytes(B))
