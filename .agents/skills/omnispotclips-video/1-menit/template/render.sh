# bash render.sh out/nama.mp4   (about 5 minutes for a full minute of video on 4 cores; run it in the background)   |   bash render.sh sampul -> out/sampul.jpg
B=${BROWSER_EXE:-/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell}; OUT=${1:-out/video.mp4}
rm -rf build; npx remotion bundle src/index.tsx --out-dir=build > bundle.log 2>&1 || { echo "DONE failed"; exit 1; }
if [ "$OUT" = sampul ]; then npx remotion still build Cover out/sampul.png --browser-executable=$B --gl=swangle > cover.log 2>&1 && ffmpeg -v error -y -i out/sampul.png -q:v 2 out/sampul.jpg && echo "DONE ok" || echo "DONE failed"; exit; fi
N=$(python3 -c "import json;print(round(json.load(open('src/timeline.json'))['duration']*30))"); p=(); : > out/l.txt; bad=0
for i in 0 1 2 3; do npx remotion render build Short out/s$i.mp4 --frames=$((N*i/4))-$((N*(i+1)/4-1)) --browser-executable=$B --gl=swangle --concurrency=1 --crf=18 --muted > s$i.log 2>&1 & p+=($!); echo "file 's$i.mp4'" >> out/l.txt; done
for q in ${p[@]}; do wait $q || bad=1; done; [ $bad = 1 ] && { echo "DONE failed"; exit 1; }
ffmpeg -v error -y -f concat -safe 0 -i out/l.txt -i out/mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -movflags +faststart $OUT && echo "DONE ok, $N frames"
