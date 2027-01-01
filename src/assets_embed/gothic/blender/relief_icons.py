"""v141: every small sign of the interface as a carved relief, modelled and rendered in Blender.
The outlines are the game-icons.net glyphs the game already used (CC BY 3.0) and the game's own drawings; masks.js draws them.
python relief_icons.py render I N  -> sheets /tmp/work/icn/*.png ; python relief_icons.py pack OUT -> relief.json"""
import sys, os, json, math, base64, io, numpy as np
from PIL import Image, ImageFilter
from scipy.ndimage import distance_transform_edt as edt, gaussian_filter as gf
MS='/tmp/work/msk'; META=json.load(open(MS+'/meta.json')); M=264; OUT='/tmp/work/icn'
PY={'h_pyl_power':('g_fist','#ff4a3a'),'h_pyl_storm':('g_lightning-storm','#8ad8ff'),'h_pyl_haste':('g_sprint','#ffe070'),'h_pyl_aegis':('g_shield-reflect','#b070ff')}
CLS=dict(warden=(.20,.035,.022),emberwitch=(.085,.03,.19),bonebinder=(.03,.11,.055),tidecaller=(.02,.10,.16))
lin=lambda h:np.array([(lambda c:c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4)(int(h[i:i+2],16)/255) for i in (1,3,5)])
def keys():
    K=[k for k in META if os.path.exists(f'{MS}/{k}.png')]; K=[k for k in K if k[0] in 'suhdgp']+list(PY); K+=['x_hot','x_ring','x_ward']; return sorted(set(K))
def mask(k):
    if k=='x_hot': k='g_bleeding-heart' if 0 else 'g_heart-drop'
    if k=='x_ring': k='d_aura'
    if k=='x_ward': k='h_protect'
    if k in PY: k=PY[k][0]
    a=np.asarray(Image.open(f'{MS}/{k}.png').convert('RGBA').split()[3].resize((M*2,M*2),Image.LANCZOS)).astype(float)/255; return a
