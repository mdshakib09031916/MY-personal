#!/usr/bin/env python3
"""Print the voiceover's spoken segments (start/end in seconds) so every visual beat can be keyed to speech.
usage: python vo_segments.py <voiceover.mp3> [noise_db=-38] [min_silence=0.16]
Map each segment to a script phrase, then time text reveals ~0.05-0.1 s after the segment start."""
import re, subprocess, sys
f = sys.argv[1]; n = sys.argv[2] if len(sys.argv) > 2 else '-38'; d = sys.argv[3] if len(sys.argv) > 3 else '0.16'
err = subprocess.run(['ffmpeg', '-hide_banner', '-i', f, '-af', f'silencedetect=n={n}dB:d={d}', '-f', 'null', '-'], capture_output=True, text=True).stderr
h, m, sec = re.search(r'Duration: (\d+):(\d+):([\d.]+)', err).groups(); dur = int(h)*3600 + int(m)*60 + float(sec)
starts = [float(x) for x in re.findall(r'silence_start: ([\d.]+)', err)]; ends = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', err)]
segs, cur = [], 0.0
if starts and starts[0] < 0.05: cur = ends.pop(0); starts.pop(0)
for s, e in zip(starts, ends + [dur]):
    segs.append((cur, s)); cur = e
if cur < dur - 0.05 and len(starts) < len(ends) + 1: segs.append((cur, dur))
print(f'duration {dur:.2f}s, {len(segs)} spoken segments')
for i, (a, b) in enumerate(segs, 1): print(f'{i:>3}  {a:6.2f} -> {b:6.2f}  ({b-a:4.2f}s)')
