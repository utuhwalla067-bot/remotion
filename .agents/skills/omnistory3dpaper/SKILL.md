---
name: omnistory3dpaper
description: Dari satu kalimat singkat, riset topik lalu buat video cerita vertikal 9:16 OmniSpotClips (dua tokoh kepala bulat, dunia padat sesuai tema) lengkap dengan naskah, sudut kamera, voice over/musik/SFX ElevenLabs, pemeriksaan sebelum render, dan render mp4. Gunakan saat user mengetik /omnistory3dpaper (atau /omnistory3Dpaper) atau meminta video OmniStory.
---

# OmniStory (/omnistory3dpaper)

Input user bisa sangat singkat ("kenapa laut asin", "tips hemat listrik", "horor sawah"). Tugasmu: pahami maksudnya, riset, tulis naskah sebaik mungkin, pilih kamera, periksa semuanya, baru buat video. Jangan menanyakan hal yang bisa kamu putuskan sendiri. Sebutkan asumsimu dalam satu baris, lalu jalan terus. Tanya hanya bila topik benar-benar tidak bisa ditebak.

Komposisi `OmniStory` ada di `packages/example/src/OmniStory/` (`schema.ts` = semua props, `Worlds.tsx` = dunia, `OmniStory.tsx` = kamera/audio/loop).

## Fase 0 — Pahami input

Tentukan dan tulis dalam 1-2 baris: **topik, tujuan (menghibur / mengedukasi / menjual), nada (lucu, haru, tegang), dunia, tema waktu, durasi target** (bawaan 25-45 detik; maks 90).

| Bila topik tentang… | `world` | `theme` |
|---|---|---|
| tani, kebun, desa, pangan | `sawah` | `day` |
| kota, uang, bisnis, kerja, lalu lintas, gadget | `kota` | `day` / `night` |
| laut, ikan, liburan, bajak laut, cuaca | `pantai` | `day` / `sunset` |
| alam, hewan, camping, misteri, horor | `hutan` | `night` (horor) / `day` |
| keluarga, masak, kesehatan, tidur, kebiasaan harian | `rumah` | `day` / `night` |
| sains, AI, robot, masa depan, antariksa | `angkasa` | `night` |

Tema `sunset` untuk nostalgia/haru. Scene boleh pindah dunia lewat `scenes[i].world` kalau cerita berpindah tempat (mis. sawah ke kota); tetap pakai satu dunia utama di `world`.

## Fase 1 — Riset (wajib untuk topik fakta)

- Topik faktual (sains, kesehatan, sejarah, uang, berita, tips): jalankan WebSearch dulu (mode standard; extended bila datanya tipis atau terbaru). Kumpulkan 3-5 fakta yang bisa dipertanggungjawabkan beserta sumbernya. Hari ini = tanggal di konteks sesi; jangan memakai data basi untuk hal "terbaru".
- Jangan mengarang angka, nama studi, atau kutipan. Tidak yakin = buang atau sebut secara umum.
- Topik fiksi/komedi murni: lewati pencarian, tapi tetap buat 3 ide sudut cerita pendek dan pilih yang paling kuat.

## Fase 2 — Naskah

Struktur (total 6-10 scene):
1. **Hook (scene 1, maks ~3 detik)**: pertanyaan, klaim mengejutkan, atau reaksi heboh. Tokoh langsung bicara, kamera dekat/bergerak.
2. **Setup** (1-2 scene): masalah atau rasa penasaran.
3. **Eskalasi/penjelasan** (2-4 scene): satu fakta atau satu langkah per scene.
4. **Twist / payoff**: jawaban atau punchline.
5. **Penutup yang menyambung ke awal**: video diputar ulang otomatis. Buat kalimat terakhir "membuka" kalimat pertama (mis. ditutup pertanyaan yang dijawab hook, atau mengulang kata kunci hook). Crossfade loop sudah otomatis.

