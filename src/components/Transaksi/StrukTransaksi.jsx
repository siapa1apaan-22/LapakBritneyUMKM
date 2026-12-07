import { useEffect } from "react";
import { Link } from "react-router-dom";
import { FiClock, FiPrinter, FiPlus, FiSettings } from "react-icons/fi";
import { FaWhatsapp } from "react-icons/fa";
import Dialog from "../UI/Dialog";
import StrukKertas from "../Struk/StrukKertas";
import AreaCetak from "../Struk/AreaCetak";
import { formatRupiah } from "./formatRupiah";
import { cetakStruk, namaKasir } from "../../utils/pengaturanStruk";
import { nomorWa, teksStruk } from "../../utils/teksStruk";
import { usePengaturanStruk } from "../../hooks/usePengaturanStruk";

// Ilustrasi perayaan: centang besar dengan konfeti. Digambar sendiri.
const Perayaan = () => (
  <svg
    viewBox="0 0 160 120"
    width="160"
    height="120"
    aria-hidden="true"
    focusable="false"
    className="mx-auto animate-[pop-in_480ms_cubic-bezier(.2,.9,.3,1.25)]"
  >
    <circle cx="80" cy="62" r="40" fill="#10b981" opacity=".12" />
    <circle cx="80" cy="62" r="31" fill="#10b981" />
    <circle cx="80" cy="62" r="23" fill="#047857" opacity=".22" />
    <path d="m66.5 62.5 9 9 19-19.5" fill="none" stroke="#fff" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="28" cy="48" r="5" fill="#f43f5e" />
    <circle cx="131" cy="36" r="5" fill="#0ea5e9" />
    <circle cx="138" cy="84" r="5.5" fill="#8b5cf6" />
    <circle cx="40" cy="96" r="4" fill="#0ea5e9" />
    <circle cx="101" cy="12" r="5" fill="#f59e0b" />
    <circle cx="58" cy="16" r="3.5" fill="#10b981" />
    <path d="M18 72q4-7 8 0t8 0" fill="none" stroke="#8b5cf6" strokeWidth="3" strokeLinecap="round" />
    <path d="M114 106q4-7 8 0t8 0" fill="none" stroke="#f59e0b" strokeWidth="3" strokeLinecap="round" />
    <path d="M117 18a9 9 0 0 1 10 7" fill="none" stroke="#f59e0b" strokeWidth="3" strokeLinecap="round" />
    <path d="m34 24 6 6" stroke="#f43f5e" strokeWidth="3" strokeLinecap="round" />
    <path d="M62 108a8 8 0 0 0 9-5" fill="none" stroke="#f43f5e" strokeWidth="3" strokeLinecap="round" />
  </svg>
);

const StrukTransaksi = ({ transaksi, onClose }) => {
  const pengaturan = usePengaturanStruk();
  const otomatis = pengaturan.cetak_otomatis;
  const idTrx = transaksi?.id;

  // Cetak otomatis begitu transaksi selesai, kalau diaktifkan di halaman Struk & Printer.
  useEffect(() => {
    if (!idTrx || !otomatis) return undefined;
    const t = setTimeout(() => cetakStruk(pengaturan.ukuran_kertas), 450);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idTrx, otomatis]);

  if (!transaksi) return null;
  const lunas = transaksi.status_pembayaran === "lunas";
  const wa = nomorWa(transaksi.no_whatsapp);
  const waUrl = `https://wa.me/${wa}?text=${encodeURIComponent(teksStruk(transaksi, pengaturan))}`;
  const kasir = transaksi.nama_admin || namaKasir();

  return (
    <Dialog open={Boolean(transaksi)} onClose={onClose} variant="sheet" labelledBy="judul-struk">
      <div className="overflow-y-auto">
        <div className="px-6 pt-5 text-center">
          <Perayaan />
          <p id="judul-struk" className="mt-1 text-[20px] font-extrabold text-gray-900 dark:text-white">
            {lunas ? "Transaksi selesai!" : "Transaksi tersimpan"}
          </p>
          <p
            className={`tabular mt-0.5 text-[22px] font-extrabold ${lunas ? "text-emerald-700" : "text-amber-700"}`}
          >
            {lunas ? "+ " : ""}
            {formatRupiah(transaksi.total_bayar)}
          </p>
          <p className="mt-1 inline-flex items-center gap-1.5 text-[13px] text-gray-500">
            {!lunas && <FiClock aria-hidden="true" />}
            Stok sudah dikurangi otomatis. {lunas ? "Pembayaran lunas." : "Menunggu bukti transfer."}
          </p>
        </div>

        {/* Pratinjau struk, sama persis dengan yang tercetak */}
        <div className="mx-5 mt-5 mb-4 rounded-2xl bg-slate-100 dark:bg-slate-800 px-3 pt-3 pb-5">
          <div className="mb-3 flex items-center justify-between gap-2 px-1 text-[12px]">
            <span className="font-semibold text-slate-600 dark:text-slate-300">
              Kertas {pengaturan.ukuran_kertas} mm
              {pengaturan.jumlah_salinan > 1 ? ` · ${pengaturan.jumlah_salinan} salinan` : ""}
            </span>
            <Link
              to="/pengaturan-struk"
              className="inline-flex items-center gap-1 font-bold text-brand-700 dark:text-brand-300 hover:underline"
            >
              <FiSettings aria-hidden="true" /> Atur struk
            </Link>
          </div>
          <div className="flex justify-center">
            <StrukKertas
              transaksi={transaksi}
              pengaturan={pengaturan}
              kasir={kasir}
              className="rounded-sm shadow-[0_1px_2px_rgba(15,23,42,0.08),0_12px_28px_-14px_rgba(15,23,42,0.35)]"
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 px-5 pb-5">
        <button
          type="button"
          onClick={() => cetakStruk(pengaturan.ukuran_kertas)}
          className="h-11 rounded-xl border border-gray-300 bg-white dark:bg-slate-800 text-sm font-bold text-gray-800 dark:text-slate-100 hover:bg-gray-50 inline-flex items-center justify-center gap-2"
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
          className="col-span-2 h-12 rounded-xl bg-linear-to-b from-brand-500 to-brand-600 hover:from-brand-600 hover:to-brand-700 shadow-[0_10px_22px_-10px_rgba(2,119,182,0.85)] text-white font-extrabold inline-flex items-center justify-center gap-2"
        >
          <FiPlus aria-hidden="true" /> Transaksi baru
        </button>
      </div>

      <AreaCetak transaksi={transaksi} pengaturan={pengaturan} kasir={kasir} />
    </Dialog>
  );
};

export default StrukTransaksi;
