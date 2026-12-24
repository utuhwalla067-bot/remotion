# full render in 40 pieces, four at a time; run again to continue where it stopped: bash penuh.sh out/nama.mp4
B=${BROWSER_EXE:-/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell}; OUT=${1:-out/video.mp4}; export B
export N=$(python3 -c "import json;print(round(json.load(open('src/timeline.json'))['duration']*24))") C=40; mkdir -p out/bagian; echo "frames $N"
[ -f build/siap ] || { rm -rf build; npx remotion bundle src/index.tsx --out-dir=build > bundle.log 2>&1 && touch build/siap || { echo "DONE failed"; exit 1; }; }
one(){ f=out/bagian/$(printf %02d $1).mp4; [ -f $f ] && return; a=$((N*$1/C)); b=$((N*($1+1)/C-1)); for try in 1 2; do npx remotion render build Video $f.tmp.mp4 --frames=$a-$b --browser-executable=$B --gl=swangle --concurrency=1 --crf=16 --muted > out/bagian/$1.log 2>&1 && mv $f.tmp.mp4 $f && { echo "piece $1 ok $(date +%H:%M)"; return; }; done; echo "piece $1 FAILED"; }
export -f one; seq 0 $((C-1)) | xargs -P 4 -I{} bash -c 'one {}'
[ $(ls out/bagian/??.mp4 | wc -l) = $C ] || { echo "DONE failed"; exit 1; }
for f in out/bagian/??.mp4; do echo "file 'bagian/$(basename $f)'"; done > out/list.txt
ffmpeg -v error -y -f concat -safe 0 -i out/list.txt -i out/mix.wav -map 0:v -map 1:a -c:v libx264 -preset medium -b:v 4500k -maxrate 9000k -bufsize 18000k -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart -shortest $OUT && echo "DONE ok"
