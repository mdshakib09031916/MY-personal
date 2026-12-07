# Builds the final audio mix: VO + ducked music + SFX at loudness-compensated, varied gains.
import subprocess, sys
OUT = sys.argv[1] if len(sys.argv) > 1 else 'audio/mix2.wav'
DUR = 54.5
LUFS = {'whoosh.mp3':-18.6,'click.mp3':-28.7,'riser.mp3':-24.9,'magic.mp3':-23.0,'ui-menu-open.mp3':-24.0,
        'ui-pop.mp3':-27.6,'ui-typing.mp3':-12.8,'data-blip.wav':-29.1,'ui-sound.mp3':-26.3,
        'message-pop.mp3':-24.7,'ui-beep.wav':-15.7,'long-pop.wav':-20.9,'clear-combo.mp3':-22.6,'count-loop.mp3':-28.4}
# (file, start time, target loudness LUFS, optional trim length, optional trim start)
EV = []
for cut,g in [(3.65,-26),(5.9,-27),(13.25,-28),(20.1,-27),(24.6,-28),(27.6,-28),(31.1,-27),(36.7,-28),(39.6,-27),(43.55,-26),(46.1,-25)]:
    EV.append(('whoosh.mp3',cut-.5,g))
EV += [('whoosh.mp3',8.2,-29),('whoosh.mp3',10.6,-29),('whoosh.mp3',18.2,-31)]
def swish(t,g): EV.append(('whoosh.mp3',max(0,t-.12),g,.5,.25))
for t,g in [(0.04,-31),(0.75,-30),(2.79,-31),(3.73,-32),(4.76,-31),(5.96,-32),(8.64,-32),(11.01,-32),(13.36,-30),(16.33,-32),
            (20.2,-32),(21.0,-35),(22.55,-32),(24.69,-32),(26.25,-32),(27.69,-32),(29.26,-32),(33.4,-32),(35.88,-31),
            (36.8,-32),(38.47,-32),(25.25,-34),(38.1,-34),(39.68,-31),(41.37,-30),(46.25,-32),(46.85,-31),(47.6,-31),(48.45,-31),(49.52,-32)]:
    swish(t,g)
# hook: number scramble ticks + glitch
EV += [('ui-beep.wav',2.75,-28)]
# notifications
EV += [('message-pop.mp3',3.8+i*.3,[-27,-26,-27,-26,-25][i]) for i in range(5)]
EV += [('ui-beep.wav',7.7,-31),('long-pop.wav',9.25,-28),('ui-pop.mp3',9.7,-26),('ui-pop.mp3',14.8,-30)]
# counting: score-counter loop under every rolling number (start, length, loudness, fade-out)
COUNT = [(0.5,2.3,-29,.25),(4.95,.95,-29,.35),(6.5,1.15,-28,.45),(21.1,1.35,-28,.5),(33.7,1.65,-27,.6),(39.95,2.0,-29,.6)]
EV += [('count-loop.mp3',t,g,d,0,f) for t,d,g,f in COUNT]
EV += [('ui-pop.mp3',2.0+.75,-30),('long-pop.wav',14.82,-27),('ui-pop.mp3',40.05,-29),('ui-pop.mp3',41.95,-27)]
# reveal
EV += [('riser.mp3',13.1,-27),('magic.mp3',15.4,-21),('ui-pop.mp3',15.5,-25)]
EV += [('long-pop.wav',16.0,-26),('ui-pop.mp3',16.18,-29)] + [('ui-pop.mp3',16.47+i*.12,-33+i*.4) for i in range(5)] + [('whoosh.mp3',17.85,-32)]
# product
EV += [('ui-pop.mp3',21.75,-29),('ui-pop.mp3',22.6,-30),('ui-pop.mp3',23.35,-30),
       ('click.mp3',25.45,-25),('ui-sound.mp3',26.1,-28),('message-pop.mp3',28.35,-25),('click.mp3',28.5,-32),
       ('ui-pop.mp3',31.2,-27),('ui-pop.mp3',31.75,-26),('ui-pop.mp3',32.3,-25),
       ('clear-combo.mp3',35.3,-25),('ui-pop.mp3',35.95,-29),
       ('ui-pop.mp3',37.15,-29),('ui-typing.mp3',37.3,-31,.55),('click.mp3',38.2,-27),('data-blip.wav',38.35,-30),
       ('clear-combo.mp3',41.9,-25),('long-pop.wav',43.65,-24),('ui-pop.mp3',44.55,-26),
       ('ui-typing.mp3',47.6,-31,.7),('click.mp3',48.45,-26),('ui-pop.mp3',48.55,-24),('ui-pop.mp3',49.55,-25),('message-pop.mp3',50.2,-23)]

# music gain envelope in dB (piecewise linear): bed ~-21 dB under VO, lifts at intro / reveal / outro
ENV = [(0,-20),(10.8,-20),(11.6,-23),(15.2,-23),(15.6,-16),(16.2,-16),(16.8,-20),(51.8,-20),(52.4,-15),(53.4,-15),(54.5,-40)]
def env_expr():
    e = f'{ENV[-1][1]}'
    for (t0,d0),(t1,d1) in reversed(list(zip(ENV,ENV[1:]))):
        e = f'if(lt(t,{t1}),{d0}+({d1}-({d0}))*(t-{t0})/{t1-t0},{e})'
    return f"pow(10,({e})/20)"

args = ['ffmpeg','-y','-loglevel','error','-i','audio/voiceover2.mp3','-i','audio/music.mp3']
subprocess.run(['ffmpeg','-y','-loglevel','error','-i','audio/music2.mp3','-af',f"aresample=48000,aformat=channel_layouts=stereo,atrim=0:{DUR}",'audio/music2_trim.wav'],check=True)
args[args.index('audio/music.mp3')] = 'audio/music2_trim.wav'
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
