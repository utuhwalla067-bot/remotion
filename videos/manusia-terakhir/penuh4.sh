# whole film in parts of 360 frames, four at a time, from the bundle build9; can be started again at any time
export B=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell; mkdir -p sam/v4
one(){ f=sam/v4/$1.mp4; [ -s $f ] && return; for try in 1 2 3; do npx remotion render build9 Video $f.tmp.mp4 --frames=$2-$3 --browser-executable=$B --gl=swangle --concurrency=1 --crf=15 --muted > sam/v4/$1.log 2>&1 && mv $f.tmp.mp4 $f && { echo "$1 ok $(date +%H:%M)"; return; }; done; echo "$1 FAILED"; }; export -f one
python3 - > v4.txt <<'P'
import json,math
N=round(json.load(open('src/timeline.json'))['duration']*24)
import subprocess
for i,a in enumerate(range(0,N,360)): print(f'v{i:03d}',a,min(N,a+360)-1)
P
xargs -a v4.txt -P 4 -L 1 bash -c 'one $0 $1 $2'; [ $(ls sam/v4/v???.mp4 | wc -l) = $(wc -l < v4.txt) ] && echo "DONE ok" || echo "DONE failed"
