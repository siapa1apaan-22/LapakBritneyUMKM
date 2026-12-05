import { FiCheckCircle, FiPrinter, FiPlus } from "react-icons/fi";
import { FaWhatsapp } from "react-icons/fa";
import Dialog from "../UI/Dialog";
import { formatRupiah } from "./formatRupiah";
import { formatMetode, formatNoTransaksi } from "../../utils/transaksiFormat";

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

export const teksStruk = (trx) => {
  const baris = [
    "*LAPAK BRITNEY*",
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
    baris.push(`Tunai: ${formatRupiah(trx.uang_diterima)}`, `Kembali: ${formatRupiah(trx.kembalian)}`);
  }
  if (trx.status_pembayaran !== "lunas") {
    baris.push("", "Mohon kirim bukti transfer ke nomor ini. Terima kasih!");
  } else {
    baris.push("", "Terima kasih sudah berbelanja!");
  }
  return baris.join("\n");
};

const StrukTransaksi = ({ transaksi, onClose }) => {
  if (!transaksi) return null;
  const lunas = transaksi.status_pembayaran === "lunas";
  const wa = nomorWa(transaksi.no_whatsapp);
  const waUrl = `https://wa.me/${wa}?text=${encodeURIComponent(teksStruk(transaksi))}`;

  return (
    <Dialog open={Boolean(transaksi)} onClose={onClose} variant="sheet" labelledBy="judul-struk">
      <div className="overflow-y-auto">
        <div className="no-print px-6 pt-6 text-center">
          <div className="mx-auto w-12 h-12 rounded-full bg-emerald-50 text-emerald-700 flex items-center justify-center">
            <FiCheckCircle size={26} aria-hidden="true" />
          </div>
          <p id="judul-struk" className="mt-3 text-lg font-extrabold text-gray-900 dark:text-white">
            Transaksi tersimpan
          </p>
          <p className="text-[13px] text-gray-500">
            Stok sudah dikurangi otomatis. {lunas ? "Pembayaran lunas." : "Menunggu bukti transfer."}
          </p>
        </div>

        {/* Struk: area ini yang tercetak */}
        <div className="print-area mx-5 my-5 rounded-xl border border-dashed border-gray-300 bg-white text-gray-900 px-5 py-4 font-mono text-[13px]">
          <div className="text-center">
            <p className="font-extrabold tracking-[0.2em]">LAPAK BRITNEY</p>
            <p className="text-[11px] text-gray-500">Toko elektronik & aksesoris</p>
          </div>
          <div className="my-3 border-t border-dashed border-gray-300" />
          <div className="flex justify-between">
            <span>{formatNoTransaksi(transaksi.id)}</span>
            <span>{formatWaktu(transaksi.tanggal)}</span>
          </div>
          {transaksi.nama_pelanggan && <p>Pelanggan: {transaksi.nama_pelanggan}</p>}
          <div className="my-3 border-t border-dashed border-gray-300" />
          <ul className="space-y-1.5">
            {transaksi.detail.map((d) => (
              <li key={d.id_produk}>
                <p>{d.nama_produk}</p>
                <p className="flex justify-between text-gray-600">
                  <span>
                    {d.jumlah} x {formatRupiah(d.harga_satuan)}
                  </span>
                  <span className="text-gray-900">{formatRupiah(d.subtotal)}</span>
                </p>
              </li>
            ))}
          </ul>
          <div className="my-3 border-t border-dashed border-gray-300" />
          <p className="flex justify-between font-extrabold text-[15px]">
            <span>TOTAL</span>
            <span>{formatRupiah(transaksi.total_bayar)}</span>
          </p>
          <p className="flex justify-between">
            <span>{formatMetode(transaksi.metode_pembayaran)}</span>
            <span>{lunas ? "LUNAS" : "BELUM BAYAR"}</span>
          </p>
          {transaksi.uang_diterima ? (
            <>
              <p className="flex justify-between">
                <span>Tunai</span>
                <span>{formatRupiah(transaksi.uang_diterima)}</span>
              </p>
              <p className="flex justify-between">
                <span>Kembali</span>
                <span>{formatRupiah(transaksi.kembalian)}</span>
              </p>
            </>
          ) : null}
          <div className="my-3 border-t border-dashed border-gray-300" />
          <p className="text-center text-[11px] text-gray-500">Terima kasih sudah berbelanja</p>
        </div>
      </div>

      <div className="no-print grid grid-cols-2 gap-2 px-5 pb-5">
        <button
          type="button"
          onClick={() => window.print()}
          className="h-11 rounded-xl border border-gray-300 text-sm font-bold text-gray-800 dark:text-slate-100 hover:bg-gray-50 inline-flex items-center justify-center gap-2"
        >
          <FiPrinter aria-hidden="true" /> Cetak struk
        </button>
        <a
          href={waUrl}
          target="_blank"
          rel="noreferrer"
          className="h-11 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-bold inline-flex items-center justify-center gap-2"
        >
          <FaWhatsapp aria-hidden="true" /> {wa ? "Kirim ke WA" : "Bagikan via WA"}
        </a>
        <button
          type="button"
          data-autofocus
          onClick={onClose}
          className="col-span-2 h-12 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-extrabold inline-flex items-center justify-center gap-2"
        >
          <FiPlus aria-hidden="true" /> Transaksi baru
        </button>
      </div>
    </Dialog>
  );
};

export default StrukTransaksi;
