# Builds the final audio mix: VO + ducked music + SFX at loudness-compensated, varied gains.
import subprocess, sys
OUT = sys.argv[1] if len(sys.argv) > 1 else 'audio/mix3.wav'
DUR = 46.0
LUFS = {'whoosh.mp3':-18.6,'click.mp3':-28.7,'riser.mp3':-24.9,'magic.mp3':-23.0,'ui-menu-open.mp3':-24.0,
        'ui-pop.mp3':-27.6,'ui-typing.mp3':-12.8,'data-blip.wav':-29.1,'ui-sound.mp3':-26.3,
        'message-pop.mp3':-24.7,'ui-beep.wav':-15.7,'long-pop.wav':-20.9,'clear-combo.mp3':-22.6,'count-loop.mp3':-28.4}
# (file, start time [VO seconds], target LUFS, optional trim length, trim start, fade)
EV = []
def swish(t,g): EV.append(('whoosh.mp3',max(0,t-.12),g,.5,.25))
# v5: every event sits on the Whisper-verified VO moment its visual lands
for t,g in [(0.05,-31),(5.84,-32),(19.25,-32),(22.5,-32),(24.2,-32),(25.95,-32),(25.42,-33),(35.7,-34)]: swish(t,g)
for t,g in [(3.2,-27),(9.25,-28),(14.1,-27),(19.05,-29),(27.65,-28),(32.75,-28),(36.2,-28),(40.0,-27)]: EV.append(('whoosh.mp3',t-.35,g))
# problem
EV += [('click.mp3',5.78,-27),('ui-menu-open.mp3',7.25,-27),('ui-typing.mp3',7.45,-31,.75),('ui-beep.wav',8.53,-29)]
# reveal
EV += [('long-pop.wav',9.7,-28),('riser.mp3',11.3,-28),('ui-pop.mp3',11.6,-26),('ui-pop.mp3',12.06,-26),('data-blip.wav',12.22,-30),('magic.mp3',13.08,-21),('ui-pop.mp3',13.2,-25),('long-pop.wav',13.45,-28)]
# install / activate / ready
EV += [('ui-typing.mp3',14.3,-31,.45),('ui-pop.mp3',14.78,-29),('click.mp3',15.7,-25),('ui-sound.mp3',15.78,-29),('data-blip.wav',16.45,-30),('click.mp3',17.2,-25),('message-pop.mp3',17.3,-27),('clear-combo.mp3',18.5,-24)]
# import counters
EV += [('ui-pop.mp3',20.22,-27),('ui-pop.mp3',20.8,-27),('message-pop.mp3',21.9,-27)]
COUNT = [(20.28,1.67,-29,.4),(23.33,.5,-28,.2),(30.7,1.86,-28,.4)]
EV += [('count-loop.mp3',t,g,d,0,f) for t,d,g,f in COUNT]
# features
EV += [('ui-pop.mp3',23.28,-27),('ui-pop.mp3',23.82,-27),('click.mp3',25.31,-25),('data-blip.wav',25.36,-30),('ui-pop.mp3',26.48,-29),('message-pop.mp3',27.16,-25),('ui-beep.wav',27.28,-31)]
# payments land on the words, then profit
EV += [('ui-pop.mp3',28.06,-24),('ui-pop.mp3',28.74,-24),('ui-pop.mp3',29.47,-23),('whoosh.mp3',30.3,-31,.5,.25),('long-pop.wav',30.6,-25),('ui-pop.mp3',32.54,-26)]
# language
EV += [('click.mp3',35.6,-26),('data-blip.wav',35.72,-31)]
# tagline + CTA
EV += [('long-pop.wav',36.72,-26),('clear-combo.mp3',39.05,-25),('ui-pop.mp3',41.27,-29),('ui-typing.mp3',41.8,-31,.45),('click.mp3',42.3,-25),('ui-sound.mp3',42.36,-30),('ui-beep.wav',43.3,-33),('message-pop.mp3',43.9,-23),('ui-pop.mp3',44.1,-26)]

# music gain envelope in dB (piecewise linear): bed ~-21 dB under VO, lifts at intro / reveal / outro
ENV = [(0,-19),(9.2,-20),(12.9,-22),(13.15,-16),(13.9,-16),(14.4,-20),(44.4,-20),(44.8,-15),(45.5,-15),(46.0,-30)]
def env_expr():
    e = f'{ENV[-1][1]}'
    for (t0,d0),(t1,d1) in reversed(list(zip(ENV,ENV[1:]))):
        e = f'if(lt(t,{t1}),{d0}+({d1}-({d0}))*(t-{t0})/{t1-t0},{e})'
    return f"pow(10,({e})/20)"

args = ['ffmpeg','-y','-loglevel','error','-i','audio/voiceover3.mp3','-i','audio/music.mp3']
subprocess.run(['ffmpeg','-y','-loglevel','error','-i','audio/music.mp3','-af',f"aresample=48000,aformat=channel_layouts=stereo,atrim=0:{DUR}",'audio/music3_trim.wav'],check=True)
args[args.index('audio/music.mp3')] = 'audio/music3_trim.wav'
fc = [f"[0:a]aresample=48000,aformat=channel_layouts=stereo,loudnorm=I=-16:TP=-2:LRA=9,aresample=48000,apad=whole_dur={DUR}[vo]",
      f"[1:a]aformat=channel_layouts=stereo,apad=whole_dur={DUR},atrim=0:{DUR}[mraw]"]
fc.append(f"[mraw]volume='{env_expr()}':eval=frame[mus]")
labels=[]
for i,ev in enumerate(EV):
    f,t,tgt=ev[:3]; trim=ev[3] if len(ev)>3 else None
    args += ['-i', f'sfx/{f}']; idx = i+2
    g = tgt - LUFS[f]
    ch = f"[{idx}:a]aresample=48000,aformat=channel_layouts=stereo"
    if trim:
        ts=ev[4] if len(ev)>4 else 0
        fo=ev[5] if len(ev)>5 else .12
        ch += f",atrim={ts}:{ts+trim},asetpts=PTS-STARTPTS,afade=t=in:d=0.03,afade=t=out:st={trim-fo:.2f}:d={fo:.2f}"
    ms = int(round(t*1000))
    ch += f",volume={g:.1f}dB,adelay={ms}|{ms}[s{i}]"
    fc.append(ch); labels.append(f'[s{i}]')
fc.append(''.join(labels)+f"amix=inputs={len(labels)}:normalize=0:duration=longest,apad=whole_dur={DUR},atrim=0:{DUR}[sfx]")
fc.append(f"[vo][mus][sfx]amix=inputs=3:normalize=0:duration=first,atrim=0:{DUR},alimiter=limit=0.84:level=false[out]")
args += ['-filter_complex',';'.join(fc),'-map','[out]','-ar','48000','-c:a','pcm_s16le',OUT]
subprocess.run(args, check=True); print('wrote',OUT,len(EV),'sfx events')
