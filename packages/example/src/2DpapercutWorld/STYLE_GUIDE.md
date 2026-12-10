# MASTER VISUAL STYLE PRESET — "KERTAS SENJA" (2DpapercutWorld)

Nama preset: **Kertas Senja**. Perintah: **`/2d-papercut`**. Folder kode: `2DpapercutWorld/`.
Pedoman permanen untuk semua produksi animasi dengan gaya ini.

> **PRIORITAS: gaya visual harus konsisten, tetapi konten cerita bebas dan
> mengikuti instruksi pengguna.** (STYLE ≠ CONTENT, lihat §0.2)

- Jangan membuat ulang gaya dari nol; pakai engine, token, dan kit di folder ini.
- Jangan mengubah desain karakter yang **sudah ada** tanpa instruksi eksplisit.
- Karakter, objek, dan lokasi **baru** boleh (dan harus) diciptakan sesuai cerita.

Semua nilai (warna, ukuran, cahaya, kamera) ada di kode, bukan di dokumen ini:
dokumen ini menjelaskan _aturannya_, kode adalah _sumber kebenarannya_.

| Hal                                             | File sumber kebenaran         |
| ----------------------------------------------- | ----------------------------- |
| Warna, garis, langit, kamera, layout, tipografi | `style/tokens.ts`             |
| Font                                            | `style/fonts.ts`              |
| Desain karakter contoh (terkunci)               | `characters/designs/*.ts`     |
| Animasi karakter                                | `characters/pose.ts`          |
| Aset 3D environment                             | `environment/kit.tsx`         |
| Primitif kertas berlapis (objek baru apa pun)   | `environment/paperCutout.tsx` |
| Lokasi siap pakai                               | `environment/sets.tsx`        |
| Properti yang dipegang karakter                 | `props/registry.ts`           |
| UI (label bab, kotak dialog, progres, brand)    | `ui/*.tsx`                    |
| Cerita (data + karakter/set milik cerita)       | `stories/<cerita>/`           |

---

## 0. PRESET "KERTAS SENJA"

### 0.1 Tujuan

Menyimpan **identitas visual** dari gambar referensi pengguna supaya bisa dipakai
untuk cerita apa pun: genre, tema, lokasi, dan karakter apa pun. Yang disimpan
adalah _cara menggambar_ dunia, bukan _isi_ dunia referensi.

### 0.2 ATURAN TERPENTING: STYLE ≠ CONTENT

Gambar referensi (hutan, kucing, kelinci, kodok, burung, kunang-kunang, jembatan,
rumah desa) **hanya** dipakai untuk mempelajari gaya visual.

- Jangan membatasi cerita, tema, objek, karakter, lokasi, atau genre pada isi
  referensi. Cerita bisa di kota, laut, luar angkasa, sekolah, pasar, gurun,
  rumah sakit, masa lalu, atau masa depan.
- Miu, Lola, Pak Kodok, Burung Biru, dan Kunang adalah **pemeran contoh**, bukan
  pemeran wajib. Pakai mereka **hanya** jika pengguna memintanya. Jika dipakai,
  desainnya terkunci (§4).
- Hutan, kolam, jembatan, dan desa di `environment/sets.tsx` adalah **set contoh**,
  bukan lokasi wajib.
- Buktinya ada di `stories/suratDariLaut/`: robot pos "Bolpi" di pelabuhan.
  Karakter dan lokasinya baru, tidak ada di referensi, tetapi gayanya sama persis.

### 0.3 Analisis referensi (gaya, bukan isi)

