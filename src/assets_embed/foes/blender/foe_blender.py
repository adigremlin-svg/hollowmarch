"""Blender side: materials, high and low mesh, UVs, Cycles bake, previews, .blend"""
import bpy, numpy as np, math, io, os, time
from PIL import Image, ImageFilter
from foe_kit import *
B2=lambda V: np.stack([V[:,0],-V[:,2],V[:,1]],1)   # model space -> Blender space
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; sc.render.engine='CYCLES'; sc.cycles.device='CPU'; sc.cycles.use_denoising=False; sc.cycles.max_bounces=3; sc.view_settings.view_transform='Standard'
    w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.62,.68,.80,1); w.node_tree.nodes['Background'].inputs[1].default_value=.62
    for d,e,c in (((.25,.35,-1),1.5,(1,.93,.82)),((-.5,.8,-.35),.7,(1,.95,.9)),((.4,-.9,-.3),.95,(.84,.9,1))):
        l=bpy.data.lights.new('s','SUN'); l.energy=e; l.color=c; l.angle=.6; o=bpy.data.objects.new('s',l); from mathutils import Vector; o.rotation_euler=Vector(d).to_track_quat('-Z','Y').to_euler(); sc.collection.objects.link(o)
    return sc
def lin(h):
    h=h.lstrip('#'); return tuple((lambda c: c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4)(int(h[i:i+2],16)/255) for i in (0,2,4))
