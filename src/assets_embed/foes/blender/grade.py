"""grade.py OUT KEY..: a last pass over the painted textures: local contrast and crisp edges, so the forms read from the game's high camera"""
import sys,json,struct,io,numpy as np; from PIL import Image,ImageFilter
RAW='/tmp/work/foes/out/raw/'
def grade(im,a=.40,s=1.0):
    x=np.asarray(im.convert('RGB')).astype(float); L=x@[.3,.59,.11]; m=(L>3).astype(float); S=im.width/512
    from scipy.ndimage import gaussian_filter; bl=lambda v,r: gaussian_filter(v,r*S)
    w=bl(m,9)+1e-3; mu=bl(L*m,9)/w; g=L+a*(L-mu); mean=(L*m).sum()/m.sum(); g=mean+(g-mean)*1.05; fine=L-bl(L,1.1); g=g+.30*fine
    k=np.clip(g,2,255)/np.maximum(L,2); y=x*k[...,None]; gray=(y@[.3,.59,.11])[...,None]; y=gray+(y-gray)*s; return Image.fromarray(np.clip(np.where(m[...,None]>0,y,x),0,255).astype('u1'))
def run(k,out):
    b=open(RAW+k+'.glb','rb').read(); n=struct.unpack('<I',b[12:16])[0]; J=json.loads(b[20:20+n]); o=20+n+8; B=bytearray(b[o:]); i=J['materials'][0]['pbrMetallicRoughness']['baseColorTexture']['index']; im=J['images'][J['textures'][i].get('source',J['textures'][i].get('extensions',{}).get('EXT_texture_webp',{}).get('source'))]; v=J['bufferViews'][im['bufferView']]; f=v.get('byteOffset',0); t=io.BytesIO(); grade(Image.open(io.BytesIO(bytes(B[f:f+v['byteLength']])))).save(t,'WEBP',quality=80,method=6); d=t.getvalue()
    while len(B)%4: B.append(0)
    v['byteOffset']=len(B); v['byteLength']=len(d); B+=d+b'\0'*(-len(d)%4); J['buffers'][0]['byteLength']=len(B); j=json.dumps(J,separators=(',',':')).encode(); j+=b' '*(-len(j)%4); open(f'{out}/{k}.glb','wb').write(b'glTF'+struct.pack('<II',2,12+8+len(j)+8+len(B))+struct.pack('<I4s',len(j),b'JSON')+j+struct.pack('<I4s',len(B),b'BIN\0')+bytes(B))
if __name__=='__main__':
    import os,glob; out=sys.argv[1]; os.makedirs(out,exist_ok=True); [run(k,out) for k in (sys.argv[2:] or [os.path.basename(x)[:-4] for x in glob.glob(RAW+'*.glb')])]
