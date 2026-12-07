// "Server" Lapak Britney yang berjalan di dalam browser.
// Setiap fungsi di sini meniru satu endpoint backend Express yang lama
// (BE/src/controllers dan BE/src/services), dengan bentuk jawaban yang sama,
// jadi halaman-halaman React tidak perlu tahu bahwa servernya sudah tidak ada.

import { hashPassword, muatDb, nextId, resetDb, simpanDb } from "./db";
import { rapikanStruk, validasiStruk } from "../utils/pengaturanStruk";

export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

const gagal = (status, message) => {
  throw new HttpError(status, message);
};

const METODE = ["tunai", "transfer_bca", "transfer_bri", "transfer_bni"];
const STATUS_BAYAR = ["belum_bayar", "lunas"];
const SALURAN = ["langsung", "whatsapp"];
const NAMA_HARI = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];
const NAMA_BULAN = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

const sekarang = () => new Date().toISOString();
const teks = (v) => (v === null || v === undefined ? "" : String(v).trim());
const angka = (v, cadangan = 0) => {
  if (v === "" || v === null || v === undefined) return cadangan;
  const n = Number(v);
  return Number.isNaN(n) ? cadangan : n;
};
const ymd = (tanggal) => {
  const d = new Date(tanggal);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
const cocok = (kata, ...nilai) => {
  const k = teks(kata).toLowerCase();
  if (!k) return true;
  return nilai.some((v) => teks(v).toLowerCase().includes(k));
};
const dalamRentang = (tanggal, q) => {
  const hari = ymd(tanggal);
  if (q.start_date && hari < q.start_date) return false;
  if (q.end_date && hari > q.end_date) return false;
  return true;
};
const noTrx = (id) => "TRX-" + String(id).padStart(3, "0");
const noPembelian = (id) => "PB-" + String(id).padStart(3, "0");
const statusStok = (p) => (p.stok === 0 ? "habis" : p.stok <= p.stok_minimum ? "menipis" : "aman");

// ---------- akses tabel ----------

const kategoriNama = (db, id) => db.kategori.find((k) => k.id === id)?.nama ?? null;
const denganKategori = (db, p) => ({ ...p, kategori: kategoriNama(db, p.id_kategori) });
const pelangganDari = (db, t) => db.pelanggan.find((p) => p.id === t.id_pelanggan) || null;
const produkAktif = (db) => db.produk.filter((p) => p.is_active);

// Baris penjualan lunas (detail + transaksi + produk), dipakai banyak laporan.
const barisTerjual = (db, q = {}) => {
  const trx = new Map(
    db.transaksi.filter((t) => t.status_pembayaran === "lunas" && dalamRentang(t.tanggal, q)).map((t) => [t.id, t]),
  );
  return db.detail_transaksi
    .filter((d) => trx.has(d.id_transaksi))
    .map((d) => {
      const p = db.produk.find((x) => x.id === d.id_produk);
      return {
        ...d,
        transaksi: trx.get(d.id_transaksi),
        produk: p,
        kategori: kategoriNama(db, p?.id_kategori),
        modal: d.jumlah * (p?.harga_beli || 0),
      };
    });
};

const kelompokkan = (baris, kunci) => {
  const peta = new Map();
  baris.forEach((b) => {
    const k = kunci(b);
    if (!peta.has(k)) peta.set(k, []);
    peta.get(k).push(b);
  });
  return [...peta.entries()];
};

const jumlahkan = (baris, f) => baris.reduce((a, b) => a + f(b), 0);

// ---------- sesi ----------

const adminDariToken = (db, headers) => {
  const auth = headers?.Authorization || headers?.authorization || "";
  const token = String(auth).replace(/^Bearer\s+/i, "");
  const m = /^demo\.(\d+)\./.exec(token);
  const admin = m && db.admin.find((a) => a.id === Number(m[1]));
  if (!admin || admin.is_active === false) gagal(401, "Sesi berakhir. Silakan login ulang.");
  return admin;
};

const tanpaPassword = (a) => ({
  id: a.id,
  username: a.username,
  nama_lengkap: a.nama_lengkap,
  email: a.email,
  role: a.role,
  is_active: a.is_active,
  created_at: a.created_at,
  last_login: a.last_login,
});

// ---------- auth ----------

const login = async (db, { body }) => {
  const username = teks(body.username);
  if (!username || !body.password) gagal(401, "Username dan kata sandi wajib diisi");
  const admin = db.admin.find((a) => a.username === username);
  if (!admin || admin.password !== (await hashPassword(body.password))) {
    gagal(401, "Username atau kata sandi salah");
  }
  if (admin.is_active === false) gagal(401, "Akun admin tidak aktif");
  admin.last_login = sekarang();
  simpanDb();
  const token = `demo.${admin.id}.${Math.random().toString(36).slice(2)}`;
  return { success: true, message: "Login berhasil", token, admin: tanpaPassword(admin) };
};

const me = (db, req) => ({ success: true, admin: tanpaPassword(adminDariToken(db, req.headers)) });

const lupaPassword = (db, { body }) => {
  const email = teks(body.email).toLowerCase();
  if (!email) gagal(400, "Email wajib diisi");
  const admin = db.admin.find((a) => a.email.toLowerCase() === email);
  if (!admin) gagal(404, "Email tidak terdaftar sebagai admin.");
  const token = Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, "0")).join("");
  db.reset_token = { token, id_admin: admin.id, kedaluwarsa: Date.now() + 15 * 60 * 1000 };
  simpanDb();
  return {
    success: true,
    message: "Link reset password sudah dibuat.",
    // Versi tanpa server tidak bisa mengirim email, jadi link-nya
    // dikembalikan langsung dan ditampilkan di layar.
    reset_path: `/reset-password/${token}`,
  };
};

const resetPassword = async (db, { body }) => {
  const r = db.reset_token;
  if (!body.token || !r || r.token !== body.token || r.kedaluwarsa < Date.now()) {
    gagal(400, "Link reset password tidak valid atau sudah kedaluwarsa");
  }
  if (!body.password_baru || body.password_baru.length < 6) gagal(400, "Password baru minimal 6 karakter");
  const admin = db.admin.find((a) => a.id === r.id_admin);
  admin.password = await hashPassword(body.password_baru);
  db.reset_token = null;
  simpanDb();
  return { success: true, message: "Password berhasil diperbarui. Silakan login kembali." };
};

// ---------- produk ----------

