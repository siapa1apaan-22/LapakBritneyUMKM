<p align="center">
  <img src="public/LogoBritney2.png" alt="Logo Lapak Britney" width="360"/>
  <br/>
  <strong>Kasir, stok, dan laporan toko elektronik dalam satu aplikasi web</strong>
</p>

<p align="center">
  <a href="#1-ringkasan-proyek">Ringkasan</a> •
  <a href="#3-fitur-utama">Fitur</a> •
  <a href="#tampilan-aplikasi">Tampilan</a> •
  <a href="#4-teknologi-yang-digunakan">Teknologi</a> •
  <a href="#6-menjalankan-karya">Menjalankan</a> •
  <a href="#7-pengujian-fungsional">Pengujian</a> •
  <a href="#10-tim-pengembang">Tim</a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/AXIS-2026-0ea5e9?style=for-the-badge" alt="AXIS 2026"/>
  <img src="https://img.shields.io/badge/Kategori-A._Business_%26_Enterprise_Digitalization-0277b6?style=for-the-badge" alt="Kategori A"/>
  <br/>
  <img src="https://img.shields.io/badge/React-19-61dafb?style=for-the-badge&logo=react&logoColor=black" alt="React 19"/>
  <img src="https://img.shields.io/badge/Vite-8-646cff?style=for-the-badge&logo=vite&logoColor=white" alt="Vite 8"/>
  <img src="https://img.shields.io/badge/Tailwind_CSS-4-06b6d4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS 4"/>
  <img src="https://img.shields.io/badge/Deploy-Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white" alt="Vercel"/>
</p>

<p align="center">
  <a href="https://lapak-britney-axis.vercel.app">
    <img src="https://img.shields.io/badge/Coba_Demo-lapak--britney--axis.vercel.app-0277b6?style=for-the-badge&logo=googlechrome&logoColor=white" alt="Coba demo Lapak Britney"/>
  </a>
</p>

<p align="center">
  <img src="docs/screenshots/dasbor.png" alt="Dasbor Lapak Britney: pendapatan hari ini, grafik 7 hari, dan daftar perlu tindakan" width="900"/>
</p>

# Lapak Britney: Kasir & Stok Toko Elektronik

> AXIS 2026 | Frontend Development Competition | GALAKSI 2026

| Komponen | Keterangan |
| --- | --- |
| **Kategori** | A. Business & Enterprise Digitalization |
| **Tim** | Kopken jo |
| **Perguruan Tinggi** | Universitas Katolik De La Salle Manado |
| **Status proyek** | Dalam pengembangan |
| **Website** | https://lapak-britney-axis.vercel.app |

## 1. Ringkasan Proyek

Toko elektronik kecil biasanya mencatat penjualan di buku, menerima pesanan lewat chat WhatsApp, dan menghitung stok dengan perkiraan. Akibatnya stok di catatan sering tidak sama dengan barang di rak, transfer pelanggan lupa dicek, dan pemilik baru sadar barang habis saat pembeli sudah datang.

Lapak Britney adalah aplikasi web untuk admin toko yang menyatukan kasir, stok, pembelian ke pemasok, dan laporan dalam satu tempat. Setiap penjualan langsung mengurangi stok, setiap pembelian menambah stok, dan aplikasi memberi tahu produk mana yang perlu dipesan ulang berdasarkan penjualan 14 hari terakhir. Aplikasi ini berjalan sepenuhnya di browser, jadi juri dapat mencoba semua alur tanpa memasang server.

## 2. Kategori Studi Kasus

**Kategori terpilih:** A. Business & Enterprise Digitalization.

Aplikasi ini menjawab tiga hal yang disebut di kategori A: katalog produk (inventaris dengan kategori, harga beli, harga jual, dan stok minimum), pencatatan transaksi penjualan dan pembelian (kasir dan pembelian stok dari pemasok), serta pergerakan persediaan (kartu stok per produk dan laporan mutasi stok).

## 3. Fitur Utama