| Aspek                           | Temuan                                                                                                                                                                                                                               | Diterapkan di kode                                                                          |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------- |
| **Teknik layered paper cutout** | Setiap objek adalah tumpukan lembar kertas datar yang dipotong, ditumpuk dari belakang ke depan. Bunga = batang + lembar kelopak + lembar putik. Pohon = cakram daun bertumpuk. Pinus = segitiga bertingkat.                         | `PaperCutout` (lembar diekstrusi), karakter = bagian SVG berlapis dengan `z` relatif        |
| **Bentuk & siluet**             | Siluet besar, sederhana, membulat. Terbaca dalam 1 detik meski hanya bayangan hitam. Kepala besar, badan pendek, tangan dan kaki berupa oval kecil. Tidak ada sudut tajam yang agresif, kecuali untuk penjahat atau objek berbahaya. | `designs/*.ts`, `circleOutline`, `blobOutline`, `petalOutline`                              |
| **Tekstur kertas**              | Butiran halus dan serat tipis di setiap bidang. Tepi potongan sedikit tidak sempurna. Seluruh frame juga diberi grain halus.                                                                                                         | `engine/paperTexture.ts` (grain + serat), `effects/FilmFinish.tsx`                          |
| **Ketebalan visual tiap layer** | Lembar kertas punya tebal yang terlihat: tepi lebih gelap/terang di sisi lembar (terlihat jelas pada bunga "02 / CAHAYA KECIL"). Lembar depan 0,04–0,08; lembar besar latar 0,1–0,15.                                                | `PaperCutout.thickness` + bevel tipis, outline tinta                                        |
| **Palet warna**                 | Pastel hangat dan pudar: peach, krem, sage, coral, butter, denim, blush. Ink navy-arang, bukan hitam.                                                                                                                                | `style/tokens.ts` (§3)                                                                      |
| **Bayangan antar-layer**        | Setiap lembar menjatuhkan bayangan lembut dan pendek ke lembar di belakangnya, sehingga lapisan terasa terpisah beberapa milimeter. Karakter punya bayangan potongan kertas sendiri dan bayangan kontak elips di tanah.              | Bayangan tinta blur di tekstur karakter, `castShadow` + PCFSoft pada dunia, bayangan kontak |
| **Kedalaman ruang**             | 3–5 bidang: latar depan (rumput/bunga besar, kadang blur), bidang aksi, bidang tengah (rumah/pohon), latar jauh (bukit pudar tanpa garis), langit. Kabut hangat memudarkan jarak.                                                    | Fog per `SKY`, `Hills`, `FloatingOrbs` (bokeh)                                              |
| **Pencahayaan**                 | Cahaya lembut dan hangat dari kiri atas. Ada satu sumber cahaya cerita (lampu, jendela, kunang, matahari) yang berpendar dengan glow lembut. Bayangan tidak pernah pekat.                                                            | `PaperStage` (hemisphere + directional), `LightGlow`, `SKY.tint`                            |
| **Komposisi**                   | Vertikal 9:16. Subjek di sepertiga tengah. Ruang kosong atas untuk label bab dan brand, bawah untuk dialog. Kamera setinggi mata karakter dengan drift pelan, mirip diorama yang difoto.                                             | `CAMERA.shots`, `LAYOUT`, `shot()`                                                          |

### 0.4 Kebebasan konten: resep membuat apa pun dalam gaya ini

Saat pengguna memberi cerita baru:

1. **Buat semua objek yang dibutuhkan cerita.** Tidak ada daftar objek wajib.
2. **Karakter baru** → buat `stories/<cerita>/characters.ts` dengan `CharacterDesign`,
   lalu pakai langsung di cerita (`character: BOLPI`, `speaker: BOLPI`) tanpa perlu
   mendaftar di registry global. Resep siluetnya:
   - kepala 35–45% tinggi badan; badan bulat, oval, atau kotak membulat;
   - mata titik hitam besar dengan sorotan putih kecil;
   - 1 warna utama + 1 warna aksen dari palet + perut/wajah lebih terang;
   - garis `stroke()` 5–7 px dan detail 4 px, sudut membulat;
   - bagian diberi `role` (head, eyeL/R, mouth, mouthOpen, armL/R, legL/R, …) agar
     kedip, bicara, jalan, dan lambai otomatis berfungsi.

   Manusia, hewan, robot, benda hidup, dan monster lucu semuanya boleh asal mengikuti
   resep ini. Karakter yang hanya dipakai satu cerita tetap di folder cerita.
   Karakter yang dipakai ulang dipindah ke `characters/designs/` dan didaftarkan.