const validasiProduk = (body) => {
  const nama = teks(body.nama);
  const id_kategori = angka(body.id_kategori, 0);
  const stok = angka(body.stok, 0);
  const stok_minimum = angka(body.stok_minimum, 0);
  const harga = angka(body.harga, 0);
  const harga_beli = angka(body.harga_beli, 0);
  const deskripsi = teks(body.deskripsi);
  const satuan = teks(body.satuan) || "pcs";

  if (!nama) gagal(400, "Nama produk wajib diisi.");
  if (nama.length < 3) gagal(400, "Nama produk minimal 3 karakter.");
  if (nama.length > 100) gagal(400, "Nama produk maksimal 100 karakter.");
  if (!id_kategori || id_kategori <= 0) gagal(400, "Kategori produk wajib dipilih.");
  if (!Number.isInteger(stok)) gagal(400, "Stok harus berupa angka bulat.");
  if (stok < 0) gagal(400, "Stok tidak boleh kurang dari 0.");
  if (!Number.isInteger(stok_minimum)) gagal(400, "Stok minimum harus berupa angka bulat.");
  if (stok_minimum < 0) gagal(400, "Stok minimum tidak boleh kurang dari 0.");
  if (harga <= 0) gagal(400, "Harga jual wajib lebih dari 0.");
  if (harga_beli < 0) gagal(400, "Harga beli tidak boleh kurang dari 0.");
  if (deskripsi.length > 255) gagal(400, "Deskripsi maksimal 255 karakter.");
  if (satuan.length > 30) gagal(400, "Satuan maksimal 30 karakter.");

  return { nama, id_kategori, stok, stok_minimum, harga, harga_beli, deskripsi: deskripsi || null, satuan };
};

const catatLogStok = (db, { id_produk, id_admin, jenis, jumlah, stok_sebelum, stok_sesudah, keterangan }) => {
  if (!jumlah || jumlah <= 0) return;
  db.log_stok.push({
    id: nextId(db.log_stok),
    id_produk,
    id_admin,
    jenis,
    jumlah,
    stok_sebelum,
    stok_sesudah,
    keterangan,
    created_at: sekarang(),
  });
};

const statusStokProduk = (p) => (p.stok === 0 ? "habis" : p.stok <= p.stok_minimum ? "menipis" : "aman");

const URUTAN_PRODUK = {
  terbaru: (a, b) => b.created_at.localeCompare(a.created_at) || b.id - a.id,
  nama: (a, b) => a.nama.localeCompare(b.nama, "id"),
  stok_sedikit: (a, b) => a.stok - b.stok || a.nama.localeCompare(b.nama, "id"),
  harga_tinggi: (a, b) => b.harga - a.harga,
};

const daftarProduk = (db, { query }) => {
  const page = angka(query.page, 1) || 1;
  const limit = angka(query.limit, 10) || 10;
  const idKategori = angka(query.id_kategori, 0);
  // Jumlah per status dihitung sebelum filter status, supaya angka di tombol filter tetap benar.
  const dasar = produkAktif(db)
    .map((p) => ({ ...denganKategori(db, p), status_stok: statusStokProduk(p) }))
    .filter((p) => !idKategori || p.id_kategori === idKategori)
    .filter((p) => cocok(query.search, p.nama, p.kategori));
  const jumlah_status = { semua: dasar.length, aman: 0, menipis: 0, habis: 0 };
  dasar.forEach((p) => (jumlah_status[p.status_stok] += 1));
  const nilai_stok = dasar.reduce((n, p) => n + p.stok * (p.harga_beli || 0), 0);
  const semua = dasar
    .filter((p) => !query.status || p.status_stok === query.status)
    .sort(URUTAN_PRODUK[query.urut] || URUTAN_PRODUK.terbaru);
  return {
    success: true,
    data: semua.slice((page - 1) * limit, page * limit),
    total: semua.length,
    page,
    totalPages: Math.ceil(semua.length / limit),
    jumlah_status,
    nilai_stok,
  };
};

// Kartu stok: setiap perubahan stok satu produk, terbaru di atas.
const riwayatStokProduk = (db, { params, query }) => {
  const p = db.produk.find((x) => x.id === Number(params.id));
  if (!p) gagal(404, "Produk tidak ditemukan.");
  const limit = angka(query.limit, 20) || 20;
  const semua = db.log_stok
    .filter((l) => l.id_produk === p.id)
    .sort((a, b) => b.created_at.localeCompare(a.created_at) || b.id - a.id);
  const sejak = Date.now() - 30 * 86400000;
  const terjual30 = semua
    .filter((l) => l.jenis === "keluar" && l.keterangan.startsWith("Stok keluar dari transaksi"))
    .filter((l) => new Date(l.created_at).getTime() >= sejak)
    .reduce((n, l) => n + l.jumlah, 0);
  return { success: true, data: semua.slice(0, limit), total: semua.length, terjual_30_hari: terjual30 };
};

const produkById = (db, { params }) => {
  const p = db.produk.find((x) => x.id === Number(params.id));
  if (!p) gagal(404, "Produk tidak ditemukan.");
  return { success: true, data: denganKategori(db, p) };
};

const tambahProduk = (db, req) => {
  const admin = adminDariToken(db, req.headers);
  const data = validasiProduk(req.body);
  if (!db.kategori.some((k) => k.id === data.id_kategori)) gagal(400, "Kategori produk tidak ditemukan.");
  const waktu = sekarang();
  const p = { id: nextId(db.produk), ...data, is_active: true, created_at: waktu, updated_at: waktu };
  db.produk.push(p);
  catatLogStok(db, {
    id_produk: p.id,
    id_admin: admin.id,
    jenis: "masuk",
    jumlah: p.stok,
    stok_sebelum: 0,
    stok_sesudah: p.stok,
    keterangan: "Stok awal produk baru",
  });
  simpanDb();
  return { status: 201, body: { success: true, data: p, message: "Produk berhasil ditambahkan." } };
};

const ubahProduk = (db, req) => {
  const admin = adminDariToken(db, req.headers);
  const data = validasiProduk(req.body);
  const p = db.produk.find((x) => x.id === Number(req.params.id));
  if (!p) gagal(404, "Produk tidak ditemukan.");
  const stokLama = p.stok;
  Object.assign(p, data, { updated_at: sekarang() });
  if (data.stok !== stokLama) {
    const naik = data.stok > stokLama;
    catatLogStok(db, {
      id_produk: p.id,
      id_admin: admin.id,
      jenis: naik ? "masuk" : "keluar",
      jumlah: Math.abs(data.stok - stokLama),
      stok_sebelum: stokLama,
      stok_sesudah: data.stok,
      keterangan: naik ? "Penambahan stok dari edit produk" : "Pengurangan stok dari edit produk",
    });
  }
  simpanDb();
  return { success: true, data: p, message: "Produk berhasil diperbarui." };
};

