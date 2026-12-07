#!/usr/bin/env bash
# Contact sheet of a finished video (every N seconds, timestamped) for a final visual QA pass.
# usage: sheet.sh <video.mp4> <out.png> [every_seconds=1.5]
EV=${3:-1.5}
ffmpeg -hide_banner -loglevel error -y -i "$1" -vf "fps=1/$EV,scale=480:-1,drawtext=text='%{pts\:hms}':x=8:y=8:fontsize=22:fontcolor=yellow:box=1:boxcolor=black,tile=6x6" -frames:v 1 "$2" && echo "$2"
