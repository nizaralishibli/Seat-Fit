# SeatFit

**Aplikasi Web Setelan Posisi Duduk Pengemudi Berdasarkan Jangkauan Pedal dan Setir serta Sudut Lutut, Siku, dan Pinggul**

Proyek Besar (pengganti UAS) mata kuliah Logika Pemrograman, Teknik Industri UPN "Veteran" Jakarta.

SeatFit menghitung setelan jok yang ideal dari ukuran tubuh pengemudi memakai trigonometri (hukum cosinus), lalu mengevaluasi setelan aktual (jarak jok ke pedal, jarak bahu ke setir, kemiringan sandaran). Siluet pengemudi di halaman "Ukur setelan" bergerak langsung mengikuti setelan yang diatur, dengan warna sendi hijau (ideal), oranye (melenceng sampai 5 derajat), atau merah (lebih dari 5 derajat).

## Anggota Kelompok

| Nama | NIM |
|---|---|
| Arga Pramuditya | 2610312108 |
| Nizar Ali Shibli | 2610312115 |
| Kemal Irfan Riadi | 2610312133 |

## Demo cepat

Tanpa install apa pun, buka `docs/SeatFit-demo.html` di browser untuk mencoba animasi siluet dan perhitungan setelan (versi satu file, tanpa database dan tanpa AI).

## Fitur

- CRUD lengkap data **Pengemudi** (tambah, lihat, ubah, hapus).
- Evaluasi setelan duduk untuk **Mobil, Truk, dan Bus** (batas sudut nyaman berbeda per kendaraan).
- Animasi siluet pengemudi, skor kesesuaian 0-100, dan saran penyesuaian jok/setir/sandaran.
- Penjelasan hasil dalam bahasa sederhana oleh **AI** (Claude API), dengan penjelasan berbasis aturan sebagai cadangan bila API key tidak ada.
- Riwayat pengukuran dan ekspor hasil ke file JSON.

## Teknologi

Node.js, Express, EJS (dengan `layout.ejs`), Sequelize ORM, SQLite.

## Instalasi

Prasyarat: **Node.js 18 atau lebih baru** (disarankan 20+) dan npm.

```bash
git clone <url-repo-kamu>
cd seatfit
npm install
```

## Menjalankan

```bash
npm start
```

Buka http://localhost:3000. Database SQLite (`data/seatfit.sqlite`) dibuat otomatis saat server pertama kali berjalan.

Untuk mode pengembangan dengan restart otomatis: `npm run dev`.

### Mengaktifkan fitur AI (opsional)

Tanpa API key, aplikasi tetap jalan dan memakai penjelasan berbasis aturan. Untuk memakai Claude API:

```bash
# Linux / macOS
export ANTHROPIC_API_KEY="isi-api-key-kamu"
# Windows (PowerShell)
$env:ANTHROPIC_API_KEY="isi-api-key-kamu"

npm start
```

Variabel lain (opsional): `ANTHROPIC_MODEL` (default `claude-haiku-5-5`), `PORT` (default 3000), `DB_PATH`.

### Menjalankan tes

```bash
npm test
```

Tes mencakup rumus trigonometri, evaluasi setelan, polymorphism kendaraan, dan geometri pose siluet. Tes tidak butuh database atau jaringan.

## Cara pakai singkat

1. Buka **Pengemudi** lalu **Tambah pengemudi**, isi panjang tungkai, panjang lengan, dan tinggi duduk (cm).
2. Pilih **Ukur setelan** pada pengemudi tersebut.
3. Pilih jenis kendaraan, lalu geser slider jarak jok ke pedal, jarak bahu ke setir, dan kemiringan sandaran. Siluet bergerak dan skor berubah langsung.
4. Tombol **Terapkan setelan ideal** mengisi slider dengan hasil perhitungan. Tombol **Simpan hasil** menyimpan ke riwayat dan membuka halaman hasil.

## Struktur folder

```
seatfit/
├── server.js                 titik masuk: sync database lalu jalankan server
├── package.json
├── src/
│   ├── app.js                konfigurasi Express, EJS, layout, middleware
│   ├── classes/              OOP: Tubuh, Kendaraan (Mobil/Truk/Bus), PenghitungPosisi
│   ├── models/index.js       model Sequelize: Pengemudi, PengukuranPosisi + relasi
│   ├── routes/index.js       semua route (CRUD, ukur, hasil, riwayat, /api/pose)
│   ├── services/             evaluasi, penjelasAI (async), ekspor (async, tulis file)
│   └── utils/validasi.js     validasi input form
├── views/                    EJS: layout.ejs + halaman + partials
├── public/                   style.css dan JavaScript siluet (animasi SVG)
├── tests/                    tes algoritma (node:test)
├── docs/                     diagram class, ERD, dan laporan
├── data/                     database SQLite (dibuat otomatis)
└── exports/                  hasil ekspor JSON (dibuat otomatis)
```

## Endpoint utama

| Method | Path | Fungsi |
|---|---|---|
| GET | `/` | Beranda |
| GET/POST | `/pengemudi`, `/pengemudi/baru` | Daftar dan tambah pengemudi |
| GET | `/pengemudi/:id` | Detail dan riwayat |
| GET/POST | `/pengemudi/:id/edit`, `/pengemudi/:id/update` | Ubah pengemudi |
| POST | `/pengemudi/:id/hapus` | Hapus pengemudi |
| GET/POST | `/pengemudi/:id/ukur` | Form dan simpan pengukuran |
| POST | `/api/pose` | Hitung ulang setelan untuk animasi (tanpa menyimpan) |
| GET | `/hasil/:id`, `/hasil/:id/ekspor` | Hasil dan unduh JSON |
| GET | `/riwayat` | Semua pengukuran |
| GET | `/tentang` | About Us (tim pengembang) |

## Algoritma singkat

Panjang tungkai dibagi menjadi paha (52%) dan betis (48%), panjang lengan menjadi lengan atas (55%) dan lengan bawah (45%). Jarak ideal dihitung dengan hukum cosinus:

```
jarak = sqrt(a² + b² - 2·a·b·cos(sudut))
```

dengan sudut lutut dan siku diambil di tengah rentang nyaman tiap kendaraan. Sudut pinggul dihitung dari kemiringan sandaran dan elevasi paha. Penjelasan lengkap ada di laporan (`docs/`).
