# new numbering (snack line included): 1130..2547 = end of the opening, 32996..46959 = hologram to the scene before the closing. bash ujung.sh
export B=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
[ -f build3/siap ] || { rm -rf build3; npx remotion bundle src/index.tsx --out-dir=build3 > bundle3.log 2>&1 && touch build3/siap || { echo "DONE failed bundle"; exit 1; }; }
one(){ f=out/bagian2/$1.mp4; [ -s $f ] && return; for try in 1 2; do npx remotion render ${4:-build3} Video $f.tmp.mp4 --frames=$2-$3 --browser-executable=$B --gl=swangle --concurrency=1 --crf=16 --muted > out/bagian2/$1.log 2>&1 && mv $f.tmp.mp4 $f && { echo "$1 ok $(date +%H:%M)"; return; }; done; echo "$1 FAILED"; }
export -f one; { echo "c0 1130 1838"; echo "c1 1839 2547"; python3 -c "
A,E,C=32996,46960,16
for i in range(C): print(f'b{i:02d}',A+(E-A)*i//C,A+(E-A)*(i+1)//C-1)"; } | xargs -P 4 -L 1 bash -c 'one $0 $1 $2'
[ $(ls out/bagian2/b??.mp4 out/bagian2/c?.mp4 | wc -l) = 18 ] && echo "DONE ok" || echo "DONE failed"
