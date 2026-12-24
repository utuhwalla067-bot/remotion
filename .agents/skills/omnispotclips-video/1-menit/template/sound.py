"""What plays where. One mood per ## section of script.txt, in order:
misteri gersang penguasa penemuan api ancaman taman renungan kehilangan petualangan fajar perpisahan"""
CHAPTERS=['misteri','fajar']
# sound -> {scene: 0..1}: hujan, angin, laut (with bubbles), malam (crickets), burung
AMBIENCE=dict(hujan=dict(pembuka=1,bukti=.6,penutup=.4),angin=dict(tokoh=.7),burung=dict(balik=1))
# (scene, moment 0..1 or list of moments, sound, loudness) - the moment must match the picture and the spoken word
# guntur langkah kunyah muncul tetes gelembung geram panggil kicau ledakan dengung desir lonceng
SFX=[('pembuka',.03,'guntur',1),('pembuka',.4,'muncul',.7),('tokoh',[.1,.25,.4],'langkah',.6),('balik',.35,'desir',.7),('penutup',.62,'lonceng',.7)]
# score loudness, and how many dB the voice stays above it in the speech band
MUSIC=3.0
CLEAR=10.5
BED=12.   # dB the voice stays above the score; the score keeps one fixed volume per chapter
# MUSIC_FILE='seg/musik.wav'   # optional: a finished 48 kHz stereo track instead of the synthesised score; use CLEAR=9.5 with it
