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
for t,g in [(0.25,-31),(4.6,-31),(7.42,-32),(9.8,-31),(14.28,-31),(16.55,-32),(19.55,-31),(24.45,-32),(26.2,-32),(28.2,-32),(30.6,-33),(33.35,-32),(35.65,-31),(38.0,-34),(39.15,-31),(40.25,-31),(41.8,-30)]: swish(t,g)
for cut,g in [(2.95,-26),(9.3,-28),(14.05,-27),(19.2,-28),(24.1,-28),(25.8,-28),(27.75,-28),(30.3,-28),(35.2,-28),(38.9,-27),(41.8,-27)]: EV.append(('whoosh.mp3',cut-.5,g))
EV += [('ui-menu-open.mp3',7.3,-27),('ui-typing.mp3',7.6,-31,.75),('ui-beep.wav',8.6,-29),('click.mp3',5.95,-27)]
# reveal
EV += [('long-pop.wav',9.8,-27),('data-blip.wav',11.45,-30),('ui-pop.mp3',11.6,-26),('riser.mp3',11.5,-27),('magic.mp3',13.15,-21),('ui-pop.mp3',13.3,-25),('long-pop.wav',13.55,-27)]
# plugin install
EV += [('ui-typing.mp3',14.35,-31,.55),('ui-pop.mp3',14.95,-29),('click.mp3',15.62,-25),('ui-sound.mp3',15.7,-29),('click.mp3',17.1,-25),('message-pop.mp3',17.2,-27),('clear-combo.mp3',17.95,-24)]
# import counters
EV += [('ui-pop.mp3',19.62,-28),('ui-pop.mp3',19.95,-28),('ui-pop.mp3',20.3,-27)]
COUNT = [(19.95,3.3,-28,.6),(24.8,.75,-28,.35),(33.8,1.0,-27,.45)]
EV += [('count-loop.mp3',t,g,d,0,f) for t,d,g,f in COUNT]
# product
EV += [('ui-pop.mp3',24.65,-27),('click.mp3',26.97,-25),('data-blip.wav',27.05,-30),('whoosh.mp3',26.7,-31,.5,.25),('ui-pop.mp3',28.05,-29),('message-pop.mp3',28.9,-25),('ui-beep.wav',29.05,-31)]
EV += [('ui-pop.mp3',30.64,-26),('ui-pop.mp3',31.42,-26),('ui-pop.mp3',31.86,-25),('long-pop.wav',33.5,-25),('ui-pop.mp3',33.6,-28)]
EV += [('click.mp3',37.95,-26),('data-blip.wav',38.05,-31)]
# tagline + CTA
EV += [('long-pop.wav',39.2,-26),('clear-combo.mp3',40.3,-25),('ui-pop.mp3',42.0,-28),('ui-pop.mp3',43.05,-27),('click.mp3',43.8,-25),('message-pop.mp3',43.92,-24),('ui-beep.wav',44.45,-33),('message-pop.mp3',44.87,-23),('ui-pop.mp3',45.07,-26)]

# music gain envelope in dB (piecewise linear): bed ~-21 dB under VO, lifts at intro / reveal / outro
ENV = [(0,-19),(9.2,-20),(12.9,-22),(13.2,-16),(13.9,-16),(14.4,-20),(44.4,-20),(44.8,-15),(45.3,-15),(46.0,-40)]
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
