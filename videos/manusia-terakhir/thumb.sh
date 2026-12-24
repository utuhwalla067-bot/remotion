B=${BROWSER_EXE:-/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell}
rm -rf tb; npx remotion bundle src/index.tsx --out-dir=tb > tb.log 2>&1
npx remotion still tb Thumb out/t.png --browser-executable=$B --gl=swangle 2>&1 | grep -i error
ffmpeg -v error -y -i out/t.png -vf scale=1280:720:flags=lanczos -q:v 2 out/thumbnail.jpg
ffmpeg -v error -y -i out/thumbnail.jpg -vf "split[a][b];[b]scale=240:-1,pad=1280:0[c];[a][c]vstack" tcheck.jpg
