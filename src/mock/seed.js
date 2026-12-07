// Data contoh Lapak Britney.
// Dibuat ulang setiap kali data demo direset, dengan tanggal yang mengikuti
// hari ini, supaya dasbor selalu punya penjualan "hari ini" dan "minggu ini".
// Angka acaknya memakai seed tetap, jadi hasilnya sama di setiap browser.

import { STRUK_BAWAAN } from "../utils/pengaturanStruk";

const KATEGORI = [
  { id: 1, nama: "Aksesoris HP" },
  { id: 2, nama: "Audio" },
  { id: 3, nama: "Charger & Kabel" },
  { id: 4, nama: "Komputer" },
  { id: 5, nama: "Penyimpanan" },
  { id: 6, nama: "Perangkat Rumah" },
];

// [nama, id_kategori, harga_beli, harga_jual, stok_minimum, satuan, deskripsi, laku (bobot)]
const PRODUK = [
  ["Casing HP Silikon Bening", 1, 8000, 20000, 10, "pcs", "Casing lentur, tersedia untuk banyak tipe HP.", 9],
  ["Tempered Glass 9H", 1, 5000, 15000, 15, "pcs", "Pelindung layar anti gores.", 10],
  ["Tripod HP Mini 3-in-1", 1, 35000, 65000, 5, "pcs", "Tripod lipat dengan tongsis dan remote.", 3],
  ["Ring Light 26 cm", 1, 60000, 110000, 3, "pcs", "Lampu cincin untuk foto dan siaran langsung.", 2],
  ["Earphone Kabel Jack 3.5 mm", 2, 15000, 35000, 10, "pcs", "Earphone dengan mikrofon.", 6],
  ["Earbuds TWS Bluetooth 5.3", 2, 95000, 175000, 5, "pcs", "Earbuds nirkabel dengan casing pengisi daya.", 4],
  ["Speaker Bluetooth Portabel", 2, 120000, 210000, 4, "pcs", "Speaker kecil tahan percikan air.", 2],
  ["Headphone Gaming RGB", 2, 140000, 245000, 3, "pcs", "Headphone dengan lampu RGB dan mikrofon.", 1],
  ["Charger Fast Charging 20W", 3, 45000, 85000, 8, "pcs", "Kepala charger USB-C 20 watt.", 6],
  ["Kabel Data USB-C 1 m", 3, 12000, 30000, 15, "pcs", "Kabel data dan pengisian daya.", 9],
  ["Kabel Lightning 1 m", 3, 15000, 35000, 10, "pcs", "Kabel data untuk perangkat berport Lightning.", 4],
  ["Powerbank 10.000 mAh", 3, 110000, 185000, 5, "pcs", "Powerbank dua port dengan indikator daya.", 3],
  ["Mouse Wireless 2.4 GHz", 4, 40000, 75000, 6, "pcs", "Mouse nirkabel dengan receiver USB.", 4],
  ["Keyboard USB Standar", 4, 55000, 95000, 4, "pcs", "Keyboard kabel ukuran penuh.", 2],
  ["Mousepad Gaming XL", 4, 30000, 60000, 5, "pcs", "Alas mouse besar 80 x 30 cm.", 2],
  ["Webcam HD 1080p", 4, 150000, 260000, 2, "pcs", "Kamera web untuk rapat dan kelas daring.", 1],
  ["Flashdisk 32 GB", 5, 45000, 75000, 8, "pcs", "Flashdisk USB 3.0.", 4],
  ["Flashdisk 64 GB", 5, 65000, 105000, 6, "pcs", "Flashdisk USB 3.0.", 3],
  ["Kartu microSD 64 GB", 5, 70000, 120000, 6, "pcs", "Kartu memori untuk HP dan kamera.", 3],
  ["SSD SATA 256 GB", 5, 280000, 420000, 2, "pcs", "SSD 2.5 inci untuk laptop dan PC.", 1],
  ["Stop Kontak 4 Lubang + USB", 6, 55000, 95000, 5, "pcs", "Terminal listrik dengan dua port USB.", 3],
  ["Lampu LED 12 Watt", 6, 15000, 30000, 12, "pcs", "Lampu hemat energi cahaya putih.", 7],
  ["Smart Plug Wi-Fi", 6, 75000, 135000, 3, "pcs", "Colokan pintar yang bisa diatur dari HP.", 1],
  ["Baterai AA isi 4", 6, 12000, 25000, 10, "pak", "Baterai alkaline isi empat.", 6],
];

