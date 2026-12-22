B=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
END=$(python3 -c "import json;t=json.load(open('src/timeline.json'));print(round([s for s in t['scenes'] if s['name']=='herd'][0]['start']*24)-1)")
echo "frames 0-$END"
npx remotion render src/index.tsx Video out/part1.mp4 --frames=0-$END --browser-executable=$B --concurrency=4 --crf=20 --muted
echo "DONE exit $?"