const hapusProduk = (db, { params }) => {
  const p = db.produk.find((x) => x.id === Number(params.id));
  if (!p) gagal(404, "Produk tidak ditemukan.");
  p.is_active = false;
  p.updated_at = sekarang();
  simpanDb();
  return { success: true, message: "Produk berhasil dihapus." };
};

const stokRendah = (db) => {
  const data = produkAktif(db)
    .filter((p) => p.stok <= p.stok_minimum)
    .sort((a, b) => a.stok - b.stok)
    .map((p) => denganKategori(db, p));
  return { success: true, data, total: data.length };
};

const daftarKategori = (db) => ({
  success: true,
  data: [...db.kategori].sort((a, b) => a.nama.localeCompare(b.nama)),
});

// ---------- transaksi ----------

const barisTransaksi = (db, t) => {
  const pl = pelangganDari(db, t);
  return {
    id: t.id,
    tanggal: t.tanggal,
    total_bayar: t.total_bayar,
    metode_pembayaran: t.metode_pembayaran,
    status_pembayaran: t.status_pembayaran,
    saluran: t.saluran,
    gambar_bukti_bayar: t.gambar_bukti_bayar,
    catatan: t.catatan,
    nama_pelanggan: pl?.nama ?? null,
    no_whatsapp: pl?.no_whatsapp ?? null,
    ...ringkasItem(db, t.id),
  };
};

// "Casing HP x30, Kabel Lightning x23 +1 lainnya"
const ringkasItem = (db, idTransaksi) => {
  const items = db.detail_transaksi.filter((d) => d.id_transaksi === idTransaksi);
  const teksItem = items
    .slice(0, 2)
    .map((d) => `${d.nama_produk} x${d.jumlah}`)
    .join(", ");
  return {
    ringkasan_item: items.length > 2 ? `${teksItem} +${items.length - 2} lainnya` : teksItem,
    jumlah_item: items.reduce((n, d) => n + d.jumlah, 0),
  };
};

const PERIODE_HARI = { hari_ini: 1, "7_hari": 7, "30_hari": 30 };

const daftarTransaksi = (db, { query }) => {
  const page = angka(query.page, 1) || 1;
  const limit = angka(query.limit, 10) || 10;
  let mulai = null;
  if (PERIODE_HARI[query.periode]) {
    mulai = new Date();
    mulai.setHours(0, 0, 0, 0);
    mulai.setDate(mulai.getDate() - (PERIODE_HARI[query.periode] - 1));
  }
  // Filter selain status dipakai dulu, supaya jumlah per status di tombol filter tetap benar.
  const dasar = db.transaksi
    .filter((t) => !query.metode_pembayaran || t.metode_pembayaran === query.metode_pembayaran)
    .filter((t) => !query.saluran || t.saluran === query.saluran)
    .filter((t) => !mulai || new Date(t.tanggal) >= mulai)
    .map((t) => barisTransaksi(db, t))
    .filter((t) => cocok(query.search, t.id, noTrx(t.id), t.nama_pelanggan, t.no_whatsapp, t.ringkasan_item));
  const jumlah_status = { semua: dasar.length, lunas: 0, belum_bayar: 0 };
  dasar.forEach((t) => (jumlah_status[t.status_pembayaran] += 1));
  const semua = dasar
    .filter((t) => !query.status_pembayaran || t.status_pembayaran === query.status_pembayaran)
    .sort((a, b) => b.tanggal.localeCompare(a.tanggal));
  return {
    success: true,
    data: semua.slice((page - 1) * limit, page * limit),
    pagination: { page, limit, total: semua.length, totalPages: Math.ceil(semua.length / limit) },
    jumlah_status,
    total_nominal: semua.reduce((n, t) => n + t.total_bayar, 0),
  };
};

const transaksiById = (db, { params }) => {
  const t = db.transaksi.find((x) => x.id === Number(params.id));
  if (!t) gagal(404, "Transaksi tidak ditemukan");
  const pl = pelangganDari(db, t);
  return {
    success: true,
    data: {
      ...t,
      nama_pelanggan: pl?.nama ?? null,
      no_whatsapp: pl?.no_whatsapp ?? null,
      nama_admin: db.admin.find((a) => a.id === t.id_admin)?.nama_lengkap ?? null,
      detail: db.detail_transaksi
        .filter((d) => d.id_transaksi === t.id)
        .map(({ id, id_produk, nama_produk, jumlah, harga_satuan, subtotal }) => ({
          id,
          id_produk,
          nama_produk,
          jumlah,
          harga_satuan,
          subtotal,
        })),
    },
  };
};

