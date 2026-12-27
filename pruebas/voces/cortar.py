import json,sys,os,subprocess,wave,hashlib,glob
import numpy as np
# Desde la carpeta de trabajo: python3 cortar.py 48 51 ... Recorta, empareja el volumen, pasa a MP3 y escribe js/voces.js.
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../..'); A=0.25; D=R+'/audio/voz'; os.makedirs(D,exist_ok=True)
def lee(p):
    w=wave.open(p); return np.frombuffer(w.readframes(w.getnframes()),'<i2').astype(float)/32768,w.getframerate()
def trino(x,sr):
    # Aproxima el trino de labios: los labios abren y cierran unas 24 veces por segundo y apagan el brillo.
    n=len(x);f=np.fft.rfftfreq(n,1/sr);X=np.fft.rfft(x)
    osc=np.fft.irfft(X/(1+(f/500)**2),n); cla=np.fft.irfft(X/(1+(f/1600)**2),n)
    rng=np.random.default_rng(3); r=24+np.interp(np.arange(n)/sr,np.arange(0,n/sr+1,.15),rng.normal(0,1.2,len(np.arange(0,n/sr+1,.15))))
    a=(.5+.5*np.sin(2*np.pi*np.cumsum(r)/sr))**1.5
    return osc*(.25+.75*a)+cla*a*.5
from concurrent.futures import ThreadPoolExecutor
def uno(a):
    c,x,sr,T=a; i=int((c['t']-A)*sr); y=x[i:int((c['t']+c['dur']+.35)*sr)].copy()
    if c['id']=='trino': y=trino(y,sr)
    corte = c['dur'] if c['id']=='boca' else c['dur']+.3
    k=int((A+corte)*sr); m=int(.06*sr); y=y[:k]; y[-m:]*=np.linspace(1,0,m); y[:200]*=np.linspace(0,1,200)
    v=y[int(A*sr):]; r=np.sqrt((v**2).mean()); g=min(.15/r,.92/np.abs(y).max()); y=(y*g*32767).astype('<i2')
    p=f"{D}/{c['id']}-{T}.mp3"
    subprocess.run(['ffmpeg','-v','error','-y','-f','s16le','-ar',str(sr),'-ac','1','-i','-','-ar','32000','-b:a','48k',p],input=y.tobytes(),check=True)
for T in sys.argv[1:]:
    for m in 'nc':
        if not os.path.exists(f'{T}{m}.r.json') or not json.load(open(f'{T}{m}.r.json'))['ok']: print('falta',T,m); continue
        x,sr=lee(f'{T}{m}.wav')
        with ThreadPoolExecutor(3) as e: list(e.map(uno,[(c,x,sr,T) for c in json.load(open(f'{T}{m}.cortes.json'))]))
V={}
h=hashlib.sha256()
for p in sorted(glob.glob(D+'/*.mp3')):
    i,t=os.path.basename(p)[:-4].rsplit('-',1); V.setdefault(i,[]).append(int(t)); h.update(open(p,'rb').read())
open(R+'/js/voces.js','w').write("// Demostraciones cantadas que hay en audio/voz: ejercicio y nota de la tónica. Ver pruebas/voces/.\n// VOCES_ANTES: segundos que hay en cada archivo antes de la primera vocal.\nconst VOCES_V = '%s', VOCES_ANTES = %s;\nconst VOCES = {\n%s\n};\nif (typeof module !== 'undefined') module.exports = { VOCES, VOCES_V, VOCES_ANTES };\n"%(h.hexdigest()[:10],A,'\n'.join(f"  '{k}': {json.dumps(sorted(v))}," for k,v in V.items())))
print(len(V),'ejercicios',sum(map(len,V.values())),'archivos',sum(os.path.getsize(p) for p in glob.glob(D+'/*.mp3'))//1000,'KB')
