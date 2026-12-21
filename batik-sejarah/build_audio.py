"""Narasi (ElevenLabs, suara Kirana) + musik sintetis + foley -> out/mix.wav, plus timeline.json for the page.
Run: /root/lemo-opuscar/.venv/bin/python build_audio.py   (from this folder)"""
import json, os, subprocess, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve

HERE = os.path.dirname(os.path.abspath(__file__))
SR = 48000
DUR = 60.0
LEAD = 0.9          # silence before the first line
GAP = 0.28
EXTRA_BEFORE = {7: 0.6}   # one real breath before the UNESCO line
TAIL = 2.0

# source-time words/cues per line (seconds in the original ElevenLabs file)
LINES = {
 1: dict(cues=[(0, 3.2, "Sebelum menjadi kain, batik adalah setitik lilin panas.")],
         anch=dict(setitik=1.79, lilin=2.23, panas=2.51)),
 2: dict(cues=[(0, 2.7, "Kata batik berasal dari bahasa Jawa:"), (2.76, 5.48, "amba, yang berarti menulis, dan titik.")],
         anch=dict(amba=2.76, menulis=4.15, titik=4.89)),
 3: dict(cues=[(0, 4.2, "Teknik menahan warna dengan lilin sudah dikenal di berbagai penjuru dunia."), (4.5, 7.85, "Tetapi di Jawa, ia tumbuh menjadi seni yang agung.")],
         anch=dict(dunia=3.55, tetapi=4.53, jawa=5.16, agung=7.13)),
 4: dict(cues=[(0, 5.2, "Di dalam keraton Mataram, Surakarta, dan Yogyakarta, motif adalah bahasa."), (5.7, 9.15, "Motif parang pernah menjadi larangan bagi rakyat biasa.")],
         anch=dict(motif=3.74, bahasa=4.48, parang=6.14)),
 5: dict(cues=[(0, 2.8, "Lalu para perempuan membawanya ke pesisir:"), (3.0, 5.7, "Cirebon, Pekalongan, Lasem."), (5.9, 11.15, "Di sana, warna dan motif baru datang bersama para pedagang dari berbagai negeri.")],
         anch=dict(pesisir=2.06, cirebon=3.05, pekalongan=3.99, lasem=4.99, warna=6.65)),
 6: dict(cues=[(0, 2.45, "Pada pertengahan abad ke-19,"), (2.5, 5.1, "cap tembaga mempercepat pekerjaan tangan,"), (5.3, 7.76, "dan batik pun dikenakan banyak orang.")],
         anch=dict(cap=2.61, tembaga=2.84, mempercepat=3.4, dikenakan=6.12)),
 7: dict(cues=[(0, 1.9, "Pada tahun 2009,"), (2.0, 6.4, "UNESCO mengakui batik sebagai Warisan Budaya Takbenda Kemanusiaan.")],
         anch=dict(tahun=0.35, sembilan=1.13, unesco=2.01, warisan=3.84)),
 8: dict(cues=[(0, 4.6, "Setiap 2 Oktober, Indonesia merayakannya sebagai Hari Batik Nasional.")],
         anch=dict(dua=0.48, oktober=0.67, hari=3.12, nasional=3.73)),
 9: dict(cues=[(0, 2.45, "Dan hingga kini, kain itu masih ditulis,"), (2.46, 4.31, "satu titik demi satu titik.")],
         anch=dict(ditulis=1.89, satu=2.44, titik1=2.79, demi=3.12, satu2=3.34, titik2=3.61)),
}


def load(path, tempo):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-af', f'atempo={tempo:.5f}', '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).copy()


def src_dur(i):
    out = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f'{HERE}/voice/l{i}.mp3'], capture_output=True, text=True).stdout
    return float(out.strip())


# ---- timeline -------------------------------------------------------------------------------------------------
sd = {i: src_dur(i) for i in LINES}
gaps = sum(GAP + EXTRA_BEFORE.get(i, 0) for i in range(2, 10))
tempo = sum(sd.values()) / (DUR - LEAD - TAIL - gaps)
start, t = {}, LEAD
for i in range(1, 10):
    if i > 1: t += GAP + EXTRA_BEFORE.get(i, 0)
    start[i] = t
    t += sd[i] / tempo
end = {i: start[i] + sd[i] / tempo for i in LINES}
print(f'tempo {tempo:.3f}  last line ends {end[9]:.2f}s of {DUR}s')

timeline = dict(dur=DUR, tempo=tempo, lines={}, B={})
for i, L in LINES.items():
    cues = []
    for k, (a, b, txt) in enumerate(L['cues']):
        t0 = start[i] + a / tempo
        t1 = start[i] + b / tempo
        nxt = start[i] + L['cues'][k + 1][0] / tempo if k + 1 < len(L['cues']) else (start[i + 1] - 0.15 if i < 9 else DUR - 1.4)
        t1 = min(max(t1 + 0.35, t0 + 1.8), nxt - 0.13)
        cues.append(dict(t0=round(t0 - 0.08, 3), t1=round(t1, 3), text=txt))
    timeline['lines'][i] = dict(s=round(start[i], 3), e=round(end[i], 3), cues=cues,
                                a={k: round(start[i] + v / tempo, 3) for k, v in L['anch'].items()})
    if i > 1: timeline['B'][i] = round(start[i] - 0.35, 3)