3. **Lokasi baru** → buat `stories/<cerita>/sets.tsx` (komponen `SetProps`) dari
   `kit.tsx` + `PaperCutout`, lalu pakai langsung (`environment: Pelabuhan`).
   Susun 3–5 bidang kedalaman: lembar jauh (pudar), bidang tengah, bidang aksi
   `x ∈ [-1,6; 1,6]`, latar depan.
4. **Objek/properti baru** → potong siluetnya sebagai `Outline` lalu tumpuk dengan
   `PaperCutout`: 2–4 lembar, tiap lembar sedikit maju (+0,05–0,1 di z) dan sedikit
   lebih kecil atau berbeda warna, sehingga tepi dan bayangan antar-lapisan terlihat.
   Objek bervolume (kotak pos, batu, rumah) boleh memakai `Toon` (mesh + outline tinta).
5. **Langit dan suasana** → pilih `SKY` (senja/pagi/siang). Jika cerita butuh suasana
   lain (malam, hujan, salju), tambahkan preset baru di `SKY` dengan aturan yang sama:
   pastel pudar, fog hangat atau dingin, tint lembut.
6. **Warna khusus cerita** (misal seragam, logo, makanan) boleh, asalkan saturasinya
   diredam agar senada dengan palet. Jangan neon atau hitam murni.

### 0.5 Konsistensi visual (wajib di semua adegan, cerita apa pun)

- **Paper layering**: setiap objek tersusun dari lembar datar bertumpuk.
- **Tekstur kertas**: grain + serat pada karakter, grain halus seluruh frame.
- **Bentuk siluet**: sederhana, membulat, terbaca; garis tinta `INK` yang sama.
- **Sistem bayangan**: bayangan pendek dan lembut antar-layer, bayangan kontak di
  bawah karakter, tanpa bayangan pekat.
- **Karakteristik warna**: pastel hangat dan pudar, aksen dari palet.
- **Kedalaman visual**: 3–5 bidang, fog, bokeh, latar jauh tanpa garis.
- **Gaya pencahayaan**: kunci lembut kiri atas + satu sumber cahaya cerita yang berpendar.
- **UI**: label bab, progres, dialog, dan brand bar tetap sama (§10).

### 0.6 Instruksi produksi: setiap kali `/2d-papercut` dipanggil

1. **Baca MASTER STYLE GUIDE** ini (§0 dulu, lalu bagian yang relevan).
2. **Pahami cerita** yang diberikan pengguna: tokoh, lokasi, alur, nada, bab.
3. **Identifikasi seluruh kebutuhan visual**: daftar karakter, lokasi, properti,
   langit/suasana, dan efek per bab. Tandai mana yang sudah ada dan mana yang baru.
4. **Buat karakter dan environment yang relevan** di `stories/<cerita>/`
   (resep §0.4). Jangan memaksakan pemeran atau set contoh.
5. **Terapkan gaya visual**: token, `PaperCutout`/`Toon`, `PaperStage`, `StoryPlayer`, UI.
6. **Pertahankan konsistensi** dengan checklist §0.5 dan QC §14. Render still per bab,
   periksa, lalu render video.

---

## 1. Identitas gaya dalam satu kalimat

**Dunia 3D geometris yang hangat dan lembut, dihuni karakter kertas 2D yang datar
dengan garis tinta tebal, disajikan seperti buku cerita bab demi bab.**

Kontras inti yang tidak boleh hilang:

- **Dunia = ruang 3D sungguhan dari bahan kertas.** Objek bervolume memakai mesh 3D
  bergaris tinta (`Toon`). Objek pipih (bunga, daun, papan, ombak, fasad rumah)
  memakai lembar kertas bertebal (`PaperCutout`) yang ditumpuk di kedalaman berbeda.
  Keduanya punya bayangan dan perspektif nyata.