# a surface: c0 dark, c1 light, c2 patches; s grain scale; st stretch (x,y,z) ; bump; vor cracks (scale, depth); edge worn rim colour; glow (colour, strength, crack scale, width, coverage)
DEF=dict(c0='#333333',c1='#888888',c2=None,pt=.58,s=14,st=(1,1,1),bump=.5,vor=None,edge=None,es=.7,metal=0,rough=.7,glow=None,spot=None,grad=None,cav=1,vein=None)
def material(name,p):
    p={**DEF,**p}; m=bpy.data.materials.new(name); m.use_nodes=True; nt=m.node_tree; N=nt.nodes; L=nt.links.new; b=N['Principled BSDF']; g=N.new('ShaderNodeNewGeometry')
    tc=N.new('ShaderNodeTexCoord'); mp=N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(p['st'][0],p['st'][2],p['st'][1]); L(tc.outputs['Object'],mp.inputs[0]); V=mp.outputs[0]
    def noi(s,d=6,r=.6,off=0,vec=V):
        n=N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=s; n.inputs['Detail'].default_value=d; n.inputs['Roughness'].default_value=r; n.inputs['Distortion'].default_value=.3; L(vec,n.inputs['Vector']); return n.outputs[0]
    def rng(x,a,b_,c=0,d=1):
        r=N.new('ShaderNodeMapRange'); r.inputs[1].default_value=a; r.inputs[2].default_value=b_; r.inputs[3].default_value=c; r.inputs[4].default_value=d; L(x,r.inputs[0]); return r.outputs[0]
    def mix(f,a,b_,mode='MIX'):
        x=N.new('ShaderNodeMix'); x.data_type='RGBA'; x.blend_type=mode
        for i,v in ((0,f),(6,a),(7,b_)):
            if isinstance(v,(int,float)): x.inputs[i].default_value=v
            elif isinstance(v,tuple): x.inputs[i].default_value=(*v,1)
            else: L(v,x.inputs[i])
        return x.outputs[2]
    def math_(op,a,b_):
        x=N.new('ShaderNodeMath'); x.operation=op
        for i,v in ((0,a),(1,b_)):
            if isinstance(v,(int,float)): x.inputs[i].default_value=v
            else: L(v,x.inputs[i])
        return x.outputs[0]
    big=noi(p['s']*.35); fine=noi(p['s']*2.2,8,.7); mid=noi(p['s'],5)
    col=mix(rng(mid,.33,.67),lin(p['c0']),lin(p['c1']))
    if p['c2']: col=mix(rng(big,p['pt']-.04,p['pt']+.06),col,lin(p['c2']))
    if p['spot']: vo=N.new('ShaderNodeTexVoronoi'); vo.inputs['Scale'].default_value=p['spot'][1]; L(tc.outputs['Object'],vo.inputs['Vector']); col=mix(rng(vo.outputs['Distance'],.18,.30,1,0),col,lin(p['spot'][0]))
    h=math_('ADD',math_('MULTIPLY',mid,.6),math_('MULTIPLY',fine,.5))
    def crack(s,w):
        vn=N.new('ShaderNodeVectorMath'); vn.operation='ADD'; nn=N.new('ShaderNodeTexNoise'); nn.inputs['Scale'].default_value=s*1.3; L(tc.outputs['Object'],nn.inputs['Vector']); sc=N.new('ShaderNodeVectorMath'); sc.operation='SCALE'; sc.inputs[3].default_value=.55/s; L(nn.outputs[1],sc.inputs[0]); L(tc.outputs['Object'],vn.inputs[0]); L(sc.outputs[0],vn.inputs[1])
        v=N.new('ShaderNodeTexVoronoi'); v.feature='DISTANCE_TO_EDGE'; v.inputs['Scale'].default_value=s; L(vn.outputs[0],v.inputs['Vector']); return rng(v.outputs['Distance'],0,w,1,0)
    if p['vor']: ck=crack(p['vor'][0],.09); col=mix(math_('MULTIPLY',ck,.75),col,tuple(c*.25 for c in lin(p['c0']))); h=math_('SUBTRACT',h,math_('MULTIPLY',ck,p['vor'][1]))
    if p['vein']: vk=math_('POWER',crack(p['vein'][1],p['vein'][2]),1.4); col=mix(math_('MULTIPLY',vk,rng(big,.25,.6,.35,1)),col,lin(p['vein'][0])); h=math_('ADD',h,math_('MULTIPLY',vk,.35))   # bright seams
    if p['cav']: po=g.outputs['Pointiness']; col=mix(rng(po,.5,.42,0,.75*p['cav']),col,tuple(c*.2 for c in lin(p['c0'])))
    if p['edge']: col=mix(math_('MULTIPLY',rng(g.outputs['Pointiness'],.515,.57),math_('MULTIPLY',rng(big,.3,.6,.35,1),p['es'])),col,lin(p['edge']))
    if p['grad']: sp=N.new('ShaderNodeSeparateXYZ'); L(tc.outputs['Object'],sp.inputs[0]); q=p['grad']; col=mix(math_('MULTIPLY',rng(math_('ADD',sp.outputs[2],math_('MULTIPLY',math_('SUBTRACT',mid,.5),.25)),q[2],q[1]),q[3] if len(q)>3 else .9),col,lin(q[0]))   # colour, y full, y none
    ao=N.new('ShaderNodeAmbientOcclusion'); ao.inputs['Distance'].default_value=.12; ao.samples=6; col=mix(.8,col,rng(ao.outputs['AO'],.25,1,.25,1),'MULTIPLY')
    L(col,b.inputs['Base Color']); b.inputs['Metallic'].default_value=p['metal']; b.inputs['Roughness'].default_value=p['rough']
    bp=N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=p['bump']; bp.inputs['Distance'].default_value=.03; L(h,bp.inputs['Height']); L(bp.outputs[0],b.inputs['Normal'])
    if p['glow']:
        q=p['glow']; 
        if len(q)==2 or not q[2]: L(mix(rng(fine,.35,.65),tuple(c*.55 for c in lin(q[0])),lin(q[0])),b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value=q[1] if q[1]>=1.3 else q[1]*.35
        else: e=math_('POWER',crack(q[2],q[3]*.62),1.7); c_=1-q[4]*.78; e=math_('MULTIPLY',e,rng(big,c_-.1,c_+.1)); L(mix(rng(e,.3,1),lin(q[0]),tuple(min(1,c*1.2+.15) for c in lin(q[0]))),b.inputs['Emission Color']); L(math_('MULTIPLY',e,q[1]),b.inputs['Emission Strength'])
    return m
def obj(name,V,F,sc):
    me=bpy.data.meshes.new(name); me.from_pydata(B2(np.asarray(V)).tolist(),[],[tuple(int(i) for i in f) for f in F]) if not isinstance(F,np.ndarray) else fast(me,B2(V),F); me.update(); o=bpy.data.objects.new(name,me); sc.collection.objects.link(o); return o
def fast(me,V,F):
    me.vertices.add(len(V)); me.vertices.foreach_set('co',V.astype('f').ravel()); me.loops.add(F.size); me.loops.foreach_set('vertex_index',F.astype('i').ravel()); me.polygons.add(len(F)); me.polygons.foreach_set('loop_start',np.arange(0,F.size,3,dtype='i')); me.update(calc_edges=True)
def sel(*os_):
    bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in os_]; bpy.context.view_layer.objects.active=os_[-1]
