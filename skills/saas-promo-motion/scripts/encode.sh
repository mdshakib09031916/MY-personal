#!/usr/bin/env bash
# usage: encode.sh <frames_dir> <audio.wav|-> <out.mp4> [fps=60]
set -e; FR=$1; AU=$2; OUT=$3; FPS=${4:-60}
if [ "$AU" = "-" ]; then
  ffmpeg -hide_banner -loglevel error -y -framerate $FPS -i "$FR/f%05d.jpg" -c:v libx264 -preset slow -crf 17 -pix_fmt yuv420p -movflags +faststart "$OUT"
else
  ffmpeg -hide_banner -loglevel error -y -framerate $FPS -i "$FR/f%05d.jpg" -i "$AU" -c:v libx264 -preset slow -crf 17 -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart "$OUT"
fi
ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUT"
