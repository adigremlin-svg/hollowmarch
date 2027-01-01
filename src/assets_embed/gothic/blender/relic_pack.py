"""python relic_pack.py WORK OUT: joins the baked slices relics_*.bin into one relics.bin, writes the 13 surface strip towntex.webp"""
import sys, os, glob, gzip, json, struct
from PIL import Image
W, O = sys.argv[1], sys.argv[2]; man, blob = {}, b''
for f in sorted(glob.glob(f'{W}/ui/relics_*.bin')):
    u = gzip.decompress(open(f, 'rb').read()); n = struct.unpack('<I', u[:4])[0]; m = json.loads(u[4:4+n])
    for k, d in m.items(): d['o'] += len(blob); man[k] = d
    blob += u[4+n:]
head = json.dumps(man, separators=(',', ':')).encode(); head += b' '*(-(len(head)+4) % 4)
open(O+'/relics.bin', 'wb').write(gzip.compress(struct.pack('<I', len(head))+head+blob, 9, mtime=0)); print(len(man), 'models', os.path.getsize(O+'/relics.bin'))
L = ['masonry', 'plaster', 'planks', 'shingle', 'iron', 'cloth', 'thatch', 'window', 'snow', 'ashlar', 'gilt', 'bone', 'ember']; S = Image.new('RGB', (512, 512*len(L)))
for i, n in enumerate(L): S.paste(Image.open(f'{W}/tex/{n}.png').convert('RGB').resize((512, 512)), (0, i*512))
S.save(O+'/towntex.webp', quality=72, method=6); print('towntex', os.path.getsize(O+'/towntex.webp'))
