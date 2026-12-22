# Latihan Soal Mandiri Farmasi – Persiapan MCQ Blok

Aplikasi latihan soal MCQ blok, dengan pilihan **Blok 2**, **Blok 20**, dan **Blok 21** di halaman utama.
Blok 2: Jarkom (dengan paket khusus Prediksi keluar), Kimia Organik II, Kimia Medisinal, Biokimia, dan Bahan Baku Halal. Blok 20: Jarkom, Materi MCQ 1, Materi MCQ 2, dan Regulasi PMK. Blok 21: Jarkom, Materi MCQ 1, dan Materi MCQ 2.
Situs statis tanpa proses build: HTML, CSS, dan JavaScript murni (Tailwind via CDN).

## Struktur

```
index.html              Halaman utama, memuat CSS, app.js, dan semua bank soal
assets/styles.css       Tampilan (tema terang dan gelap)
assets/app.js           Mesin kuis: menu, mode belajar/ujian, timer, hasil, riwayat
assets/img/             Gambar yang dipakai soal (misalnya tabel HNA)
data/_assets.js         Daftar gambar yang dipakai soal
data/<id-paket>.js      Satu file per paket soal
scripts/build-single.mjs  Menggabungkan semuanya menjadi satu file HTML
```

## Menjalankan di komputer

Buka folder ini lalu jalankan server statis apa saja, misalnya:

```
npx serve .
```

atau `python3 -m http.server`, lalu buka alamat yang ditampilkan. Membuka `index.html` langsung dengan klik dua kali juga bisa.

## Deploy ke Vercel

1. Push folder ini ke repositori GitHub.
2. Di Vercel, pilih **Add New → Project**, lalu impor repositori tersebut.
3. Pada **Framework Preset**, pilih **Other**. Kosongkan Build Command dan Output Directory.
4. Klik **Deploy**.

Setiap kali ada commit baru ke GitHub, Vercel otomatis memperbarui situsnya.

## Menambah paket soal

1. Simpan file paket di `data/`, misalnya `data/jk-mcq1-2020.js`.
2. Tambahkan satu baris di `index.html`, di bawah baris bank soal yang lain:
   ```html
   <script src="data/jk-mcq1-2020.js"></script>
   ```
3. ID di dalam file (`addBank('jk-mcq1-2020', …)`) harus sama dengan ID paket di menu (`MENU` di `assets/app.js`). Paket yang sudah punya soal otomatis aktif di menu.

ID untuk Materi MCQ 1, Materi MCQ 2, dan Regulasi memakai akhiran tipe soal:
`m2-pajak:teori` untuk soal teori dan `m2-pajak:kasus` untuk studi kasus.

## Format satu soal

```js
{n:1, t:"Topik", q:"Teks soal",
 o:["Opsi A","Opsi B","Opsi C"],   // kosongkan [] untuk soal uraian
 a:0,                               // indeks kunci; boleh array [1,2]; null = tidak dinilai
 k:"p",                             // "s" kunci dari soal sumber, "p" disusun pembahas
 c:"t",                             // keyakinan kunci: "t" tinggi, "s" sedang, "r" rendah
 e:"<p>Pembahasan</p>",             // kenapa jawaban tepat
 d:["Alasan opsi A","Alasan opsi B","Alasan opsi C"],  // bedah tiap opsi
 u:"Catatan update regulasi",       // opsional
 f:"Catatan tentang soal sumber",   // opsional
 img:"hna",                         // opsional, kunci gambar di data/_assets.js
 x:1,                               // opsional, tandai soal tidak dinilai
 m:"Jawaban model"}                 // khusus soal uraian
```

## Membuat versi satu file (offline)

```
node scripts/build-single.mjs
```

Hasilnya `dist/latihan-mcq-blok-farmasi.html`: satu file berisi semua soal dan gambar, bisa dibuka tanpa server. Tailwind dan font tetap dimuat dari internet, sehingga tampilan paling rapi saat online.

## Catatan

- Progres, soal yang salah, dan riwayat skor tersimpan di browser masing-masing pengguna (localStorage), tidak dikirim ke server.
- Target nilai 70 adalah patokan latihan pribadi, bukan ambang kelulusan resmi.
- Pilihan blok tersimpan di browser; paket ber-ID `b2-` otomatis masuk Blok 2, `b21-` masuk Blok 21, selain itu Blok 20.
- Soal dengan `pk:1` mendapat label **Prediksi keluar** dan otomatis masuk paket Prediksi keluar di kategori Jarkom bloknya.
- Kunci bertanda keyakinan rendah sebaiknya dikonfirmasi ke dosen pengampu.

## Isi bank soal (versi lengkap)

### Blok 2

