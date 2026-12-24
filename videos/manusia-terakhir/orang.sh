# re-render only the two scenes with the nineteen people, four parts at once
export B=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell; mkdir -p sam/orang; rm -f sam/orang/*.mp4
one(){ f=sam/orang/$1.mp4; for try in 1 2; do npx remotion render build6 Video $f.tmp.mp4 --frames=$2-$3 --browser-executable=$B --gl=swangle --concurrency=1 --crf=14 --muted > sam/orang/$1.log 2>&1 && mv $f.tmp.mp4 $f && { echo "$1 ok $(date +%H:%M)"; return; }; done; echo "$1 FAILED"; }; export -f one
printf "p0 3895 4187\np1 4188 4480\ns0 5465 5747\ns1 5748 6030\n" | xargs -P 4 -L 1 bash -c 'one $0 $1 $2'; [ $(ls sam/orang/??.mp4 | wc -l) = 4 ] && echo "DONE ok" || echo "DONE failed"
