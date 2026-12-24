# frames 28251..33599 (up to the end of scene pesan, untouched by the climax) in 6 pieces
export B=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell A=28251 E=33600 C=6; mkdir -p out/bagian2
one(){ f=out/bagian2/a$1.mp4; [ -s $f ] && return; L=$((E-A)); a=$((A+L*$1/C)); b=$((A+L*($1+1)/C-1)); for try in 1 2; do npx remotion render build2 Video $f.tmp.mp4 --frames=$a-$b --browser-executable=$B --gl=swangle --concurrency=1 --crf=16 --muted > out/bagian2/a$1.log 2>&1 && mv $f.tmp.mp4 $f && { echo "a$1 ok $(date +%H:%M)"; return; }; done; echo "a$1 FAILED"; }
export -f one; seq 0 5 | xargs -P 3 -I{} bash -c 'one {}'; [ $(ls out/bagian2/a?.mp4 | wc -l) = 6 ] && echo "DONE ok" || echo "DONE failed"
