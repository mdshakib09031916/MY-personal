#!/usr/bin/env python3
"""Final audio mix from <project>/mix.json: VO (normalised to -16 LUFS) + music under a dB envelope + SFX events.
usage: python mix_audio.py <project_dir> [out.wav]

mix.json:
  duration       seconds (= video END)
  voiceover      path or null      music  path or null (looped/trimmed to duration)
  music_env_db   [[t, dB], ...] piecewise-linear music gain. ~-20 dB under speech; lift to -15/-16 on the reveal and
                 the last 2 s; fade to -40 at the end. If speech feels buried, lower the bed, never raise the VO.
  events         [{sfx, t, target, trim?, trim_start?, fade_out?}]
                 target = loudness (LUFS) the sound should play at; file loudness comes from sfx/catalog.json,
                 so -28 means "normal UI sound" for every file regardless of how hot the file is."""
import json, os, subprocess, sys
proj = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else '.')
cfg = json.load(open(f'{proj}/mix.json')); cat = json.load(open(f'{proj}/sfx/catalog.json'))
DUR = cfg['duration']; OUT = sys.argv[2] if len(sys.argv) > 2 else f'{proj}/out/mix.wav'
os.makedirs(os.path.dirname(OUT), exist_ok=True)
rel = lambda p: p if os.path.isabs(p) else f'{proj}/{p}'

args = ['ffmpeg', '-y', '-loglevel', 'error']; fc = []; mains = []; idx = 0
if cfg.get('voiceover'):
    args += ['-i', rel(cfg['voiceover'])]
    fc.append(f"[{idx}:a]aresample=48000,aformat=channel_layouts=stereo,loudnorm=I=-16:TP=-2:LRA=9,aresample=48000,apad=whole_dur={DUR},atrim=0:{DUR}[vo]"); mains.append('[vo]'); idx += 1
if cfg.get('music'):
    m_wav = f'{proj}/out/_music.wav'   # pre-render loop+trim in its own pass (in-graph loops misbehave)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-stream_loop', '-1', '-i', rel(cfg['music']), '-af', f'aresample=48000,aformat=channel_layouts=stereo,atrim=0:{DUR}', '-t', str(DUR), m_wav], check=True)
    env = cfg.get('music_env_db') or [[0, -20], [DUR, -20]]
    e = f'{env[-1][1]}'
    for (t0, d0), (t1, d1) in reversed(list(zip(env, env[1:]))):
        e = f'if(lt(t,{t1}),{d0}+({d1}-({d0}))*(t-{t0})/{t1-t0},{e})'
    args += ['-i', m_wav]; fc.append(f"[{idx}:a]apad=whole_dur={DUR},atrim=0:{DUR},volume='pow(10,({e})/20)':eval=frame[mus]"); mains.append('[mus]'); idx += 1
labels = []
for i, ev in enumerate(cfg.get('events', [])):
    f = ev['sfx']; args += ['-i', f'{proj}/sfx/{f}']
    g = ev['target'] - cat[f]['lufs']; ch = f"[{idx}:a]aresample=48000,aformat=channel_layouts=stereo"
    if ev.get('trim'):
        ts, tr, fo = ev.get('trim_start', 0), ev['trim'], ev.get('fade_out', .12)
        ch += f",atrim={ts}:{ts+tr},asetpts=PTS-STARTPTS,afade=t=in:d=0.03,afade=t=out:st={max(0, tr-fo):.3f}:d={fo:.3f}"
    ms = max(0, int(round(ev['t']*1000)))
    ch += f",volume={g:.1f}dB,adelay={ms}|{ms}[s{i}]"; fc.append(ch); labels.append(f'[s{i}]'); idx += 1
if labels:
    fc.append(''.join(labels) + f"amix=inputs={len(labels)}:normalize=0:duration=longest,apad=whole_dur={DUR},atrim=0:{DUR}[sfx]"); mains.append('[sfx]')
if not mains: sys.exit('nothing to mix')
fc.append(''.join(mains) + f"amix=inputs={len(mains)}:normalize=0:duration=longest,atrim=0:{DUR},alimiter=limit=0.84:level=false[out]")
args += ['-filter_complex', ';'.join(fc), '-map', '[out]', '-ar', '48000', '-c:a', 'pcm_s16le', OUT]
subprocess.run(args, check=True)
lu = subprocess.run(['ffmpeg', '-hide_banner', '-i', OUT, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
print('wrote', OUT, f"{len(labels)} sfx;", [l.strip() for l in lu.splitlines() if l.strip().startswith('I:')][-1])