def icon(k):
    """height, colour, metal, rough, glow for one sign on an M x M grid"""
    slab=k[0] in 'shx'; a=mask(k); pad=.19 if slab else .06; m=int(M*2*(1-2*pad)); g=np.zeros((M*2,M*2)); im=np.asarray(Image.fromarray((a*255).astype('uint8')).resize((m,m),Image.LANCZOS))/255.; o=(M*2-m)//2; g[o:o+m,o:o+m]=im
    px=1/(2*M); d=edt(g>.5)*px; dn=edt(g<=.5)*px; w=min(.055,max(.012,np.quantile(d[d>0],.97))) if (d>0).any() else .03
    H=np.where(d>0,.25+.75*np.sin(np.clip(d/w,0,1)*math.pi/2),0)*(w*.9+.012); H=gf(H,1.1); n=np.random.default_rng(sum(map(ord,k))); gr=gf(n.normal(size=g.shape),3); gr/=gr.std(); gr2=gf(n.normal(size=g.shape),14); gr2/=gr2.std()
    C=np.zeros(g.shape+(3,)); me=np.zeros(g.shape); ro=np.full(g.shape,.5); E=np.zeros(g.shape+(3,)); t=(g>.5)[...,None]
    if slab:
        typ=META.get(k,[0,0,0])[2] if k[0]=='s' else 'buff'; hue=lin(PY[k][1] if k in PY else {'x_hot':'#ff3a40','x_ring':'#9ad8ff','x_ward':'#ffd890'}.get(k) or META[k][0]); bg=np.array(CLS.get(META[k][1],(.07,.045,.02)) if k[0]=='s' else .05+hue*.07)
        passive=typ=='passive'; r=.20 if passive else .07; u=(np.arange(2*M)+.5)/(2*M)-.5; X,Y=np.meshgrid(np.abs(u),np.abs(u)); q=.5-.012; qx,qy=X-(q-r),Y-(q-r); sd=-(np.hypot(np.maximum(qx,0),np.maximum(qy,0))+np.minimum(np.maximum(qx,qy),0)-r)
        f=.088; rim=(sd>0)&(sd<f); s=np.clip(sd/f,0,1); prof=.055*np.sin(np.clip(s*1.55,0,1)*math.pi)**.6+.022*np.where((s>.62)&(s<.98),np.sin((s-.62)/.36*math.pi),0)
        ang=np.arctan2(Y,X); bead=(np.hypot(X-(q-f*.55-r*.29),Y-(q-f*.55-r*.29))); stud=np.clip(1-(bead/.05)**2,0,1)**.5*.055 if not passive else np.clip(1-(np.hypot(np.maximum(X,Y)-(q-f*.5),np.minimum(X,Y))/.045)**2,0,1)**.5*.05
        H=np.where(rim,np.maximum(prof,stud),np.where(sd<=0,-.1,H-.012*np.clip(1-np.hypot(X,Y)*1.5,0,1)+gr*.0011)); H=np.where((stud>.02),np.maximum(H,stud+.02),H)
        metal=np.array((.34,.37,.43) if passive else (.55,.37,.15)); field=bg*(1.15-1.35*np.clip(np.hypot(X,Y)/.5,0,1)**1.6)[...,None]*(1+.16*gr2+.10*gr)[...,None]; glow=np.exp(-dn/.045)[...,None]
        C=np.where(t,hue*.80+.10,np.maximum(field,0)+hue*glow*.16); E=np.where(t,hue*(.22+.25*np.clip(d/w,0,1))[...,None],hue*glow*.10+np.maximum(field,0)*.25); me=np.where(t[...,0],.35,.15); ro=np.where(t[...,0],.32,.62)
        fr=(rim|(stud>.02)); C=np.where(fr[...,None],metal*(1+.08*gr)[...,None],C); E=np.where(fr[...,None],0,E); me=np.where(fr,.95,me); ro=np.where(fr,.34+.05*gr,ro); edge=(sd>=f)&(sd<f+.03)&~t[...,0]; C=np.where(edge[...,None],C*(.35+.65*(sd-f)/.03)[...,None],C)
        al=np.clip(sd/px/1.5+.5,0,1)
    else:
        col=dict(u=(.72,.50,.22),d=(.52,.52,.52),g=(.52,.52,.52),p=(.16,.155,.15))[k[0]]; C[:]=col; C*=(1+.07*gr)[...,None]; me[:]=.9 if k[0]=='u' else .55 if k[0]!='p' else .25; ro=.36+.05*gr if k[0]!='p' else .7+0*gr; E[:]=np.array(col)*(.10 if k[0]!='p' else .02); al=g
        if k[0]=='p': H=H*1.0
    return H,C,me,ro,E,al