Aturan kalimat: bahasa santai sesuai user, maks 12 kata per scene, satu ide per scene, tokoh A = penasaran/heboh, tokoh B = santai/tahu banyak (beri nama baru bila cocok, atur lewat `characterA/B`). Untuk narasi tanpa tokoh bicara pakai `speaker: "none"`. Caption sama dengan teks voice over, persis.

### Panduan kamera (pilih berdasarkan fungsi, jangan acak)

| `camera` | Pakai untuk |
|---|---|
| `wide` | pembuka, memperkenalkan tempat dan dua tokoh |
| `medium` | dialog biasa dua tokoh |
| `closeA` / `closeB` | reaksi, emosi, kalimat penting satu tokoh |
| `pushIn` | momen ketegangan, menuju punchline atau fakta kunci |
| `pullOut` | akhir adegan, pengungkapan "ternyata…", lompatan waktu |
| `low` | tokoh terlihat besar/berwibawa, objek tinggi, kesan dramatis |
| `high` | menunjukkan keadaan kecil, bingung, tersesat, atau ringkasan dunia |
| `dutch` | aneh, pusing, horor, ada yang tidak beres |
| `over` | percakapan akrab/serius, fokus ke satu tokoh dengan lawan bicara di sampingnya |

Aturan: minimal 3 jenis kamera berbeda, tidak ada dua scene berurutan dengan kamera sama, hook memakai `closeA/closeB/pushIn`, punchline memakai `closeX` atau `pushIn`, ekspresi mengikuti isi kalimat (`shock`, `smug`, `laugh`, `grumpy`, `happy`, `neutral`).

### Dunia 3D per cerita (Sculta) — WAJIB
Dunia 3D HARUS mengikuti tema/alur cerita dan dibuat dengan Sculta untuk setiap cerita. Jangan memakai dunia kebun pepaya dari video contoh dan jangan hanya memilih preset; preset (`Worlds3dPresets.ts`) hanyalah titik awal/cadangan. Yang diambil dari video contoh hanyalah GRAFIKNYA: kamera rendah, cahaya semi-realistis dengan bayangan lembut, langit + awan, tanah bertekstur dan kerikil, kabut jauh, depth of field (lapis jauh blur ringan, lapis depan blur kuat), rumput/gulma bergoyang bila cocok. Semua itu sudah ditangani `World3D.tsx`; kamu hanya menentukan isinya.

Langkah (setelah naskah jadi, sebelum render):
1. Tulis daftar isi dunia dari alur cerita (tempat tiap scene, benda khas, suasana). Contoh zombie: jalan kota sepi, ruko, bus mogok, barikade karung pasir, puing, kantong sampah, lampu lalu lintas, asap di cakrawala, sosok zombie di kejauhan, langit mendung.
2. Buat model benda khas dengan `mcp__sculta__eval` (Z-up, meter; satu `union` per benda; gunakan `mat(...)` untuk warna, `emissive` untuk lampu/jendela). Catatan sintaks: tidak ada list comprehension bersarang dan tidak ada indeks literal list; pakai satu loop `range(n)` dengan `//` dan `%`. Ekspor tiap benda dengan `mcp__sculta__export` ke `packages/example/public/omni3d/<slug>/<nama>.glb`. Model generik yang sudah ada (`bld, b_wide, tower, lamp, car, trcone, barr, dump, pine, rock, mush, gmush, logb, bush, palm, house, papaya, boat, umb, crate, fence, rocket, crystal, antenna`) boleh dipakai ulang, tetapi dunia harus punya benda khas cerita buatan baru.
3. Tulis spesifikasi dunia di `props.worlds3d.<kunci>` (skema `worldSpec3dSchema`): `models`, `sky` (day/overcast/sunset/night/space), `ground` (dirt/asphalt/sand/grass/regolith), `road`, `sea`, `grass`, `smoke`, `props` (penempatan satu per satu), `scatter` (sebaran acak). x ke kanan, z negatif = di belakang panggung, z=0 tempat tokoh, z>2.5 = depan tokoh (blur). Pasang `props.world3d` = kunci itu, dan `scenes[i].world3d` bila scene pindah tempat (buat spesifikasi kedua untuk tempat itu).
4. Render still beberapa scene dan LIHAT hasilnya: tokoh tidak tertutup benda, tema terbaca jelas, tidak ada langit/tanah kosong.
Yang diserap dari video contoh kedua (gaya low-poly tempat nyata; JANGAN ditiru persis, hanya prinsipnya): (a) panggung khas tempat cerita lengkap dengan marka/perlengkapannya (lapangan bola: garis, gawang, tiang lampu sorot) bukan sekadar tanah kosong; (b) massa pohon low-poly bersegi (`polytree`) dan latar yang sangat blur; (c) tiang listrik + kabel (`powerpole` + `wires: true`); (d) langit gradasi hangat dengan burung (`birds: true`); (e) partikel halus melayang (`particles`: daun/abu/debu/salju); (f) vinyet lembut (otomatis); (g) bayangan kontak di bawah kaki tokoh (sudah ada). Pilih yang cocok dengan tema, jangan semuanya.
Contoh lengkap: `examples/zombie-props.json` (kunci `zombieCity`, model di `public/omni3d/zombie/`).
Render 3D lambat (~1 frame/detik di 4 core): jalankan di latar belakang dengan `setsid nohup`.

