[![make.fun](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/c/best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/Harwansyah/fishing-game/rank.svg)](https://make.fun/c/best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/Harwansyah/fishing-game/reward.svg)](https://make.fun/c/best-fishing-game-20261213-1200)

# MANCING SUBUH DI KALI KAMPUNG

Game memancing Bahasa Indonesia untuk [make.fun — Make the best fishing game](https://make.fun/c/best-fishing-game-20261213-1200). Bimo duduk di dermaga kayu sejak pukul 05.00, melempar joran ke kali kampung, menyentak saat pelampung tenggelam, lalu menarik ikan tanpa memutus senar. Setiap tangkapan **terhitung di panel catatan**, masuk keranjang, dan bisa **dijual ke Warung Bu Sari** — panel kanan selalu menunjukkan berapa nilai hari ini dibanding target. Capai target sebelum pukul 09.00!

## Cara main

Buka `game/index.html` di browser desktop (atau jalankan server statis di folder `game/`, mis. `python3 -m http.server`, lalu buka http://localhost:8000; atau `node serve.ts`). Sepenuhnya offline, tanpa permintaan jaringan.

- **Tahan SPASI / klik mouse** — cas tenaga lemparan; **lepas** untuk melempar. Makin jauh lemparan (tepi dangkal → tengah kali → lubuk dalam), makin besar dan mahal ikannya.
- **◀ ▶ / A·D / gerakkan mouse** — geser titik bidik.
- Pelampung tenggelam dan muncul **"DIMAKAN! SENTAK!"** — tekan SPASI/klik sebelum jendelanya lewat.
- Saat menarik: **tahan** untuk menggulung (ikan mendekat, tegangan senar naik), **lepas** untuk mengendurkan. Tegangan mentok terlalu lama = senar putus; terlalu lama mengendur = ikan kabur.
- **B** atau tombol hijau — jual semua ikan di keranjang ke warung.
- **1 / 2 / 3** atau klik — beli Umpan Racikan, Senar Kuat, Joran Panjang (masing-masing 3 tingkat).
- **P** jeda, **M** suara, **R** hari baru, **Enter** mulai / main lagi. Di layar judul pilih kesulitan Santai / Normal / Serius (target Rp100.000 / Rp150.000 / Rp220.000).

## Aturan

- Satu hari mancing pukul **05.00–09.00**; matahari naik dan langit berubah dari subuh ke pagi seiring waktu berjalan.
- 7 jenis ikan air tawar (Mujair, Lele, Nila, Gabus, Patin, Ikan Mas, dan **Koi Emas Langka**) plus sandal jepit nyasar — tiap jenis beda bobot, harga per kg, dan kekuatan melawannya. Zona lemparan dan tingkat umpan mengubah peluangnya.
- Panel **Catatan & Warung** mencatat setiap tangkapan, penjualan, dan belanja; hitungan tangkapan, berat total, isi keranjang, hasil penjualan, dan **nilai hari ini** selalu tampil.
- Uang hasil jualan bisa dibelanjakan untuk upgrade yang benar-benar terasa: gigitan lebih cepat, senar lebih sabar, gulungan lebih cepat dan lemparan lebih jauh.
- Selesai dengan bintang 1–3 menurut capaian target; rekor nilai hari terbaik tersimpan di browser. Bunyi WebAudio disintesis (cebur, sentak, gulungan, koin warung), tanpa berkas suara.

## Twist-nya: Warung Bu Sari

Bukan sekadar dapat ikan — hari ini harus *bernilai*. Kamu terus menimbang: jual sekarang untuk modal upgrade, atau tahan di keranjang demi target? Catatan warung membuat setiap keputusan terlihat, dan target harian mengubah mancing santai jadi lomba melawan matahari yang naik.

## Struktur

- `game/index.html` — halaman game (canvas 1280×720)
- `game/styles.css` — tampilan halaman
- `game/logic.js` — mesin game: lemparan, gigitan, tarik-ulur senar, keranjang, warung, upgrade, target, jam hari
- `game/render.js` — gambar kali subuh ke canvas (langit, air, dermaga, pemancing, senar + ikan, panel catatan & warung, HUD, layar judul/akhir)
- `game/sound.js` — bunyi WebAudio (disintesis, tanpa berkas)
- `game/shots.js` — adegan `?shot=start|play|end` untuk screenshot
- `game/main.js` — penghubung layar, klik, dan keyboard
- `main.ts` — entrypoint: menyalin `game/` + `screenshots/` dan menulis `dossier.json`
- `serve.ts` — server statis lokal untuk mencoba permainan
- `screenshots/` — 3 screenshot asli dari kode game (judul, menarik ikan dengan catatan warung, target tercapai)
