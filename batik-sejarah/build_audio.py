"""Narasi (ElevenLabs, suara Nvia v3) + musik ElevenLabs + foley -> out/mix.wav, plus timeline.json for the page.
Run: /root/lemo-opuscar/.venv/bin/python build_audio.py   (from this folder)"""
import json, os, subprocess, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve

HERE = os.path.dirname(os.path.abspath(__file__))
SR = 48000
DUR = 72.0
LEAD = 0.8          # silence before the first line
GAP = 0.35
EXTRA_BEFORE = {7: 0.7}   # one real breath before the UNESCO line
TAIL = 2.4

# source-time words/cues per line (seconds in the original ElevenLabs file)
LINES = {
 1: dict(f='l1', cues=[(0, 1.84, "Sebelum menjadi kain,"), (1.92, 4.24, "batik adalah setitik lilin panas.")],
         anch=dict(setitik=2.78, lilin=3.32, panas=3.66)),
 2: dict(f='l2', cues=[(0, 2.4, "Kata batik berasal dari bahasa Jawa:"), (2.587, 6.16, "amba, yang berarti menulis, dan titik.")],
         anch=dict(amba=2.587, menulis=4.3, titik=5.54)),
 3: dict(f='l3', cues=[(0, 4.0, "Teknik menahan warna dengan lilin sudah dikenal di banyak negeri."), (4.32, 8.16, "Di Jawa, ia tumbuh menjadi seni yang agung.")],
         anch=dict(dunia=3.573, tetapi=4.32, jawa=5.04, agung=7.68)),
 4: dict(f='l4', cues=[(0, 4.96, "Di keraton Mataram, Surakarta, dan Yogyakarta, motif adalah bahasa."), (5.38, 8.8, "Parang pernah terlarang bagi rakyat biasa.")],
         anch=dict(motif=3.52, bahasa=4.36, parang=5.38)),
 5: dict(f='l5', cues=[(0, 2.88, "Para perempuan membawanya ke pesisir:"), (3.12, 5.92, "Cirebon, Pekalongan, Lasem."), (6.373, 10.56, "Di sana, warna dan motif baru datang bersama para pedagang.")],
         anch=dict(pesisir=1.8, cirebon=3.12, pekalongan=4.27, lasem=5.26, warna=7.648)),
 6: dict(f='l6', cues=[(0, 1.76, "Pada abad ke-19,"), (1.84, 4.24, "cap tembaga mempercepat pekerjaan,"), (4.52, 7.36, "dan batik dikenakan banyak orang.")],
         anch=dict(cap=1.84, tembaga=2.16, mempercepat=2.76, dikenakan=5.8)),
 7: dict(f='l7', cues=[(0, 1.8, "Pada tahun 2009,"), (1.863, 6.08, "UNESCO mengakui batik sebagai Warisan Budaya Takbenda Kemanusiaan.")],
         anch=dict(tahun=0.213, sembilan=1.03, unesco=1.863, warisan=3.72)),
 8: dict(f='l8', cues=[(0, 5.04, "Setiap 2 Oktober, Indonesia merayakannya sebagai Hari Batik Nasional.")],
         anch=dict(dua=0.52, oktober=0.73, hari=3.488, nasional=4.14)),
 9: dict(f='l9', cues=[(0, 3.76, "Dan hingga kini, kain itu masih ditulis,"), (3.952, 7.28, "satu titik demi satu titik.")],
         anch=dict(ditulis=3.1, satu=3.952, titik1=4.82, demi=5.488, satu2=6.4, titik2=6.8)),
}


def load(path, tempo):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-af', f'atempo={tempo:.5f}', '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).copy()


def src_dur(i):
    out = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f'{HERE}/voice4/{LINES[i]["f"]}.mp3'], capture_output=True, text=True).stdout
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
    a = load(f'{HERE}/voice4/{LINES[i]["f"]}.mp3', 1.0 * tempo)
    k = int(start[i] * SR)
    voice[k:k + len(a)] += a[:max(0, n - k)]
sos = butter(2, 90, 'hp', fs=SR, output='sos'); voice = sosfilt(sos, voice).astype(np.float32)
rms = np.sqrt(np.mean(voice[voice != 0] ** 2)); voice *= 10 ** (-16 / 20) / rms        # voice ~ -16 dB RMS, the lead element of the mix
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


# ElevenLabs instrumental bed (60 s), kept in place of the synthetic gamelan
_m = subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{HERE}/music.mp3', '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
_m = np.frombuffer(_m, dtype=np.float32).copy()
# the track is 60 s; stretch the bed to DUR by an equal-power crossfade of its tail into its own opening
XF = 4 * SR; tail = _m[-XF:]; head = _m[:XF]
th = np.linspace(0, np.pi / 2, XF)
_m = np.concatenate([_m[:-XF], tail * np.cos(th) + head * np.sin(th), _m[XF:]])
mus[:min(n, len(_m))] = _m[:n]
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
mus *= (1 - .78 * env)                                   # duck hard under the narration
r = np.sqrt(np.mean(mus ** 2)); mus *= 10 ** (-29 / 20) / max(r, 1e-6)   # music bed about -29 dB RMS, ducked under the voice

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
mix = pan(voice, 0) * 1.0 + pan(mus, 0) * 1.0 + pan(fol, 0.1) * 0.6
m_ = env > .3
print('RMS dB while the voice speaks: voice %.1f  music %.1f  sfx %.1f' % tuple(20 * np.log10(np.sqrt(np.mean(x[m_] ** 2)) + 1e-9) for x in (voice, mus, fol * 0.6)))
mix *= 10 ** (-1.5 / 20) / max(1e-6, np.abs(mix).max())
sf.write(f'{HERE}/out/mix.wav', mix.astype(np.float32), SR, subtype='PCM_24')
print('mix written', mix.shape, 'peak', np.abs(mix).max())