- **Karakter = kertas 2D.** Datar, potongan kertas berlapis, garis tinta, sedikit
  serat kertas, dan bayangan potongan kertas. Tidak pernah dimodelkan 3D.
- **UI = kartu kertas.** Label bab, kotak dialog, dan pil nama adalah kartu krem
  bergaris tinta dengan bayangan offset.

## 2. Analisis referensi (ringkasan temuan)

Dari enam frame referensi ("03 Jembatan Kertas" sampai "09 Rumah Baru"):

1. **Format**: vertikal 9:16 (1080×1920). Aksi di sepertiga tengah frame; sepertiga
   bawah adalah lantai kosong dan kotak dialog.
2. **Garis**: semua bentuk (karakter dan dunia 3D) memakai garis tinta navy-arang
   `#3b3a52` yang tebal dan rata. Tidak pernah hitam murni.
3. **Warna**: pastel hangat dan agak pudar. Langit peach/krem (senja) atau abu-hijau
   lembut (pagi). Aksen hanya lima warna: coral, butter, sage, denim, blush.
4. **Bentuk**: geometri sederhana, yaitu lingkaran, oval, segitiga, dan kerucut
   bersegi. Pohon bulat terdiri dari bola bertumpuk; pinus dari kerucut bersegi 7.
5. **Karakter**: kepala besar dan bulat, mata hitam besar, badan oval dengan perut
   lebih terang, tangan kecil berupa oval, kaki pendek. Setiap karakter punya satu
   aksesori warna (syal, jambul).
6. **Kedalaman**: kabut hangat, bukit di kejauhan tanpa garis, bokeh bulat transparan
   dengan titik putih, segitiga confetti kertas melayang.
7. **Cahaya**: lembut dan hangat dari kiri atas; ada sumber cahaya cerita (pintu
   rumah, kunang-kunang) yang berpendar tanpa berlebihan.
8. **Tekstur**: butiran kertas halus di seluruh frame, vignette hangat di tepi.
9. **UI**: label bab `• 05 / PETA LOLA` di kiri atas (sedikit miring), indikator
   progres titik vertikal di kanan, kotak dialog di bawah dengan pil nama berwarna
   karakter.

## 3. Palet warna

Semua di `style/tokens.ts` (`INK`, `PAPER`, `PALETTE`, `CHARACTER_COLORS`, `SKY`).

| Peran       | Nilai                 | Pakai untuk                                   |
| ----------- | --------------------- | --------------------------------------------- |
| Ink         | `#3b3a52`             | semua garis, teks, detail gelap               |
| Paper       | `#fbf5ea`             | kartu UI, kotak dialog                        |
| Coral       | `#e2704f`             | aksen utama: syal, atap, bendera, titik aktif |
| Butter      | `#f2c063`             | bendera, bunga, paruh, cahaya                 |
| Sage        | `#6fa37f`             | bendera, batang, rumput                       |
| Denim       | `#5c7fb0`             | bendera, burung                               |
| Blush       | `#e8968f`             | telinga dalam, hidung, bunga                  |
| Leaf / Pine | `#7fb08a` / `#6a9a73` | pohon, semak                                  |
| Wood        | `#b3835a`             | batang pohon, tunggul                         |
| Water       | `#a8d4d4` / `#4a6a94` | kolam / sungai                                |

Aturan:

- Utamakan kelima aksen ini. Warna khusus cerita (seragam, logo, makanan) boleh
  ditambahkan di file cerita asalkan diredam agar senada dengan palet (§0.4).
- Tidak ada hitam murni dan tidak ada putih murni pada bidang besar.
  Pengecualian: titik bokeh dan sorotan mata.
- Saturasi dijaga lembut; tidak boleh ada warna neon di dalam dunia cerita.
  Satu-satunya hijau neon adalah aksen `@` pada brand bar.

## 4. Pemeran contoh (desain terkunci, pemakaian opsional)

> Pemeran di bawah **tidak wajib** muncul di cerita (STYLE ≠ CONTENT, §0.2).
> Jika pengguna memakainya, desainnya tidak boleh diubah tanpa instruksi.

