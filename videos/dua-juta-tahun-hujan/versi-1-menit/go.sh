B=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell; N=1771
rm -rf build; npx remotion bundle src/index.tsx --out-dir=build > bundle.log 2>&1 || exit 1
p=(); for i in 0 1 2 3; do a=$((i*443)); b=$((a+442)); [ $i = 3 ] && b=$((N-1)); npx remotion render build Short out/s$i.mp4 --frames=$a-$b --browser-executable=$B --gl=swangle --concurrency=1 --crf=18 --muted > s$i.log 2>&1 & p+=($!); done
for q in ${p[@]}; do wait $q || { echo part failed; exit 1; }; done
for i in 0 1 2 3; do echo "file 's$i.mp4'"; done > out/l.txt
ffmpeg -v error -y -f concat -safe 0 -i out/l.txt -i out/mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -shortest -movflags +faststart out/hujan-2-juta-tahun-1-menit.mp4 && echo done
