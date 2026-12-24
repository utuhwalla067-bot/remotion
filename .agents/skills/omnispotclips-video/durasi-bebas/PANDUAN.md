# Sub: video durasi bebas (YouTube, 16:9)

Baca `../SKILL.md` lebih dulu. Contoh jadi: `videos/dua-juta-tahun-hujan` (12 babak, 52 adegan, 13:46).

- Lebar 1920x1080, 24 fps. **Durasi mengikuti cerita** atau permintaan pengguna; umumnya 12 menit atau lebih.
- Logo di kanan atas. **Subscribe** muncul di detik-detik awal. Kartu judul di antara babak.

## Formula cerita
1. **30 detik pertama:** gambaran paling aneh, bukti bahwa itu nyata, lalu janji 3-4 tokoh yang nasibnya akan diikuti.
2. **Dunia sebelum** peristiwa: siapa yang berkuasa dan apa aturannya.
3. **Penemuan:** siapa yang menemukan petunjuknya, dan mengapa dulu diragukan.
4. **Penyebab**, lalu **titik balik**.
5. **Kisah tiap tokoh,** satu babak masing-masing, dengan adegan dan gerak sendiri. Jangan hanya menyebut namanya.
6. **Babak kehilangan** yang tenang, kemudian **kebangkitan** tokoh yang tidak diperhitungkan.
7. **Cermin ke masa kini,** pengakuan atas yang belum diketahui, pertanyaan untuk komentar, ajakan berlangganan.

Kalimat pendek seperti bercerita ke teman dekat. Setiap babak ditutup dengan alasan untuk lanjut. Satu adegan 8-25 detik, satu gagasan. Kecepatan bicara sekitar 2 kata per detik: 12 menit = sekitar 1.400 kata.

## Langkah kerja
1. `script.txt`: `##nomor|Judul babak`, lalu blok `@namaadegan`. Nama adegan unik; satu baris kosong antarblok.
2. `python align.py --draft`: perkiraan durasi dan waktu adegan tanpa memakai kuota suara.
3. Gambar tiap adegan di `src/scenes.tsx`; tempat siap pakai di `src/sets.tsx`, makhluk dan benda di `src/lib.tsx`. Tambahkan tokoh baru ke `lib.tsx`. Cek dengan `node shots.mjs` (semua adegan) atau `node shots.mjs "" "" 5,60,120` (detik di video utuh).
4. `GKEY=... python narrate.py`: dua babak per permintaan; kuota gratis 10 per hari. Rekaman yang sudah ada tidak diulang. Ejaan yang salah dibaca masuk ke `SAY`, nama asing ke `NAMES` di `align.py`.
5. `python align.py`: waktu sebenarnya dari rekaman. Sesuaikan lagi momen adegan dengan kata yang diucapkan.
6. Suara: lihat `SKILL.md` bagian 4.
7. **Audit (`SKILL.md` bagian 5, ditambah Subscribe dan kartu babak), baru kemudian render:** `setsid nohup bash full.sh out/nama.mp4 > full.log 2>&1 < /dev/null & disown`, selesai saat `full.log` memuat `DONE`. Papercut 14 menit pada 4 inti butuh sekitar 80 menit. Ukur gaya lain dulu.

Bandingkan gaya pada adegan sungguhan dengan `node styles.mjs adegan1,adegan2`; cek alat khusus dengan `node demo.mjs`.

## Paket unggah
- **Judul:** satu pilihan, asli, tidak mirip rujukan, dan tidak membocorkan jawaban dari thumbnail.
- **Thumbnail:** satu desain (`src/Thumb.tsx`, `bash thumb.sh`): dua dunia yang kontras, satu tokoh terang, satu ancaman, paling banyak dua baris teks. Pojok kanan bawah dikosongkan untuk durasi. Cek juga pada lebar 240 piksel.
- **Deskripsi:** ditulis langsung di chat dalam blok yang bisa disalin: pembuka, pertanyaan komentar, waktu babak dari `timeline.json`, catatan ilmiah, sumber bertautan, tagar, tag.
