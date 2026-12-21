set -e
:
ffmpeg -v error -y -i out/semua-hari-esok-OmniSpotClips.mp4 -i out/music.wav -filter_complex "[0:a]aresample=48000,pan=stereo|c0=c0|c1=c0,asplit[v][key];[1:a]volume=0.7[m];[m][key]sidechaincompress=threshold=0.035:ratio=3.5:attack=80:release=700[duck];[duck]asplit[d1][d2];[d2]anull[stem];[v][d1]amix=inputs=2:duration=first:normalize=0,alimiter=limit=0.95:level=false[a]" -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 160k -movflags +faststart out/semua-hari-esok-horor.mp4 -map "[stem]" -c:a pcm_s16le out/stem.wav
echo MIXED
for f in out/semua-hari-esok-horor.mp4 out/stem.wav; do echo $f; ffmpeg -i $f -vn -af volumedetect -f null - 2>&1 | grep -E 'mean_|max_'; done
echo voice; ffmpeg -i out/semua-hari-esok-OmniSpotClips.mp4 -vn -af volumedetect -f null - 2>&1 | grep -E 'mean_'
echo pause; ffmpeg -ss 399.5 -t 3 -i out/semua-hari-esok-horor.mp4 -vn -af volumedetect -f null - 2>&1 | grep mean_
ls -l out/semua-hari-esok-horor.mp4
