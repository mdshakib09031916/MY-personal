# Showcase audio: promo 2 excerpt (0s) -> promo 1 excerpt -> outro, plus a few SFX. Writes static waveforms of both VO segments.
import subprocess, json, numpy as np, os
R=os.path.dirname(os.path.abspath(__file__)); K=f'{R}/../kartdeck-animation'; DUR=39.6; B0=20.05
cat=json.load(open(f'{R}/../skills/saas-promo-motion/assets/sfx/catalog.json'))
ins=[]; fc=[]; lab=[]
def inp(path): ins.extend(['-i',path]); return len(ins)//2-1
i=inp(f'{K}/output/KartDeck-Promo2-BN.mp4'); fc.append(f"[{i}:a]atrim=0:19.95,asetpts=PTS-STARTPTS,aresample=48000,afade=t=in:d=0.05,afade=t=out:st=19.6:d=0.35[p2]"); lab.append('[p2]')
i=inp(f'{K}/output/KartDeck-Promo-BN.mp4'); fc.append(f"[{i}:a]atrim=19.95:35.25,asetpts=PTS-STARTPTS,aresample=48000,afade=t=in:d=0.15,afade=t=out:st=14.9:d=0.4,adelay={int(B0*1000)}|{int(B0*1000)}[p1]"); lab.append('[p1]')
i=inp(f'{K}/audio/music2.mp3'); fc.append(f"[{i}:a]atrim=60:64.6,asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,volume=-14dB,afade=t=in:d=0.5,afade=t=out:st=3.3:d=1.2,adelay=35100|35100[mo]"); lab.append('[mo]')
EV=[('whoosh.mp3',19.5,-29),('whoosh.mp3',34.85,-28),('ui-pop.mp3',36.15,-28),('ui-pop.mp3',36.9,-27),('click.mp3',37.9,-27)]
for k,(f,t,tg) in enumerate(EV):
    i=inp(f'{K}/sfx/{f}'); ms=int(t*1000)
    fc.append(f"[{i}:a]aresample=48000,aformat=channel_layouts=stereo,volume={tg-cat[f]['lufs']:.1f}dB,adelay={ms}|{ms}[s{k}]"); lab.append(f'[s{k}]')
fc.append(''.join(lab)+f"amix=inputs={len(lab)}:normalize=0:duration=longest,apad=whole_dur={DUR},atrim=0:{DUR},alimiter=limit=0.89:level=false[out]")
subprocess.run(['ffmpeg','-y','-loglevel','error',*ins,'-filter_complex',';'.join(fc),'-map','[out]','-ar','48000','-c:a','pcm_s16le',f'{R}/audio/reel.wav'],check=True)
def wave(path,a,b,n=150):
    raw=subprocess.run(['ffmpeg','-loglevel','error','-ss',str(a),'-t',str(b-a),'-i',path,'-ac','1','-ar','8000','-f','s16le','-'],capture_output=True,check=True).stdout
    x=np.frombuffer(raw,dtype=np.int16).astype(np.float32)/32768; L=len(x)//n
    v=np.array([np.sqrt(np.mean(x[j*L:(j+1)*L]**2)) for j in range(n)]); v=(v/v.max())**.7
    return [round(float(max(.04,e)),3) for e in v]
open(f'{R}/env.js','w').write('const W2='+json.dumps(wave(f'{K}/audio/voiceover2.mp3',0,19.95))+';const W1='+json.dumps(wave(f'{K}/audio/voiceover.mp3',19.95,35.25))+';')
print('ok')
