# Sub: video 1 menit (TikTok, Reels, Facebook, Shorts, 9:16)

Baca `../SKILL.md` lebih dulu. Contoh jadi: `videos/dua-juta-tahun-hujan/versi-1-menit` (13 adegan, 59,7 detik).

- Tegak 1080x1920, 30 fps, **paling lama 60 detik**, sekitar 110 kata. Satu cerita utuh, bukan potongan acak.
- Gambar disusun khusus untuk layar tegak. Teks narasi besar per 2-4 kata, sehingga bisa diikuti tanpa suara.
- Penutup diucapkan **dan** tertulis: "Mau tahu cerita lengkapnya? Tonton di channel YouTube OmniSpotClips." Rekamannya sudah tersimpan (`seg/ajakan.flac`). **Bukan ajakan subscribe.** Kalau tidak ada video lengkapnya, ganti kalimat di `@penutup` dan `CLOSING`; jangan menjanjikan video yang tidak ada.

## Formula cerita 60 detik
1. **0-6 dtk:** hal paling aneh, dengan kata besar di layar.
2. **6-8 dtk:** bukti bahwa itu nyata.
3. **8-17 dtk:** siapa yang berkuasa, dan siapa yang tidak diperhitungkan.
4. **17-26 dtk:** titik balik.
5. **26-42 dtk:** kehilangan: satu angka, satu tokoh terakhir.
6. **42-53 dtk:** kebangkitan dan satu angka penutup.
7. **53-60 dtk:** ajakan.

Satu adegan 2-6 detik. Klaim yang disederhanakan diberi keterangan singkat di layar.

## Dua sumber suara (boleh dicampur dalam satu naskah)
- **Dari video panjang:** taruh narasinya di `seg/panjang.wav` dan tulis `@adegan 12.4-18.0` (detik di rekaman itu). Tidak memakai kuota.
- **Rekaman baru:** tulis `@adegan` saja, lalu `GKEY=... python rekam.py` (satu permintaan).

## Langkah kerja
1. `script.txt`: `##nomor|suasana musik`, lalu blok `@adegan`. Blok terakhir selalu `@penutup`. `python waktu.py --draft` memperkirakan durasi tanpa rekaman.
2. Siapkan suara (di atas), lalu `python waktu.py`. Baris `CHECK` berarti tidak ada jeda di dekat potongan: periksa dengan `python say.py seg/voice.wav`. Jeda tambahan setelah adegan: `PAUSE`.
3. Gambar di `src/scenes.tsx`. Tempat tegak siap pakai di `src/tempat.tsx` (`Dry`, `Storm`, `Lush`), gambar lebar dibungkus `Tall`. Ikat kejadian ke kata dengan `said('adegan', 'kata')`. Isi `CLOSING` dengan thumbnail (di `public/`) dan durasi video panjangnya.
4. `node shots.mjs`, lihat `sheet.jpg`. Argumen: momen, adegan, gaya; misalnya `node shots.mjs 0.7 pembuka wayang`.
5. Suara: `CHAPTERS` di `sound.py` sama dengan suasana di `script.txt`; sisanya `SKILL.md` bagian 4.
6. Audit (`SKILL.md` bagian 5), lalu `bash render.sh out/nama.mp4` di latar belakang, sekitar 5 menit.
7. Satu sampul: ubah `src/Cover.tsx`, `bash render.sh sampul`. Isi utama di antara y 260 dan 1660 agar tidak terpotong di grid profil.
8. Caption di chat: kaitan, satu kalimat isi, ajakan ke YouTube, pertanyaan, 5 tagar. Ingatkan mengunggah video lengkapnya lebih dulu.
