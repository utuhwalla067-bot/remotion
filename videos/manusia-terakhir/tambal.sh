# re-render the box scene (camera) and the door, then join with the corrected mix. bash tambal.sh out/nama.mp4
OUT=$1; export B=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell; N=50261
rm -rf build5; npx remotion bundle src/index.tsx --out-dir=build5 > bundle5.log 2>&1 || { echo "DONE failed bundle"; exit 1; }
A=$(for i in $(seq 0 15); do printf "out/bagian2/b%02d.mp4\n" $i; done | head -15 | while read f; do ffprobe -v error -select_streams v -show_entries stream=nb_frames -of default=nk=1:nw=1 $f | head -1; done | paste -sd+ | bc); S=$((32996+A)); D=$(for i in 0 1 2; do ffprobe -v error -select_streams v -show_entries stream=nb_frames -of default=nk=1:nw=1 out/bagian2/d$i.mp4 | head -1; done | paste -sd+ | bc); T=$((46960+D)); echo "b15 from $S, d3 from $T"
one(){ f=out/bagian2/$1.mp4; for try in 1 2; do npx remotion render build5 Video $f.tmp.mp4 --frames=$2-$3 --browser-executable=$B --gl=swangle --concurrency=1 --crf=16 --muted > out/bagian2/$1.log 2>&1 && mv $f.tmp.mp4 $f && { echo "$1 ok $(date +%H:%M)"; return; }; done; echo "$1 FAILED"; }
export -f one; M=$(((S+46960)/2)); U=$(((T+N)/2)); rm -f out/bagian2/e?.mp4; printf "e0 $S $((M-1))\ne1 $M 46959\ne2 $T $((U-1))\ne3 $U $((N-1))\n" | xargs -P 4 -L 1 bash -c 'one $0 $1 $2'
[ $(ls out/bagian2/e?.mp4 | wc -l) = 4 ] || { echo "DONE failed: pieces"; exit 1; }
sed "s#^file 'bagian2/b15.mp4'#file 'bagian2/e0.mp4'\nfile 'bagian2/e1.mp4'#; s#^file 'bagian2/d3.mp4'#file 'bagian2/e2.mp4'\nfile 'bagian2/e3.mp4'#" out/list2.txt > out/list3.txt
X=0; for f in $(sed "s/file '//;s/'//" out/list3.txt); do X=$((X+$(ffprobe -v error -select_streams v -show_entries stream=nb_frames -of default=nk=1:nw=1 out/$f | head -1))); done; echo "pieces hold $X of $N"; [ $X = $N ] || { echo "DONE failed: count"; exit 1; }
echo ready
