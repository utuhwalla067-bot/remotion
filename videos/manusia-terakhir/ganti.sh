# swap the re-rendered frames into a finished video; everything outside two keyframe spans is copied untouched. bash ganti.sh in.mp4 out.mp4 "<x264 options>" "<denoise filter or null>" name
I=$1; O=$2; X=$3; D=$4; W=sam/ganti-$5; rm -rf $W; mkdir -p $W; M=out/Manusia-Terakhir-OmniSpotClips-1080p.mp4
sec(){ python3 -c "print(f'{($1)/24:.6f}')"; }
seg(){ # name spanStart spanEnd newStart newEnd files
  A=$2; Z=$3; S=$4; E=$5   # frames A..Z-1, of which S..E are new
  ffmpeg -v error -y -ss $(sec $A-0.5) -i $M -i sam/orang/$6.mp4 -i sam/orang/$7.mp4 -ss $(sec $E+1-0.5) -i $M -filter_complex "[0:v]trim=end_frame=$((S-A)),setpts=PTS-STARTPTS[a];[3:v]trim=end_frame=$((Z-E-1)),setpts=PTS-STARTPTS[d];[1:v]setpts=PTS-STARTPTS[b];[2:v]setpts=PTS-STARTPTS[c];[a][b][c][d]concat=n=4:v=1,setpts=N/24/TB,format=yuv420p,$D" -fps_mode cfr -r 24 -an -c:v libx264 -preset medium $X -pix_fmt yuv420p -video_track_timescale 12288 $W/$1.mp4; }
seg n1 3691 4691 3895 4480 p0 p1 & seg n2 5441 6191 5465 6030 s0 s1 & wait
ffmpeg -v error -y -i $I -an -c copy -f segment -segment_frames 3691,4691,5441,6191 -reset_timestamps 1 -segment_time_delta 0.02 $W/k%d.mp4
for f in k0 n1 k2 n2 k4; do echo "file '$f.mp4'"; done > $W/l.txt
for f in k0 k1 n1 k2 k3 n2 k4; do echo "$f $(ffprobe -v error -count_packets -select_streams v -show_entries stream=nb_read_packets -of default=nk=1:nw=1 $W/$f.mp4 | head -1)"; done | tr '\n' ' '
ffmpeg -v error -y -f concat -safe 0 -i $W/l.txt -i out/mix-akhir.wav -map 0:v -map 1:a -c:v copy -af volume=-0.7dB -c:a aac -b:a ${6:-160k} -movflags +faststart $O; echo; ffprobe -v error -select_streams v -show_entries stream=nb_frames,duration -of csv=p=0 $O; ls -la $O
