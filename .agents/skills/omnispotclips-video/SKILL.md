---
name: omnispotclips-video
description: Membuat video dokumenter/cerita OmniSpotClips dari topik apa pun dengan formula yang sudah disepakati - narasi santai, tokoh dengan kisah masing-masing, logo transparan, Subscribe di awal, kartu babak, musik mencekam, audit sebelum render - dalam berbagai gaya animasi (papercut, datar, wayang, komik, cat air, neon, cetak biru, sketsa). Pakai saat pengguna meminta video pembahasan baru, "pakai formula kemarin", atau gaya animasi lain untuk video OmniSpotClips.
---

# Formula video OmniSpotClips

Balas pengguna dalam bahasa Indonesia. Contoh jadi: `videos/dua-juta-tahun-hujan` (12 babak, 52 adegan, 13:46).

## 1. Aturan yang tidak berubah
- **Topik dan karya asli.** Video atau buku rujukan hanya untuk topik, fakta, dan panjang. Naskah, susunan, judul, gambar, dan musik dibuat sendiri. Jangan menceritakan ulang karya fiksi berhak cipta atau meniru makhluknya tanpa izin; tawarkan cerita asli.
- **Fakta dicek** ke sumber ilmiah sebelum menulis. Angka yang masih diperdebatkan disebut rentangnya di dalam narasi. Judul boleh memikat, tidak boleh bohong.
- **Logo OmniSpotClips** transparan di kanan atas sepanjang video. **Subscribe** muncul di detik-detik awal.
- **Satu suara narator** dari awal sampai akhir: satu model, satu suara, satu gaya. Jangan mencampur model.
- **Durasi mengikuti cerita**, umumnya 12 menit atau lebih.
- **Kunci API** hanya lewat variabel lingkungan `GKEY`; tidak pernah ditulis ke berkas, repo, atau log. Ingatkan pengguna menghapusnya setelah selesai.

## 2. Formula cerita
1. **30 detik pertama:** gambaran paling aneh, bukti bahwa itu nyata, lalu janji 3-4 tokoh yang nasibnya akan diikuti.
2. **Dunia sebelum** peristiwa: siapa yang berkuasa dan apa aturannya.
3. **Penemuan:** siapa yang menemukan petunjuknya, dan mengapa dulu diragukan.
4. **Penyebab**, lalu **titik balik**.
5. **Kisah tiap tokoh,** satu babak masing-masing, dengan adegan dan gerak sendiri. Jangan hanya menyebut namanya.
6. **Babak kehilangan** yang tenang, kemudian **kebangkitan** tokoh yang tidak diperhitungkan.
7. **Cermin ke masa kini,** pengakuan atas yang belum diketahui, pertanyaan untuk komentar, ajakan berlangganan.

Kalimat pendek seperti bercerita ke teman dekat. Setiap babak ditutup dengan alasan untuk lanjut. Satu adegan 8-25 detik, satu gagasan. Kecepatan bicara sekitar 2 kata per detik: 12 menit = sekitar 1.400 kata.

## 3. Prinsip gambar
- **Narasi menentukan tempo.** Setiap kejadian muncul saat katanya diucapkan, bukan sebelum atau sesudah.
- **Gerak berbobot:** ancang-ancang, gerak, lalu susulan. Tidak ada yang bergeser kaku.
- **Kedalaman:** lapisan jauh, tengah, utama, dan dekat bergerak berbeda; kabut, cahaya, partikel.
- **Tidak ada adegan kosong** lebih dari sekitar 2 detik.

## 4. Gaya animasi
**Sebelum membuat video baru, kirim `katalog-gaya.jpg` kepada pengguna** dan minta memilih nomornya, kecuali gayanya sudah disebut. Nomor: 1 papercut, 2 datar, 3 wayang, 4 komik, 5 cat air, 6 neon, 7 cetak biru, 8 sketsa tua, 9 kertas 3D (`Paper3D`), 10 goresan tangan (`HandDrawn`). Boleh digabung, misalnya 3 untuk seluruh video dan 9 untuk pembuka. Versi bergerak: komposisi `Katalog`. Gaya baru ditambahkan ke `ITEMS` di `src/Katalog.tsx`, lalu gambarnya dibuat ulang.

