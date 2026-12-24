# chapter 11 again, then the full mix; gives up by itself when memory runs low, so the renders are safe
python3 musikcerita.py 11 && python3 cekcerita.py | tail -1
python3 music.py & P=$!; top=0
while kill -0 $P 2>/dev/null; do r=$(ps -o rss= -p $P); [ "${r:-0}" -gt $top ] && top=$r; [ $(awk '/MemAvailable/{print int($2/1024)}' /proc/meminfo) -lt 1000 ] && { kill $P; echo "DONE failed: memory, $top kB"; exit 1; }; sleep .5; done; wait $P && echo "DONE ok, peak $((top/1024)) MB" || echo "DONE failed"
