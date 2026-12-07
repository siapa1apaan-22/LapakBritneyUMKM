// Pengaturan struk dan printer. Dipakai halaman Struk & Printer, kasir,
// detail transaksi, dan modul data contoh (validasi yang sama di dua sisi).

export const UKURAN_KERTAS = [58, 80];
export const UKURAN_HURUF = ["kecil", "normal", "besar"];

export const STRUK_BAWAAN = {
  ukuran_kertas: 58,
  ukuran_huruf: "normal",
  jumlah_salinan: 1,
  cetak_otomatis: false,
  tampil_logo: true,
  nama_toko: "LAPAK BRITNEY",
  keterangan: "Toko elektronik & aksesoris",
  alamat: "",
  telepon: "",
  tampil_kasir: true,
  tampil_pelanggan: true,
  tampil_pembayaran: true,
  tampil_kembalian: true,
  teks_penutup: "Terima kasih sudah berbelanja",
  catatan_kaki: "Simpan struk ini sebagai bukti pembelian.",
};

export const BATAS_STRUK = {
  nama_toko: 40,
  keterangan: 60,
  alamat: 120,
  telepon: 20,
  teks_penutup: 80,
  catatan_kaki: 160,
};

const TEKS = Object.keys(BATAS_STRUK);
const SAKLAR = ["cetak_otomatis", "tampil_logo", "tampil_kasir", "tampil_pelanggan", "tampil_pembayaran", "tampil_kembalian"];

/** Lengkapi dengan nilai bawaan dan rapikan tipe datanya. */
export const rapikanStruk = (data) => {
  const d = { ...STRUK_BAWAAN, ...(data || {}) };
  const hasil = { ...STRUK_BAWAAN };
  hasil.ukuran_kertas = UKURAN_KERTAS.includes(Number(d.ukuran_kertas)) ? Number(d.ukuran_kertas) : 58;
  hasil.ukuran_huruf = UKURAN_HURUF.includes(d.ukuran_huruf) ? d.ukuran_huruf : "normal";
  hasil.jumlah_salinan = Math.min(3, Math.max(1, Math.round(Number(d.jumlah_salinan)) || 1));
  SAKLAR.forEach((k) => (hasil[k] = Boolean(d[k])));
  TEKS.forEach((k) => (hasil[k] = String(d[k] ?? "").trim()));
  return hasil;
};

/** Kembalikan pesan kesalahan per kolom. Objek kosong berarti valid. */
export const validasiStruk = (d) => {
  const e = {};
  const nama = String(d.nama_toko || "").trim();
  if (nama.length < 2) e.nama_toko = "Nama toko wajib diisi, minimal 2 karakter.";
  TEKS.forEach((k) => {
    if (!e[k] && String(d[k] || "").trim().length > BATAS_STRUK[k]) e[k] = `Maksimal ${BATAS_STRUK[k]} karakter.`;
  });
  const telp = String(d.telepon || "").trim();
  if (telp && !e.telepon && !/^[0-9+()\-\s]{6,20}$/.test(telp))
    e.telepon = "Isi dengan angka, boleh memakai +, -, spasi, atau tanda kurung. Contoh: 0812-3456-7890.";
  if (!UKURAN_KERTAS.includes(Number(d.ukuran_kertas))) e.ukuran_kertas = "Pilih ukuran kertas 58 mm atau 80 mm.";
  if (!UKURAN_HURUF.includes(d.ukuran_huruf)) e.ukuran_huruf = "Pilih ukuran huruf.";
  const salinan = Number(d.jumlah_salinan);
  if (!Number.isInteger(salinan) || salinan < 1 || salinan > 3) e.jumlah_salinan = "Jumlah salinan 1 sampai 3.";
  return e;
};

/** Nama admin yang sedang masuk, dicetak sebagai "Kasir" di struk. */
export const namaKasir = () => {
  try {
    return JSON.parse(localStorage.getItem("admin") || "{}").nama_lengkap || "Admin";
  } catch {
    return "Admin";
  }
};

/** Transaksi contoh untuk pratinjau dan cetak tes di halaman Struk & Printer. */
export const TRANSAKSI_CONTOH = {
  id: 128,
  tanggal: "2026-12-07T10:24:00",
  nama_pelanggan: "Rina",
  metode_pembayaran: "tunai",
  status_pembayaran: "lunas",
  total_bayar: 160000,
  uang_diterima: 200000,
  kembalian: 40000,
  detail: [
    { id_produk: 1, nama_produk: "Kabel Data USB-C 1 m", jumlah: 2, harga_satuan: 30000, subtotal: 60000 },
    { id_produk: 2, nama_produk: "Tempered Glass 9H", jumlah: 1, harga_satuan: 15000, subtotal: 15000 },
    { id_produk: 3, nama_produk: "Charger Fast Charging 20W", jumlah: 1, harga_satuan: 85000, subtotal: 85000 },
  ],
};

/**
 * Cetak struk yang ada di #struk-cetak (lihat AreaCetak.jsx).
 * Tinggi halaman diukur dari isi struk, jadi kertas gulung tidak terbuang
 * dan "Simpan sebagai PDF" menghasilkan halaman seukuran struk.
 */
export const cetakStruk = (lebarMm) => {
  const area = document.getElementById("struk-cetak");
  if (!area) return;
  area.style.cssText = `display:block;position:absolute;left:-10000px;top:0;width:${lebarMm}mm`;
  const satu = area.querySelector(".salinan-struk");
  const tinggiMm = Math.ceil(((satu?.getBoundingClientRect().height || 600) * 25.4) / 96) + 2;
  area.style.cssText = "";

  document.getElementById("gaya-kertas-struk")?.remove();
  const gaya = document.createElement("style");
  gaya.id = "gaya-kertas-struk";
  gaya.textContent = `@page { size: ${lebarMm}mm ${tinggiMm}mm; margin: 0; }`;
  document.head.appendChild(gaya);
  document.documentElement.classList.add("cetak-struk");

  const bersih = () => {
    gaya.remove();
    document.documentElement.classList.remove("cetak-struk");
    window.removeEventListener("afterprint", bersih);
  };
  window.addEventListener("afterprint", bersih);
  window.print();
};
