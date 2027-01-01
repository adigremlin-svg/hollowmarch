"""python build.py NAME [SIZE] [WORK]: raw model + new parts -> WORK/NAME.npz (mesh, weights) + NAME_c.png + NAME_e.png"""
from kit import *
import kit
from mathutils.geometry import barycentric_transform
TO=Matrix.Scale(U,4)
def load(name,raw):
    bpy.ops.wm.read_factory_settings(use_empty=True); kit._M.clear(); kit.PARTS.clear()
    bpy.ops.import_scene.gltf(filepath=f'{raw}/{name}.glb'); arm=next(o for o in bpy.data.objects if o.type=='ARMATURE'); arm.data.pose_position='REST'; bpy.context.view_layer.update()
    ob=max([o for o in bpy.data.objects if o.type=='MESH' and o.vertex_groups],key=lambda o:len(o.data.vertices)); me=ob.data; M=TO@ob.matrix_world
    B={b.name.replace('mixamorig:',''):TO@(arm.matrix_world@b.head_local) for b in arm.data.bones}; names=[g.name.replace('mixamorig:','') for g in ob.vertex_groups]
    W=[{names[g.group]:g.weight for g in v.groups if g.weight>.004} for v in me.vertices]; V=[M@v.co for v in me.vertices]; F=[tuple(p.vertices) for p in me.polygons]
    uv=me.uv_layers[0].data; UVs=[[tuple(uv[l].uv) for l in p.loop_indices] for p in me.polygons]
    img=next(n.image for m in me.materials for n in m.node_tree.nodes if n.type=='TEX_IMAGE'); w,h=img.size; px=np.array(img.pixels[:],dtype=np.float32).reshape(h,w,-1)[:,:,:3]
    for o in list(bpy.data.objects): bpy.data.objects.remove(o)
    return dict(name=name,V=V,F=F,UV=UVs,W=W,B=B,px=px)
def dom(w): return max(w,key=w.get) if w else ''
def resize(c,bones,s,pivot=None):
    """makes the part that follows the bones larger or smaller around the first of them"""
    p=pivot or c['B'][bones[0]]; s=Vector(s if isinstance(s,(tuple,list)) else (s,)*3)
    for i,v in enumerate(c['V']):
        k=sum(c['W'][i].get(b,0) for b in bones)
        if k>.01: c['V'][i]=p+Vector([(v[j]-p[j])*(1+(s[j]-1)*min(1,k)) for j in range(3)])
def drop(c,test):
    """removes faces; test(centre, main bone, mean colour) is true for the ones to go"""
    h,w,_=c['px'].shape; F=[];UV=[];n=0
    for f,u in zip(c['F'],c['UV']):
        p=sum((c['V'][i] for i in f),Vector())/len(f); b={}
        for i in f:
            for k,q in c['W'][i].items(): b[k]=b.get(k,0)+q
        cu=sum(a[0] for a in u)/len(u); cv=sum(a[1] for a in u)/len(u); col=c['px'][min(h-1,int(cv%1*h)),min(w-1,int(cu%1*w))]
        if test(p,dom(b),col): n+=1; continue
        F.append(f);UV.append(u)
    c['F'],c['UV']=F,UV; print(c['name'],'removed',n)
def hsv(px):
    mx=px.max(-1); mn=px.min(-1); d=mx-mn+1e-6; r,g,b=px[...,0],px[...,1],px[...,2]; h=np.where(mx==r,((g-b)/d)%6,np.where(mx==g,(b-r)/d+2,(r-g)/d+4))/6; return h,np.where(mx>0,d/np.maximum(mx,1e-5),0),mx
def dye(px,mask,col,k=1.0,gain=1.0,ref=None):
    """recolours the masked part: keeps its light and dark, takes the new colour (srgb hex)"""
    L=px@np.array([.3,.59,.11],np.float32); m=np.clip(mask,0,1)[...,None]*k; c=np.array([int(col[i:i+2],16)/255 for i in (0,2,4)],np.float32); ref=ref or max(.05,float(np.percentile(L[mask>.5],80)) if (mask>.5).any() else .3); q=(L/ref)[...,None]*gain
    return px*(1-m)+np.clip(c*np.where(q<1,q,1+(q-1)*.8),0,1)*m
