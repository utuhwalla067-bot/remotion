# MASTER VISUAL STYLE SYSTEM — "2DpapercutWorld"

Pedoman permanen untuk semua produksi animasi dengan gaya ini.
**Setiap cerita baru wajib memakai sistem ini. Jangan membuat ulang gaya dari nol,
dan jangan mengubah desain karakter tanpa instruksi eksplisit.**

Semua nilai (warna, ukuran, cahaya, kamera) ada di kode, bukan di dokumen ini:
dokumen ini menjelaskan _aturannya_, kode adalah _sumber kebenarannya_.

| Hal                                             | File sumber kebenaran     |
| ----------------------------------------------- | ------------------------- |
| Warna, garis, langit, kamera, layout, tipografi | `style/tokens.ts`         |
| Font                                            | `style/fonts.ts`          |
| Desain karakter (terkunci)                      | `characters/designs/*.ts` |
| Animasi karakter                                | `characters/pose.ts`      |
| Aset 3D environment                             | `environment/kit.tsx`     |
| Lokasi siap pakai                               | `environment/sets.tsx`    |
| Properti yang dipegang karakter                 | `props/registry.ts`       |
| UI (label bab, kotak dialog, progres, brand)    | `ui/*.tsx`                |
| Cerita (hanya data)                             | `stories/*.ts`            |

---

## 1. Identitas gaya dalam satu kalimat

**Dunia 3D geometris yang hangat dan lembut, dihuni karakter kertas 2D yang datar
dengan garis tinta tebal, disajikan seperti buku cerita bab demi bab.**

Kontras inti yang tidak boleh hilang:

- **Dunia = 3D sungguhan.** Pohon, rumah, kolam, jembatan, batu adalah mesh 3D
  bervolume dengan bayangan dan perspektif nyata.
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

- Jangan menambah warna aksen baru. Jika butuh variasi, pakai kelima aksen ini.
- Tidak ada hitam murni dan tidak ada putih murni pada bidang besar.
  Pengecualian: titik bokeh dan sorotan mata.
- Saturasi dijaga lembut; tidak boleh ada warna neon di dalam dunia cerita.
  Satu-satunya hijau neon adalah aksen `@` pada brand bar.

## 4. Karakter (TERKUNCI)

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
Set siap pakai (`environment/sets.tsx`): `desaRumah`, `kolam`, `jembatan`, `hutan`,
`kosong`.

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

- Objek: tambahkan komponen ke `kit.tsx` yang dibangun dari `<Toon>` + geometri
  three.js. Pakai hanya warna `PALETTE` dan biarkan garis default.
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

1. Salin `stories/jalanPulang.ts` menjadi `stories/<judul>.ts`.
2. Untuk setiap bab, isi: `number`, `title`, `durationInFrames` (30 fps), `sky`,
   `environment`, `camera` (pakai `shot()`), `cast` (karakter, posisi, aksi,
   properti), `lines` (teks persis dari naskah), dan `effects`.
3. Daftarkan di `compositions.tsx` (lihat contoh `2DpapercutWorld-jalan-pulang`).
4. Cek pratinjau di Studio atau render still per bab, lalu render final.
5. Butuh karakter, objek, atau lokasi baru? Tambahkan ke sistem (bagian 4 dan 5),
   bukan ke file cerita.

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
- ❌ Dunia dari lapisan kertas datar (diorama). Dunia harus mesh 3D.
- ❌ Warna baru di luar palet, hitam murni, neon di dunia cerita.
- ❌ Font selain Nunito. Teks yang "dipanggang" ke dalam gambar.
- ❌ Mengubah desain karakter, proporsi, atau aksesori tanpa instruksi.
- ❌ Kamera kasar (whip pan, shake, zoom cepat), bloom berlebihan, material glossy.
- ❌ Logo platform buatan sendiri. Pakai `ui/socialIconPaths.ts`.

## 14. Checklist QC sebelum render final

- [ ] `2DpapercutWorld-character-sheet` tidak berubah (kecuali ada instruksi).
- [ ] Dunia terbaca 3D (cek `2DpapercutWorld-world-orbit`); karakter tetap datar.
- [ ] Semua karakter di dalam koridor dan kaki menapak lantai (ada bayangan kontak).
- [ ] Setiap bab punya satu gerak kamera yang termotivasi.
- [ ] Teks dialog persis sesuai naskah dan tidak tertutup elemen lain.
- [ ] Label bab, progres, dan brand bar tampil serta tidak menutupi aksi.
- [ ] Contact sheet (satu still per bab) sudah dicek sebelum render penuh.