const buatTransaksi = (db, req) => {
  const admin = adminDariToken(db, req.headers);
  const { pelanggan, saluran = "langsung", metode_pembayaran, catatan, items } = req.body;

  if (!metode_pembayaran) gagal(400, "Metode pembayaran wajib diisi");
  if (!Array.isArray(items) || items.length === 0) gagal(400, "Minimal harus ada 1 produk dalam transaksi");
  if (!METODE.includes(metode_pembayaran)) gagal(400, "Metode pembayaran tidak valid");
  if (!SALURAN.includes(saluran)) gagal(400, "Saluran penjualan tidak valid");

  // Periksa semuanya dulu, baru ubah data (seperti transaksi database).
  const rincian = items.map((item) => {
    const id = Number(item.id_produk);
    const jumlah = Number(item.jumlah);
    if (!id || !jumlah || jumlah <= 0 || !Number.isInteger(jumlah)) gagal(400, "Data produk atau jumlah tidak valid");
    const p = db.produk.find((x) => x.id === id && x.is_active);
    if (!p) gagal(400, `Produk dengan ID ${id} tidak ditemukan`);
    return { p, jumlah };
  });
  const totalPerProduk = new Map();
  rincian.forEach(({ p, jumlah }) => totalPerProduk.set(p.id, (totalPerProduk.get(p.id) || 0) + jumlah));
  totalPerProduk.forEach((jumlah, id) => {
    const p = db.produk.find((x) => x.id === id);
    if (p.stok < jumlah) gagal(400, `Stok produk ${p.nama} tidak cukup. Stok tersedia: ${p.stok}`);
  });

  let idPelanggan = null;
  if (pelanggan && teks(pelanggan.nama)) {
    const nama = teks(pelanggan.nama);
    const noWa = teks(pelanggan.no_whatsapp) || null;
    if (saluran === "whatsapp" && !noWa) gagal(400, "Nomor WhatsApp wajib diisi untuk transaksi WhatsApp");
    let pl = noWa ? db.pelanggan.find((x) => x.no_whatsapp === noWa) : null;
    if (pl) {
      pl.nama = nama;
    } else {
      pl = { id: nextId(db.pelanggan), nama, no_whatsapp: noWa };
      db.pelanggan.push(pl);
    }
    idPelanggan = pl.id;
  } else if (saluran === "whatsapp") {
    gagal(400, "Nama pelanggan wajib diisi");
  }

  const totalBayar = rincian.reduce((a, { p, jumlah }) => a + p.harga * jumlah, 0);
  let uangDiterima = null;
  if (
    metode_pembayaran === "tunai" &&
    req.body.uang_diterima !== undefined &&
    req.body.uang_diterima !== null &&
    req.body.uang_diterima !== ""
  ) {
    uangDiterima = Number(req.body.uang_diterima);
    if (!Number.isFinite(uangDiterima) || uangDiterima < totalBayar)
      gagal(400, "Uang yang diterima kurang dari total bayar.");
  }

  const waktu = sekarang();
  const t = {
    id: nextId(db.transaksi),
    id_admin: admin.id,
    id_pelanggan: idPelanggan,
    tanggal: waktu,
    total_bayar: totalBayar,
    uang_diterima: uangDiterima,
    kembalian: uangDiterima === null ? null : uangDiterima - totalBayar,
    metode_pembayaran,
    status_pembayaran: metode_pembayaran === "tunai" ? "lunas" : "belum_bayar",
    saluran,
    gambar_bukti_bayar: null,
    catatan: teks(catatan) || null,
    created_at: waktu,
    updated_at: waktu,
  };
  db.transaksi.push(t);

  const detail = rincian.map(({ p, jumlah }) => {
    const sebelum = p.stok;
    p.stok = sebelum - jumlah;
    p.updated_at = waktu;
    const d = {
      id: nextId(db.detail_transaksi),
      id_transaksi: t.id,
      id_produk: p.id,
      nama_produk: p.nama,
      jumlah,
      harga_satuan: p.harga,
      subtotal: p.harga * jumlah,
    };
    db.detail_transaksi.push(d);
    catatLogStok(db, {
      id_produk: p.id,
      id_admin: admin.id,
      jenis: "keluar",
      jumlah,
      stok_sebelum: sebelum,
      stok_sesudah: p.stok,
      keterangan: `Stok keluar dari transaksi #${t.id}`,
    });
    return { ...d, stok_sebelum: sebelum, stok_sesudah: p.stok };
  });

  simpanDb();
  return { status: 201, body: { success: true, message: "Transaksi berhasil dibuat", data: { ...t, detail } } };
};

const kecilkanGambar = (file) =>
  new Promise((resolve, reject) => {
    if (!file || !String(file.type).startsWith("image/")) {
      reject(new HttpError(400, "File bukti transfer harus berupa gambar."));
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      reject(new HttpError(400, "Ukuran file terlalu besar. Maksimal 10 MB."));
      return;
    }
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const skala = Math.min(1, 900 / Math.max(img.width, img.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(img.width * skala);
      canvas.height = Math.round(img.height * skala);
      canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL("image/jpeg", 0.72));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new HttpError(400, "Gambar tidak bisa dibaca. Coba file JPG atau PNG."));
    };
    img.src = url;
  });

const uploadBukti = async (db, req) => {
  adminDariToken(db, req.headers);
  const file = req.formData?.get("bukti_transfer");
  if (!file || typeof file === "string") gagal(400, "File bukti transfer wajib diupload");
  const t = db.transaksi.find((x) => x.id === Number(req.params.id));
  if (!t) gagal(404, "Transaksi tidak ditemukan");
  if (t.metode_pembayaran === "tunai") gagal(400, "Transaksi tunai tidak memerlukan bukti transfer");
  t.gambar_bukti_bayar = await kecilkanGambar(file);
  t.updated_at = sekarang();
  simpanDb();
  return { success: true, message: "Bukti transfer berhasil diupload", data: t };
};

const ubahStatusBayar = (db, req) => {
  adminDariToken(db, req.headers);
  const status = req.body.status_pembayaran;
  if (!status) gagal(400, "Status pembayaran wajib diisi");
  if (!STATUS_BAYAR.includes(status)) gagal(400, "Status pembayaran tidak valid");
  const t = db.transaksi.find((x) => x.id === Number(req.params.id));
  if (!t) gagal(404, "Transaksi tidak ditemukan");
  if (t.status_pembayaran !== status) {
    if (status === "lunas" && t.metode_pembayaran !== "tunai" && !t.gambar_bukti_bayar) {
      const catatan = "Pembayaran transfer diverifikasi tanpa bukti upload. Admin sudah memastikan pembayaran masuk.";
      t.catatan = t.catatan ? `${t.catatan} | ${catatan}` : catatan;
    }
    t.status_pembayaran = status;
    t.updated_at = sekarang();
    simpanDb();
  }
  return { success: true, message: "Status pembayaran berhasil diperbarui", data: t };
};

// ---------- pemasok & pembelian (stok masuk) ----------

const daftarPemasok = (db) => ({
  success: true,
  data: [...db.pemasok].sort((a, b) => a.nama.localeCompare(b.nama)),
});

const tambahPemasok = (db, req) => {
  adminDariToken(db, req.headers);
  const nama = teks(req.body.nama);
  const kontak = teks(req.body.kontak);
  const alamat = teks(req.body.alamat);
  if (nama.length < 3) gagal(400, "Nama pemasok minimal 3 karakter.");
  if (nama.length > 100) gagal(400, "Nama pemasok maksimal 100 karakter.");
  if (db.pemasok.some((p) => p.nama.toLowerCase() === nama.toLowerCase()))
    gagal(400, "Pemasok dengan nama ini sudah ada.");
  if (kontak && !/^[0-9+\-\s]{8,20}$/.test(kontak))
    gagal(400, "Nomor kontak hanya boleh berisi angka, spasi, + atau -.");
  const p = { id: nextId(db.pemasok), nama, kontak: kontak || null, alamat: alamat || null, created_at: sekarang() };
  db.pemasok.push(p);
  simpanDb();
  return { status: 201, body: { success: true, message: "Pemasok berhasil ditambahkan.", data: p } };
};

