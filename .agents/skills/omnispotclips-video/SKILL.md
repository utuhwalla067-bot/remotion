---
name: omnispotclips-video
description: Membuat video dokumenter/cerita OmniSpotClips dari topik apa pun dengan formula yang sudah disepakati - narasi santai, tokoh dengan kisah masing-masing, logo transparan, musik mencekam, audit sebelum render - dalam 11 gaya animasi. Punya dua sub - video 1 menit vertikal untuk TikTok/Reels/Shorts, dan video durasi bebas untuk YouTube. Pakai saat pengguna meminta video pembahasan baru, "pakai formula kemarin", "versi 1 menit", video pendek media sosial, atau gaya animasi lain untuk video OmniSpotClips.
---

# Formula video OmniSpotClips

Balas pengguna dalam bahasa Indonesia.

## Pilih sub lebih dulu
| Permintaan | Sub | Panduan |
|---|---|---|
| 1 menit, TikTok, Reels, Facebook, Shorts, vertikal | **1-menit** | `1-menit/PANDUAN.md` |
| Video YouTube, durasi lain atau "sesuai cerita" | **durasi-bebas** | `durasi-bebas/PANDUAN.md` |

Kalau pengguna tidak menyebut durasi atau tempat unggah, tanyakan sekali: 1 menit atau durasi bebas. Kalau minta keduanya, kerjakan durasi bebas dulu; versi 1 menit memakai rekaman suaranya.

Mulai dengan `bash mulai.sh 1-menit folder-kerja` atau `bash mulai.sh durasi-bebas folder-kerja`, `npm install`, lalu ikuti panduan sub itu. Siapkan Python dengan `numpy` dan `faster-whisper`. Bagian di bawah berlaku untuk **keduanya**; kodenya ada di `bersama/`.

## 1. Aturan yang tidak berubah
- **Topik dan karya asli.** Video atau buku rujukan hanya untuk topik, fakta, dan panjang. Naskah, susunan, judul, gambar, dan musik dibuat sendiri. Jangan menceritakan ulang karya fiksi berhak cipta atau meniru makhluknya tanpa izin; tawarkan cerita asli.
- **Fakta dicek** ke sumber ilmiah sebelum menulis. Angka yang masih diperdebatkan disebut rentangnya di dalam narasi. Judul boleh memikat, tidak boleh bohong.
- **Logo OmniSpotClips** transparan sepanjang video.
- **Satu suara narator** dari awal sampai akhir: satu model, satu suara, satu gaya. Jangan mencampur model.
- **Kunci API** hanya lewat variabel lingkungan `GKEY`; tidak pernah ditulis ke berkas, repo, atau log. Ingatkan pengguna menghapusnya setelah selesai.

## 2. Prinsip gambar
- **Narasi menentukan tempo.** Setiap kejadian muncul saat katanya diucapkan, bukan sebelum atau sesudah.
- **Gerak berbobot:** ancang-ancang, gerak, lalu susulan. Tidak ada yang bergeser kaku.
- **Kedalaman:** lapisan jauh, tengah, utama, dan dekat bergerak berbeda; kabut, cahaya, partikel.
- **Tidak ada adegan kosong** lebih dari sekitar 2 detik.

## 3. Gaya animasi
**Sebelum membuat video baru, kirim `katalog-gaya.jpg` kepada pengguna** dan minta memilih nomornya, kecuali gayanya sudah disebut. Nomor: 1 papercut, 2 datar, 3 wayang, 4 komik, 5 cat air, 6 neon, 7 cetak biru, 8 sketsa tua, 9 kertas 3D (`Paper3D`), 10 goresan tangan (`HandDrawn`), 11 sketsa 3D dengan kamera bebas (`dunia3d`). Boleh digabung, misalnya 3 untuk seluruh video dan 9 untuk pembuka. Versi bergerak: komposisi `Katalog` di sub durasi-bebas. Gaya baru ditambahkan ke `ITEMS` di `Katalog.tsx`, lalu gambarnya dibuat ulang.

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

Gambar di luar tema purba ada di `src/props.tsx` (rumah angker, pohon mati, sosok, kota, robot, kapal, gunung api, gubuk, roda gigi). Gaya baru = satu entri di `LOOKS`. Pada `neon` dan `cetakbiru` hanya garis yang tampak, jadi pakai warna yang kontras antarbentuk; pada `wayang` tokoh harus terbaca dari bentuk luarnya, dan benda yang harus tetap menyala (jendela, mata) ditaruh di `Layer depth={0.99}`. Gaya garis (neon, cetak biru, sketsa) kira-kira dua kali lebih lama dirender daripada papercut. Gaya 3D atau realistis bukan bagian templat ini: pakai skill 3D/Blender bila tersedia, dengan aturan, formula, dan audit yang sama.

