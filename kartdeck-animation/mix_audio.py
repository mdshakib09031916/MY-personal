# Builds the final audio mix: VO + ducked music + SFX at loudness-compensated, varied gains.
import subprocess, sys
OUT = sys.argv[1] if len(sys.argv) > 1 else 'audio/mix.wav'
DUR = 70.0
LUFS = {'whoosh.mp3':-18.6,'click.mp3':-28.7,'riser.mp3':-24.9,'magic.mp3':-23.0,'ui-menu-open.mp3':-24.0,
        'ui-pop.mp3':-27.6,'ui-typing.mp3':-12.8,'data-blip.wav':-29.1,'ui-sound.mp3':-26.3,
        'message-pop.mp3':-24.7,'ui-beep.wav':-15.7,'long-pop.wav':-20.9,'clear-combo.mp3':-22.6}
# (file, start time, target loudness LUFS, optional trim length, optional trim start)
EV = []
# scene transitions: whoosh peaks 0.5s into the file -> start 0.5s before the cut
for cut,g in [(4.2,-25),(7.05,-27),(12.95,-28),(18.3,-29),(25.55,-26),(31.9,-27),(35.35,-28),(40.3,-27),
              (43.65,-29),(46.85,-27),(52.15,-28),(56.4,-26),(61.5,-24)]:
    EV.append(('whoosh.mp3',cut-.5,g))
# text reveals: short soft swish (whoosh 0.25-0.75s) peaking as the words land
def swish(t,g): EV.append(('whoosh.mp3',max(0,t-.12),g,.5,.25))
for t,g in [(0.06,-30),(2.12,-34),(4.32,-33),(5.15,-33),(5.75,-34),(7.15,-32),(11.75,-32),(13.2,-32),(14.0,-34),(14.9,-33),
            (18.45,-30),(22.1,-32),(25.9,-33),(26.8,-32),(30.05,-33),(32.1,-33),(32.35,-32),(32.75,-35),(35.5,-33),(35.75,-32),
            (40.45,-33),(40.75,-32),(43.8,-33),(44.55,-32),(49.3,-33),(49.6,-31),(52.3,-30),(54.9,-29),(57.52,-31),(58.75,-31),
            (61.75,-31),(62.75,-30),(65.35,-31)]:
    swish(t,g)
# emphasis words / icon pops
EV += [('ui-pop.mp3',t,g) for t,g in [(0.12,-31),(0.3,-31),(5.3,-27),(11.85,-27),(13.4,-27),(26.5,-29),(33.95,-29),(53.0,-30),(55.0,-28),(62.9,-28)]]
# description lines: very quiet tick
EV += [('click.mp3',t,-34) for t in (2.2,29.2,32.9,37.2,41.6,45.6,47.0)]
# UI interactions
EV += [('click.mp3',4.75+i*.3,-30+i) for i in range(5)]
EV += [('click.mp3',t,g) for t,g in [(29.85,-27),(31.2,-25),(36.25,-25),(64.4,-26)]]
EV += [('riser.mp3',17.7,-24),('magic.mp3',19.95,-21),('ui-pop.mp3',20.3,-25),('whoosh.mp3',23.4,-31)]
EV += [('ui-menu-open.mp3',7.35,-29),('ui-menu-open.mp3',25.9,-30),('data-blip.wav',30.1,-30)]
EV += [('ui-pop.mp3',t,g) for t,g in [(9.5,-27),(10.45,-26),(37.0,-28),(40.8,-27),(44.1,-28),(44.75,-26),(47.1,-27),(60.15,-25),(64.55,-24),(65.4,-25)]]
EV += [('ui-typing.mp3',27.3,-31,.75),('ui-typing.mp3',63.5,-31,.85)]
EV += [('data-blip.wav',32.7,-27),('data-blip.wav',49.6,-27),('ui-sound.mp3',38.7,-28),
       ('message-pop.mp3',41.95,-25),('message-pop.mp3',65.9,-23),('ui-beep.wav',16.8,-28),
       ('long-pop.wav',53.5,-26),('long-pop.wav',56.6,-24),('clear-combo.mp3',51.0,-25),('clear-combo.mp3',55.5,-24)]

# music gain envelope in dB (piecewise linear): bed ~-21 dB under VO, lifts at intro / reveal / outro
ENV = [(0,-20),(1.8,-20),(2.4,-24),(19.6,-24),(20.1,-19),(21.6,-19),(22.2,-24),(68.2,-24),(68.6,-18),(69.0,-18),(70,-40)]
def env_expr():
    e = f'{ENV[-1][1]}'
    for (t0,d0),(t1,d1) in reversed(list(zip(ENV,ENV[1:]))):
        e = f'if(lt(t,{t1}),{d0}+({d1}-({d0}))*(t-{t0})/{t1-t0},{e})'
    return f"pow(10,({e})/20)"

args = ['ffmpeg','-y','-loglevel','error','-i','audio/voiceover.mp3','-i','audio/music.mp3']
# 1) pre-render the seamless music loop (crossfade before the track's natural outro)
subprocess.run(['ffmpeg','-y','-loglevel','error','-i','audio/music.mp3','-filter_complex',
  "[0:a]aresample=48000,aformat=channel_layouts=stereo,asplit[m1][m2];[m1]afade=t=out:st=36:d=3[a];"
  "[m2]atrim=start=1,asetpts=PTS-STARTPTS,afade=t=in:d=2.5,adelay=35500|35500[b];"
  f"[a][b]amix=inputs=2:normalize=0:duration=longest,atrim=0:{DUR}",'audio/music_loop.wav'],check=True)
args[args.index('audio/music.mp3')] = 'audio/music_loop.wav'
fc = ["[0:a]aresample=48000,aformat=channel_layouts=stereo,loudnorm=I=-16:TP=-2:LRA=9,aresample=48000,apad=whole_dur=70[vo]",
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
        ch += f",atrim={ts}:{ts+trim},asetpts=PTS-STARTPTS,afade=t=in:d=0.05,afade=t=out:st={trim-.12:.2f}:d=0.12"
    ms = int(round(t*1000))
    ch += f",volume={g:.1f}dB,adelay={ms}|{ms}[s{i}]"
    fc.append(ch); labels.append(f'[s{i}]')
fc.append(''.join(labels)+f"amix=inputs={len(labels)}:normalize=0:duration=longest,apad=whole_dur={DUR},atrim=0:{DUR}[sfx]")
fc.append(f"[vo][mus][sfx]amix=inputs=3:normalize=0:duration=first,atrim=0:{DUR},alimiter=limit=0.84:level=false[out]")
args += ['-filter_complex',';'.join(fc),'-map','[out]','-ar','48000','-c:a','pcm_s16le',OUT]
subprocess.run(args, check=True); print('wrote',OUT,len(EV),'sfx events')