| No. | Fitur | Peran pengguna | Keterangan |
| --- | --- | --- | --- |
| 1 | Navigasi ke fitur utama | Admin toko | Menu samping di laptop, menu bawah dan laci menu di HP. Pencarian global di header (tekan `/`) untuk produk, nomor transaksi, atau nomor WhatsApp. |
| 2 | Pencarian dan penyaringan data | Admin toko | Inventaris: cari, saring kategori, status stok (aman, menipis, habis), dan urutan. Log transaksi: cari, saring status bayar, periode, metode bayar, dan saluran. Filter tersimpan di URL sehingga bisa dibagikan. |
| 3 | Kasir | Admin toko | Pilih produk (klik atau Enter), keranjang, penjualan di toko atau lewat WhatsApp, bayar tunai atau transfer. Uang diterima dan kembalian dihitung otomatis. Struk bisa dicetak atau dikirim ke WhatsApp pelanggan. Stok berkurang otomatis. |
| 4 | Pembelian stok ke pemasok | Admin toko | Catat barang masuk dari pemasok beserta harga beli. Stok bertambah dan harga beli produk diperbarui. Pemasok baru bisa ditambahkan langsung dari form. |
| 5 | Saran restok | Admin toko | Daftar produk yang diperkirakan habis dalam 7 hari, dari rata-rata penjualan 14 hari. Satu tombol mengisi form pembelian dari saran ini. |
| 6 | Inventaris dan kartu stok | Admin toko | Tambah, ubah, dan hapus produk dengan validasi. Detail produk menampilkan kartu stok (setiap barang masuk dan keluar) dan jumlah terjual 30 hari. |
| 7 | Verifikasi pembayaran transfer | Admin toko | Unggah foto bukti transfer, lalu tandai lunas. Ada peringatan bila ditandai lunas tanpa bukti. |
| 8 | Dasbor dan laporan | Admin toko / pemilik | Ringkasan hari ini, grafik pendapatan 7 hari, daftar "Perlu tindakan". Laporan transaksi, produk & stok, keuangan, dan rekap bulanan, bisa diekspor ke PDF atau Excel. |
| 9 | Akun admin | Admin toko | Masuk, lupa kata sandi dan reset kata sandi, ubah profil, ganti kata sandi, mode gelap. |

### Tampilan Aplikasi

Semua gambar diambil dari aplikasi yang sedang berjalan dengan data contoh. Klik gambar untuk melihat ukuran penuh.

#### Penjualan

| Kasir | Struk | Verifikasi transfer |
| --- | --- | --- |
| <a href="docs/screenshots/kasir.png"><img src="docs/screenshots/kasir.png" width="280" alt="Halaman kasir dengan keranjang berisi dua produk"/></a> | <a href="docs/screenshots/struk.png"><img src="docs/screenshots/struk.png" width="280" alt="Struk transaksi setelah disimpan"/></a> | <a href="docs/screenshots/verifikasi-transfer.png"><img src="docs/screenshots/verifikasi-transfer.png" width="280" alt="Detail transaksi transfer dengan bukti transfer"/></a> |
| <p align="center"><sub>Pilih produk, isi pembayaran, kembalian dihitung otomatis</sub></p> | <p align="center"><sub>Struk bisa dicetak atau dikirim ke WhatsApp</sub></p> | <p align="center"><sub>Cocokkan bukti transfer, lalu tandai lunas</sub></p> |

#### Persediaan

| Inventaris | Kartu stok | Pembelian dari saran restok |
| --- | --- | --- |
| <a href="docs/screenshots/inventaris.png"><img src="docs/screenshots/inventaris.png" width="280" alt="Daftar inventaris dengan filter status stok"/></a> | <a href="docs/screenshots/kartu-stok.png"><img src="docs/screenshots/kartu-stok.png" width="280" alt="Detail produk dengan kartu stok"/></a> | <a href="docs/screenshots/pembelian.png"><img src="docs/screenshots/pembelian.png" width="280" alt="Form pembelian yang terisi dari saran restok"/></a> |
| <p align="center"><sub>Saring stok aman, menipis, dan habis</sub></p> | <p align="center"><sub>Setiap barang masuk dan keluar tercatat</sub></p> | <p align="center"><sub>Form pembelian terisi otomatis dari saran</sub></p> |

#### Laporan dan Akun

| Log transaksi | Laporan keuangan | Halaman masuk |
| --- | --- | --- |
| <a href="docs/screenshots/log-transaksi.png"><img src="docs/screenshots/log-transaksi.png" width="280" alt="Log transaksi dengan filter"/></a> | <a href="docs/screenshots/laporan-keuangan.png"><img src="docs/screenshots/laporan-keuangan.png" width="280" alt="Laporan keuangan dengan tombol ekspor PDF dan Excel"/></a> | <a href="docs/screenshots/login.png"><img src="docs/screenshots/login.png" width="280" alt="Halaman masuk admin"/></a> |
| <p align="center"><sub>Cari dan saring semua transaksi</sub></p> | <p align="center"><sub>Pendapatan, modal, keuntungan; ekspor PDF dan Excel</sub></p> | <p align="center"><sub>Masuk, lupa kata sandi, dan reset kata sandi</sub></p> |