def contrast(px,k=1.15,mid=.32,sat=1.0):
    L=(px@np.array([.3,.59,.11],np.float32))[...,None]; px=L+(px-L)*sat; return np.clip((px-mid)*k+mid,0,1)
def soft(m,n=2):
    for _ in range(n): m=(m+np.roll(m,1,0)+np.roll(m,-1,0)+np.roll(m,1,1)+np.roll(m,-1,1))/5
    return m
def band(h,a,b,w=.03):  # hue window, wraps
    d=np.minimum((h-a)%1,(b-h)%1); inside=((h-a)%1)<=((b-a)%1); return np.where(inside,1.0,np.clip(1-np.minimum((a-h)%1,(h-b)%1)/w,0,1))
def image(name,a):
    im=bpy.data.images.new(name,a.shape[1],a.shape[0]); q=np.ones((*a.shape[:2],4),np.float32); q[...,:3]=a; im.pixels=q.ravel().tolist(); im.pack(); return im
def skinmat(c,glow=None,wear=.35,grain=.35):
    """the repainted figure: its picture, deeper creases, worn edges, dust from the ground, fine grain"""
    m=bpy.data.materials.new('body'); m.use_nodes=True; nt=m.node_tree; N=nt.nodes; L=nt.links; b=N['Principled BSDF']; uv=N.new('ShaderNodeUVMap'); uv.uv_map='old'
    t=N.new('ShaderNodeTexImage'); t.image=image('skin',c['px']); L.new(uv.outputs[0],t.inputs[0]); g=N.new('ShaderNodeNewGeometry')
    def mix(a,bb,f,mode='MIX'):
        x=N.new('ShaderNodeMix'); x.data_type='RGBA'; x.blend_type=mode
        for s,v in ((0,f),(6,a),(7,bb)):
            if hasattr(v,'links'): L.new(v,x.inputs[s])
            else: x.inputs[s].default_value=v
        return x.outputs[2]
    def noise_(s,d=6): n=N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=s; n.inputs['Detail'].default_value=d; L.new(g.outputs['Position'],n.inputs['Vector']); return n.outputs[0]
    def rng(v,a,bb,x=0,y=1): r=N.new('ShaderNodeMapRange'); [setattr(r.inputs[i],'default_value',q) for i,q in ((1,a),(2,bb),(3,x),(4,y))]; L.new(v,r.inputs[0]); return r.outputs[0]
    def mul(a,bb): q=N.new('ShaderNodeMath'); q.operation='MULTIPLY'; L.new(a,q.inputs[0]); L.new(bb,q.inputs[1]); return q.outputs[0]
    col=t.outputs[0]; n1=noise_(.8); n2=noise_(7,3)
    col=mix(col,(.55,.5,.46,1),rng(n1,.48,.72,0,.55),'MULTIPLY'); v=N.new('ShaderNodeCombineColor'); q=rng(n2,.3,.7,1-grain*.6,1+grain*.5); [L.new(q,v.inputs[i]) for i in range(3)]; col=mix(col,v.outputs[0],1.0,'MULTIPLY')
    sp=N.new('ShaderNodeSeparateXYZ'); L.new(g.outputs['Position'],sp.inputs[0]); col=mix(col,(.10,.078,.058,1),mul(rng(sp.outputs[2],4.2,.2,0,.75),rng(n1,.35,.6,.35,1)))
    bv=N.new('ShaderNodeBevel'); bv.inputs[0].default_value=.10; bv.samples=6; dt=N.new('ShaderNodeVectorMath'); dt.operation='DOT_PRODUCT'; L.new(bv.outputs[0],dt.inputs[0]); L.new(g.outputs['Normal'],dt.inputs[1]); ed=mul(rng(dt.outputs['Value'],.995,.90),rng(n1,.40,.56,.15,wear)); col=mix(col,mix(col,(1,.95,.86,1),.45,'SCREEN'),ed)
    ao=N.new('ShaderNodeAmbientOcclusion'); ao.inputs['Distance'].default_value=1.3; ao.samples=8; a2=N.new('ShaderNodeCombineColor'); q=rng(ao.outputs['AO'],.15,.95,.25,1.08); [L.new(q,a2.inputs[i]) for i in range(3)]; col=mix(col,a2.outputs[0],1.0,'MULTIPLY')
    L.new(col,b.inputs['Base Color']); b.inputs['Roughness'].default_value=.9; b.inputs['Specular IOR Level'].default_value=.2
    if glow is not None:
        e=N.new('ShaderNodeTexImage'); e.image=image('glow',glow); L.new(uv.outputs[0],e.inputs[0]); L.new(e.outputs[0],b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value=.8
    return m
def finish(c,out,size=1024,glow=None,density=1.0,wear=.35,gain=1.0,esize=None,static=False,docull=True,mask=None):
    """joins figure and parts, lays them out on one picture, bakes, writes the mesh"""
    objs=[]; Wn=[]
    if docull: cull(c)
    if c and c['F']:
        used=sorted({i for f in c['F'] for i in f}); mp={j:i for i,j in enumerate(used)}; me=bpy.data.meshes.new('body'); me.from_pydata([c['V'][i] for i in used],[],[[mp[i] for i in f] for f in c['F']]); l=me.uv_layers.new(name='old'); l.data.foreach_set('uv',[v for u in c['UV'] for p in u for v in p]); me.materials.append(skinmat(c,glow,wear))
        # welded normals: the picture's seams must not show as edges
        key={}; nr=[Vector() for _ in used]; 
        for p in me.polygons:
            for i in p.vertices: k=tuple(round(x,3) for x in me.vertices[i].co); key.setdefault(k,Vector()); key[k]+=p.normal*p.area
        me.shade_smooth(); me.normals_split_custom_set_from_vertices([key[tuple(round(x,3) for x in v.co)].normalized() for v in me.vertices]) 
        o=bpy.data.objects.new('body',me); bpy.context.collection.objects.link(o); objs.append(o); Wn+= [c['W'][i] for i in used]; nb=len(me.polygons)
    else: nb=0
    from mathutils.kdtree import KDTree
    if c: kd=KDTree(len(c['V0'])); [kd.insert(v,i) for i,v in enumerate(c['V0'])]; kd.balance()
    for o,bn in kit.PARTS:
        l=o.data.uv_layers.new(name='old')
        for v in o.data.vertices:
            if isinstance(bn,dict): Wn.append(bn)
            elif bn!='body': Wn.append({bn:1.0})
            else:
                w={}; 
                for _,i,d in kd.find_n(v.co,6):
                    for k,q in c['W0'][i].items(): w[k]=w.get(k,0)+q/(d+.15)
                Wn.append(w)
        objs.append(o)
    print('parts tris',sum(len(p.vertices)-2 for o,_ in kit.PARTS for p in o.data.polygons),'body',nb)
    if static:  # remember which shape each face belongs to
        for o in objs: a=o.data.attributes.new('pid','INT','FACE'); a.data.foreach_set('value',[o.get('pid',0)]*len(o.data.polygons))
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active=objs[0]; bpy.ops.object.join(); ob=bpy.context.object; me=ob.data
    pos=[v.co.copy() for v in me.vertices]
    nw=me.uv_layers.new(name='new'); me.uv_layers.active=nw; old=me.uv_layers['old']
    bpy.ops.object.mode_set(mode='EDIT'); bm=bmesh.from_edit_mesh(me); bm.faces.ensure_lookup_table()
    for i,f in enumerate(bm.faces): f.select=i>=nb
    bmesh.update_edit_mesh(me); bpy.context.scene.tool_settings.use_uv_select_sync=False
    if len(bm.faces)>nb: bpy.ops.uv.smart_project(angle_limit=1.05,island_margin=0,area_weight=.2)
    bpy.ops.object.mode_set(mode='OBJECT')
    o2=me.uv_layers['old'].data; n2=me.uv_layers['new'].data
    for p in me.polygons[:nb]:
        for l in p.loop_indices: n2[l].uv=o2[l].uv
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.average_islands_scale()
    if density!=1:  # hands, feet and hidden parts need less, the head more
        pass
    bpy.ops.uv.pack_islands(rotate=True,scale=True,margin_method='FRACTION',margin=3.0/size,shape_method='CONCAVE' if nb<1 else 'AABB'); bpy.ops.object.mode_set(mode='OBJECT')
    # ---- light: bright sky, dark ground, so every shape reads from above
    sc=bpy.context.scene; wd=bpy.data.worlds.new('w'); sc.world=wd; wd.use_nodes=True; nt=wd.node_tree; tc=nt.nodes.new('ShaderNodeTexCoord'); sp=nt.nodes.new('ShaderNodeSeparateXYZ'); nt.links.new(tc.outputs['Generated'],sp.inputs[0]); r=nt.nodes.new('ShaderNodeValToRGB'); nt.links.new(sp.outputs['Z'],r.inputs[0])
    e=r.color_ramp.elements; e[0].position=0; e[0].color=(.22,.215,.24,1); e[1].position=1; e[1].color=(1.9,1.84,1.72,1); k=e.new(.52); k.color=(.78,.76,.77,1); nt.links.new(r.outputs[0],nt.nodes['Background'].inputs[0]); nt.nodes['Background'].inputs[1].default_value=gain
    sc.render.engine='CYCLES'; sc.cycles.samples=24; sc.cycles.use_denoising=False; sc.cycles.max_bounces=2; sc.render.bake.margin=6; sc.render.bake.use_clear=True; sc.view_settings.view_transform='Standard'
    def bake(kind,s,cs):
        im=bpy.data.images.new('b_'+kind,s,s,float_buffer=False); im.colorspace_settings.name=cs
        for m in me.materials:
            n=m.node_tree.nodes.new('ShaderNodeTexImage'); n.image=im; n.name='BK'; u=m.node_tree.nodes.new('ShaderNodeUVMap'); u.uv_map='new'; m.node_tree.links.new(u.outputs[0],n.inputs[0]); m.node_tree.nodes.active=n
        bpy.ops.object.bake(type=kind); a=np.array(im.pixels[:],dtype=np.float32).reshape(s,s,4)
        for m in me.materials: m.node_tree.nodes.remove(m.node_tree.nodes['BK'])
        im.filepath_raw=f"{out}_{'c' if kind=='COMBINED' else 'e'}.png"; im.file_format='PNG'; im.save(); return a
    bake('COMBINED',size,'sRGB')
    if any(m.name.startswith('glow_') for m in me.materials) or glow is not None: 
        sc.cycles.samples=4; bake('EMIT',esize or size//2,'sRGB')
    if mask is not None:  # which cloth a town may dye: red the main one, green the second
        bm_=next(m for m in me.materials if m.name.startswith('body')); nt=bm_.node_tree; b=nt.nodes['Principled BSDF']; t=nt.nodes.new('ShaderNodeTexImage'); t.image=image('mask',mask); t.image.colorspace_settings.name='Non-Color'; u=nt.nodes.new('ShaderNodeUVMap'); u.uv_map='old'; nt.links.new(u.outputs[0],t.inputs[0]); nt.links.new(t.outputs[0],b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value=1
        sc.cycles.samples=4; kk=size//2; im=bpy.data.images.new('mk',kk,kk); im.colorspace_settings.name='Non-Color'
        for m in me.materials: n=m.node_tree.nodes.new('ShaderNodeTexImage'); n.image=im; n.name='BK'; u=m.node_tree.nodes.new('ShaderNodeUVMap'); u.uv_map='new'; m.node_tree.links.new(u.outputs[0],n.inputs[0]); m.node_tree.nodes.active=n
        bpy.ops.object.bake(type='EMIT'); im.filepath_raw=out+'_m.png'; im.file_format='PNG'; im.save()
    me.calc_loop_triangles(); uv=me.uv_layers['new'].data; CN=me.corner_normals; keys={};P=[];Nn=[];UVo=[];src=[];I=[];pid=[]
    PID=me.attributes['pid'].data if static else None
    for t in me.loop_triangles:
        for l in t.loops:
            vi=me.loops[l].vertex_index; n=CN[l].vector; u=uv[l].uv; k=(vi,round(n.x,2),round(n.y,2),round(n.z,2),round(u.x,4),round(u.y,4))
            if k not in keys: keys[k]=len(P); P.append(tuple(pos[vi])); Nn.append(tuple(n)); UVo.append((u.x,1-u.y)); src.append(vi)
            I.append(keys[k])
        if static: pid.append(PID[t.polygon_index].value)
    J=sorted({k for w in Wn for k in w}); ji={k:i for i,k in enumerate(J)}; WJ=np.zeros((len(P),4),np.uint16); WW=np.zeros((len(P),4),np.float32)
    for a,vi in enumerate(src):
        w=sorted(Wn[vi].items(),key=lambda q:-q[1])[:4]; s=sum(q for _,q in w) or 1
        for b,(k,q) in enumerate(w): WJ[a,b]=ji[k]; WW[a,b]=q/s
    P=np.array(P,np.float32)/U; G=lambda a:np.stack([a[:,0],a[:,2],-a[:,1]],1)
    bb=None
    if c: q=np.array([tuple(v) for v in c['V00']],np.float32)/U; q=G(q); bb=[q.min(0).tolist(),q.max(0).tolist()]
    d=dict(bb=bb,P=G(P).ravel().tolist(),N=G(np.array(Nn,np.float32)).ravel().tolist(),UV=np.array(UVo).ravel().tolist(),I=I,J=WJ.ravel().tolist(),W=WW.ravel().tolist(),joints=J,pid=pid); json.dump(d,open(out+'.json','w')); print(out,'verts',len(P),'tris',len(I)//3)
def begin(name,raw='/tmp/raw'):
    c=load(name,raw); c['V00']=c['V0']=[v.copy() for v in c['V']]; c['W0']=c['W']; return c
def cull(c,keep=.9,n=26):
    """drops faces nobody can see: every way out is blocked at arm's length"""
    V=[];F=[]; 
    if c and c['F']: V+=c['V']; F+=[list(f) for f in c['F']]
    nb=len(F)
    for o,_ in kit.PARTS: b=len(V); V+=[v.co.copy() for v in o.data.vertices]; F+=[[b+i for i in p.vertices] for p in o.data.polygons]
    t=BVHTree.FromPolygons(V,F); D=[]
    for i in range(n): z=1-(i+.5)/n; a=i*2.39996; r=math.sqrt(1-z*z); D.append((r*math.cos(a),r*math.sin(a),z))
    def hid(f):
        P=[V[i] for i in f]; m=sum(P,Vector())/len(P); nr=(P[1]-P[0]).cross(P[2]-P[0]) if len(P)<4 else (P[2]-P[0]).cross(P[3]-P[1])
        if nr.length<1e-9: return True
        nr.normalize(); a=nr.orthogonal().normalized(); b=nr.cross(a)
        for q in (m,(m+P[0])/2,(m+P[len(P)//2])/2):
            for d in D:
                w=a*d[0]+b*d[1]+nr*d[2]
                if t.ray_cast(q+nr*.02,w,keep)[0] is None: return False
        return True
    H=[hid(f) for f in F]; k=nb; c and c.update(F=[f for f,h in zip(c['F'],H) if not h],UV=[u for u,h in zip(c['UV'],H) if not h])
    for o,_ in kit.PARTS:
        m=len(o.data.polygons); kill=[i for i in range(m) if H[k+i]]; k+=m
        if kill: bm=bmesh.new(); bm.from_mesh(o.data); bm.faces.ensure_lookup_table(); bmesh.ops.delete(bm,geom=[bm.faces[i] for i in kill],context='FACES'); bm.to_mesh(o.data); bm.free()
    kit.PARTS[:]=[q for q in kit.PARTS if len(q[0].data.polygons)]; print('hidden faces removed',sum(H),'of',len(F))
def refit(c): c['V0']=[v.copy() for v in c['V']]; c['W0']=c['W']; c['fit']=Fit(c['V'],c['F']); return c['fit']
