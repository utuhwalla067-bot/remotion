set -e
npx remotion render src/index.tsx Video out/book-master.mp4 --browser-executable=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell --concurrency=4 --crf=21
echo RENDERED
ffmpeg -v error -y -i out/book-master.mp4 -c:v libx264 -preset veryfast -b:v 1500k -maxrate 2400k -bufsize 4800k -pix_fmt yuv420p -c:a aac -b:a 128k -movflags +faststart out/semua-hari-esok-buku.mp4
bash mix.sh
echo DONE
