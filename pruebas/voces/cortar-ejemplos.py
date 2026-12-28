import json,sys,os,subprocess,wave,hashlib,glob,re
import numpy as np
# Desde la carpeta de trabajo: python3 cortar-ejemplos.py. Recorta ej-p, ej-o y ej-tu, empareja el volumen y pasa a MP3.
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../..'); A=0.25; D=R+'/audio/ejemplo'; os.makedirs(D,exist_ok=True)
for voz in ('p','o','tu'):
    w=wave.open(f'ej-{voz}.wav'); sr=w.getframerate(); x=np.frombuffer(w.readframes(w.getnframes()),'<i2').astype(float)/32768
    for c in json.load(open(f'ej-{voz}.cortes.json')):
        k=c['k']; a=int((c['t']-A/k)*sr); y=x[a:int((c['t']+c['dur']+.3/k)*sr)].copy()
        m=int(.08*sr); y[-m:]*=np.linspace(1,0,m); y[:200]*=np.linspace(0,1,200)
        r=np.sqrt((y[int(A/k*sr):]**2).mean()); y=(y*min(.15/r,.92/np.abs(y).max())*32767).astype('<i2')
        subprocess.run(['ffmpeg','-v','error','-y','-f','s16le','-ar',str(round(sr/k)),'-ac','1','-i','-','-ar','32000','-b:a','48k',f"{D}/{c['id']}.mp3"],input=y.tobytes(),check=True)
h=hashlib.sha256(); L=sorted(glob.glob(D+'/*.mp3')); [h.update(open(q,'rb').read()) for q in L]
f=R+'/js/ejemplos.js'; s=open(f).read(); s=re.sub(r"EJEMPLOS_V = '\w*'",f"EJEMPLOS_V = '{h.hexdigest()[:10]}'",s); open(f,'w').write(s)
print(len(L),'archivos',sum(map(os.path.getsize,L))//1000,'KB')
