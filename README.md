# Lapak Britney: Kasir & Stok Toko Elektronik

> AXIS 2026 | Frontend Development Competition | GALAKSI 2026

**Kategori:** A. Business & Enterprise Digitalization

**Tim:** _(nama tim)_

**Perguruan Tinggi:** Universitas Katolik De La Salle Manado

**Status proyek:** Dalam pengembangan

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

## 8. Tautan Karya

- **Website yang sudah di-deploy:** https://lapak-britney-axis.vercel.app
- **Repository source code:** https://github.com/siapa1apaan-22/LapakBritneyUMKM
- **Video demo (maksimal 3 menit):** _(menyusul)_
- **Dokumen ringkasan PDF (3 sampai 5 halaman):** _(menyusul)_

## 9. Akun Demonstrasi untuk Juri

Aplikasi memerlukan login admin. Username dan kata sandi akun demo dikirim melalui formulir pengumpulan resmi AXIS 2026, tidak ditulis di repository ini. Di kode, akun demo hanya disimpan dalam bentuk hash.

## 10. Tim Pengembang

_(Diisi setelah seluruh anggota setuju namanya dipublikasikan.)_

## 11. Lisensi dan Atribusi

- Kode aplikasi, logo Lapak Britney, dan gambar pratinjau dasbor (`public/Beranda.png`) adalah karya tim.
- Pustaka sumber terbuka yang dipakai:
  - React, React DOM, React Router, Vite, Tailwind CSS, Recharts, axios, jsPDF, jspdf-autotable, React Icons: lisensi MIT.
  - SheetJS (`xlsx`): Apache License 2.0.
  - Font Urbanist (`@fontsource-variable/urbanist`): SIL Open Font License 1.1.
- Ikon (melalui React Icons): Feather (MIT), Font Awesome 5 Free (CC BY 4.0), dan Material Design Icons (Apache License 2.0).
- Data contoh (nama pelanggan, pemasok, nomor WhatsApp, bukti transfer) dibuat untuk demonstrasi dan bersifat fiktif.

---

**AXIS 2026**  
*Where Innovation Meets Web Technology.*
