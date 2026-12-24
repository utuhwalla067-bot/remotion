# every scene at three moments, in two halves so each stays short: bash semua.sh a|b
n=$(python3 -c "
import json;s=[x['name'] for x in json.load(open('src/timeline.json'))['scenes']];h=len(s)//2;print(','.join(s[:h] if '$1'=='a' else s[h:]))")
node shots.mjs "$n" 0.12,0.5,0.92 all$1 2>&1 | grep -v emory
ffmpeg -v error -y -pattern_type glob -i "all$1/*.jpg" -vf "scale=420:-1,tile=6x12:padding=4" al$1%d.jpg