#### Tampilan HP

| Dasbor | Kasir | Inventaris |
| --- | --- | --- |
| <a href="docs/screenshots/hp-dasbor.png"><img src="docs/screenshots/hp-dasbor.png" width="220" alt="Dasbor di layar HP"/></a> | <a href="docs/screenshots/hp-kasir.png"><img src="docs/screenshots/hp-kasir.png" width="220" alt="Kasir di layar HP"/></a> | <a href="docs/screenshots/hp-inventaris.png"><img src="docs/screenshots/hp-inventaris.png" width="220" alt="Inventaris di layar HP"/></a> |
| <p align="center"><sub>Menu bawah untuk fitur utama</sub></p> | <p align="center"><sub>Tombol "Lanjut bayar" berisi total belanja</sub></p> | <p align="center"><sub>Tabel berubah menjadi kartu</sub></p> |

#### Mode Gelap

<p align="center">
  <a href="docs/screenshots/dasbor-gelap.png"><img src="docs/screenshots/dasbor-gelap.png" width="700" alt="Dasbor dalam mode gelap"/></a>
</p>

## 4. Teknologi yang Digunakan

- Teknologi frontend: React 19, Vite 8, Tailwind CSS 4, React Router 7, Recharts (grafik), jsPDF dan SheetJS (ekspor PDF dan Excel), React Icons.
- Sumber data: data simulasi yang disimpan di penyimpanan browser (localStorage). Saat aplikasi pertama dibuka, dibuat data contoh: 6 kategori, 24 produk, 3 pemasok, dan riwayat transaksi 75 hari ke belakang. Semua nama dan nomor WhatsApp di data contoh adalah fiktif. Permintaan API dari halaman dijawab oleh modul `src/mock/`, sehingga halaman tetap memakai pola panggilan API biasa dan bisa disambungkan ke server sungguhan nanti.
- Hosting: Vercel.

## 5. Alur Pengguna

**Alur 1: Menjual barang di kasir**
1. Buka **Kasir**. Ketik nama produk, tekan Enter, atau klik kartu produk untuk memasukkannya ke keranjang.
2. Pilih saluran (di toko atau WhatsApp) dan metode bayar. Untuk tunai, isi uang diterima atau pilih nominal cepat; kembalian muncul otomatis.
3. Tekan **Simpan transaksi**. Struk tampil dan bisa dicetak atau dikirim ke WhatsApp. Stok produk di **Inventaris** sudah berkurang.

**Alur 2: Memverifikasi transfer pelanggan**
1. Di **Dasbor**, kotak "Perlu tindakan" menunjukkan transfer yang belum dibayar. Klik **Verifikasi**.
2. Buka transaksinya, lihat atau unggah foto bukti transfer, lalu tekan **Tandai lunas**.
3. Transaksi pindah ke status Lunas dan pendapatan di dasbor ikut bertambah.

**Alur 3: Mengisi ulang stok yang menipis**
1. Di **Dasbor** atau **Inventaris**, lihat produk berstatus Menipis atau Habis.
2. Buka **Pembelian Stok**, tekan **Isi dari saran**, pilih pemasok, lalu simpan.
3. Stok bertambah, harga beli diperbarui, dan pembelian tercatat di kartu stok produk.

Tombol **Reset data demo** di menu mengembalikan semua data ke kondisi awal.

## 6. Menjalankan Karya

Cara tercepat: buka website yang sudah di-deploy (lihat bagian 8). Tidak perlu instalasi.

Menjalankan di komputer sendiri:

```bash
# Butuh Node.js 20.19+ atau 22.12+
npm install
npm run dev      # buka alamat yang muncul, biasanya http://localhost:5173
npm run build    # hasil build ada di folder dist/
```

Tidak ada server atau database yang perlu dijalankan. Data tersimpan di browser yang dipakai.

## 7. Pengujian Fungsional

Diuji dengan browser Chrome otomatis (Playwright) pada lebar layar 1366/1440 px (laptop) dan 390 px (HP), terakhir pada 5 Desember 2026.

