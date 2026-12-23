B=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
rm -rf tb; npx remotion bundle src/index.tsx --out-dir=tb > tb.log 2>&1
for k in A B; do npx remotion still tb Thumb$k out/t$k.png --browser-executable=$B 2>&1 | grep -iE "error" ; ffmpeg -v error -y -i out/t$k.png -vf scale=1280:720:flags=lanczos -q:v 2 out/thumbnail-$k.jpg; done
ffmpeg -v error -y -i out/thumbnail-A.jpg -i out/thumbnail-B.jpg -filter_complex "[0][1]hstack,split[a][b];[b]scale=480:-1,pad=2560:0[c];[a][c]vstack" tcheck.jpg
