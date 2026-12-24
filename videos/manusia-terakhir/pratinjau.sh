# HD preview of a few moments with score and effects only (needs out/bed.wav from BED=1 python music.py)
B=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
cat > ranges.py <<'P'
import json;t=json.load(open('src/timeline.json'));s=t['scenes'];i={x['name']:k for k,x in enumerate(s)}
for n,o,d in(('pelita',.5,8),('cepat',2,6),('muncul',4,11),('alasan',11,6),('menua',4,8)): a=s[i[n]]['start']+o; print(int(a*24),int((a+d)*24)-1)
P
python3 ranges.py > ranges.txt; k=0
rm -rf build; npx remotion bundle src/index.tsx --out-dir=build > bundle.log 2>&1
while read a b; do npx remotion render build Video out/v$k.mp4 --frames=$a-$b --browser-executable=$B --gl=swangle --concurrency=3 --crf=15 --muted > v$k.log 2>&1 </dev/null; k=$((k+1)); done < ranges.txt
k=0; : > l.txt; while read a b; do ffmpeg -v error -y -i out/v$k.mp4 -ss $(python3 -c "print($a/24)") -t $(python3 -c "print(($b-$a+1)/24)") -i out/bed.wav -map 0:v -map 1:a -af "afade=t=in:d=0.3,areverse,afade=t=in:d=0.5,areverse" -c:v copy -c:a aac -b:a 256k -shortest out/p$k.mp4 </dev/null; echo "file 'out/p$k.mp4'" >> l.txt; k=$((k+1)); done < ranges.txt
ffmpeg -v error -y -f concat -i l.txt -c copy -movflags +faststart out/pratinjau-manusia-terakhir.mp4; ffprobe -v error -show_entries stream=width,height,codec_name -show_entries format=duration,size -of compact out/pratinjau-manusia-terakhir.mp4
