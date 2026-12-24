"""Two short recordings to splice in (GKEY in the environment): the snack line at the end of the opening, and the longer apology in chapter 11."""
from narrate import tts
import os
LINES={'seg/cemilan.wav':'Oh iya. Ini cerita yang panjang, lebih dari setengah jam. Jadi siapkan camilan, siapkan air minum, dan cari posisi yang paling nyaman. Sudah? Kita mulai.',
 'seg/maaf.wav':'Lalu kamu duduk, dan menjawab mereka. Aku dengar kalian. Aku mengerti setiap katanya. Maaf... aku terlambat satu juta tahun membalas pesan kalian.'}
if __name__=='__main__':
    for p,t in LINES.items():
        if not os.path.exists(p): tts(t,p); print(p)
