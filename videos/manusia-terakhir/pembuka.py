"""The snack line at the end of the opening: seg/cemilan.wav (GKEY in the environment)."""
from narrate import tts
import os
T='Oh iya. Ini cerita yang panjang, lebih dari setengah jam. Jadi siapkan camilan, siapkan air minum, dan cari posisi yang paling nyaman. Sudah? Kita mulai.'
if __name__=='__main__' and not os.path.exists('seg/cemilan.wav'): tts(T,'seg/cemilan.wav')