Ganti satu kata `STYLE` di `src/style.tsx`. Naskah, suara, waktu, dan adegan tetap.

| Gaya | Kesan | Cocok untuk |
|---|---|---|
| `papercut` | hangat, berlapis | alam, sejarah, purba (bawaan) |
| `datar` | bersih, cerah | sains populer, ekonomi, cara kerja |
| `wayang` | siluet, misterius | legenda, sejarah Nusantara, misteri |
| `komik` | garis tinta, warna kuat | tokoh, petualangan, kejahatan |
| `catair` | lembut, melankolis | kisah hidup, budaya, perpisahan |
| `neon` | gelap, garis menyala | teknologi, antariksa, masa depan |
| `cetakbiru` | garis putih di biru | mesin, bangunan, penemuan |
| `sketsa` | buku catatan tua | penjelajahan, arsip, detektif |

Bandingkan adegan sungguhan dengan `node styles.mjs adegan1,adegan2`. Gambar di luar tema purba ada di `src/props.tsx` (rumah angker, pohon mati, sosok, kota, robot, kapal, gunung api, gubuk, roda gigi). Gaya baru = satu entri di `LOOKS`. Pada `neon` dan `cetakbiru` hanya garis yang tampak, jadi pakai warna yang kontras antarbentuk; pada `wayang` tokoh harus terbaca dari bentuk luarnya, dan benda yang harus tetap menyala (jendela, mata) ditaruh di `Layer depth={0.99}`. Gaya garis (neon, cetak biru, sketsa) kira-kira dua kali lebih lama dirender daripada papercut. Gaya 3D atau realistis bukan bagian templat ini: pakai skill 3D/Blender bila tersedia, dengan bagian 1, 2, 5, dan 6 yang sama.

### Lima alat khusus (`src/extra.tsx`)
Untuk momen penting saja, bukan setiap adegan. Semuanya menerima gambar dari `lib.tsx` apa adanya; contoh pakai di `src/Demo.tsx`, cek dengan `node demo.mjs`.

| Alat | Pakai untuk |
|---|---|
| `Paper3D` + `Cut` (three.js) | kamera terbang di antara potongan kertas dengan bayangan asli: pembuka, dunia baru |
| `Morph` (flubber) | satu bentuk menjadi bentuk lain: telur, benua, evolusi |
| `usePhysics` (matter-js) | runtuh, jatuh, tabrakan. Beri `key` unik; dihitung dari awal agar semua proses render sepakat |
| `HandDrawn` (rough.js) | catatan penemu, arsip, kenangan. Ganti `seed` tiap 4 bingkai agar garisnya hidup |
| `WorldMap` (d3-geo, Natural Earth) | lokasi kejadian. Batas negara masa kini, jangan dipakai untuk Bumi purba |

Render 3D memerlukan `--gl=swangle`; semua skrip sudah memakainya. Filter gaya di `LOOKS` tidak diuji bersama alat-alat ini.

## 5. Langkah kerja
Salin `template/` ke folder kerja, `npm install`, siapkan Python dengan `numpy` dan `faster-whisper`.

1. `script.txt`: `##nomor|Judul babak`, lalu blok `@namaadegan`. Nama adegan unik; satu baris kosong antarblok.
2. `python align.py --draft`: perkiraan durasi dan waktu adegan tanpa memakai kuota suara.
3. Gambar tiap adegan di `src/scenes.tsx`; tempat siap pakai di `src/sets.tsx`, makhluk dan benda di `src/lib.tsx`. Tambahkan tokoh baru ke `lib.tsx`. Cek dengan `node shots.mjs` (semua adegan) atau `node shots.mjs "" "" 5,60,120` (detik di video utuh).
4. `GKEY=... python narrate.py`: dua babak per permintaan; kuota gratis 10 per hari. Rekaman yang sudah ada tidak diulang. Ejaan yang salah dibaca masuk ke `SAY`, nama asing ke `NAMES` di `align.py`.
5. `python align.py`: waktu sebenarnya dari rekaman. Sesuaikan lagi momen adegan dengan kata yang diucapkan.
6. `sound.py`: satu suasana musik per babak, latar per adegan, efek pada momennya. Lalu `for j in 0 1 2 3; do python music.py $j & done; wait; python music.py`. Hapus `seg/score*.npy` bila suasana atau waktu berubah.
7. **Audit (bagian 6), baru kemudian render:** `setsid nohup bash full.sh out/nama.mp4 > full.log 2>&1 < /dev/null & disown`, selesai saat `full.log` memuat `DONE`. Papercut 14 menit pada 4 inti butuh sekitar 80 menit. Ukur gaya lain dulu.
8. Simpan naskah, kode, dan rekaman (flac) ke `videos/<nama-topik>`.

