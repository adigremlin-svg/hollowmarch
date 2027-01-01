"""python gen_sounds.py WORK : synth.py's wavs -> ../../j118_sounds_data.js (ogg vorbis, base64)"""
import sys,json,subprocess,base64,os,glob
from concurrent.futures import ThreadPoolExecutor as P
w=sys.argv[1]; B=json.load(open(w+'/bank.json')); fs=sorted(glob.glob(w+'/*_*.wav'))
enc=lambda f:subprocess.run(['ffmpeg','-y','-loglevel','error','-i',f,'-c:a','libvorbis','-q:a','2','-map_metadata','-1','-fflags','+bitexact',f[:-3]+'ogg'],check=True)
list(P(4).map(enc,fs))
out={n:[g,l,[base64.b64encode(open(f'{w}/{n}_{i}.ogg','rb').read()).decode() for i in range(c)]] for n,(g,l,c) in B.items()}
p=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../j118_sounds_data.js'); open(p,'w').write('// made by assets_embed/sounds/synth.py + gen_sounds.py\nconst HM_SND = '+json.dumps(out,separators=(',',':'))+';\n'); print(len(fs),os.path.getsize(p))
