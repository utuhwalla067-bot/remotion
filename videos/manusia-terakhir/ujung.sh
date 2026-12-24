# from frame 32708 (the memories, the climax, and everything after) to the end, 16 pieces, once the earlier part and the mix are done
export B=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell A=32708 C=16
[ -f build3/siap ] || { rm -rf build3; npx remotion bundle src/index.tsx --out-dir=build3 > bundle3.log 2>&1 && touch build3/siap || { echo "DONE failed bundle"; exit 1; }; }
export E=$(python3 -c "import json;print(round(json.load(open('src/timeline.json'))['duration']*24))"); echo "frames $A..$E"
while pgrep -f "^bash tengah.sh|^bash penuh.sh|tts/bin/python (music|audit|cekefek)" >/dev/null || ! ls out/mix.wav >/dev/null; do sleep 12; done; sleep 15; while pgrep -f "tts/bin/python (music|audit|cekefek)" >/dev/null; do sleep 5; done
one(){ f=out/bagian2/b$(printf %02d $1).mp4; [ -s $f ] && return; L=$((E-A)); a=$((A+L*$1/C)); b=$((A+L*($1+1)/C-1)); for try in 1 2; do npx remotion render build3 Video $f.tmp.mp4 --frames=$a-$b --browser-executable=$B --gl=swangle --concurrency=1 --crf=16 --muted > out/bagian2/b$1.log 2>&1 && mv $f.tmp.mp4 $f && { echo "b$1 ok $(date +%H:%M)"; return; }; done; echo "b$1 FAILED"; }
export -f one; seq 0 $((C-1)) | xargs -P 4 -I{} bash -c 'one {}'; [ $(ls out/bagian2/b??.mp4 | wc -l) = $C ] && echo "DONE ok" || echo "DONE failed"
