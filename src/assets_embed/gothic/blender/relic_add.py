"""v144: python relic_add.py NEW.bin RELICS.bin : puts freshly baked models into the packed file the game already has, the rest stays as it is"""
import sys, gzip, json, struct
def rd(f): u=gzip.decompress(open(f,'rb').read()); n=struct.unpack('<I',u[:4])[0]; return json.loads(u[4:4+n]),u[4+n:]
m,b=rd(sys.argv[2]); a,c=rd(sys.argv[1])
print({k:v for k,v in list(m.items())[:1]})
for k,d in a.items(): d=dict(d); d['o']+=len(b); m[k]=d
h=json.dumps(m,separators=(',',':')).encode(); h+=b' '*(-(len(h)+4)%4); open(sys.argv[2],'wb').write(gzip.compress(struct.pack('<I',len(h))+h+b+c,9,mtime=0)); print(len(m),'models',list(a))