| ID         | Nama        | Ciri wajib                                                                                                                         | Warna pil |
| ---------- | ----------- | ---------------------------------------------------------------------------------------------------------------------------------- | --------- |
| `miu`      | Miu         | Kucing oranye, kepala bulat, mata hitam dengan titik putih, tanda pipi coral, kumis, syal hijau dengan tag coral, ekor manik-manik | coral     |
| `lola`     | Lola        | Kelinci krem, telinga panjang dengan bagian dalam pink, mata oval polos, senyum kecil, syal coral menjuntai                        | blush     |
| `pakKodok` | Pak Kodok   | Kodok hijau berbentuk buah pir, perut hijau muda, dua mata putih besar di atas, jambul coral                                       | hijau     |
| `burung`   | Burung Biru | Burung biru dilihat dari samping, sayap biru tua, paruh kuning                                                                     | biru      |
| `kunang`   | Kunang      | Kunang-kunang bulat pucat dengan cincin ganda, dua mata titik, sayap krem, antena berbola, berpendar                               | butter    |

> Nama "Kunang" adalah nama kerja (tidak ada nama di referensi). Untuk menggantinya,
> cukup ubah `name` di `characters/designs/kunang.ts`.

Aturan karakter:

- Desain ada di `characters/designs/<id>.ts`. **Jangan mengubah bentuk, proporsi,
  warna, atau aksesori tanpa instruksi.** Lihat komposisi `2DpapercutWorld-character-sheet`
  sebagai model sheet.
- Tinggi di dunia: Miu 1,65 · Lola 1,75 (termasuk telinga) · Pak Kodok 1,2 ·
  Burung 0,6 · Kunang 0,5 (unit = meter).
- Karakter selalu menghadap kamera (billboard Y). `facing: -1` hanya mencerminkan.
- Setiap karakter terdiri dari bagian kertas terpisah dengan pivot (kepala, mata,
  mulut, telinga, lengan, kaki, ekor, sayap) sehingga bisa dianimasikan.
- Garis karakter 7 px (desain), detail 4 px, sudut membulat.

### Cara menambah karakter baru (tanpa merusak identitas)

1. Salin salah satu file di `characters/designs/` lalu gambar bagiannya sebagai SVG
   memakai `stroke()`/`detail()` dan warna dari `tokens.ts`. Tambahkan warna
   karakter baru ke `CHARACTER_COLORS`.
2. Proporsi: kepala sekitar 40–45% tinggi badan, mata hitam besar, tangan kecil
   berupa oval, garis tinta yang sama.
3. Beri `role` pada tiap bagian (`head`, `eyeL`, `mouth`, `mouthOpen`, `armR`, …).
   Dengan begitu kedip, bicara, jalan, dan melambai otomatis berfungsi.
4. Daftarkan di `characters/registry.ts`, lalu cek di `2DpapercutWorld-character-sheet`.

## 5. Environment 3D

Kit (`environment/kit.tsx`): `Ground`, `Hills`, `RoundTree`, `PineTree`, `Bush`,
`Flower`, `GrassTuft`, `Stump`, `SteppingStones`, `Cloud`, `House`, `Fence`,
`Bunting`, `Pond`, `PaperBridge`.
Atmosfer (`environment/atmosphere.tsx`): `FloatingOrbs`, `Confetti`, `LightGlow`.
Kertas berlapis (`environment/paperCutout.tsx`): `PaperCutout` (siluet apa pun →
lembar bertebal), `circleOutline`, `blobOutline`, `petalOutline`, dan contoh
`PaperFlowerFlat` (bunga datar 3 lapis seperti "02 / CAHAYA KECIL").
Set contoh (`environment/sets.tsx`): `desaRumah`, `kolam`, `jembatan`, `hutan`,
`kosong`. Ini bukan lokasi wajib (§0.2).

Aturan dunia:

- Semua objek adalah mesh 3D sungguhan, memakai `<Toon>` (material doff + garis
  tinta inverted-hull dengan ketebalan tetap `LINE.world`).
- Bentuk sederhana dan sedikit bersegi (`flat` untuk kerucut/atap). Tidak ada
  material glossy atau logam.
- **Tata letak koridor potret**: aksi karakter di x ∈ [-1,6; 1,6], z ∈ [-1; 1,5].
  Pohon dan elemen tepi di x ≈ ±3 supaya "mengintip" dari sisi frame.
  Bangunan di z ≈ -3,5, bukit di z ≤ -18.
- Selalu ada lapisan depan (batu pijakan, semak, rumput) untuk kedalaman, dan
  lapisan belakang (bukit, awan, bokeh).
- Bukit dan awan jauh tidak memakai garis tinta (perspektif atmosfer).

### Menambah objek atau lokasi baru

- Objek: bangun dari `<Toon>` (bervolume) atau `PaperCutout` (lembar bertebal,
  2–4 lapis). Simpan di folder cerita. Pindahkan ke `kit.tsx` jika dipakai ulang.
- Lokasi: tambahkan komponen ke `sets.tsx` yang menyusun bagian kit dengan aturan
  koridor di atas, lalu daftarkan di `ENVIRONMENTS`.

## 6. Kamera

- Perspektif, `fov 30`, selalu dari depan dan sedikit di atas mata, melihat ke dada
  karakter.
- Pakai **hanya** `shot(frame, 'wide' | 'medium' | 'close', x)` dari
  `engine/camera.tsx`:
  - `wide` (jarak 13): kelompok 3–4 karakter dan lokasi (bab pembuka/penutup).
  - `medium` (jarak 10): dua karakter berinteraksi (default).
  - `close` (jarak 7,2): emosi atau dialog penting; boleh memotong karakter di tepi.
- Gerak: satu gerak lembut per bab (push-in, geser samping ≤ 0,8, atau tracking
  mengikuti aksi). Easing in-out. Kamera otomatis "bernapas" sedikit.
- Dilarang: whip pan, zoom cepat, guncangan, rotasi miring (roll), atau sudut
  dari bawah/atas yang ekstrem.

## 7. Pencahayaan & langit

Preset di `SKY` (`tokens.ts`):

- `senja`: peach keemasan. Untuk rumah, berkumpul, dan akhir cerita.
- `pagi`: abu-hijau berkabut. Untuk perjalanan, air, dan momen tenang.
- `siang`: krem netral cerah. Untuk aksi dan kejar-kejaran.
- `malam`: denim pastel pudar (bukan hitam). Untuk waktu tidur, mimpi, dan bintang.
- `tubuh`: pink hangat. Untuk adegan "di dalam tubuh" (anatomi) yang lembut dan tidak seram.

Setiap preset menetapkan gradasi langit, kabut, matahari (kiri-atas-depan, bayangan
lembut PCF), hemisphere light, ambient, color grade, dan `tint` kertas karakter.
Tone mapping: Neutral. Cahaya cerita (`LightGlow`, glow Kunang) bersifat aditif dan
lembut, maksimal opacity ±0,6.

## 8. Material & tekstur

- **Dunia**: `meshStandardMaterial` roughness 0,95, metalness 0, ditambah garis tinta.
  Emissive hanya untuk sumber cahaya (dinding rumah, air sedikit).
- **Karakter**: tekstur kanvas dari SVG dengan butiran kertas acak (seeded) dan
  serat halus; `meshBasicMaterial` (tidak di-shade, tetap datar) dikali `tint` langit.
- **Bayangan kertas**: setiap bagian karakter punya salinan tinta yang di-blur,
  offset (+5, +8) px, opacity 0,28. Inilah efek "potongan kertas berlapis".
- **Bayangan kontak**: elips lembut di lantai di bawah setiap karakter.
- **Finishing layar** (`FilmFinish`): color grade lembut, vignette hangat, dan
  butiran kertas 9% yang berganti tiap 2 frame.

