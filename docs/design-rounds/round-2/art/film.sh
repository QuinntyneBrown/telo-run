#!/bin/sh
# Joins the frames that moving.py drew: film.sh <frames dir> <out dir>. Makes one MP4 per shot and shape, without sound.
set -e
for d in "$1"/*/; do
  n=$(basename "$d")
  ffmpeg -v error -y -framerate 30 -i "$d%04d.jpg" -vf "crop=trunc(iw/2)*2:trunc(ih/2)*2" -c:v libx264 -preset slow -crf 23 -pix_fmt yuv420p -movflags +faststart -an "$2/$n.mp4"
done