const barisPembelian = (db, b) => ({
  ...b,
  no_pembelian: noPembelian(b.id),
  nama_pemasok: db.pemasok.find((p) => p.id === b.id_pemasok)?.nama ?? "-",
  nama_admin: db.admin.find((a) => a.id === b.id_admin)?.nama_lengkap ?? null,
  jumlah_item: b.items.reduce((a, it) => a + it.jumlah, 0),
});

const daftarPembelian = (db, { query }) => {
  const data = db.pembelian
    .filter((b) => dalamRentang(b.tanggal, query))
    .map((b) => barisPembelian(db, b))
    .filter((b) =>
      cocok(query.search, b.no_pembelian, b.nama_pemasok, b.no_faktur, ...b.items.map((i) => i.nama_produk)),
    )
    .sort((a, b) => b.tanggal.localeCompare(a.tanggal));
  return { success: true, data, total: data.length };
};

const buatPembelian = (db, req) => {
  const admin = adminDariToken(db, req.headers);
  const { id_pemasok, no_faktur, catatan, items } = req.body;
  const pemasok = db.pemasok.find((p) => p.id === Number(id_pemasok));
  if (!pemasok) gagal(400, "Pemasok wajib dipilih.");
  if (!Array.isArray(items) || items.length === 0) gagal(400, "Minimal harus ada 1 produk yang dibeli.");
  if (teks(no_faktur).length > 40) gagal(400, "Nomor faktur maksimal 40 karakter.");

  const rincian = items.map((item) => {
    const p = db.produk.find((x) => x.id === Number(item.id_produk) && x.is_active);
    if (!p) gagal(400, "Produk yang dibeli tidak ditemukan.");
    const jumlah = Number(item.jumlah);
    const harga_beli = Number(item.harga_beli);
    if (!Number.isInteger(jumlah) || jumlah <= 0) gagal(400, `Jumlah ${p.nama} harus bilangan bulat lebih dari 0.`);
    if (jumlah > 10000) gagal(400, `Jumlah ${p.nama} terlalu besar.`);
    if (!Number.isFinite(harga_beli) || harga_beli <= 0) gagal(400, `Harga beli ${p.nama} wajib lebih dari 0.`);
    return { p, jumlah, harga_beli };
  });
  if (new Set(rincian.map((r) => r.p.id)).size !== rincian.length)
    gagal(400, "Produk yang sama tidak boleh dicatat dua kali.");

  const id = nextId(db.pembelian);
  const waktu = sekarang();
  const b = {
    id,
    tanggal: waktu,
    id_pemasok: pemasok.id,
    id_admin: admin.id,
    no_faktur: teks(no_faktur) || null,
    total: 0,
    catatan: teks(catatan) || null,
    items: [],
  };
  rincian.forEach(({ p, jumlah, harga_beli }) => {
    const sebelum = p.stok;
    p.stok += jumlah;
    // Harga beli produk ikut diperbarui ke harga pembelian terakhir.
    p.harga_beli = harga_beli;
    p.updated_at = waktu;
    b.items.push({ id_produk: p.id, nama_produk: p.nama, jumlah, harga_beli, subtotal: jumlah * harga_beli });
    catatLogStok(db, {
      id_produk: p.id,
      id_admin: admin.id,
      jenis: "masuk",
      jumlah,
      stok_sebelum: sebelum,
      stok_sesudah: p.stok,
      keterangan: `Pembelian ${noPembelian(id)} dari ${pemasok.nama}`,
    });
  });
  b.total = b.items.reduce((a, it) => a + it.subtotal, 0);
  db.pembelian.push(b);
  simpanDb();
  return {
    status: 201,
    body: { success: true, message: "Pembelian dicatat dan stok bertambah.", data: barisPembelian(db, b) },
  };
};

// Saran restok: rata-rata penjualan 14 hari terakhir dibandingkan stok sekarang.
const saranRestok = (db, { query }) => {
  const hari = Math.min(60, Math.max(7, angka(query.hari, 14)));
  const cakupan = Math.min(60, Math.max(7, angka(query.cakupan, 14)));
  const batas = new Date();
  batas.setHours(0, 0, 0, 0);
  batas.setDate(batas.getDate() - (hari - 1));
  const terjual = new Map();
  db.detail_transaksi.forEach((d) => {
    const t = db.transaksi.find((x) => x.id === d.id_transaksi);
    if (!t || new Date(t.tanggal) < batas) return;
    terjual.set(d.id_produk, (terjual.get(d.id_produk) || 0) + d.jumlah);
  });
  const data = produkAktif(db)
    .map((p) => {
      const total = terjual.get(p.id) || 0;
      const rata = total / hari;
      const sisaHari = rata > 0 ? Math.floor(p.stok / rata) : null;
      const target = Math.ceil(rata * cakupan) + p.stok_minimum;
      const saran = Math.max(0, target - p.stok);
      return {
        ...denganKategori(db, p),
        terjual_periode: total,
        rata_harian: Math.round(rata * 100) / 100,
        perkiraan_habis_hari: sisaHari,
        saran_beli: saran,
        perkiraan_biaya: saran * p.harga_beli,
        status_stok: statusStok(p),
      };
    })
    .filter(
      (p) =>
        p.saran_beli > 0 &&
        (p.stok <= p.stok_minimum || (p.perkiraan_habis_hari !== null && p.perkiraan_habis_hari <= 7)),
    )
    .sort((a, b) => (a.perkiraan_habis_hari ?? 999) - (b.perkiraan_habis_hari ?? 999) || a.stok - b.stok);
  return { success: true, data, total: data.length, periode_hari: hari, cakupan_hari: cakupan };
};

// ---------- laporan ----------

const ringkasanLaporan = (db, { query }) => {
  const trx = db.transaksi.filter((t) => dalamRentang(t.tanggal, query));
  const baris = barisTerjual(db, query);
  const aktif = produkAktif(db);
  return {
    total_pendapatan: jumlahkan(
      trx.filter((t) => t.status_pembayaran === "lunas"),
      (t) => t.total_bayar,
    ),
    total_transaksi: trx.length,
    transaksi_belum_bayar: trx.filter((t) => t.status_pembayaran === "belum_bayar").length,
    total_belum_bayar: jumlahkan(
      trx.filter((t) => t.status_pembayaran === "belum_bayar"),
      (t) => t.total_bayar,
    ),
    total_barang_terjual: jumlahkan(baris, (b) => b.jumlah),
    total_modal: jumlahkan(baris, (b) => b.modal),
    total_keuntungan: jumlahkan(baris, (b) => b.subtotal - b.modal),
    total_stok_menipis: aktif.filter((p) => p.stok <= p.stok_minimum && p.stok > 0).length,
    total_stok_habis: aktif.filter((p) => p.stok === 0).length,
  };
};