const PEMASOK = [
  { id: 1, nama: "CV Sumber Elektrik", kontak: "0812-0000-1101", alamat: "Jl. Sam Ratulangi, Manado" },
  { id: 2, nama: "UD Cahaya Aksesoris", kontak: "0812-0000-1102", alamat: "Jl. Piere Tendean, Manado" },
  { id: 3, nama: "PT Mitra Gawai Nusantara", kontak: "0812-0000-1103", alamat: "Jakarta Barat" },
];

const NAMA_PELANGGAN = [
  "Andre",
  "Bella",
  "Chandra",
  "Dewi",
  "Evan",
  "Fransiska",
  "Gilang",
  "Hana",
  "Indra",
  "Jessica",
  "Kevin",
  "Lusi",
  "Michael",
  "Nadia",
  "Oktavianus",
  "Putri",
  "Rafael",
  "Sinta",
  "Tommy",
  "Valen",
  "Wulan",
  "Yohanes",
];

const HARI_DATA = 75;

const mulberry32 = (seed) => () => {
  seed |= 0;
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const buktiTransferSvg = (noTrx, bank, total) => {
  const rupiah = "Rp " + total.toLocaleString("id-ID");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="360" height="520" viewBox="0 0 360 520"><rect width="360" height="520" fill="#f8fafc"/><rect x="20" y="20" width="320" height="480" rx="18" fill="#fff" stroke="#e2e8f0"/><circle cx="180" cy="92" r="30" fill="#dcfce7"/><path d="M166 92l10 10 20-22" stroke="#16a34a" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/><text x="180" y="160" font-family="Arial" font-size="18" font-weight="700" text-anchor="middle" fill="#0f172a">Transfer Berhasil</text><text x="180" y="186" font-family="Arial" font-size="12" text-anchor="middle" fill="#64748b">Contoh bukti (data demo)</text><text x="180" y="236" font-family="Arial" font-size="26" font-weight="700" text-anchor="middle" fill="#0f172a">${rupiah}</text><g font-family="Arial" font-size="13" fill="#475569"><text x="44" y="300">Bank</text><text x="316" y="300" text-anchor="end" fill="#0f172a">${bank}</text><text x="44" y="336">Tujuan</text><text x="316" y="336" text-anchor="end" fill="#0f172a">Lapak Britney</text><text x="44" y="372">Berita</text><text x="316" y="372" text-anchor="end" fill="#0f172a">${noTrx}</text></g><line x1="44" y1="410" x2="316" y2="410" stroke="#e2e8f0" stroke-dasharray="4 4"/><text x="180" y="450" font-family="Arial" font-size="11" text-anchor="middle" fill="#94a3b8">Gambar ini dibuat otomatis untuk demo.</text></svg>`;
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
};

// Hash kata sandi akun demo (format sama dengan hashPassword di db.js).
const HASH_SANDI_DEMO = {
  sha256: "9f36d3f14ab0ab7a41aa2dcdea8a7818a7331375371cfec46d9b20c5eecba505",
  djb2: "djb2-43a06a31",
};

const noTrxDari = (id) => "TRX-" + String(id).padStart(3, "0");

const BANK = {
  transfer_bca: "BCA",
  transfer_bri: "BRI",
  transfer_bni: "BNI",
};

export const buatDataContoh = async () => {
  const rand = mulberry32(20261209);
  const pick = (arr) => arr[Math.floor(rand() * arr.length)];
  const between = (a, b) => a + Math.floor(rand() * (b - a + 1));

  const now = new Date();
  const hariKe = (offset, jam = 9, menit = 0) => {
    const d = new Date(now);
    d.setDate(d.getDate() - offset);
    d.setHours(jam, menit, between(0, 59), 0);
    return d;
  };

  const awal = hariKe(HARI_DATA, 8, 0).toISOString();

  const admin = [
    {
      id: 1,
      username: "admin",
      // Hanya hash yang disimpan; kata sandi akun demo dikirim ke juri lewat formulir resmi, tidak ditulis di repo.
      password: globalThis.crypto?.subtle ? HASH_SANDI_DEMO.sha256 : HASH_SANDI_DEMO.djb2,
      nama_lengkap: "Britney Admin",
      email: "admin@lapakbritney.test",
      role: "admin",
      is_active: true,
      created_at: awal,
      last_login: null,
    },
  ];

  const produk = PRODUK.map(([nama, id_kategori, harga_beli, harga, stok_minimum, satuan, deskripsi], i) => ({
    id: i + 1,
    nama,
    id_kategori,
    stok: 0,
    stok_minimum,
    harga,
    harga_beli,
    deskripsi,
    satuan,
    is_active: true,
    created_at: awal,
    updated_at: awal,
  }));
  const bobot = PRODUK.map((p) => p[7]);
  const totalBobot = bobot.reduce((a, b) => a + b, 0);
  const pilihProduk = () => {
    let r = rand() * totalBobot;
    for (let i = 0; i < bobot.length; i++) {
      r -= bobot[i];
      if (r <= 0) return produk[i];
    }
    return produk[produk.length - 1];
  };

  const log_stok = [];
  const pembelian = [];
  const transaksi = [];
  const detail_transaksi = [];
  const pelanggan = [];
  let idLog = 1;
  let idDetail = 1;

  const catatLog = (p, jenis, jumlah, tanggal, keterangan) => {
    const sebelum = p.stok;
    p.stok = jenis === "keluar" ? sebelum - jumlah : sebelum + jumlah;
    p.updated_at = tanggal;
    log_stok.push({
      id: idLog++,
      id_produk: p.id,
      id_admin: 1,
      jenis,
      jumlah,
      stok_sebelum: sebelum,
      stok_sesudah: p.stok,
      keterangan,
      created_at: tanggal,
    });
  };

  // Stok awal saat toko mulai memakai sistem.
  produk.forEach((p, i) => {
    const awalStok = p.stok_minimum * between(3, 5) + bobot[i] * 2;
    catatLog(p, "masuk", awalStok, awal, "Stok awal produk baru");
  });

  // Produk ini sengaja tidak direstok di hari-hari terakhir, supaya
  // dasbor dan notifikasi punya contoh stok menipis dan habis.
  const tanpaRestokAkhir = new Set([2, 6, 10, 19]);
  // Produk yang ikut pesanan borongan dua hari lalu.
  const BORONGAN = [1, 11, 3];
  const idBorongan = new Set(BORONGAN);

  const simpanTransaksi = ({
    id,
    tanggal,
    total,
    items,
    metode,
    status,
    saluran,
    bukti,
    idPelanggan,
    catatan = null,
  }) => {
    transaksi.push({
      id,
      id_admin: 1,
      id_pelanggan: idPelanggan,
      tanggal,
      total_bayar: total,
      metode_pembayaran: metode,
      status_pembayaran: status,
      saluran,
      gambar_bukti_bayar: bukti,
      catatan,
      created_at: tanggal,
      updated_at: tanggal,
    });
    items.forEach(({ p, jumlah }) => {
      detail_transaksi.push({
        id: idDetail++,
        id_transaksi: id,
        id_produk: p.id,
        nama_produk: p.nama,
        jumlah,
        harga_satuan: p.harga,
        subtotal: jumlah * p.harga,
      });
      catatLog(p, "keluar", jumlah, tanggal, `Stok keluar dari transaksi #${id}`);
    });
  };
  const restokTertunda = new Map();

  const buatPembelian = (offset, daftar) => {
    const tanggal = hariKe(offset, 8, between(5, 50)).toISOString();
    const items = daftar.map(({ p, jumlah }) => ({
      id_produk: p.id,
      nama_produk: p.nama,
      jumlah,
      harga_beli: p.harga_beli,
      subtotal: jumlah * p.harga_beli,
    }));
    const id = pembelian.length + 1;
    const noPembelian = "PB-" + String(id).padStart(3, "0");
    pembelian.push({
      id,
      tanggal,
      id_pemasok: pick(PEMASOK).id,
      id_admin: 1,
      no_faktur: "INV/" + String(between(1000, 9999)),
      total: items.reduce((a, b) => a + b.subtotal, 0),
      catatan: null,
      items,
    });
    items.forEach((it) => {
      const p = produk.find((x) => x.id === it.id_produk);
      catatLog(p, "masuk", it.jumlah, tanggal, `Pembelian ${noPembelian}`);
    });
  };

  for (let offset = HARI_DATA - 1; offset >= 0; offset--) {
    // Barang pesanan kemarin datang pagi ini.
    const datang = [...restokTertunda.entries()].filter(([, hari]) => hari === offset);
    if (datang.length) {
      buatPembelian(
        offset,
        datang.map(([id]) => {
          const p = produk.find((x) => x.id === id);
          restokTertunda.delete(id);
          return { p, jumlah: p.stok_minimum * between(3, 4) + bobot[id - 1] * 2 };
        }),
      );
    }

    const tgl = hariKe(offset);
    const akhirPekan = tgl.getDay() === 0 || tgl.getDay() === 6;
    const jumlahTrx = offset === 0 ? 4 : between(akhirPekan ? 4 : 2, akhirPekan ? 8 : 6);
    const jamTrx = Array.from({ length: jumlahTrx }, () =>
      between(9, offset === 0 ? Math.max(9, Math.min(now.getHours(), 20)) : 20),
    ).sort((a, b) => a - b);

    for (let k = 0; k < jumlahTrx; k++) {
      const items = [];
      const nItem = rand() < 0.6 ? 1 : rand() < 0.75 ? 2 : 3;
      for (let j = 0; j < nItem; j++) {
        const p = pilihProduk();
        if (items.some((it) => it.p.id === p.id)) continue;
        const jumlah = p.harga < 50000 && rand() < 0.4 ? between(2, 3) : 1;
        if (p.stok < jumlah) continue;
        items.push({ p, jumlah });
      }
      if (!items.length) continue;

      const r = rand();
      const metode = r < 0.55 ? "tunai" : r < 0.75 ? "transfer_bca" : r < 0.9 ? "transfer_bri" : "transfer_bni";
      const saluran = metode !== "tunai" && rand() < 0.55 ? "whatsapp" : "langsung";

      let idPelanggan = null;
      if (saluran === "whatsapp" || rand() < 0.45) {
        const idx = Math.floor(rand() * NAMA_PELANGGAN.length);
        const noWa = saluran === "whatsapp" ? "0812-0000-" + String(2000 + idx) : null;
        let pl = noWa ? pelanggan.find((x) => x.no_whatsapp === noWa) : null;
        if (!pl) {
          pl = { id: pelanggan.length + 1, nama: NAMA_PELANGGAN[idx], no_whatsapp: noWa };
          pelanggan.push(pl);
        }
        idPelanggan = pl.id;
      }

      const id = transaksi.length + 1;
      const noTrx = "TRX-" + String(id).padStart(3, "0");
      const tanggal = hariKe(offset, jamTrx[k], between(0, 59)).toISOString();
      const total = items.reduce((a, it) => a + it.jumlah * it.p.harga, 0);

      let status = "lunas";
      let bukti = null;
      if (metode !== "tunai") {
        if (offset <= 1) {
          status = rand() < 0.6 ? "belum_bayar" : "lunas";
        }
        if (status === "lunas" || rand() < 0.5) {
          bukti = rand() < 0.85 ? buktiTransferSvg(noTrx, BANK[metode], total) : null;
        }
      }

      simpanTransaksi({ id, tanggal, total, items, metode, status, saluran, bukti, idPelanggan });
    }

    // Pesanan borongan lewat WhatsApp dua hari lalu membuat beberapa produk
    // turun di bawah stok minimum. Hasilnya sama setiap hari, tidak bergantung
    // pada jumlah transaksi acak.
    if (offset === 2) {
      // Setiap produk borongan dibeli sampai sisanya kira-kira separuh stok minimum.
      const items = BORONGAN.map((idProduk) => produk.find((x) => x.id === idProduk))
        .map((p) => ({ p, jumlah: p.stok - Math.ceil(p.stok_minimum * 0.6) }))
        .filter((it) => it.jumlah > 0);
      if (items.length) {
        const pl = { id: pelanggan.length + 1, nama: "Bu Sari (Konter HP)", no_whatsapp: "0812-0000-2999" };
        pelanggan.push(pl);
        const id = transaksi.length + 1;
        const total = items.reduce((a, it) => a + it.jumlah * it.p.harga, 0);
        simpanTransaksi({
          id,
          tanggal: hariKe(2, 19, 40).toISOString(),
          total,
          items,
          metode: "transfer_bri",
          status: "lunas",
          saluran: "whatsapp",
          bukti: buktiTransferSvg("TRX-" + String(id).padStart(3, "0"), BANK.transfer_bri, total),
          idPelanggan: pl.id,
          catatan: "Pesanan borongan untuk dijual lagi di konter",
        });
      }
    }

    // Toko memesan barang yang sudah di bawah minimum; datang besok.
    produk.forEach((p) => {
      if (p.stok > p.stok_minimum || restokTertunda.has(p.id)) return;
      if (offset <= 12 && tanpaRestokAkhir.has(p.id)) return;
      if (offset <= 2 && idBorongan.has(p.id)) return;
      if (offset <= 1) return;
      restokTertunda.set(p.id, offset - 1);
    });
  }

  // Dua transfer terakhir belum dicek admin (satu sudah kirim bukti, satu belum),
  // supaya alur verifikasi pembayaran selalu bisa dicoba saat demo.
  const transferTerakhir = transaksi.filter((t) => t.metode_pembayaran !== "tunai" && !t.catatan).slice(-2);
  transferTerakhir.forEach((t, i) => {
    t.status_pembayaran = "belum_bayar";
    t.gambar_bukti_bayar =
      i === 0
        ? null
        : t.gambar_bukti_bayar || buktiTransferSvg(noTrxDari(t.id), BANK[t.metode_pembayaran], t.total_bayar);
  });

  // Satu produk dibuat habis untuk contoh notifikasi "stok habis".
  const habis = produk.find((p) => p.id === 19);
  if (habis && habis.stok > 0) {
    catatLog(
      habis,
      "keluar",
      habis.stok,
      hariKe(2, 17, 10).toISOString(),
      "Koreksi stok: barang rusak dikembalikan ke pemasok",
    );
  }

  return {
    versi: 1,
    dibuat_pada: now.toISOString(),
    admin,
    kategori: KATEGORI.map((k) => ({ ...k, created_at: awal })),
    produk,
    pemasok: PEMASOK.map((p) => ({ ...p, created_at: awal })),
    pembelian,
    pelanggan,
    transaksi,
    detail_transaksi,
    log_stok,
    pengaturan_struk: { ...STRUK_BAWAAN },
    reset_token: null,
  };
};