| Kategori | Paket | Butir |
|---|---|---|
| Jarkom (bank soal sumber) | 11 paket: MCQ 1–2 ditandai, Blok 2 Lolos, CBT Free, Mochie 2.2, Paracetamol 1, Paracetamol 2, tambahan MCQ 2023, Basreng MCQ 1–2 2023, CIMOL 1 2022 | 743 |
| Prediksi keluar | Soal bersorotan pink dari file MCQ 1–2 ditandai (dihimpun otomatis) | 151 |
| Kimia Organik II | Reaksi Radikal, Asam Karboksilat & Nitril, Turunan Asam Karboksilat, Aldehida-Keton, Substitusi Alfa Karbonil | 248 |
| Kimia Medisinal | Pendahuluan, Penemuan Obat, Teori Reseptor, Akses Obat (SAR), Xenobiotik, Metabolisme Fase 1, Konjugasi | 355 |
| Biokimia | Konsep Dasar, Asam Amino & Protein, Enzim, Bioenergetika, Karbohidrat, Siklus Krebs, Kimia Lipid, Metabolisme Lipid, Metabolisme Asam Amino, Porfirin, Nukleotida, Sintesis Protein, Hubungan Jalur | 552 |
| Bahan Baku Halal | Bahan Baku Halal | 45 |
| **Total Blok 2** | | **1.943** |

Paket Prediksi keluar tidak menambah jumlah butir karena isinya diambil dari paket Jarkom. Kunci Jarkom Blok 2 mengikuti tanda kunci sumber; bila bertentangan dengan PPT, literatur, atau perhitungan, kunci dikoreksi dan alasannya dicatat di bawah pembahasan. Soal yang hanya berupa gambar tanpa teks terbaca, atau terpotong, tidak dimasukkan. File "pct 1&2 blok 2 2024" isinya sama dengan Paracetamol 1 dan 2 sehingga tidak dibuat paket terpisah.

### Blok 20

| Kategori | Paket | Butir |
|---|---|---|
| Jarkom (bank soal sumber) | 8 paket CIMOL/MCQ 2019–2022 | 489 |
| Materi MCQ 1 | Konas-Kotranas, Obat Publik, Penjaminan Mutu, Regulasi Distribusi, Standar Pelayanan Puskesmas | 427 |
| Materi MCQ 2 | Pajak, Penetapan Harga, Resep/OWA, Swamedikasi, Perizinan, Pengendalian, AI, Sumpah Apoteker, Update Per-UU, PIO-Konseling-Home Care, Perilaku Kesehatan | 1.019 |
| Regulasi & PMK | Identifikasi regulasi lintas materi (nomor, tahun, pasal) | 90 |
| **Total Blok 20** | | **2.025** |

### Blok 21

| Kategori | Paket | Butir |
|---|---|---|
| Jarkom (bank soal sumber) | 11 paket: CIMOL 1–2, MCQ 1 2017–2021, MCQ 2 2018–2021 | 587 |
| Materi MCQ 1 | IFRS & satu pintu, DMC, Perencanaan, Produksi, Inventory Control, Regulasi RS, Pengadaan, Penyimpanan, Standar Pelayanan Kefarmasian, Distribusi, SDM & SIM RS | 759 |
| Materi MCQ 2 | DUE & PIO, Mutu, Akreditasi, Patient Safety, Obat Sampel/Donasi/IP, ICU, JKN, Farmakoekonomi, Keuangan RS, Etika & Hukum, Konsep Halal | 767 |
| **Total Blok 21** | | **2.113** |

Setiap paket materi memiliki dua sesi: **teori** dan **studi kasus**. Kunci Jarkom Blok 21 mengikuti sorotan kunci sumber bila soalnya sama; bila sorotan bertentangan dengan PPT atau perhitungan, kunci mengikuti PPT dan alasannya dicatat di bawah pembahasan.

## Skrip pemeliharaan

```bash
python3 scripts/register.py                  # daftarkan semua file data/ ke index.html
node scripts/shuffle-options.js data/FILE.js # acak posisi kunci (deterministik) untuk paket baru
node scripts/shuffle-options.js --balance data/FILE.js # acak sambil meratakan sebaran kunci A–E
node scripts/validate.js                     # periksa kunci, bedah opsi, gambar, nomor ganda
node scripts/build-single.mjs                # buat dist/latihan-mcq-blok-farmasi.html (offline)
```

Alur menambah paket baru: simpan file di `data/` → `shuffle-options.js` → `register.py` → `validate.js` → commit dan push.

## Catatan konten

- Kunci berlabel keyakinan rendah (`c:"r"`) perlu dikonfirmasi ke dosen.
- Regulasi yang sudah berubah diberi catatan update di bawah pembahasan.
- Soal Materi MCQ 1 disusun dari PPT hasil scan (OCR); pasal dan angka mengikuti isi materi kuliah.

## Versi offline

File `offline/latihan-mcq-blok-farmasi.html` berisi seluruh aplikasi dan bank soal dalam satu file.
Bisa dibuka langsung di browser tanpa server, misalnya untuk dibagikan lewat WhatsApp atau Google Drive.
Perbarui file ini setiap kali bank soal berubah:

```bash
node scripts/build-single.mjs && cp dist/latihan-mcq-blok-farmasi.html offline/
```
