# Builds the final audio mix: VO + ducked music + SFX at loudness-compensated, varied gains.
import subprocess, sys
OUT = sys.argv[1] if len(sys.argv) > 1 else 'audio/mix.wav'
DUR = 70.0
LUFS = {'whoosh.mp3':-18.6,'click.mp3':-28.7,'riser.mp3':-24.9,'magic.mp3':-23.0,'ui-menu-open.mp3':-24.0,
        'ui-pop.mp3':-27.6,'ui-typing.mp3':-12.8,'data-blip.wav':-29.1,'ui-sound.mp3':-26.3,
        'message-pop.mp3':-24.7,'ui-beep.wav':-15.7,'long-pop.wav':-20.9,'clear-combo.mp3':-22.6}
# (file, start time, target loudness LUFS, optional trim length)
EV = [('whoosh.mp3',4.55,-24),('riser.mp3',17.7,-24),('magic.mp3',19.95,-21),('ui-pop.mp3',20.3,-25),
      ('whoosh.mp3',23.6,-31),('whoosh.mp3',61.2,-24)]
EV += [('click.mp3',5.55+i*.24,-30+i) for i in range(5)]
EV += [('whoosh.mp3',t-.3,g) for t,g in [(7.0,-27),(12.9,-28),(25.3,-26),(35.3,-28),(40.3,-27),(43.6,-29),(46.8,-27),(50.7,-28)]]
EV += [('click.mp3',t,g) for t,g in [(29.85,-27),(31.2,-25),(36.25,-25),(64.4,-26)]]
EV += [('ui-menu-open.mp3',7.35,-29),('ui-menu-open.mp3',26.0,-28)]
EV += [('ui-pop.mp3',t,g) for t,g in [(9.5,-27),(10.45,-26),(37.0,-28),(40.8,-27),(44.1,-28),(44.75,-26),(47.1,-27),(60.15,-25),(64.55,-24),(65.4,-25)]]
EV += [('ui-typing.mp3',27.3,-31,.75),('ui-typing.mp3',63.5,-31,.85)]
EV += [('data-blip.wav',32.7,-27),('data-blip.wav',48.4,-27),('ui-sound.mp3',38.7,-28),
       ('message-pop.mp3',41.95,-25),('message-pop.mp3',65.9,-23),('ui-beep.wav',16.8,-28),
       ('long-pop.wav',52.5,-26),('long-pop.wav',56.6,-24),('clear-combo.mp3',49.7,-25),('clear-combo.mp3',55.5,-24)]

# music gain envelope in dB (piecewise linear): bed ~-21 dB under VO, lifts at intro / reveal / outro
ENV = [(0,-17),(1.8,-17),(2.4,-21),(19.6,-21),(20.1,-16),(21.6,-16),(22.2,-21),(68.2,-21),(68.6,-15),(69.0,-15),(70,-40)]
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
    if trim: ch += f",atrim=0:{trim},afade=t=out:st={trim-.12}:d=0.12"
    ms = int(round(t*1000))
    ch += f",volume={g:.1f}dB,adelay={ms}|{ms}[s{i}]"
    fc.append(ch); labels.append(f'[s{i}]')
fc.append(''.join(labels)+f"amix=inputs={len(labels)}:normalize=0:duration=longest,apad=whole_dur={DUR},atrim=0:{DUR}[sfx]")
fc.append(f"[vo][mus][sfx]amix=inputs=3:normalize=0:duration=first,atrim=0:{DUR},alimiter=limit=0.89:level=false[out]")
args += ['-filter_complex',';'.join(fc),'-map','[out]','-ar','48000','-c:a','pcm_s16le',OUT]
subprocess.run(args, check=True); print('wrote',OUT,len(EV),'sfx events')