def build(f,mats,disp,out,clips=None,samples=20,prev=None,quick=False,save=None):
    t0=time.time(); sc=reset(); MT={}
    def M(n):
        if n not in MT: MT[n]=material(n,mats[n])
        return MT[n]
    highs=[];lows=[];area=[]; LAY=[]
    for ln,pr in f.layers.items():
        V,F,N=f._grid(pr); mat,W=f.attr(pr,V,f.lw[ln][0]); N=-N if False else N
        n=np.zeros(len(V)); 
        for mn in set(mat):
            if mn in disp: I=mat==mn; n[I]=disp[mn](V[I])
        fn=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]); vn=np.zeros_like(V); [np.add.at(vn,F[:,i],fn) for i in range(3)]; vn/=np.linalg.norm(vn,axis=1,keepdims=True)+1e-12; V=V+vn*n[:,None]
        o=obj(ln,V,F,sc); names=sorted(set(mat),key=str); [o.data.materials.append(M(x)) for x in names]; ix={x:i for i,x in enumerate(names)}; o.data.polygons.foreach_set('material_index',np.array([ix[x] for x in mat[F[:,0]]],'i')); o.data.polygons.foreach_set('use_smooth',np.ones(len(F),bool)); highs.append(o); area.append(np.linalg.norm(fn,axis=1).sum()/2*f.lw[ln][1]); LAY.append(ln)
    hlow=0; hh=[];hl=[]
    for i,h in enumerate(f.hard):
        o=obj(f'hh{i}',h['Vh'],h['Fh'],sc); o.data.materials.append(M(h['mat'])); [setattr(p,'use_smooth',h['smooth']) for p in o.data.polygons]; hh.append(o)
        l=obj(f'hl{i}',h['V'],h['F'],sc); [setattr(p,'use_smooth',h['smooth']) for p in l.data.polygons]; hl.append(l); hlow+=sum(len(x)-2 for x in h['F'])
    budget=max(f.tris-hlow,f.tris*.45); tot=sum(area)
    for o,a,ln in zip(highs,area,LAY):
        l=o.copy(); l.data=o.data.copy(); l.name='low_'+ln; sc.collection.objects.link(l); l.data.materials.clear(); d=l.modifiers.new('d','DECIMATE'); d.ratio=min(1,budget*a/tot/len(o.data.polygons)); sel(l); bpy.ops.object.modifier_apply(modifier='d'); lows.append(l)
    WL=[]
    for l,ln in zip(lows,LAY):
        co=np.empty(len(l.data.vertices)*3,'f'); l.data.vertices.foreach_get('co',co); co=co.reshape(-1,3); v=np.stack([co[:,0],co[:,2],-co[:,1]],1).astype(float); WL.append(f.weights(v,ln))
    for h in f.hard:
        w=np.zeros((len(h['V']),len(f.bones)))
        if h['W']:
            for i,e in enumerate(h['W'](h['V'])):
                for b,x in e.items(): w[i,f.bones.index(b)]+=x
        else: w[:,f.bones.index(h['bone'])]=1
        WL.append(w)
    for o,h in zip(hl,f.hard):
        if h['two']: continue
        sel(o); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.normals_make_consistent(inside=False); bpy.ops.object.mode_set(mode='OBJECT')
    sel(*(lows+hl)[::-1]); bpy.context.view_layer.objects.active=lows[0] if lows else hl[0]; 
    # join keeps the active object's vertices first, then the others in selection order: index them to stay safe
    off=0
    for o in lows+hl:
        a=o.data.attributes.new('vi','INT','POINT'); a.data.foreach_set('value',np.arange(off,off+len(o.data.vertices),dtype='i')); off+=len(o.data.vertices)
    bpy.ops.object.join(); low=bpy.context.view_layer.objects.active; low.name=f.key; W=np.vstack(WL)
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.quads_convert_to_tris(); bpy.ops.uv.smart_project(angle_limit=math.radians(62),island_margin=.0035,area_weight=.3,correct_aspect=True,scale_to_bounds=False); bpy.ops.object.mode_set(mode='OBJECT')
    for o,h in zip(hh,f.hard):
        if h['two']: continue
        sel(o); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.normals_make_consistent(inside=False); bpy.ops.object.mode_set(mode='OBJECT')
    sz=f.tex; im=bpy.data.images.new('bake',sz,sz,float_buffer=True); bm=bpy.data.materials.new('baked'); bm.use_nodes=True; ti=bm.node_tree.nodes.new('ShaderNodeTexImage'); ti.image=im; bm.node_tree.nodes.active=ti; low.data.materials.clear(); low.data.materials.append(bm); low.data.polygons.foreach_set('material_index',np.zeros(len(low.data.polygons),'i'))
    def bake(t,spp):
        sc.cycles.samples=spp; im.generated_color=(0,0,0,0); ti.image=im; sel(*highs,*hh,low); H=f.H if hasattr(f,'H') else 1.5
        kw=dict(type=t,use_selected_to_active=True,cage_extrusion=.012*H,max_ray_distance=.05*H,margin=6,use_clear=True)
        bpy.ops.object.bake(**kw); a=np.empty(sz*sz*4,'f'); im.pixels.foreach_get(a); return a.reshape(sz,sz,4)[::-1,:,:3].copy()
    sc.render.bake.use_pass_direct=sc.render.bake.use_pass_indirect=True; sc.render.bake.use_pass_emit=False; C=bake('COMBINED',6 if quick else samples); E=None
    if any(mats[n].get('glow') for n in MT): E=bake('EMIT',1)
    sc.render.bake.use_pass_direct=sc.render.bake.use_pass_indirect=False; sc.render.bake.use_pass_color=True; AL=bake('DIFFUSE',1); C=np.maximum(C,AL*.34)   # cloth that hides another side from the light must not turn black when it swings open
    srgb=lambda x: np.where(x<=.0031308,x*12.92,1.055*np.clip(x,1e-9,None)**(1/2.4)-.055); cov=C[C.sum(2)>.004]; g=f.meta.pop('gain',None) or float(np.clip(f.meta.pop('bright',.105)/max(cov.mean(),1e-4),.5,2.4)); C=C*g; C=np.clip(C,0,None); C=C/(1+np.maximum(C.max(2,keepdims=True)-.75,0)*.8)
    def webp(a,q,size=None):
        i=Image.fromarray((np.clip(srgb(a),0,1)*255).astype('u1')); i=i.resize((size,size),Image.LANCZOS) if size and size!=sz else i.filter(ImageFilter.UnsharpMask(1,45,0)); s=io.BytesIO(); i.save(s,'WEBP',quality=q,method=6); return s.getvalue(),i
    tw,ti_=webp(C,80); ew=None
    if E is not None and E.max()>.02: ew,ei=webp(E/max(1,1),72,sz//2)
    # corner data
    me=low.data; nl=len(me.loops); co=np.empty(len(me.vertices)*3,'f'); me.vertices.foreach_get('co',co); co=co.reshape(-1,3); vi=np.empty(len(me.vertices),'i'); me.attributes['vi'].data.foreach_get('value',vi); li=np.empty(nl,'i'); me.loops.foreach_get('vertex_index',li); uv=np.empty(nl*2,'f'); me.uv_layers[0].data.foreach_get('uv',uv); uv=uv.reshape(-1,2); nr=np.empty(nl*3,'f'); me.corner_normals.foreach_get('vector',nr); nr=nr.reshape(-1,3)
    key=np.column_stack([li,np.round(uv*4096).astype(int),np.round(nr*40).astype(int)]); _,first,inv=np.unique(key,axis=0,return_index=True,return_inverse=True); inv=inv.ravel(); T=lambda a: np.stack([a[:,0],a[:,2],-a[:,1]],1)
    V=T(co[li[first]]); N=T(nr[first]); UV=uv[first].copy(); UV[:,1]=1-UV[:,1]; F=inv.reshape(-1,3); Wv=W[vi[li[first]]]
    from posing import pose; PI=pose(f,V,Wv,'Idle',.1); f.meta['s']=round(float(f.meta['h']/(f.H if f.rig=='human' and not f.meta.get('legs') and (f.meta.get('boss') or f.key in('abbess','salthag','huntress','riftguard','morrow')) else np.ptp(PI[:,1]))),3)
    glb(f'{out}/{f.key}.glb',f,V,N,UV,Wv,F,tw,ew,clips or {}); info=dict(key=f.key,tris=len(F),verts=len(V),kb=os.path.getsize(f'{out}/{f.key}.glb')//1024,tex=len(tw)//1024,emi=len(ew)//1024 if ew else 0,mean=round(float(C[C.sum(2)>.01].mean()),3),hard=hlow)
    if save or prev:
        im.pixels.foreach_set(np.concatenate([np.clip(C,0,1)[::-1],np.ones((sz,sz,1),'f')],2).astype('f').ravel()); im.update(); [bpy.data.objects.remove(o) for o in []]
        b=bm.node_tree.nodes['Principled BSDF']; bm.node_tree.links.new(ti.outputs[0],b.inputs['Base Color']); b.inputs['Roughness'].default_value=.85
        if E is not None: e2=bpy.data.images.new('emit',sz,sz,float_buffer=True); e2.pixels.foreach_set(np.concatenate([E[::-1],np.ones((sz,sz,1),'f')],2).astype('f').ravel()); t2=bm.node_tree.nodes.new('ShaderNodeTexImage'); t2.image=e2; bm.node_tree.links.new(t2.outputs[0],b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value=1
    if prev: shot(f,sc,low,highs+hh,prev,quick,W,vi)
    if save:
        ar=bpy.data.armatures.new('rig'); ao_=bpy.data.objects.new(f.key+'_rig',ar); sc.collection.objects.link(ao_); sel(ao_); bpy.ops.object.mode_set(mode='EDIT'); eb={}
        for bn in f.bones:
            e=ar.edit_bones.new(bn); h=B2(f.pos[bn][None])[0]; ch=[c for c in f.bones if f.par[c]==bn]; tl=B2(f.pos[ch[0]][None])[0] if ch else h+A(0,0,.06); e.head=h; e.tail=tl if np.linalg.norm(tl-h)>.005 else h+A(0,0,.03); eb[bn]=e
            if f.par[bn]: e.parent=eb[f.par[bn]]
        bpy.ops.object.mode_set(mode='OBJECT'); inv_=np.argsort(vi)
        for j,bn in enumerate(f.bones):
            vg=low.vertex_groups.new(name=bn); w=W[vi,j]; [vg.add([int(i)],float(w[i]),'REPLACE') for i in np.where(w>.02)[0]]
        md=low.modifiers.new('a','ARMATURE'); md.object=ao_; low.parent=ao_
        for o in highs+hh: o.hide_set(True); o.hide_render=True
        ims=[i for i in bpy.data.images if i.name in('bake','emit')]; [i.pack() for i in ims]; bpy.ops.wm.save_as_mainfile(filepath=save,compress=True)
    info['s']=round(time.time()-t0,1); print(info,flush=True); return info
def shot(f,sc,low,hs,path,quick,W,vi):
    """posed previews: standing, striking and from the game's camera, dead"""
    from posing import pose
    for o in hs: o.hide_render=True
    from mathutils import Vector
    co=np.array([v.co for v in low.data.vertices]); V=np.stack([co[:,0],co[:,2],-co[:,1]],1); w=W[vi]
    cam=bpy.data.cameras.new('c'); cam.type='ORTHO'; o=bpy.data.objects.new('c',cam); sc.collection.objects.link(o); sc.camera=o; sc.render.resolution_x=sc.render.resolution_y=400; sc.cycles.samples=10; ims=[]
    sc.world.node_tree.nodes['Background'].inputs[1].default_value=.75; H=f.meta['h']
    pl=f.meta.get('shots') or (('Idle',.1,(.55,-1,.35)),('Attack',.5,(.35,-1,.8)),('Walk',.3,(-.7,1,.5)))
    for cl,t,d in pl:
        P=pose(f,V,w,cl,t); low.data.vertices.foreach_set('co',B2(P).astype('f').ravel()); low.data.update(); c=Vector(((P[:,0].max()+P[:,0].min())/2,-(P[:,2].max()+P[:,2].min())/2,max((P[:,1].max()+P[:,1].min())/2,.1))); cam.ortho_scale=max(np.ptp(P,axis=0).max()*1.12,H*.9)
        o.location=c+Vector(d).normalized()*8; o.rotation_euler=(-Vector(d)).to_track_quat('-Z','Y').to_euler(); sc.render.filepath='/tmp/work/foes/out/_p_%s.png'%f.key; bpy.ops.render.render(write_still=True); ims.append(Image.open(sc.render.filepath).convert('RGB'))
    I=Image.new('RGB',(400*3,400)); [I.paste(x,(400*i,0)) for i,x in enumerate(ims)]; I.save(path,quality=90); low.data.vertices.foreach_set('co',co.astype('f').ravel()); low.data.update(); os.remove('/tmp/work/foes/out/_p_%s.png'%f.key)