### Inset visual (opsional)
`scenes[i].inset` memunculkan gelembung "kaca pembesar" di atas adegan untuk objek yang dibahas. Saat ini tersedia `"zombieAnt"` (semut zombie + jamur Ophiocordyceps, muncul di frame lokal 44). Bawaan `null`.

### SFX per scene (opsional tapi disarankan)
`whoosh` di pergantian scene dan zoom, `pop` saat muncul fakta/objek, `ding` untuk jawaban benar, `impact` untuk twist, `boing` untuk komedi. Tulis di `scenes[i].sfx` sebagai `{src, atFrame, volume}` (atFrame = frame lokal scene; suara voice mulai di frame 6, jadi taruh SFX di 0 atau setelah kalimat selesai). Volume SFX 0.4-0.8.

## Fase 3 — Periksa SEBELUM membuat video

Lakukan semuanya, perbaiki dulu bila ada yang gagal:
1. Tulis ulang naskah sebagai tabel (scene, pembicara, teks, ekspresi, kamera + alasan, dunia, SFX).
2. Cek isi: setiap fakta punya sumber dari Fase 1; hook kuat; payoff jelas; ujung menyambung ke awal; tidak ada kalimat >12 kata.
3. Simpan props JSON ke `out/omnistory-props.json` (dasar: `omniStoryDefaultProps` di `schema.ts`; `voiceSrc`, `voiceDurationInFrames`, `musicSrc` boleh `null` dulu).
4. Jalankan `bun packages/example/scripts/omnistory-check.ts out/omnistory-props.json`. ERROR wajib diperbaiki, WARN dibaca dan diperbaiki kecuali ada alasan.
5. Render still tiap scene (`bunx remotion still OmniStory --props=... --frame=<tengah scene> --scale=0.4`), gabungkan dengan ffmpeg `hstack`, lalu lihat gambarnya: caption terbaca, tokoh tidak keluar frame, ikon sosial media di atas tidak menutup apa pun, dunia sesuai tema.

## Fase 4 — Audio (ElevenLabs, lalu cadangan)

Simpan semua file di `packages/example/public/omni/<slug>/` dan isi props dengan path relatif ke `public/` (mis. `omni/<slug>/s1.mp3`).