## 9. Animasi

Semua animasi deterministik dan diturunkan dari frame (tanpa timer atau
`Math.random`).

- `sleep`: mata tidak berkedip (gambar mata tertutup di desain), badan/selimut naik-turun
  ±4,5% setiap 120 frame (15 napas/menit), selaras fase untuk video loop.
- Idle (otomatis): napas badan ±1,2%, kepala bergoyang ±2°, ekor ±10°, telinga
  bergerak sesekali, kedip 4 frame setiap 75–115 frame.
- Bicara (otomatis saat dialog karakter itu tampil): mulut buka-tutup dengan ritme
  3–5 frame dan kepala mengangguk kecil.
- Aksi (`stage/cast.ts`): `idle`, `walk`, `run`, `wave`, `surprised`, `hop`,
  `cheer`, `fly`. `moveTo` memindahkan karakter dengan easing. Karakter otomatis
  berhenti jalan saat sampai dan otomatis menghadap arah gerak.
- Aksi penting harus punya antisipasi, aksi, dan follow-through (lihat `surprised`).
- Lingkungan hidup pelan: bendera bergoyang, bokeh melayang, confetti turun, air
  berkilau.
- Transisi antar bab: "halaman kertas" krem memudar dalam 9 frame. Kartu UI masuk
  dengan spring.

## 10. UI, tipografi & branding

- Font tunggal: **Nunito** 800/900.
- Label bab: kiri atas (x 60, y 112), kartu krem, garis 4 px, radius 14, miring
  -1,2°, huruf kapital dengan spasi 3, format `• NN / JUDUL`.
- Progres: titik vertikal di kanan (x -44, y 300); bab aktif ditandai coral.
- Kotak dialog: bawah (52 px dari sisi, 130 px dari bawah), kartu krem dengan garis
  4 px, radius 28, teks 44 px rata tengah. Untuk dialog, pil nama berwarna karakter
  di tepi kiri atas. Narasi tanpa pil. Teks ditulis persis seperti naskah,
  termasuk awalan `Nama: "..."`.
- Brand bar (default aktif): pil gelap transparan di tengah atas berisi logo resmi
  Instagram, TikTok, Facebook, dan YouTube (path dari simple-icons, CC0) serta
  `@OmniSpotClips`. Statis di screen-space dan tidak pernah masuk ke dunia 3D.
  Matikan per cerita dengan `showBrand: false`.
  `brandStyle: 'chalk'` mengganti pil dengan coretan kapur putih (font Gochi Hand +
  filter butiran kapur) tanpa latar, cocok untuk adegan gelap atau saat diminta.
- `titleCard: true`: judul cerita tampil sepanjang video di posisi label bab (statis),
  dan label per bab disembunyikan.
- Voice-over: `chapter.voiceover = {src, from}` (file di `public/`). Teks narasi
  ditampilkan sebagai `lines` dengan `speaker: null`, dengan waktu yang diambil dari
  timestamp kata voice-over.
- `loop: true`: bab pertama tanpa transisi kertas, dan drift kamera dimatikan di bab
  pertama dan terakhir. Bab terakhir harus berakhir pada pose kamera dan set yang sama
  dengan frame 0. Semua gerak di set itu harus berperiode pembagi durasi bab (mis.
  120 frame, sama dengan napas tidur). Contoh: `stories/napasAutopilot/`.

## 11. Struktur proyek

```
2DpapercutWorld/
  STYLE_GUIDE.md          ← dokumen ini
  index.ts                ← ekspor publik
  compositions.tsx        ← daftar komposisi Remotion (tambahkan cerita di sini)
  style/                  ← tokens + font            (IDENTITAS — jarang berubah)
  engine/                 ← tekstur kertas, Toon, kamera, random
  characters/             ← tipe, pose, renderer, designs/, registry
  props/                  ← properti kertas yang bisa dipegang
  environment/            ← kit 3D, atmosfer, sets
  stage/                  ← PaperStage (1 shot 3D) + logika cast
  ui/                     ← label bab, dialog, progres, brand
  effects/                ← FilmFinish, SpeedLines
  story/                  ← format data cerita + StoryPlayer
  stories/                ← CERITA (hanya data) — satu file per cerita
  sheets/                 ← model sheet karakter & tes orbit dunia
```

