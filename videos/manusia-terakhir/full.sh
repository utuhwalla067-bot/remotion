# setsid nohup bash full.sh out/nama.mp4 > full.log 2>&1 < /dev/null & disown
B=${BROWSER_EXE:-/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell}; OUT=${1:-out/video.mp4}
N=$(python3 -c "import json;print(round(json.load(open('src/timeline.json'))['duration']*24))"); C=8; echo "frames $N"
rm -rf build; npx remotion bundle src/index.tsx --out-dir=build > bundle.log 2>&1 || { echo "DONE failed"; exit 1; }
one(){ a=$((N*$1/C)); b=$((N*($1+1)/C-1)); for try in 1 2; do npx remotion render build Video out/c$1.mp4 --frames=$a-$b --browser-executable=$B --gl=swangle --concurrency=1 --crf=18 --muted > c$1.log 2>&1 && { echo "chunk $1 ok"; return; }; done; echo "chunk $1 FAILED"; }
for w in 0 1 2 3; do (one $w; one $((w+4))) & done; wait
grep -q FAILED full.log && { echo "DONE failed"; exit 1; }
for i in 0 1 2 3 4 5 6 7; do echo "file 'c$i.mp4'"; done > out/list.txt
ffmpeg -v error -y -f concat -safe 0 -i out/list.txt -i out/mix.wav -map 0:v -map 1:a -c:v libx264 -preset medium -b:v 3400k -maxrate 6000k -bufsize 12000k -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart -shortest $OUT
echo "DONE ok"
