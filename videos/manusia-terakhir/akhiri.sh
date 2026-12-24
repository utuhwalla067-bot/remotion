# keep the finished head, encode only the repaired tail, add the corrected sound. bash akhiri.sh
F=out/Manusia-Terakhir-OmniSpotClips-1080p.mp4; H=$(ffprobe -v error -count_packets -select_streams v -show_entries stream=nb_read_packets -of default=nk=1:nw=1 sam/h0.mp4 | head -1); B=$(python3 -c "print(46087-873)")
B14=$(ffprobe -v error -select_streams v -show_entries stream=nb_frames -of default=nk=1:nw=1 out/bagian2/b14.mp4 | head -1); S=$(sed -n 's/^b15 from \([0-9]*\),.*/\1/p' tambal.log); B=$((S-B14)); K=$((H-B)); echo "head $H frames, skip $K frames of b14"
sed -n '/b14/,$p' out/list3.txt > out/list4.txt; cat out/list4.txt | tr '\n' ' '
ffmpeg -v error -y -f concat -safe 0 -i out/list4.txt -vf "select='gte(n,$K)',setpts=N/24/TB" -fps_mode cfr -r 24 -an -c:v libx264 -preset medium -b:v 4500k -maxrate 9000k -bufsize 18000k -pix_fmt yuv420p sam/ekor.mp4 || { echo "DONE failed tail"; exit 1; }
printf "file 'h0.mp4'\nfile 'ekor.mp4'\n" > sam/l.txt; ffmpeg -v error -y -f concat -safe 0 -i sam/l.txt -i out/mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -movflags +faststart out/baru.mp4 && mv out/baru.mp4 $F && echo "DONE ok"
