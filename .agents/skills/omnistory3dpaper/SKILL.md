---
name: omnistory3dpaper
description: Buat video cerita vertikal 9:16 OmniSpotClips (gaya sawah pepaya, dua tokoh kepala bulat) dari topik atau naskah yang diberikan, lalu render ke mp4. Gunakan saat user mengetik /omnistory3dpaper, /omnistory3Dpaper, atau meminta video OmniStory.
---

# OmniStory (/omnistory3dpaper)

Komposisi `OmniStory` ada di `packages/example/src/OmniStory/` (terdaftar di `Root.tsx`).
Argumen skill = topik atau naskah cerita. Kalau kosong, tanyakan topiknya.

## Langkah

1. Ubah topik/naskah jadi 4-10 `scenes`. Tiap scene:
   - `speaker`: `A` | `B` | `none` (narasi)
   - `text`: satu kalimat pendek (maks ~12 kata, bahasa sesuai user)
   - `expressionA`, `expressionB`: `neutral | shock | smug | laugh | grumpy | happy`
   - `camera`: `wide | medium | closeA | closeB | low` (variasikan, jangan sama berturut-turut)
   - `durationInFrames`: `null` agar durasi otomatis dari panjang teks
2. Atur lainnya bila diminta: `characterA/B` (name, shirt, hair, cap), `theme` (`day`|`sunset`), `minDurationInSeconds` (durasi tidak akan lebih pendek dari ini; kekurangan dibagi ke semua scene), `loopFrames`, `socialTopOffset`, `bottomSafe`. Default sudah aman untuk TikTok/Reels/Shorts; `channel` tetap `OmniSpotClips`.
3. Simpan props ke file JSON di `out/omnistory-props.json` (lengkap sesuai `omniStorySchema` di `schema.ts`; salin `omniStoryDefaultProps` sebagai dasar).
4. Render dari `packages/example`:
   ```bash
   bunx remotion render OmniStory --props=../../out/omnistory-props.json --output ../../out/omnistory.mp4
   ```
   Untuk cek cepat: `bunx remotion still OmniStory --props=... --frame=60 --output ../../out/check.png`
5. Laporkan durasi total, lokasi file, dan scene apa saja yang dibuat.

## Aturan tetap

- Ikon Instagram/TikTok/Facebook/YouTube + "OmniSpotClips" tampil di atas dari awal sampai akhir; jangan dipindah ke dalam scene.
- Akhir video di-crossfade ke scene pertama supaya loop menyambung. Jangan ubah `loopFrames` di bawah 6.
- Kalau dependensi belum terpasang: `bun install` lalu `bunx turbo run make`, baru render.
