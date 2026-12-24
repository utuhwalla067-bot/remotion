# re-render every corrected scene, four parts at a time
export B=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell; mkdir -p sam/ulang
one(){ f=sam/ulang/$1.mp4; [ -s $f ] && { echo "$1 have"; return; }; for try in 1 2 3; do npx remotion render build8 Video $f.tmp.mp4 --frames=$2-$3 --browser-executable=$B --gl=swangle --concurrency=1 --crf=14 --muted > sam/ulang/$1.log 2>&1 && mv $f.tmp.mp4 $f && { echo "$1 ok $(date +%H:%M)"; return; }; done; echo "$1 FAILED"; }; export -f one
xargs -a ulang.txt -P 4 -L 1 bash -c 'one $0 $1 $2'; [ $(ls sam/ulang/u?????.mp4 | wc -l) = $(wc -l < ulang.txt) ] && echo "DONE ok" || echo "DONE failed"
