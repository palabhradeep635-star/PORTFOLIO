#!/usr/bin/env bash
# Restore perceived edge detail from the existing, user-supplied anime clip.
# The available 1440p intermediate is derived from a 720p source; do not call this native 1440p.
# The transform is offline, preserving the same framing, 30fps, and 10s silent loop.
set -euo pipefail
src=${1:-public/assets/aistudio/hero_landscape_1440p.webm}
out=${2:-public/assets/aistudio}
mkdir -p "$out"
sharp='cas=strength=0.65:planes=1,unsharp=7:7:0.30:5:5:0'
encode() {
 local filename=$1 filter=$2 maxrate=$3 bufsize=$4 level=$5
 ffmpeg -hide_banner -loglevel error -y -threads 4 -i "$src" -map 0:v:0 -an -vf "$filter" \
   -c:v libx264 -preset medium -crf 17 -maxrate "$maxrate" -bufsize "$bufsize" -pix_fmt yuv420p \
   -profile:v high -level:v "$level" -g 60 -keyint_min 30 -movflags +faststart -threads 4 "$out/$filename"
}
encode hero_landscape_1440p.mp4 "$sharp" 5500k 8500k 5.1
encode hero_landscape_1080p.mp4 "$sharp,scale=1920:1080:flags=lanczos" 3600k 5400k 4.1
encode hero_portrait_1440p.mp4 "$sharp,crop=1080:1440:770:0" 3500k 5200k 4.1
encode hero_landscape_720p.mp4 "$sharp,scale=1280:720:flags=lanczos" 1700k 2600k 4.1
# Consistent poster quality for loading, reduced motion and low-bandwidth devices.
for width in 1280 1920;do
 ffmpeg -hide_banner -loglevel error -y -i "$src" -vf "$sharp,scale=${width}:-2:flags=lanczos" -frames:v 1 -c:v libwebp -quality 87 "$out/hero_landscape_poster_${width}.webp"
done
