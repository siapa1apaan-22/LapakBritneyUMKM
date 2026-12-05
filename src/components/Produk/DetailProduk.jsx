import { useEffect, useState } from "react";
import { FiArrowDownLeft, FiArrowUpRight, FiEdit2, FiX } from "react-icons/fi";
import { inventarisApi } from "../../Api/inventarisApi";
import Dialog from "../UI/Dialog";
import { Skeleton, StatusBadge, btn, statusStok } from "../UI/kit";
import { formatNoTransaksi, formatRupiah, formatTanggal } from "../../utils/transaksiFormat";

// "Stok keluar dari transaksi #12" → "Penjualan TRX-012"
const keteranganRapi = (teks = "") =>
  teks.replace(/^Stok keluar dari transaksi #(\d+)$/, (_, id) => `Penjualan ${formatNoTransaksi(id)}`);

const Fakta = ({ label, children }) => (
  <div className="rounded-xl bg-gray-50 dark:bg-slate-800/60 px-3.5 py-3">
    <dt className="text-[12px] font-semibold text-gray-500 dark:text-slate-400">{label}</dt>
    <dd className="mt-0.5 text-[15px] font-extrabold text-gray-900 dark:text-white">{children}</dd>
  </div>
);

const DetailProduk = ({ open, onClose, produk, onEdit }) => {
  const [riwayat, setRiwayat] = useState(null);

  useEffect(() => {
    if (!open || !produk) return undefined;
    let batal = false;
    setRiwayat(null);
    inventarisApi
      .getRiwayatStok(produk.id, { limit: 15 })
      .then((res) => !batal && setRiwayat(res.data))
      .catch(() => !batal && setRiwayat({ data: [], total: 0, gagal: true }));
    return () => {
      batal = true;
    };
  }, [open, produk]);

  if (!produk) return null;

  const status = statusStok(produk);
  const margin = produk.harga_beli ? produk.harga - produk.harga_beli : null;

  return (
    <Dialog open={open} onClose={onClose} labelledBy="dp-judul" variant="sheet" size="sm:max-w-2xl">
      <div className="flex items-start justify-between gap-3 border-b border-gray-100 dark:border-slate-800 px-5 py-4">
        <div className="min-w-0">
          <p className="text-[13px] font-semibold text-gray-500 dark:text-slate-400">{produk.kategori}</p>
          <h2 id="dp-judul" className="text-[18px] font-extrabold text-gray-900 dark:text-white">
            {produk.nama}
          </h2>
          <div className="mt-1.5">
            <StatusBadge status={status} label={status === "aman" ? "Stok aman" : undefined} />
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup"
          className="w-10 h-10 shrink-0 rounded-xl flex items-center justify-center text-gray-600 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-800"
        >
          <FiX size={18} />
        </button>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5 space-y-6">
        <dl className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
          <Fakta label="Stok sekarang">
            {produk.stok} {produk.satuan}
          </Fakta>
          <Fakta label="Stok minimum">
            {produk.stok_minimum} {produk.satuan}
          </Fakta>
          <Fakta label="Terjual 30 hari">{riwayat ? `${riwayat.terjual_30_hari ?? 0} ${produk.satuan}` : "…"}</Fakta>
          <Fakta label="Harga beli">{produk.harga_beli ? formatRupiah(produk.harga_beli) : "-"}</Fakta>
          <Fakta label="Harga jual">{formatRupiah(produk.harga)}</Fakta>
          <Fakta label="Untung per item">{margin === null ? "-" : formatRupiah(margin)}</Fakta>
        </dl>

        {produk.deskripsi && (
          <p className="text-sm text-gray-700 dark:text-slate-300 leading-relaxed">{produk.deskripsi}</p>
        )}

        <section aria-labelledby="dp-kartu">
          <h3 id="dp-kartu" className="text-[15px] font-extrabold text-gray-900 dark:text-white">
            Kartu stok
          </h3>
          <p className="text-[13px] text-gray-500 dark:text-slate-400">
            Setiap barang masuk dan keluar.
            {riwayat?.total > 15 ? ` Menampilkan 15 terakhir dari ${riwayat.total}.` : ""}
          </p>

          {!riwayat ? (
            <div className="mt-3 space-y-2">
              {[0, 1, 2].map((i) => (
                <Skeleton key={i} className="h-12" />
              ))}
            </div>
          ) : riwayat.data.length === 0 ? (
            <p className="mt-3 text-sm text-gray-500 dark:text-slate-400">
              {riwayat.gagal ? "Riwayat stok gagal dimuat." : "Belum ada perubahan stok."}
            </p>
          ) : (
            <ol className="mt-3 divide-y divide-gray-100 dark:divide-slate-800 rounded-xl border border-gray-200 dark:border-slate-800">
              {riwayat.data.map((l) => {
                const masuk = l.jenis === "masuk";
                const Icon = masuk ? FiArrowDownLeft : FiArrowUpRight;
                return (
                  <li key={l.id} className="flex items-center gap-3 px-3.5 py-2.5">
                    <span
                      className={`w-8 h-8 shrink-0 rounded-lg flex items-center justify-center ${
                        masuk
                          ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300"
                          : "bg-gray-100 text-gray-700 dark:bg-slate-800 dark:text-slate-300"
                      }`}
                    >
                      <Icon size={15} aria-hidden="true" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[13px] font-bold text-gray-800 dark:text-slate-100">
                        {keteranganRapi(l.keterangan)}
                      </span>
                      <span className="block text-[12px] text-gray-500 dark:text-slate-400">
                        {formatTanggal(l.created_at)}
                      </span>
                    </span>
                    <span className="text-right">
                      <span
                        className={`block text-[14px] font-extrabold tabular-nums ${
                          masuk ? "text-emerald-700 dark:text-emerald-300" : "text-gray-900 dark:text-white"
                        }`}
                      >
                        <span className="sr-only">{masuk ? "Masuk " : "Keluar "}</span>
                        {masuk ? "+" : "−"}
                        {l.jumlah}
                      </span>
                      <span className="block text-[12px] text-gray-500 dark:text-slate-400 tabular-nums">
                        sisa {l.stok_sesudah}
                      </span>
                    </span>
                  </li>
                );
              })}
            </ol>
          )}
        </section>
      </div>

      <div className="grid grid-cols-2 sm:flex sm:justify-end gap-2 border-t border-gray-100 dark:border-slate-800 bg-gray-50 dark:bg-slate-900 px-5 py-4">
        <button type="button" onClick={onClose} className={btn.secondary}>
          Tutup
        </button>
        <button type="button" onClick={() => onEdit(produk)} className={btn.primary}>
          <FiEdit2 aria-hidden="true" />
          Ubah produk
        </button>
      </div>
    </Dialog>
  );
};

export default DetailProduk;
