# keep the first KEEP pieces of penuh.sh, render the rest again after a story change, mix, join: bash lanjut.sh out/nama.mp4 KEEP FIRSTFRAME
export B=${BROWSER_EXE:-/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell}; OUT=$1; KEEP=$2; export A=$3 C=20
export N=$(python3 -c "import json;print(round(json.load(open('src/timeline.json'))['duration']*24))"); mkdir -p out/bagian2; echo "frames $N"
[ -f out/campur.ok ] || { bash campur.sh && touch out/campur.ok || exit 1; }
[ -f build2/siap ] || { rm -rf build2; npx remotion bundle src/index.tsx --out-dir=build2 > bundle2.log 2>&1 && touch build2/siap || { echo "DONE failed bundle"; exit 1; }; }
while pgrep -f "^bash penuh.sh" > /dev/null; do sleep 5; done
for i in $(seq -f %02g 0 $((KEEP-1))); do [ -s out/bagian/$i.mp4 ] || { echo "DONE failed: piece $i missing"; exit 1; }; done
one(){ f=out/bagian2/$(printf %02d $1).mp4; [ -s $f ] && return; L=$((N-A)); a=$((A+L*$1/C)); b=$((A+L*($1+1)/C-1)); for try in 1 2; do npx remotion render build2 Video $f.tmp.mp4 --frames=$a-$b --browser-executable=$B --gl=swangle --concurrency=1 --crf=16 --muted > out/bagian2/$1.log 2>&1 && mv $f.tmp.mp4 $f && { echo "piece2 $1 ok $(date +%H:%M)"; return; }; done; echo "piece2 $1 FAILED"; }
export -f one; seq 0 $((C-1)) | xargs -P 4 -I{} bash -c 'one {}'
[ $(ls out/bagian2/??.mp4 | wc -l) = $C ] || { echo "DONE failed"; exit 1; }
{ for i in $(seq -f %02g 0 $((KEEP-1))); do echo "file 'bagian/$i.mp4'"; done; for f in out/bagian2/??.mp4; do echo "file 'bagian2/$(basename $f)'"; done; } > out/list2.txt
ffmpeg -v error -y -f concat -safe 0 -i out/list2.txt -i out/mix.wav -map 0:v -map 1:a -c:v libx264 -preset medium -b:v 4500k -maxrate 9000k -bufsize 18000k -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart -shortest $OUT && echo "DONE ok"