os.makedirs(f'{HERE}/out', exist_ok=True)
json.dump(timeline, open(f'{HERE}/timeline.json', 'w'), ensure_ascii=False, indent=1)

# ---- voice ----------------------------------------------------------------------------------------------------
n = int(DUR * SR)
voice = np.zeros(n, np.float32)
for i in LINES:
    a = load(f'{HERE}/voice/l{i}.mp3', tempo)
    k = int(start[i] * SR)
    voice[k:k + len(a)] += a[:max(0, n - k)]
sos = butter(2, 90, 'hp', fs=SR, output='sos'); voice = sosfilt(sos, voice).astype(np.float32)
rms = np.sqrt(np.mean(voice[voice != 0] ** 2)); voice *= 10 ** (-18 / 20) / rms        # voice ~ -18 dB RMS
voice = np.tanh(voice * 1.3) / 1.3                                                      # gentle peak control
env = np.sqrt(np.maximum(0, fftconvolve(voice ** 2, np.ones(int(.06 * SR)) / int(.06 * SR), "same")))
env = fftconvolve(np.clip(env / (env.max() * .35), 0, 1), np.hanning(int(.25 * SR)) / np.hanning(int(.25 * SR)).sum(), 'same')

# ---- music: slendro-flavoured gamelan, synthesised ------------------------------------------------------------
rng = np.random.default_rng(7)
mus = np.zeros(n, np.float32)
F0 = 196.0
deg = lambda k: F0 * 2 ** (k / 5)
BEAT = 60 / 66


def add(buf, snd, at, gain=1.0):
    k = int(at * SR)
    if k < 0 or k >= len(buf): return
    m = min(len(snd), len(buf) - k)
    buf[k:k + m] += snd[:m] * gain


def metal(f, d=1.6, amp=1.0):
    t = np.arange(int(d * SR)) / SR
    s = sum(a * np.sin(2 * np.pi * f * r * t) * np.exp(-t / dec) for r, a, dec in [(1, 1, .55), (2.76, .5, .28), (5.4, .22, .16), (8.93, .1, .09)])
    s *= np.minimum(1, t / .004)
    return (s * amp).astype(np.float32)


def gong(f=98.0, d=5.0, amp=1.0):
    t = np.arange(int(d * SR)) / SR
    s = sum(a * np.sin(2 * np.pi * f * r * t + p) * np.exp(-t / dec) for r, a, dec, p in [(1, 1, 1.9, 0), (1.51, .55, 1.4, 1), (2.03, .4, 1.0, 2), (2.74, .22, .7, 3), (4.1, .1, .4, 4)])
    s += .08 * rng.standard_normal(len(t)) * np.exp(-t / .05)
    return (s * np.minimum(1, t / .015) * amp).astype(np.float32)


def flute(f, d, amp=1.0):
    t = np.arange(int(d * SR)) / SR
    vib = 1 + .005 * np.sin(2 * np.pi * 5.2 * t) * np.minimum(1, t / .5)
    ph = 2 * np.pi * np.cumsum(f * vib) / SR
    s = np.sin(ph) + .22 * np.sin(2 * ph) + .06 * np.sin(3 * ph)
    br = sosfilt(butter(2, [f * 1.5, f * 4], 'bp', fs=SR, output='sos'), rng.standard_normal(len(t))) * .09
    a = np.minimum(1, t / .16) * np.minimum(1, (d - t) / .35)
    return ((s + br) * a * amp).astype(np.float32)


def pad(f, d, amp=1.0):
    t = np.arange(int(d * SR)) / SR
    s = np.sin(2 * np.pi * f * t) + .6 * np.sin(2 * np.pi * f * 1.004 * t) + .25 * np.sin(2 * np.pi * f * 2 * t)
    return (s * np.minimum(1, t / 2.5) * np.minimum(1, (d - t) / 3) * amp).astype(np.float32)


# soft drone under everything, fading in/out so the loop point is quiet
add(mus, pad(F0 / 2, DUR, .10), 0)
add(mus, pad(F0 * .75, DUR, .05), 0)
pat_saron = [2, 3, 2, 0, 2, 3, 4, 3]          # slow cycle (degrees)
pat_gender = [0, 2, 3, 2, 4, 3, 2, 3]
mel = [(10, 4, 2), (11.5, 2, 3), (13, 3, 2), (15, 5, 0), (19.2, 3, 2), (20.8, 2, 3), (22.5, 3, 4), (24.2, 6, 3),
       (31, 3, 4), (32.8, 2, 5), (34.2, 3, 4), (36, 6, 3), (43, 3, 2), (44.6, 3, 3), (46.4, 6, 2), (52.5, 4, 0)]
