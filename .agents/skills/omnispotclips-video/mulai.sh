# bash mulai.sh 1-menit|durasi-bebas folder-kerja   -> a working copy: the shared parts plus the chosen kind of video
set -e; H=$(cd "$(dirname "$0")" && pwd); K=$1; D=$2
[ -d "$H/$K/template" ] && [ -n "$D" ] || { echo "pakai: bash mulai.sh 1-menit|durasi-bebas folder-kerja"; exit 1; }
[ -e "$D" ] && { echo "$D sudah ada"; exit 1; }
mkdir -p "$D"; cp -r "$H/bersama/." "$D/"; cp -r "$H/$K/template/." "$D/"; mkdir -p "$D/seg" "$D/out"; echo "siap: $D ($K). Berikutnya: cd $D && npm install"