Pemisahan aset dan cerita: file di `stories/` **hanya berisi data** (bab, set,
langit, kamera, cast, aksi, teks). Cerita tidak boleh menggambar bentuk sendiri;
jika butuh sesuatu yang baru, tambahkan dulu ke kit, desain, atau props.

## 12. Alur membuat cerita baru

1. Salin `stories/suratDariLaut/` (contoh dengan karakter dan set milik cerita) atau
   `stories/jalanPulang.ts` menjadi `stories/<judul>/`.
2. Untuk setiap bab, isi: `number`, `title`, `durationInFrames` (30 fps), `sky`,
   `environment`, `camera` (pakai `shot()`), `cast` (karakter, posisi, aksi,
   properti), `lines` (teks persis dari naskah), dan `effects`.
3. Daftarkan di `compositions.tsx` (lihat contoh `2DpapercutWorld-jalan-pulang`).
4. Cek pratinjau di Studio atau render still per bab, lalu render final.
5. Butuh karakter, objek, atau lokasi baru? Buat di folder cerita
   (`stories/<cerita>/characters.ts`, `sets.tsx`) mengikuti resep §0.4. Jika nanti
   dipakai ulang oleh cerita lain, pindahkan ke `characters/designs/` atau
   `environment/sets.tsx` dan daftarkan.

Render (dari `packages/example`):

```
bunx remotion still 2DpapercutWorld-character-sheet --gl=swangle --output ../../out/sheet.png
bunx remotion render 2DpapercutWorld-jalan-pulang --gl=swangle --concurrency=1 --output ../../out/cerita.mp4
```

(`--gl=swangle` dibutuhkan di server tanpa GPU. Di komputer dengan GPU biasanya
tidak perlu. **Dengan `--gl=swangle`, selalu pakai `--concurrency=1`**: dua tab WebGL
software yang berjalan paralel menghasilkan frame rusak, yaitu gambar bertumpuk
atau berulang.)

## 13. Larangan

- ❌ Karakter 3D, mainan plastik, atau shading bervolume pada karakter.
- ❌ Latar berupa satu gambar datar 2D. Dunia harus ruang 3D: mesh `Toon` dan/atau
  lembar `PaperCutout` bertebal yang ditata di kedalaman berbeda.
- ❌ Warna baru di luar palet, hitam murni, neon di dunia cerita.
- ❌ Font selain Nunito. Teks yang "dipanggang" ke dalam gambar.
- ❌ Mengubah desain karakter yang sudah ada (proporsi, warna, aksesori) tanpa instruksi.
- ❌ Memaksakan pemeran atau set contoh (hutan, Miu, dkk.) ke cerita yang tidak memintanya.
- ❌ Kamera kasar (whip pan, shake, zoom cepat), bloom berlebihan, material glossy.
- ❌ Logo platform buatan sendiri. Pakai `ui/socialIconPaths.ts`.

## 14. Checklist QC sebelum render final

- [ ] `2DpapercutWorld-character-sheet` tidak berubah (kecuali ada instruksi).
- [ ] Karakter, objek, dan lokasi baru lolos checklist konsistensi §0.5.
- [ ] Dunia terbaca 3D (cek `2DpapercutWorld-world-orbit`); karakter tetap datar.
- [ ] Semua karakter di dalam koridor dan kaki menapak lantai (ada bayangan kontak).
- [ ] Setiap bab punya satu gerak kamera yang termotivasi.
- [ ] Teks dialog persis sesuai naskah dan tidak tertutup elemen lain.
- [ ] Label bab, progres, dan brand bar tampil serta tidak menutupi aksi.
- [ ] Contact sheet (satu still per bab) sudah dicek sebelum render penuh.
