"""make.py KEY.. [-q]: sculpt, bake, write /tmp/work/hero/raw/KEY.glb (bones named for the game's human rig)"""
import sys,os,json,struct; HERE=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,HERE); from h_kit import *; import importlib,glob; from foe_blender import build
OUT='/tmp/work/hero'
for m in sorted(glob.glob(HERE+'/h_*.py')): importlib.import_module(os.path.basename(m)[:-3])
def rename(p,f):
    b=open(p,'rb').read(); n=struct.unpack('<I',b[12:16])[0]; J=json.loads(b[20:20+n]); rest=b[20+n:]
    for x in J['nodes']:
        if x['name'] in f.pos: x['name']='mixamorig:'+x['name']
        elif x['name']=='Figure': x['name']='Armature'
    j=json.dumps(J,separators=(',',':')).encode(); j+=b' '*(-len(j)%4); open(p,'wb').write(b'glTF'+struct.pack('<II',2,20+len(j)+len(rest))+struct.pack('<I4s',len(j),b'JSON')+j+rest)
if __name__=='__main__':
    a=sys.argv[1:]; q='-q' in a; s='-s' in a; a=[x for x in a if x[0]!='-']
    if a==['list']: print(' '.join(C)); sys.exit()
    os.makedirs(OUT+'/raw',exist_ok=True)
    for k in a:
        try:
            fn,kw=C[k]; kw=dict(kw); big=kw.get('tex',512)>600; f=Fig(k,**{**dict(vox=.0068),**kw,**(dict(vox=.011,tex=256) if q else {})},h=1.9,gain=kw.pop('gain',1.35)); fn(f)
            for n in ('Left','Right'): f.bone(n+'HandMiddle1',n+'Hand',f.pos[n+'Hand']+A(.10 if n=='Left' else -.10,-.008,0))
            M={**mats.B,**getattr(fn,'m',{})}; f.meta['rig']=f.rig; build(f,M,getattr(fn,'d',{}),OUT+'/raw',None,quick=q,prev=None,save=f'{OUT}/{k}.blend' if s else None,samples=16); rename(OUT+f'/raw/{k}.glb',f)
        except Exception: import traceback; print('FAIL',k); traceback.print_exc()