**Musik ElevenLabs (opsional):** model `eleven_music_v2_5`, 900 kredit per menit. Cek kuota dan minta persetujuan dulu. Paket gratis tidak memberi izin komersial. Tulis suasana per detik sesuai pergantian adegan, ubah ke WAV 48 kHz stereo, lalu isi `MUSIC_FILE` di `sound.py`. Jangan simpan lagunya di repo.

## 6. Audit wajib sebelum render
- [ ] Semua adegan dilihat pada dua momen: utuh, tidak terpotong, tidak tumpang tindih, tidak kosong.
- [ ] Bingkai utuh dilihat dengan teks, logo, Subscribe, dan kartu babak.
- [ ] Momen gambar dan efek cocok dengan kata.
- [ ] `python audit.py`: suara di atas musik dan efek, median sekitar 13 dB dan minimal 9 dB. Pengguna dua kali menilai musik terlalu pelan: jangan lebih pelan dari `MUSIC=3.0`, `CLEAR=10.5` di `sound.py`. Angka rendah bisa berasal dari jeda di tengah kalimat; periksa per 0,25 detik sebelum menyimpulkan.
- [ ] `python hear.py`: narasi di campuran akhir dikenali hampir sama dengan suara bersih.
- [ ] Setelah mengubah audio, pastikan `out/mix.wav` benar-benar baru dan `music.py` keluar dengan kode 0.

Setelah render: jumlah bingkai, durasi, volume (sekitar -14 LUFS), sambungan potongan, dan lembar cuplikan. Katakan terus terang bahwa audio belum didengar oleh telinga.

## 7. Paket unggah
- **Judul:** satu pilihan, asli, tidak mirip rujukan, dan tidak membocorkan jawaban dari thumbnail.
- **Thumbnail:** satu desain (`src/Thumb.tsx`, `bash thumb.sh`): dua dunia yang kontras, satu tokoh terang, satu ancaman, paling banyak dua baris teks. Pojok kanan bawah dikosongkan untuk durasi. Cek juga pada lebar 240 piksel.
- **Deskripsi:** ditulis langsung di chat dalam blok yang bisa disalin: pembuka, pertanyaan komentar, waktu babak dari `timeline.json`, catatan ilmiah, sumber bertautan, tagar, tag.

## 8. Versi 1 menit untuk media sosial
Contoh lengkap: `videos/dua-juta-tahun-hujan/versi-1-menit/` di repo ini. Salin foldernya dan ganti isinya.
- Vertikal 1080x1920, 30 fps, maksimal 60 detik. Satu cerita utuh, bukan potongan acak. Gambar disusun ulang untuk layar tegak (`src/Short.tsx`), teks narasi besar per 2-4 kata.
- Narasi dipotong dari rekaman video panjang tepat di jeda aslinya (`cut.py`, isi daftar `P`), supaya suaranya sama. Periksa dengan `say.py`.
- Penutup diucapkan narator: "Mau tahu cerita lengkapnya? Tonton di channel YouTube OmniSpotClips." Rekamannya siap pakai: `seg/ajakan2.wav`. Bukan ajakan subscribe.
- Render `go.sh` (sesuaikan jumlah frame), lalu satu sampul vertikal (`src/Cover.tsx`, komposisi `Cover`) dengan isi utama di y 260-1660.
- Tulis caption langsung di chat.
