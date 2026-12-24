# score in four processes, then the mix and the audit: bash campur.sh
PY=../tts/bin/python; rm -f seg/score*.npy; for j in 0 1 2 3; do $PY music.py $j > m$j.log 2>&1 & done; wait
$PY music.py > mix.log 2>&1 || { echo "mix FAILED"; tail -3 mix.log; exit 1; }
$PY audit.py > audit.log 2>&1 & $PY cekefek.py > ef.log 2>&1 & wait; cat audit.log; grep "min -[12][0-9]" ef.log