const riwayatTransaksi = (db, { query }) =>
  db.transaksi
    .filter((t) => dalamRentang(t.tanggal, query))
    .filter((t) => !query.status_pembayaran || t.status_pembayaran === query.status_pembayaran)
    .filter((t) => !query.metode_pembayaran || t.metode_pembayaran === query.metode_pembayaran)
    .filter((t) => !query.saluran || t.saluran === query.saluran)
    .map((t) => {
      const pl = pelangganDari(db, t);
      return {
        id: t.id,
        no_transaksi: noTrx(t.id),
        tanggal: t.tanggal,
        pelanggan: pl?.nama || "-",
        no_whatsapp: pl?.no_whatsapp ?? null,
        saluran: t.saluran,
        metode_pembayaran: t.metode_pembayaran,
        status_pembayaran: t.status_pembayaran,
        total_bayar: t.total_bayar,
        catatan: t.catatan,
      };
    })
    .filter((t) =>
      cocok(query.search, t.pelanggan === "-" ? "" : t.pelanggan, t.no_whatsapp, t.catatan, t.no_transaksi),
    )
    .sort((a, b) => b.tanggal.localeCompare(a.tanggal));

const penjualanProduk = (db, { query }) =>
  kelompokkan(
    barisTerjual(db, query)
      .filter((b) => !query.kategori || b.kategori === query.kategori)
      .filter((b) => cocok(query.search, b.produk?.nama, b.kategori)),
    (b) => b.id_produk,
  )
    .map(([, rows]) => ({
      produk: rows[0].produk.nama,
      kategori: rows[0].kategori,
      satuan: rows[0].produk.satuan,
      jumlah_terjual: jumlahkan(rows, (r) => r.jumlah),
      total_pendapatan: jumlahkan(rows, (r) => r.subtotal),
      total_modal: jumlahkan(rows, (r) => r.modal),
      keuntungan: jumlahkan(rows, (r) => r.subtotal - r.modal),
    }))
    .sort((a, b) => b.jumlah_terjual - a.jumlah_terjual || b.total_pendapatan - a.total_pendapatan);

const penjualanKategori = (db, { query }) =>
  kelompokkan(barisTerjual(db, query), (b) => b.kategori)
    .map(([kategori, rows]) => ({
      kategori,
      jumlah_terjual: jumlahkan(rows, (r) => r.jumlah),
      total_pendapatan: jumlahkan(rows, (r) => r.subtotal),
      total_modal: jumlahkan(rows, (r) => r.modal),
      keuntungan: jumlahkan(rows, (r) => r.subtotal - r.modal),
    }))
    .sort((a, b) => b.total_pendapatan - a.total_pendapatan);

const stokSaatIni = (db, { query }) =>
  produkAktif(db)
    .map((p) => ({
      id: p.id,
      produk: p.nama,
      kategori: kategoriNama(db, p.id_kategori),
      stok: p.stok,
      stok_minimum: p.stok_minimum,
      satuan: p.satuan,
      harga_beli: p.harga_beli,
      harga: p.harga,
      status_stok: statusStok(p),
    }))
    .filter((p) => !query.kategori || p.kategori === query.kategori)
    .filter((p) => !query.status_stok || p.status_stok === query.status_stok)
    .filter((p) => cocok(query.search, p.produk, p.kategori))
    .sort((a, b) => a.produk.localeCompare(b.produk));

const mutasiStok = (db, { query }) =>
  db.log_stok
    .filter((l) => dalamRentang(l.created_at, query))
    .filter((l) => !query.jenis || l.jenis === query.jenis)
    .map((l) => {
      const p = db.produk.find((x) => x.id === l.id_produk);
      return {
        id: l.id,
        tanggal: l.created_at,
        produk: p?.nama,
        kategori: kategoriNama(db, p?.id_kategori),
        satuan: p?.satuan,
        jenis: l.jenis,
        jumlah: l.jumlah,
        stok_sebelum: l.stok_sebelum,
        stok_sesudah: l.stok_sesudah,
        keterangan: l.keterangan,
        admin: db.admin.find((a) => a.id === l.id_admin)?.nama_lengkap,
      };
    })
    .filter((l) => !query.kategori || l.kategori === query.kategori)
    .filter((l) => cocok(query.search, l.produk, l.kategori, l.keterangan))
    .sort((a, b) => b.tanggal.localeCompare(a.tanggal) || b.id - a.id);

const keuntungan = (db, { query }) =>
  kelompokkan(barisTerjual(db, query), (b) => b.id_produk)
    .map(([, rows]) => {
      const pendapatan = jumlahkan(rows, (r) => r.subtotal);
      const modal = jumlahkan(rows, (r) => r.modal);
      return {
        produk: rows[0].produk.nama,
        kategori: rows[0].kategori,
        satuan: rows[0].produk.satuan,
        jumlah_terjual: jumlahkan(rows, (r) => r.jumlah),
        pendapatan,
        modal,
        keuntungan: pendapatan - modal,
        margin_persen: pendapatan === 0 ? 0 : Math.round(((pendapatan - modal) / pendapatan) * 10000) / 100,
      };
    })
    .sort((a, b) => b.keuntungan - a.keuntungan);

const rekapBulanan = (db, { query }) => {
  const tahun = angka(query.tahun, 0) || new Date().getFullYear();
  return kelompokkan(
    barisTerjual(db).filter((b) => new Date(b.transaksi.tanggal).getFullYear() === tahun),
    (b) => new Date(b.transaksi.tanggal).getMonth() + 1,
  )
    .map(([bulan, rows]) => {
      const pendapatan = jumlahkan(rows, (r) => r.subtotal);
      const modal = jumlahkan(rows, (r) => r.modal);
      return {
        bulan,
        nama_bulan: NAMA_BULAN[bulan - 1],
        total_transaksi: new Set(rows.map((r) => r.id_transaksi)).size,
        total_barang_terjual: jumlahkan(rows, (r) => r.jumlah),
        total_pendapatan: pendapatan,
        total_modal: modal,
        keuntungan: pendapatan - modal,
      };
    })
    .sort((a, b) => a.bulan - b.bulan);
};

const laporan = (fn) => (db, req) => {
  const data = fn(db, req);
  return { success: true, data, total: Array.isArray(data) ? data.length : undefined };
};

// ---------- dasbor & notifikasi ----------

