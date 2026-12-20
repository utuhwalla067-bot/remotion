#!/usr/bin/env python3
"""
Cadangan audio untuk OmniStory kalau ElevenLabs gagal / tidak tersedia.
Membuat musik latar (loop) dan efek suara dasar secara lokal, tanpa library
tambahan selain Python standar.

Pemakaian:
  python3 omnistory-synth.py <folder-output> [durasi-musik-detik] [bpm]

Hasil (WAV 44.1 kHz mono):
  music.wav, whoosh.wav, pop.wav, ding.wav, boing.wav, impact.wav
Suara orang (voice over) TIDAK dibuat di sini: tanpa ElevenLabs, video tetap
memakai caption saja.
"""
import math
import random
import struct
import sys
import wave

SR = 44100


def write(path, samples):
    peak = max(1e-9, max(abs(s) for s in samples))
    scale = 0.9 / peak if peak > 0.9 else 1.0
    with wave.open(path, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(
            b"".join(struct.pack("<h", int(max(-1, min(1, s * scale)) * 32767)) for s in samples)
        )


def env(n, a, d):
    """Envelope sederhana: attack a detik, lalu turun eksponensial."""
    out = []
    for i in range(n):
        t = i / SR
        out.append(min(1.0, t / a) * math.exp(-t / d) if a > 0 else math.exp(-t / d))
    return out


def tone(freq, dur, a=0.005, d=0.15, harm=(1.0, 0.4, 0.2)):
    n = int(dur * SR)
    e = env(n, a, d)
    return [
        e[i]
        * sum(h * math.sin(2 * math.pi * freq * (k + 1) * i / SR) for k, h in enumerate(harm))
        for i in range(n)
    ]


def mix(dst, src, at):
    start = int(at * SR)
    if start + len(src) > len(dst):
        dst.extend([0.0] * (start + len(src) - len(dst)))
    for i, s in enumerate(src):
        dst[start + i] += s


def music(seconds, bpm):
    # Progresi C - G - Am - F, pluck + bass + hi-hat. Panjang dibulatkan ke
    # kelipatan 4 bar supaya bisa di-loop tanpa patah.
    beat = 60.0 / bpm
    bar = beat * 4
    bars = max(4, round(seconds / bar / 4) * 4)
    out = [0.0] * int(bars * bar * SR)
    chords = [
        (130.81, [261.63, 329.63, 392.0]),
        (98.0, [246.94, 293.66, 392.0]),
        (110.0, [261.63, 329.63, 440.0]),
        (87.31, [261.63, 349.23, 440.0]),
    ]
    rnd = random.Random(7)
    for b in range(bars):
        root, notes = chords[b % 4]
        t0 = b * bar
        mix(out, [s * 0.5 for s in tone(root, beat * 1.8, 0.01, 0.5, (1.0, 0.3))], t0)
        mix(out, [s * 0.5 for s in tone(root, beat * 1.8, 0.01, 0.5, (1.0, 0.3))], t0 + beat * 2)
        for step in range(8):
            n = notes[[0, 1, 2, 1, 0, 2, 1, 2][step]]
            mix(out, [s * 0.32 for s in tone(n, beat, 0.003, 0.18, (1.0, 0.5, 0.25))], t0 + step * beat / 2)
        for step in range(8):
            hat = [(rnd.random() * 2 - 1) * math.exp(-i / (SR * 0.02)) * 0.12 for i in range(int(0.06 * SR))]
            mix(out, hat, t0 + step * beat / 2 + (beat / 4 if step % 2 else 0) * 0)
        kick = [math.sin(2 * math.pi * (55 + 90 * math.exp(-i / (SR * 0.03))) * i / SR) * math.exp(-i / (SR * 0.12)) * 0.6 for i in range(int(0.25 * SR))]
        mix(out, kick, t0)
        mix(out, kick, t0 + beat * 2)
    return out[: int(bars * bar * SR)]


def whoosh():
    rnd = random.Random(1)
    n = int(0.8 * SR)
    out, lp = [], 0.0
    for i in range(n):
        t = i / n
        a = math.sin(math.pi * t) ** 2
        k = 0.05 + 0.6 * t
        lp += (((rnd.random() * 2 - 1)) - lp) * k
        out.append(lp * a * 0.9)
    return out


def pop():
    n = int(0.18 * SR)
    return [math.sin(2 * math.pi * (300 + 900 * math.exp(-i / (SR * 0.02))) * i / SR) * math.exp(-i / (SR * 0.04)) for i in range(n)]


def ding():
    out = tone(1318.5, 1.0, 0.002, 0.35, (1.0, 0.0, 0.3))
    mix(out, [s * 0.7 for s in tone(1976.0, 0.8, 0.002, 0.25, (1.0,))], 0.0)
    return out


def boing():
    n = int(0.6 * SR)
    return [math.sin(2 * math.pi * (200 + 260 * math.sin(i / SR * 22) * math.exp(-i / (SR * 0.3))) * i / SR + 3 * math.sin(i / SR * 40)) * math.exp(-i / (SR * 0.25)) for i in range(n)]


def impact():
    rnd = random.Random(2)
    n = int(1.0 * SR)
    return [
        (math.sin(2 * math.pi * (70 + 60 * math.exp(-i / (SR * 0.08))) * i / SR) * 0.9 + (rnd.random() * 2 - 1) * 0.3 * math.exp(-i / (SR * 0.05)))
        * math.exp(-i / (SR * 0.3))
        for i in range(n)
    ]


if __name__ == "__main__":
    out_dir = sys.argv[1]
    seconds = float(sys.argv[2]) if len(sys.argv) > 2 else 30
    bpm = float(sys.argv[3]) if len(sys.argv) > 3 else 110
    write(f"{out_dir}/music.wav", music(seconds, bpm))
    write(f"{out_dir}/whoosh.wav", whoosh())
    write(f"{out_dir}/pop.wav", pop())
    write(f"{out_dir}/ding.wav", ding())
    write(f"{out_dir}/boing.wav", boing())
    write(f"{out_dir}/impact.wav", impact())
    print("ok")