### Gaya 11: sketsa 3D, kamera bebas (`src/dunia3d/`)
Tampilan sketsa tua, tetapi semua benda berdiri di ruang nyata, jadi kamera boleh di mana saja. Salin sudutnya dari `durasi-bebas/template/src/Dunia3D.tsx` (komposisi `Dunia3D`; `Dunia3DTegak` untuk vertikal): dari belakang, depan, atas, bawah, ikut berlari, balik bahu.
- **Ukuran nyata:** 170 satuan = 1 meter, orang 290 satuan. Rumah, pohon, dan kendaraan dibuat dengan ukuran sebenarnya.
- **Susunan:** `<World draw q i>` berisi `<Sky>` lalu `<Ruang dari ke fov roll tanah>`; setiap benda di dalam `<Taruh x z h>` (`h` = arah hadap dalam derajat: 0 ke +x, 90 menjauh ke -z, -90 mendekat ke +z).
- **Berjalan:** `x` pada `Orang` diisi jarak yang sudah ditempuh (`lurus()` menghitungnya), supaya telapak tidak meluncur. `walk={1.4}` berlari.
- **Dunia wajib terisi.** Tanah polos dilarang. Setiap `<Ruang>` diberi `kabut` dan satu `<Alam>` (tanah bertekstur, rumput, semak, batu, hutan jauh, bukit; `padat` = lebatnya, `jalur` = tanah yang terinjak, `rupa` = hutan/kering/malam/perang/pangkalan), lalu benda khas tempat itu dari `isi.tsx`: kampung (sumur, jemuran, pagar, ayam, pisang), kemah (meja alat, genset, lampu sorot, peti, antena), medan perang (kawah, karung pasir, pohon patah, asap), pangkalan (hanggar, truk tangki, kerucut, menara). Isi tiga jarak: dekat kamera, sekitar tokoh, dan jauh.
- `r0` pada `Alam` harus lebih jauh dari semua benda, supaya tidak ada yang tertimbun bukit.
- **Benda baru** dibuat dari `prop()` di `ruang.tsx` dengan bentuk padat dari segala sisi. Gambar datar dari `lib.tsx` hanya untuk yang selalu dilihat dari depan.
- **Ganti sudut mengikuti isi:** wajah untuk perasaan, belakang tokoh untuk penemuan, bawah untuk ancaman, atas untuk kepungan, ikut berlari untuk aksi. Jangan memakai satu sudut terus-menerus.
- Rambut di bawah helm, bagian belakang kepala, dan bagian atas benda wajib dilihat dari dekat sebelum render.

### Lima alat khusus (`src/extra.tsx`)
Untuk momen penting saja, bukan setiap adegan. Semuanya menerima gambar dari `lib.tsx` apa adanya; contoh pakai di `durasi-bebas/template/src/Demo.tsx`.

| Alat | Pakai untuk |
|---|---|
| `Paper3D` + `Cut` (three.js) | kamera terbang di antara potongan kertas dengan bayangan asli: pembuka, dunia baru |
| `Morph` (flubber) | satu bentuk menjadi bentuk lain: telur, benua, evolusi |
| `usePhysics` (matter-js) | runtuh, jatuh, tabrakan. Beri `key` unik; dihitung dari awal agar semua proses render sepakat |
| `HandDrawn` (rough.js) | catatan penemu, arsip, kenangan. Ganti `seed` tiap 4 bingkai agar garisnya hidup |
| `WorldMap` (d3-geo, Natural Earth) | lokasi kejadian. Batas negara masa kini, jangan dipakai untuk Bumi purba |

Render 3D memerlukan `--gl=swangle`; semua skrip sudah memakainya. Filter gaya di `LOOKS` tidak diuji bersama alat-alat ini.

## 4. Suara
- `sound.py`: satu suasana musik per babak, latar per adegan (`AMBIENCE`: nama suara dulu, baru adegannya), efek pada momennya. Lalu `for j in 0 1 2 3; do python music.py $j & done; wait; python music.py`. Hapus `seg/score*.npy` bila suasana atau waktu berubah.
- **Musik harus utuh.** `music.py` memberi musik satu volume tetap per babak (`BED=12`, dB suara di atas musik); musik tidak pernah turun karena narator atau efek. Pengguna menolak musik yang terpotong-potong dan yang terlalu pelan: jangan mengembalikan ducking, dan jangan `BED` di atas 12. Periksa dengan `python utuh.py seg/audit.npz src/timeline.json`: selisih saat bicara dan di jeda paling banyak 3 dB.
- **Cerita panjang: musik mengikuti suasana tiap adegan**, bukan satu suasana per babak. Contoh: `videos/manusia-terakhir/musikcerita.py` (`CUES` = suasana per adegan, piano dan gesek dengan melodi). Klimaks sedih: tensi naik dengan melodi minor di atasnya, lalu turun tanpa berhenti mendadak.

**Musik ElevenLabs (opsional):** model `eleven_music_v2_5`, 900 kredit per menit. Cek kuota dan minta persetujuan dulu. Paket gratis tidak memberi izin komersial. Tulis suasana per detik sesuai pergantian adegan, ubah ke WAV 48 kHz stereo, lalu isi `MUSIC_FILE` di `sound.py`. Jangan simpan lagunya di repo.

## 5. Audit wajib sebelum render
- [ ] Semua adegan dilihat pada dua momen: utuh, tidak terpotong, tidak tumpang tindih, tidak kosong.
- [ ] Bingkai utuh dilihat dengan teks dan logo.
- [ ] Momen gambar dan efek cocok dengan kata.
- [ ] `python audit.py`: suara di atas musik dan efek, median sekitar 9–11 dB dan minimal 8 dB. Angka rendah bisa berasal dari jeda di tengah kalimat; periksa per 0,25 detik sebelum menyimpulkan.
- [ ] Narasi di campuran akhir dikenali hampir sama dengan suara bersih (`python say.py out/mix.wav`; video panjang: `python hear.py`).
- [ ] Setelah mengubah audio, pastikan `out/mix.wav` benar-benar baru dan `music.py` keluar dengan kode 0.

Setelah render: jumlah bingkai, durasi, volume (sekitar -14 LUFS), sambungan potongan, dan lembar cuplikan. Katakan terus terang bahwa audio belum didengar oleh telinga.

## 6. Unggah
Satu judul, satu gambar sampul, dan teks yang ditulis langsung di chat, bukan sebagai berkas. Rinciannya di panduan tiap sub. Simpan naskah, kode, dan rekaman (flac) ke `videos/<nama-topik>`.
