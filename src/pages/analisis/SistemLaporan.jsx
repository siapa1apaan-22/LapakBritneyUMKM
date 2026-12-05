import { Link } from "react-router-dom";
import { FaReceipt, FaBoxes, FaMoneyBillWave } from "react-icons/fa";
import ResponsiveWrapper from "../../components/UI/ResponsiveWrapper";

const laporanCards = [
  {
    title: "Laporan Transaksi",
    desc: "Riwayat transaksi, penjualan per produk, kategori, dan belum bayar.",
    path: "/laporan/transaksi",
    icon: FaReceipt,
  },
  {
    title: "Laporan Produk & Stok",
    desc: "Stok saat ini, barang masuk, barang keluar, dan mutasi stok.",
    path: "/laporan/produk-stok",
    icon: FaBoxes,
  },
  {
    title: "Laporan Keuangan & Rekap",
    desc: "Keuntungan, pendapatan, modal, dan rekap bulanan.",
    path: "/laporan/keuangan",
    icon: FaMoneyBillWave,
  },
];

const SistemLaporan = () => {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-950 transition-colors duration-300">
      <ResponsiveWrapper>
        <div className="mb-8">
          <h1 className="text-2xl sm:text-3xl font-black text-gray-900 dark:text-white">Pusat Laporan</h1>
          <p className="text-gray-500 dark:text-slate-500 mt-1 text-sm">
            Pilih kategori laporan yang ingin Anda lihat dan export.
          </p>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          {laporanCards.map((item) => {
            const Icon = item.icon;

            return (
              <Link
                key={item.path}
                to={item.path}
                className="group bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 rounded-3xl p-6 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300"
              >
                <div className="w-14 h-14 rounded-3xl bg-brand-50 dark:bg-brand-500/10 text-brand-500 dark:text-brand-400 flex items-center justify-center mb-5">
                  <Icon size={24} />
                </div>

                <h2 className="text-xl font-black text-gray-900 dark:text-white">{item.title}</h2>

                <p className="text-sm text-gray-500 dark:text-slate-500 mt-2 leading-relaxed">{item.desc}</p>

                <p className="text-sm font-bold text-brand-500 mt-5">Buka Laporan</p>
              </Link>
            );
          })}
        </div>
      </ResponsiveWrapper>
    </div>
  );
};

export default SistemLaporan;
