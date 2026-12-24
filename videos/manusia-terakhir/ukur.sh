/usr/bin/env time -v true 2>/dev/null; BED=1 $1 music.py; echo mix $?; $1 audit.py; $1 cekefek.py