| Skenario | Hasil yang diharapkan | Hasil aktual | Status |
| --- | --- | --- | --- |
| Buka semua menu setelah login (dasbor, kasir, log transaksi, inventaris, pembelian, laporan, profil) | Halaman tujuan tampil tanpa error | Semua halaman tampil, tidak ada error di konsol | Lulus |
| Login dengan form kosong atau kata sandi salah | Pesan validasi muncul, tetap di halaman login | Pesan "wajib diisi" dan "salah" muncul | Lulus |
| Kasir: tambah produk lewat Enter dan klik, simpan transaksi | Struk tampil, stok berkurang | Struk tampil; stok Baterai AA 48 menjadi 47 setelah terjual 1 | Lulus |
| Kasir: pilih WhatsApp tanpa nama dan nomor | Pesan validasi, fokus pindah ke kolom yang salah | Pesan muncul, fokus ke kolom nama pelanggan | Lulus |
| Tambah produk dengan form kosong, lalu isi lengkap | Pesan per kolom, lalu produk tersimpan | Pesan muncul dan fokus ke kolom pertama yang salah; produk tersimpan | Lulus |
| Pembelian dari saran restok | Form terisi otomatis, stok bertambah setelah disimpan | Baris terisi dari saran; stok Kartu microSD 0 menjadi 8 sesuai jumlah dibeli | Lulus |
| Unggah bukti transfer berupa file bukan gambar | Ditolak dengan pesan | Pesan "Pilih foto JPG, PNG, atau WEBP" | Lulus |
| Tandai transfer lunas | Status berubah menjadi Lunas | Status berubah | Lulus |
| Lupa kata sandi lalu reset | Link reset tampil, kata sandi baru bisa dipakai | Berhasil, kembali ke halaman login | Lulus |
| Navigasi papan ketik | Fokus terlihat; dialog bisa ditutup dengan Esc dan fokus kembali ke tombol pembuka | Fokus terlihat; Esc menutup dialog paling atas saja; fokus kembali | Lulus |
| Tampilan mobile (390 px) | Tidak ada gulir ke samping, menu bawah tampil | Lebar halaman 390 px di semua halaman | Lulus |
| Grafik dasbor di berbagai layar (390, 768, 1024, 1280, 1440 px) | Grafik pendapatan 7 hari tampil, tanpa peringatan di konsol | Grafik tampil dengan 7 batang di semua lebar; konsol bersih | Lulus |

## 8. Tautan Karya

- **Website yang sudah di-deploy:** https://lapak-britney-axis.vercel.app
- **Repository source code:** https://github.com/siapa1apaan-22/LapakBritneyUMKM
- **Video demo (2 menit 36 detik):** https://drive.google.com/file/d/18dj4RWkmQc3QcxjPSHYBSWnzmLxeWQ2M/view
- **Dokumen ringkasan PDF (5 halaman):** dikirim melalui formulir pengumpulan resmi AXIS 2026

## 9. Akun Demonstrasi untuk Juri

Aplikasi memerlukan login admin. Username dan kata sandi akun demo dikirim melalui formulir pengumpulan resmi AXIS 2026, tidak ditulis di repository ini. Di kode, akun demo hanya disimpan dalam bentuk hash.

## 10. Tim Pengembang

Tim **Kopken jo**, Universitas Katolik De La Salle Manado.

| Nama | Peran | GitHub |
| --- | --- | --- |
| _(nama anggota)_ | _(peran)_ | _(username GitHub)_ |
| _(nama anggota)_ | _(peran)_ | _(username GitHub)_ |

_(Diisi setelah seluruh anggota setuju namanya dipublikasikan.)_

## 11. Lisensi dan Atribusi

- Kode aplikasi, logo Lapak Britney, dan gambar pratinjau dasbor (`public/Beranda.png`) adalah karya tim.
- Gambar di `docs/screenshots/` diambil dari aplikasi ini dengan data contoh fiktif.
- Pustaka sumber terbuka yang dipakai:
  - React, React DOM, React Router, Vite, Tailwind CSS, Recharts, axios, jsPDF, jspdf-autotable, React Icons: lisensi MIT.
  - SheetJS (`xlsx`): Apache License 2.0.
  - Font Urbanist (`@fontsource-variable/urbanist`): SIL Open Font License 1.1.
- Ikon (melalui React Icons): Feather (MIT), Font Awesome 5 Free (CC BY 4.0), dan Material Design Icons (Apache License 2.0).
- Lencana (badge) di bagian atas dibuat dengan layanan [shields.io](https://shields.io).
- Data contoh (nama pelanggan, pemasok, nomor WhatsApp, bukti transfer) dibuat untuk demonstrasi dan bersifat fiktif.

---

<p align="center">
  <strong>AXIS 2026</strong><br/>
  <em>Where Innovation Meets Web Technology.</em>
</p>