nb = int((DUR - 1) / BEAT)
for b in range(nb):
    t = 0.5 + b * BEAT
    sec = np.interp(t, [0, 8, 14, 44, 52, 60], [0, .35, 1, 1, .3, 0.05])
    if b % 2 == 0: add(mus, metal(deg(pat_saron[(b // 2) % 8] + 5), 1.8, .55), t, .5 * max(sec, .25))
    if sec > .5 and b % 1 == 0:
        add(mus, metal(deg(pat_gender[b % 8] + 10), .9, .35), t + .5 * BEAT + rng.normal(0, .004), .22 * sec)
    if b % 16 == 0: add(mus, gong(98 if b % 32 == 0 else 110, 5, .9), t, .55)
for t0, d, k in mel:
    add(mus, flute(deg(k + 5), d * BEAT * 0.9, .26), t0 * BEAT / 1.0 * 0.9 + 1.0)
# fade in/out of the whole bed
fade = np.minimum(1, np.arange(n) / (1.0 * SR)) * np.minimum(1, (n - np.arange(n)) / (2.0 * SR))
mus *= fade.astype(np.float32)
# a real near-silence before the UNESCO line, and one as the cloth turns back into the lamp
duck = np.ones(n, np.float32)
def dip(a, b, lvl):
    ia, ib = int(a * SR), int(b * SR); ramp = int(.35 * SR)
    duck[ia:ib] = np.minimum(duck[ia:ib], lvl)
    duck[ia - ramp:ia] = np.minimum(duck[ia - ramp:ia], np.linspace(1, lvl, ramp))
    duck[ib:ib + ramp] = np.minimum(duck[ib:ib + ramp], np.linspace(lvl, 1, ramp))
dip(timeline['B'][7] - 1.0, start[7] + .2, .06)
dip(DUR - 2.4, DUR - 1.6, .25)
mus *= duck
mus *= (1 - .55 * env)                                   # duck under the narration
r = np.sqrt(np.mean(mus ** 2)); mus *= 10 ** (-27 / 20) / max(r, 1e-6)   # music bed about -27 dB RMS

# ---- foley ----------------------------------------------------------------------------------------------------
fol = np.zeros(n, np.float32)
def click(at, g=1.0):
    t = np.arange(int(.05 * SR)) / SR
    add(fol, (rng.standard_normal(len(t)) * np.exp(-t / .006)).astype(np.float32), at, .5 * g)
def shimmer(at, d=1.4, g=1.0):
    t = np.arange(int(d * SR)) / SR
    fr = 1500 + 1800 * (t / d)
    s = np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t / .5) * np.minimum(1, t / .05)
    add(fol, (s * .18).astype(np.float32), at, g)
def whoosh(at, d=.7, g=1.0):
    t = np.arange(int(d * SR)) / SR
    x = sosfilt(butter(2, [400, 3200], 'bp', fs=SR, output='sos'), rng.standard_normal(len(t)))
    add(fol, (x * np.sin(np.pi * t / d) ** 2 * .16).astype(np.float32), at, g)
def thump(at, g=1.0, f=85):
    t = np.arange(int(.35 * SR)) / SR
    x = np.sin(2 * np.pi * f * np.exp(-t * 6) * t) * np.exp(-t / .09) + .25 * rng.standard_normal(len(t)) * np.exp(-t / .012)
    add(fol, (x * .55).astype(np.float32), at, g)
def tink(at, g=1.0, k=9):
    add(fol, metal(deg(k), .7, .20), at, g)
def chime(at, g=1.0):
    for j, k in enumerate([10, 12, 15, 17]): add(fol, metal(deg(k), 2.2, .16), at + j * .09, g)

click(.85); shimmer(.85)
for i in range(2, 10): whoosh(timeline['B'][i] - .45)
for nm in ('amba', 'titik'): tink(timeline['lines'][2]['a'][nm], 1.0, 12)
for nm in ('titik1', 'titik2'): tink(timeline['lines'][9]['a'][nm] + .05, 1.0, 9)
a6 = timeline['lines'][6]['a']
for tt in (a6['cap'], a6['tembaga'] + .45, a6['mempercepat'] + .1, a6['mempercepat'] + .6): thump(tt)
a7 = timeline['lines'][7]['a']
thump(a7['unesco'] - .2, 1.0, 60); chime(a7['unesco'] - .1)
tink(timeline['lines'][8]['a']['dua'] + .05, 1.0, 14)
click(DUR - 1.55); shimmer(DUR - 1.55, 1.2, .7)

# ---- mix --------------------------------------------------------------------------------------------------------
pan = lambda x, p: np.stack([x * np.cos((p + 1) * np.pi / 4), x * np.sin((p + 1) * np.pi / 4)], 1)
mix = pan(voice, 0) * 1.0 + pan(mus, 0) * 1.0 + pan(fol, 0.1) * 0.9
mix *= 10 ** (-1.5 / 20) / max(1e-6, np.abs(mix).max())
sf.write(f'{HERE}/out/mix.wav', mix.astype(np.float32), SR, subtype='PCM_24')
print('mix written', mix.shape, 'peak', np.abs(mix).max())
