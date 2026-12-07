import { Link } from "react-router-dom";
import { FiArrowRight } from "react-icons/fi";
import ResponsiveWrapper from "../../components/UI/ResponsiveWrapper";
import { IconTile } from "../../components/UI/AppIcon";

const laporanCards = [
  {
    title: "Laporan Transaksi",
    desc: "Riwayat transaksi, penjualan per produk, kategori, dan belum bayar.",
    path: "/laporan/transaksi",
    glyph: "struk",
    hue: "teal",
  },
  {
    title: "Laporan Produk & Stok",
    desc: "Stok saat ini, barang masuk, barang keluar, dan mutasi stok.",
    path: "/laporan/produk-stok",
    glyph: "kotak",
    hue: "amber",
  },
  {
    title: "Laporan Keuangan & Rekap",
    desc: "Keuntungan, pendapatan, modal, dan rekap bulanan.",
    path: "/laporan/keuangan",
    glyph: "dompet",
    hue: "emerald",
  },
];

const SistemLaporan = () => {
  return (
    <div className="min-h-screen">
      <ResponsiveWrapper>
        <div className="mb-8">
          <h1 className="text-2xl sm:text-3xl font-black text-gray-900 dark:text-white">Pusat Laporan</h1>
          <p className="text-gray-500 dark:text-slate-500 mt-1 text-sm">
            Pilih kategori laporan yang ingin Anda lihat dan export.
          </p>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          {laporanCards.map((item) => {
            return (
              <Link
                key={item.path}
                to={item.path}
                className="group bg-white dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800 rounded-3xl p-6 shadow-[0_1px_2px_rgba(15,34,56,0.04),0_12px_32px_-20px_rgba(15,34,56,0.22)] hover:border-brand-200 hover:-translate-y-1 transition-all duration-300"
              >
                <IconTile name={item.glyph} hue={item.hue} size={56} className="mb-5" />

                <h2 className="text-xl font-black text-gray-900 dark:text-white">{item.title}</h2>

                <p className="text-sm text-gray-500 dark:text-slate-500 mt-2 leading-relaxed">{item.desc}</p>

                <p className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-600 mt-5">
                  Buka laporan
                  <FiArrowRight className="transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </p>
              </Link>
            );
          })}
        </div>
      </ResponsiveWrapper>
    </div>
  );
};

export default SistemLaporan;
