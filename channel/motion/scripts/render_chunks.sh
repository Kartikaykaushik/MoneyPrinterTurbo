#!/usr/bin/env bash
# Renders a long 3D composition in pieces, so a crash or a sleeping laptop costs minutes, not the night.
# Run again after an interruption: finished pieces are kept.
#   scripts/render_chunks.sh <composition> <last frame> <work dir> <out.mp4> [exposures=16] [scale=2] [frames per piece=600]
set -euo pipefail
cd "$(dirname "$0")/.."
comp=$1 last=$2 work=$3 out=$4 exp=${5:-16} scale=${6:-2} step=${7:-600}
mkdir -p "$work"
[ -d "$work/bundle" ] || npx remotion bundle src/index.ts --out-dir "$work/bundle"
opts=(--gl=angle --scale="$scale" --concurrency=2 --timeout=120000 --props="{\"exposures\":$exp}")
: > "$work/list.txt"
for ((a = 0; a <= last; a += step)); do
  b=$((a + step - 1 < last ? a + step - 1 : last))
  part=$(printf '%s/part_%06d.mp4' "$work" "$a")
  if [ ! -f "$part" ]; then
    npx remotion render "$work/bundle" "$comp" "$part.tmp.mp4" --frames="$a-$b" --muted --crf=16 --jpeg-quality=97 --color-space=bt709 "${opts[@]}" --log=verbose 2>&1 | tee "$part.log"
    # After a GPU crash Remotion carries on with an empty 3D scene, so such a piece must not count as finished.
    # (three.js's own "Context Lost" at every scene cut is normal.)
    if grep -qiE 'context was lost|GPU process exited' "$part.log"; then echo "GPU crashed in $a-$b"; exit 1; fi
    mv "$part.tmp.mp4" "$part"
  fi
  echo "file '$(basename "$part")'" >> "$work/list.txt"
  echo "done $a-$b of $last at $(date +%H:%M)"
done
[ -f "$work/audio.wav" ] || npx remotion render "$work/bundle" "$comp" "$work/audio.wav" --codec=wav --gl=angle --scale=0.1 --props='{"exposures":1}'
ffmpeg -y -loglevel error -f concat -safe 0 -i "$work/list.txt" -i "$work/audio.wav" -map 0:v -map 1:a -c:v copy \
  -af loudnorm=I=-14:TP=-1.5:LRA=11 -ar 48000 -c:a aac -b:a 256k -movflags +faststart -shortest "$out"
ffprobe -v error -show_entries format=duration:stream=width,height,color_space,nb_frames -of compact "$out"