**Utama: ElevenLabs MCP.**
1. `creative_create_flow` sekali, pakai `flow_id` yang sama untuk semua generasi.
2. **Voice over**: `creative_generate_speech`, `model_id: eleven_v4`, `generations_count: 1`, satu panggilan per scene yang berbicara. Suara Indonesia yang sudah teruji (voice_id hanya dari `creative_list_voices` atau daftar ini): tokoh A `Yd6s4XQggRRfViJo1St1` (Uweb, energik), tokoh B `LdKqGvIKZwcMTbBaEjF5` (Basit, dewasa tenang), narator `yZYcORw0oKeCO9elvq1h` (Gideon). Alternatif perempuan: `1PSXx0javqg39PaCWHpt` (Enjeru), `PdpmT2AR9MqntVMKRiRT` (Ara). Boleh pakai tag emosi eleven_v4 seperti `[laughs]` atau `[whispers]`.
3. **Musik**: `creative_generate_in_flow`, `node_type: music`, `model_id: eleven_music_v2_5`, `model_parameters: {"duration_seconds": <durasi video>, "instrumental": true}`. Prompt sesuai nada dan dunia (mis. ukulele ceria untuk sawah, synth gelap untuk horor).
4. **SFX**: `node_type: sfx`, `model_id: eleven_text_to_sound_v3`, `model_parameters: {"duration_seconds": 1}` (parameternya `duration_seconds`, bukan `duration_secs`).
5. Poll `creative_get_flow_run_status` (tunggu `poll_after_seconds`) sampai `all_completed`. **Jangan pernah memanggil generate lagi untuk "mengulang"**: itu menagih ulang. Unduh dengan `curl -L -o <file> "<media[].url>"`, lalu verifikasi dengan `ffprobe` (durasi masuk akal, ukuran >0).
6. **Sinkron caption**: dari hasil `creative_get_flow_run_status`, ambil `media[].words[].start` tiap voice over dan isi `scenes[i].wordStartSeconds` (array detik, satu angka per kata di `text` yang dipecah per spasi; jumlahnya harus sama, kalau beda caption otomatis kembali ke kecepatan rata). Caption lalu muncul tepat saat kata diucapkan.
7. Isi `voiceSrc` tiap scene, `musicSrc`, `sfx`. Biarkan `voiceDurationInFrames: null`: `calculateMetadata` mengukurnya dan durasi scene otomatis mengikuti suara (suara + ~20 frame). Total video otomatis bertambah bila voice lebih panjang dari `minDurationInSeconds`.

**Cadangan bila ElevenLabs gagal, kredit habis, atau unduhan diblokir** (laporkan ke user, jangan diam-diam):
- Musik + SFX: `python3 packages/example/scripts/omnistory-synth.py packages/example/public/omni/<slug> <detik> <bpm>` menghasilkan `music.wav`, `whoosh.wav`, `pop.wav`, `ding.wav`, `boing.wav`, `impact.wav`.
- Voice over tidak bisa dibuat lokal. Isi `voiceSrc: null`; video tetap jalan dengan caption dan durasi dari panjang teks. Beri tahu user bahwa suara tidak ada dan tawarkan mengulang saat ElevenLabs pulih.

## Fase 5 — Render dan laporan

```bash
cd packages/example
bun scripts/omnistory-check.ts ../../out/omnistory-props.json      # ulang setelah audio masuk
bunx remotion render OmniStory --props=../../out/omnistory-props.json --output ../../out/omnistory.mp4
```
Verifikasi hasil: `ffprobe` (ada stream video dan audio, durasi sesuai), cek satu frame awal dan akhir (loop harus nyaris identik), `volumedetect` agar suara tidak senyap/clipping. Dependensi belum terpasang? `bun install`, lalu `bunx turbo run make --filter=remotion` sebelum render.

Laporkan: asumsi yang kamu ambil, naskah final (tabel), sumber fakta, sumber audio (ElevenLabs atau cadangan), durasi, lokasi file, dan hal yang belum sempurna.

## Aturan tetap

- Ikon Instagram/TikTok/Facebook/YouTube + "OmniSpotClips" tampil di atas dari awal sampai akhir dan berada di luar semua scene; jangan dipindah atau dihilangkan.
- Caption tetap di atas `bottomSafe` (bawaan 380 px) supaya tidak tertutup UI platform.
- Akhir video crossfade ke scene pertama; `loopFrames` minimal 6.
- Jangan membuat konten yang menyesatkan, mengandung klaim kesehatan/keuangan yang tidak bersumber, atau meniru orang/merek nyata.
