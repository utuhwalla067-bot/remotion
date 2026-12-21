#!/bin/sh
# One-command rebuild. LIB = the Lemo-Opuscar library clone; run from this folder.
set -e
LIB=${LIB:-$HOME/lemo-opuscar}
HERE=$(cd "$(dirname "$0")" && pwd)
"$LIB/.venv/bin/python" "$HERE/build_audio.py"                       # out/mix.wav + timeline.json
node "$LIB/core/render/video.mjs" "$HERE" --fps 30 --size 1080x1920 --out "$HERE/out/video.mp4"
sh "$LIB/core/render/mux.sh" "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/batik-sejarah-sejarah-batik.mp4" 30 1