const dasbor = (db) => {
  const hariIni = ymd(new Date());
  const trxHariIni = db.transaksi.filter((t) => ymd(t.tanggal) === hariIni);
  const lunasHariIni = trxHariIni.filter((t) => t.status_pembayaran === "lunas");
  const barisHariIni = barisTerjual(db, { start_date: hariIni, end_date: hariIni });
  const aktif = produkAktif(db);

  const penjualan_mingguan = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - (6 - i));
    const kunci = ymd(d);
    return {
      tanggal: d.toISOString(),
      hari: NAMA_HARI[d.getDay()],
      total: jumlahkan(
        db.transaksi.filter((t) => t.status_pembayaran === "lunas" && ymd(t.tanggal) === kunci),
        (t) => t.total_bayar,
      ),
    };
  });

  const produk_terlaris = kelompokkan(barisTerjual(db), (b) => b.id_produk)
    .map(([id, rows]) => ({
      id,
      nama: rows[0].produk.nama,
      kategori: rows[0].kategori,
      satuan: rows[0].produk.satuan,
      total_terjual: jumlahkan(rows, (r) => r.jumlah),
      total_pendapatan: jumlahkan(rows, (r) => r.subtotal),
    }))
    .sort((a, b) => b.total_terjual - a.total_terjual)
    .slice(0, 5);

  return {
    success: true,
    data: {
      ringkasan: {
        transaksi_hari_ini: trxHariIni.length,
        pendapatan_hari_ini: jumlahkan(lunasHariIni, (t) => t.total_bayar),
        produk_aktif: aktif.length,
        stok_menipis: aktif.filter((p) => p.stok <= p.stok_minimum).length,
        transaksi_belum_bayar: db.transaksi.filter((t) => t.status_pembayaran === "belum_bayar").length,
        stok_habis: aktif.filter((p) => p.stok === 0).length,
        keuntungan_hari_ini: jumlahkan(barisHariIni, (b) => b.subtotal - b.modal),
      },
      penjualan_mingguan,
      stok_menipis: aktif
        .filter((p) => p.stok <= p.stok_minimum)
        .sort((a, b) => a.stok - b.stok || a.nama.localeCompare(b.nama))
        .slice(0, 5)
        .map((p) => ({
          id: p.id,
          nama: p.nama,
          kategori: kategoriNama(db, p.id_kategori),
          stok: p.stok,
          stok_minimum: p.stok_minimum,
          satuan: p.satuan,
          harga: p.harga,
          harga_beli: p.harga_beli,
        })),
      transaksi_terbaru: [...db.transaksi]
        .sort((a, b) => b.tanggal.localeCompare(a.tanggal))
        .slice(0, 5)
        .map((t) => {
          const r = barisTransaksi(db, t);
          delete r.gambar_bukti_bayar;
          delete r.catatan;
          return r;
        }),
      produk_terlaris,
    },
  };
};

const notifikasi = (db) => {
  const aktif = produkAktif(db);
  const belumBayarTransfer = [...db.transaksi]
    .filter((t) => t.status_pembayaran === "belum_bayar" && t.metode_pembayaran !== "tunai")
    .sort((a, b) => b.tanggal.localeCompare(a.tanggal));
  const waktu = sekarang();
  const list = [
    ...aktif
      .filter((p) => p.stok === 0)
      .sort((a, b) => b.updated_at.localeCompare(a.updated_at))
      .slice(0, 5)
      .map((p) => ({
        id: `stok-habis-${p.id}`,
        type: "stok_habis",
        title: "Stok produk habis",
        message: `${p.nama} sudah habis. Stok saat ini 0 ${p.satuan || "pcs"}.`,
        level: "danger",
        target_path: "/inventaris",
        target_search: p.nama,
        created_at: waktu,
      })),
    ...aktif
      .filter((p) => p.stok > 0 && p.stok <= p.stok_minimum)
      .sort((a, b) => a.stok - b.stok)
      .slice(0, 5)
      .map((p) => ({
        id: `stok-menipis-${p.id}`,
        type: "stok_menipis",
        title: "Stok produk menipis",
        message: `${p.nama} tersisa ${p.stok} ${p.satuan || "pcs"}. Minimum ${p.stok_minimum}.`,
        level: "warning",
        target_path: "/inventaris",
        target_search: p.nama,
        created_at: waktu,
      })),
    ...belumBayarTransfer
      .filter((t) => t.gambar_bukti_bayar)
      .slice(0, 5)
      .map((t) => ({
        id: `bukti-transfer-${t.id}`,
        type: "bukti_transfer",
        title: "Bukti transfer perlu dicek",
        message: `${noTrx(t.id)} sudah upload bukti. Perlu verifikasi pembayaran.`,
        level: "info",
        target_path: `/log-transaksi?detail=${t.id}`,
        created_at: t.tanggal,
      })),
    ...belumBayarTransfer
      .filter((t) => !t.gambar_bukti_bayar)
      .slice(0, 5)
      .map((t) => ({
        id: `belum-bukti-${t.id}`,
        type: "belum_bukti",
        title: "Transaksi belum ada bukti",
        message: `${noTrx(t.id)} masih belum bayar dan belum upload bukti.`,
        level: "warning",
        target_path: `/log-transaksi?detail=${t.id}`,
        created_at: t.tanggal,
      })),
  ];
  return { success: true, total: list.length, data: list.slice(0, 10) };
};

// ---------- profil ----------

const profil = (db, req) => ({ success: true, data: tanpaPassword(adminDariToken(db, req.headers)) });

