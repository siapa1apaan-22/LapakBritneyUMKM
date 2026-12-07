// Teks struk untuk WhatsApp dan nomor wa.me. Dipakai layar kasir dan detail transaksi.
import { formatRupiah } from "../components/Transaksi/formatRupiah";
import { STRUK_BAWAAN } from "./pengaturanStruk";
import { formatMetode, formatNoTransaksi } from "./transaksiFormat";

const formatWaktu = (t) =>
  new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(t));

// 0812-3456-789 → 628123456789 (format wa.me)
export const nomorWa = (no) => {
  const angka = String(no || "").replace(/[^0-9]/g, "");
  if (!angka) return "";
  if (angka.startsWith("62")) return angka;
  if (angka.startsWith("0")) return "62" + angka.slice(1);
  return angka;
};

// Teks struk untuk dikirim lewat WhatsApp. Nama toko dan penutup ikut pengaturan struk.
export const teksStruk = (trx, pengaturan = STRUK_BAWAAN) => {
  const baris = [
    `*${pengaturan.nama_toko || STRUK_BAWAAN.nama_toko}*`,
    `Struk ${formatNoTransaksi(trx.id)}`,
    formatWaktu(trx.tanggal),
    "",
    ...trx.detail.map(
      (d) => `${d.nama_produk}\n  ${d.jumlah} x ${formatRupiah(d.harga_satuan)} = ${formatRupiah(d.subtotal)}`,
    ),
    "",
    `*Total: ${formatRupiah(trx.total_bayar)}*`,
    `Pembayaran: ${formatMetode(trx.metode_pembayaran)} (${trx.status_pembayaran === "lunas" ? "lunas" : "belum dibayar"})`,
  ];
  if (trx.uang_diterima) {
    baris.push(`Diterima: ${formatRupiah(trx.uang_diterima)}`, `Kembali: ${formatRupiah(trx.kembalian)}`);
  }
  if (trx.status_pembayaran !== "lunas") {
    baris.push("", "Mohon kirim bukti transfer ke nomor ini. Terima kasih!");
  } else if (pengaturan.teks_penutup) {
    baris.push("", pengaturan.teks_penutup);
  }
  return baris.join("\n");
};
