# re-render the falling dust, the ageing street and the market, five parts, four at once
export B=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell; mkdir -p sam/orang; true
one(){ f=sam/orang/$1.mp4; for try in 1 2; do npx remotion render build7 Video $f.tmp.mp4 --frames=$2-$3 --browser-executable=$B --gl=swangle --concurrency=1 --crf=14 --muted > sam/orang/$1.log 2>&1 && mv $f.tmp.mp4 $f && { echo "$1 ok $(date +%H:%M)"; return; }; done; echo "$1 FAILED"; }; export -f one
printf "d0 2400 2738\nd1 2739 3077\nd2 3078 3415\nm0 13895 14167\nm1 14168 14440\n" | xargs -P 4 -L 1 bash -c 'one $0 $1 $2'; [ $(ls sam/orang/{d0,d1,d2,m0,m1}.mp4 | wc -l) = 5 ] && echo "DONE ok" || echo "DONE failed"
