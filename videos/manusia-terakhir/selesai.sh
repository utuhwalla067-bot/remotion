# closing scenes, score, mix, audit, join. bash selesai.sh out/nama.mp4
OUT=$1; export B=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell; N=$(python3 -c "import json;print(round(json.load(open('src/timeline.json'))['duration']*24))"); echo "frames $N"
[ -f build4/siap ] || { rm -rf build4; npx remotion bundle src/index.tsx --out-dir=build4 > bundle4.log 2>&1 && touch build4/siap || { echo "DONE failed bundle"; exit 1; }; }
while pgrep -f "^bash ujung.sh" >/dev/null; do sleep 5; done
[ $(ls out/bagian2/b??.mp4 out/bagian2/c?.mp4 | wc -l) = 18 ] || { echo "DONE failed: earlier pieces missing"; exit 1; }
one(){ f=out/bagian2/$1.mp4; [ -s $f ] && return; for try in 1 2; do npx remotion render build4 Video $f.tmp.mp4 --frames=$2-$3 --browser-executable=$B --gl=swangle --concurrency=1 --crf=16 --muted > out/bagian2/$1.log 2>&1 && mv $f.tmp.mp4 $f && { echo "$1 ok $(date +%H:%M)"; return; }; done; echo "$1 FAILED"; }
export -f one; python3 -c "
A,E,C=46960,$N,4
for i in range(C): print(f'd{i}',A+(E-A)*i//C,A+(E-A)*(i+1)//C-1)" | xargs -P 4 -L 1 bash -c 'one $0 $1 $2'
[ $(ls out/bagian2/d?.mp4 | wc -l) = 4 ] || { echo "DONE failed: closing"; exit 1; }
[ -f out/campur.ok ] || { bash campur.sh && touch out/campur.ok || { echo "DONE failed: mix"; exit 1; }; }
P(){ echo "file '$1.mp4'"; }; { P bagian/00; P bagian2/c0; P bagian2/c1; for i in $(seq -f %02g 2 24); do P bagian/$i; done; for i in 0 1 2 3 4; do P bagian2/a$i; done; for i in $(seq -f %02g 0 15); do P bagian2/b$i; done; for i in 0 1 2 3; do P bagian2/d$i; done; } > out/list2.txt
S=0; for f in $(sed "s/file '//;s/'//" out/list2.txt); do n=$(ffprobe -v error -select_streams v -show_entries stream=nb_frames -of csv=p=0 out/$f); S=$((S+n)); done; echo "pieces hold $S frames of $N"; [ $S = $N ] || { echo "DONE failed: frame count"; exit 1; }
ffmpeg -v error -y -f concat -safe 0 -i out/list2.txt -i out/mix.wav -map 0:v -map 1:a -c:v libx264 -preset medium -b:v 4500k -maxrate 9000k -bufsize 18000k -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart -shortest $OUT && echo "DONE ok"