const ubahProfil = (db, req) => {
  const admin = adminDariToken(db, req.headers);
  const { username, nama_lengkap, email } = req.body;
  if (!username || !nama_lengkap || !email) gagal(400, "Username, nama lengkap, dan email wajib diisi.");
  const u = username.trim();
  const n = nama_lengkap.trim();
  const e = email.trim().toLowerCase();
  if (u.length < 4) gagal(400, "Username minimal 4 karakter.");
  if (u.length > 30) gagal(400, "Username maksimal 30 karakter.");
  if (!/^[a-zA-Z0-9_]+$/.test(u)) gagal(400, "Username hanya boleh berisi huruf, angka, dan underscore.");
  if (n.length < 3) gagal(400, "Nama lengkap minimal 3 karakter.");
  if (n.length > 100) gagal(400, "Nama lengkap maksimal 100 karakter.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)) gagal(400, "Format email tidak valid.");
  if (db.admin.some((a) => a.username === u && a.id !== admin.id)) gagal(400, "Username sudah digunakan admin lain.");
  if (db.admin.some((a) => a.email.toLowerCase() === e && a.id !== admin.id))
    gagal(400, "Email sudah digunakan admin lain.");
  Object.assign(admin, { username: u, nama_lengkap: n, email: e });
  simpanDb();
  return { success: true, message: "Profil admin berhasil diperbarui.", data: tanpaPassword(admin) };
};

const gantiPassword = async (db, req) => {
  const admin = adminDariToken(db, req.headers);
  const { password_lama, password_baru } = req.body;
  if (!password_lama || !password_baru) gagal(400, "Password lama dan password baru wajib diisi.");
  if (password_baru.length < 6) gagal(400, "Password baru minimal 6 karakter.");
  if (password_baru.length > 100) gagal(400, "Password baru terlalu panjang.");
  if (password_lama === password_baru) gagal(400, "Password baru tidak boleh sama dengan password lama.");
  if (admin.password !== (await hashPassword(password_lama))) gagal(400, "Password lama tidak sesuai.");
  admin.password = await hashPassword(password_baru);
  simpanDb();
  return { success: true, message: "Password admin berhasil diperbarui." };
};

// ---------- pengaturan struk & printer ----------

const ambilPengaturanStruk = (db) => ({ success: true, data: rapikanStruk(db.pengaturan_struk) });

const ubahPengaturanStruk = (db, req) => {
  const body = req.body || {};
  const kesalahan = validasiStruk(body);
  const pertama = Object.values(kesalahan)[0];
  if (pertama) gagal(400, pertama);
  db.pengaturan_struk = rapikanStruk(body);
  simpanDb();
  return { success: true, message: "Pengaturan struk disimpan.", data: db.pengaturan_struk };
};

const resetDemo = async () => {
  await resetDb();
  return { success: true, message: "Data demo dikembalikan ke kondisi awal." };
};

// ---------- tabel rute ----------

const butuhLogin = (fn) => (db, req) => {
  adminDariToken(db, req.headers);
  return fn(db, req);
};

const RUTE = [
  ["POST", "/auth/login", login],
  ["GET", "/auth/me", me],
  ["POST", "/auth/forgot-password", lupaPassword],
  ["POST", "/auth/reset-password", resetPassword],

  ["GET", "/produk", butuhLogin(daftarProduk)],
  ["GET", "/produk/low-stok", butuhLogin(stokRendah)],
  ["GET", "/produk/kategori", butuhLogin(daftarKategori)],
  ["GET", "/produk/saran-restok", butuhLogin(saranRestok)],
  ["GET", "/produk/:id/riwayat-stok", butuhLogin(riwayatStokProduk)],
  ["GET", "/produk/:id", butuhLogin(produkById)],
  ["POST", "/produk", tambahProduk],
  ["PUT", "/produk/:id", ubahProduk],
  ["DELETE", "/produk/:id", butuhLogin(hapusProduk)],

  ["GET", "/transaksi", butuhLogin(daftarTransaksi)],
  ["GET", "/transaksi/:id", butuhLogin(transaksiById)],
  ["POST", "/transaksi", buatTransaksi],
  ["PUT", "/transaksi/:id/bukti-transfer", uploadBukti],
  ["PUT", "/transaksi/:id/status-pembayaran", ubahStatusBayar],

  ["GET", "/pemasok", butuhLogin(daftarPemasok)],
  ["POST", "/pemasok", tambahPemasok],
  ["GET", "/pembelian", butuhLogin(daftarPembelian)],
  ["POST", "/pembelian", buatPembelian],

  ["GET", "/laporan/summary", butuhLogin(laporan(ringkasanLaporan))],
  ["GET", "/laporan/transaksi/riwayat", butuhLogin(laporan(riwayatTransaksi))],
  ["GET", "/laporan/transaksi/produk", butuhLogin(laporan(penjualanProduk))],
  ["GET", "/laporan/transaksi/kategori", butuhLogin(laporan(penjualanKategori))],
  [
    "GET",
    "/laporan/transaksi/belum-bayar",
    butuhLogin(
      laporan((db, req) => riwayatTransaksi(db, { ...req, query: { ...req.query, status_pembayaran: "belum_bayar" } })),
    ),
  ],
  ["GET", "/laporan/produk-stok/saat-ini", butuhLogin(laporan(stokSaatIni))],
  [
    "GET",
    "/laporan/produk-stok/barang-masuk",
    butuhLogin(laporan((db, req) => mutasiStok(db, { ...req, query: { ...req.query, jenis: "masuk" } }))),
  ],
  [
    "GET",
    "/laporan/produk-stok/barang-keluar",
    butuhLogin(laporan((db, req) => mutasiStok(db, { ...req, query: { ...req.query, jenis: "keluar" } }))),
  ],
  ["GET", "/laporan/produk-stok/mutasi", butuhLogin(laporan(mutasiStok))],
  ["GET", "/laporan/keuangan/keuntungan", butuhLogin(laporan(keuntungan))],
  ["GET", "/laporan/keuangan/rekap-bulanan", butuhLogin(laporan(rekapBulanan))],

  ["GET", "/dashboard", butuhLogin(dasbor)],
  ["GET", "/notifikasi", butuhLogin(notifikasi)],

  ["GET", "/profile/me", profil],
  ["PUT", "/profile/me", ubahProfil],
  ["PUT", "/profile/password", gantiPassword],

  ["GET", "/pengaturan/struk", butuhLogin(ambilPengaturanStruk)],
  ["PUT", "/pengaturan/struk", butuhLogin(ubahPengaturanStruk)],

  ["POST", "/demo/reset", resetDemo],
].map(([method, pola, handler]) => {
  const nama = [];
  const regex = new RegExp("^" + pola.replace(/:(\w+)/g, (_, n) => (nama.push(n), "([^/]+)")) + "/?$");
  return { method, regex, nama, handler };
});

export const tanganiPermintaan = async ({ method, path, query, body, formData, headers }) => {
  const db = await muatDb();
  for (const r of RUTE) {
    if (r.method !== method) continue;
    const m = r.regex.exec(path);
    if (!m) continue;
    const params = Object.fromEntries(r.nama.map((n, i) => [n, decodeURIComponent(m[i + 1])]));
    try {
      const hasil = await r.handler(db, { params, query: query || {}, body: body || {}, formData, headers });
      if (hasil && hasil.status && hasil.body) return hasil;
      return { status: 200, body: hasil };
    } catch (err) {
      if (err instanceof HttpError) return { status: err.status, body: { success: false, message: err.message } };
      console.error(err);
      return { status: 500, body: { success: false, message: err.message || "Terjadi kesalahan" } };
    }
  }
  return { status: 404, body: { success: false, message: "Route tidak ditemukan." } };
};