def render(K,name):
    import bpy
    bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; n=len(K); c=min(8,n); R=-(-n//c); V=[];F=[];A=[]; st=0; u=(np.arange(M)+.5)/M
    al={}; cols={q:[] for q in('c','e','p')}
    for i,k in enumerate(K):
        H,C,me,ro,E,a=icon(k); al[k]=a; ds=lambda x:(x[::2,::2]+x[1::2,::2]+x[::2,1::2]+x[1::2,1::2])/4; H,C,me,ro,E=map(ds,(H,C,me,ro,E)); X,Y=np.meshgrid(u,u); V.append(np.stack([X+i%c,-Y-i//c,H],-1).reshape(-1,3)); q=(np.arange(M-1)[:,None]*M+np.arange(M-1)).reshape(-1)+st; F.append(np.stack([q,q+M,q+M+1,q+1],1)); st+=M*M
        o=np.ones((M*M,1)); cols['c'].append(np.concatenate([np.clip(C,0,4).reshape(-1,3),o],1)); cols['e'].append(np.concatenate([np.clip(E,0,4).reshape(-1,3),o],1)); cols['p'].append(np.stack([me.ravel(),np.clip(ro,.05,1).ravel(),0*me.ravel(),o.ravel()],1))
    V=np.concatenate(V); F=np.concatenate(F); me=bpy.data.meshes.new('m'); me.vertices.add(len(V)); me.vertices.foreach_set('co',V.ravel().astype('f')); me.loops.add(len(F)*4); me.loops.foreach_set('vertex_index',F.ravel()); me.polygons.add(len(F)); me.polygons.foreach_set('loop_start',np.arange(len(F))*4); me.polygons.foreach_set('use_smooth',np.ones(len(F),bool)); me.update(calc_edges=True)
    for q,L in cols.items(): t=me.color_attributes.new(q,'FLOAT_COLOR','POINT'); t.data.foreach_set('color',np.concatenate(L).ravel().astype('f'))
    m=bpy.data.materials.new('m'); m.use_nodes=True; N,L=m.node_tree.nodes,m.node_tree.links; b=N['Principled BSDF']; at={}
    for q in cols: at[q]=N.new('ShaderNodeAttribute'); at[q].attribute_name=q
    sp=N.new('ShaderNodeSeparateColor'); L.new(at['p'].outputs['Color'],sp.inputs[0]); L.new(at['c'].outputs['Color'],b.inputs['Base Color']); L.new(at['e'].outputs['Color'],b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value=1; L.new(sp.outputs[0],b.inputs['Metallic']); L.new(sp.outputs[1],b.inputs['Roughness']); me.materials.append(m); o=bpy.data.objects.new('m',me); sc.collection.objects.link(o)
    cam=bpy.data.cameras.new('c'); cam.type='ORTHO'; cam.ortho_scale=max(c,R); co=bpy.data.objects.new('c',cam); co.location=(c/2,-R/2,10); sc.collection.objects.link(co); sc.camera=co
    w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; T=w.node_tree; g=T.nodes.new('ShaderNodeNewGeometry'); s2=T.nodes.new('ShaderNodeVectorMath'); s2.operation='DOT_PRODUCT'; s2.inputs[1].default_value=(.45,-.72,-.5); T.links.new(g.outputs['Incoming'],s2.inputs[0]); rp=T.nodes.new('ShaderNodeValToRGB'); e=rp.color_ramp.elements; e[0].position=0; e[0].color=(.05,.055,.075,1); e[1].position=.9; e[1].color=(2.1,1.95,1.7,1); z=e.new(.45); z.color=(.42,.41,.42,1); T.links.new(s2.outputs['Value'],rp.inputs[0]); T.links.new(rp.outputs[0],T.nodes['Background'].inputs[0]); T.nodes['Background'].inputs[1].default_value=.8
    l=bpy.data.lights.new('l','SUN'); l.energy=3.2; l.angle=.12; l.color=(1,.95,.86); lo=bpy.data.objects.new('l',l); lo.rotation_euler=(-.72,-.52,0); sc.collection.objects.link(lo)
    r=sc.render; r.engine='CYCLES'; sc.cycles.samples=24; sc.cycles.use_denoising=True; sc.cycles.max_bounces=3; sc.view_settings.view_transform='Standard'; r.resolution_x=c*192; r.resolution_y=R*192; r.image_settings.color_mode='RGB'; os.makedirs(OUT,exist_ok=True); r.filepath=f'{OUT}/{name}.png'; bpy.ops.render.render(write_still=True)
    S=Image.open(r.filepath).convert('RGB')
    for i,k in enumerate(K): im=S.crop((i%c*192,i//c*192,i%c*192+192,i//c*192+192)).convert('RGBA'); im.putalpha(Image.fromarray((np.clip(al[k],0,1)*255).astype('uint8')).resize((192,192),Image.LANCZOS)); im.save(f'{OUT}/k_{k}.png')
if sys.argv[1]=='render': i,n=int(sys.argv[2]),int(sys.argv[3]); K=keys()[i::n]; render(K,f'sheet{i}'); print('OK',len(K))
elif sys.argv[1]=='some': render(sys.argv[2:],'some')
else:
    J={}
    for k in keys():
        im=Image.open(f'{OUT}/k_{k}.png')
        if k[0] in 'shx': im=im.resize((132,132),Image.LANCZOS); q=80
        else: # free signs stand on a soft dark edge, so they read on any background
            s=Image.new('RGBA',im.size,(0,0,0,0)); a=im.split()[3].filter(ImageFilter.MaxFilter(7)).filter(ImageFilter.GaussianBlur(2.5)).point(lambda v:int(v*(.35 if k[0]=='p' else .8))); s.putalpha(a); s.alpha_composite(im); im=s.resize((92,92) if k[0]!='p' else (80,80),Image.LANCZOS); q=78
        b=io.BytesIO(); im.save(b,'WEBP',quality=q,method=6,alpha_quality=80); J[k]='data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()
    json.dump(J,open(sys.argv[2]+'/relief.json','w'),separators=(',',':')); print(len(J),os.path.getsize(sys.argv[2]+'/relief.json'))
