import { useCallback, useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { FaWhatsapp } from "react-icons/fa";
import { FiChevronLeft, FiChevronRight, FiPlus, FiFileText, FiSearch, FiShoppingBag } from "react-icons/fi";
import { transaksiApi } from "../../Api/transaksiApi";
import DetailTransaksi from "../../components/LogTransaksi/DetailTransaksi";
import ResponsiveWrapper from "../../components/UI/ResponsiveWrapper";
import { useToast } from "../../components/UI/ToastProvider";
import { Card, EmptyState, PageHeader, Skeleton, StatusBadge, btn, inputClass } from "../../components/UI/kit";
import { formatMetode, formatNoTransaksi, formatRupiah, formatTanggal } from "../../utils/transaksiFormat";
import { IconTile } from "../../components/UI/AppIcon";

const ikonMetode = (metode) =>
  metode === "tunai" ? { name: "dompet", hue: "emerald" } : { name: "kartu", hue: "blue" };

const STATUS_TAB = [
  { value: "", label: "Semua", key: "semua" },
  { value: "belum_bayar", label: "Belum bayar", key: "belum_bayar" },
  { value: "lunas", label: "Lunas", key: "lunas" },
];

const PERIODE = [
  { value: "", label: "Semua waktu" },
  { value: "hari_ini", label: "Hari ini" },
  { value: "7_hari", label: "7 hari terakhir" },
  { value: "30_hari", label: "30 hari terakhir" },
];

const METODE = [
  { value: "", label: "Semua pembayaran" },
  { value: "tunai", label: "Tunai" },
  { value: "transfer_bca", label: "Transfer BCA" },
  { value: "transfer_bri", label: "Transfer BRI" },
  { value: "transfer_bni", label: "Transfer BNI" },
];

const SALURAN = [
  { value: "", label: "Semua saluran" },
  { value: "langsung", label: "Di toko" },
  { value: "whatsapp", label: "WhatsApp" },
];

const LIMIT = 10;

const Saluran = ({ saluran }) =>
  saluran === "whatsapp" ? (
    <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-gray-600 dark:text-slate-400">
      <FaWhatsapp aria-hidden="true" className="text-[#128c4b]" /> WhatsApp
    </span>
  ) : (
    <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-gray-600 dark:text-slate-400">
      <FiShoppingBag aria-hidden="true" /> Di toko
    </span>
  );

const Pilihan = ({ id, label, value, onChange, options }) => (
  <div>
    <label htmlFor={id} className="sr-only">
      {label}
    </label>
    <select id={id} value={value} onChange={(e) => onChange(e.target.value)} className={inputClass}>
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  </div>
);

const LogTransaksi = () => {
  const toast = useToast();
  const [params, setParams] = useSearchParams();

  const searchUrl = params.get("search") || "";
  const status = params.get("status") || "";
  const periode = params.get("periode") || "";
  const metode = params.get("metode") || "";
  const saluran = params.get("saluran") || "";
  const page = Number(params.get("page")) || 1;
  const detailId = Number(params.get("detail")) || null;

  const [cari, setCari] = useState(searchUrl);
  const [hasil, setHasil] = useState(null);
  const [muatUlang, setMuatUlang] = useState(0);

  const ubahParam = useCallback(
    (perubahan, { resetPage = true } = {}) => {
      setParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          Object.entries(perubahan).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
          if (resetPage) next.delete("page");
          return next;
        },
        { replace: true },
      );
    },
    [setParams],
  );

  useEffect(() => setCari(searchUrl), [searchUrl]);

  useEffect(() => {
    if (cari.trim() === searchUrl) return undefined;
    const t = setTimeout(() => ubahParam({ search: cari.trim() }), 300);
    return () => clearTimeout(t);
  }, [cari, searchUrl, ubahParam]);

  useEffect(() => {
    let batal = false;
    setHasil((h) => (h ? { ...h, memuat: true } : h));
    transaksiApi
      .getAll({
        page,
        limit: LIMIT,
        search: searchUrl || undefined,
        status_pembayaran: status || undefined,
        periode: periode || undefined,
        metode_pembayaran: metode || undefined,
        saluran: saluran || undefined,
      })
      .then((res) => !batal && setHasil(res.data))
      .catch((err) => {
        if (batal) return;
        toast.error(err.message || "Data transaksi gagal dimuat.", "Gagal memuat");
        setHasil({ data: [], pagination: { total: 0, totalPages: 0 }, jumlah_status: {} });
      });
    return () => {
      batal = true;
    };
  }, [searchUrl, status, periode, metode, saluran, page, muatUlang, toast]);

  const bukaDetail = (id) => ubahParam({ detail: String(id) }, { resetPage: false });
  const tutupDetail = () => ubahParam({ detail: "" }, { resetPage: false });

  const data = hasil?.data || [];
  const total = hasil?.pagination?.total || 0;
  const totalPages = hasil?.pagination?.totalPages || 0;
  const jumlah = hasil?.jumlah_status || {};
  const adaFilter = Boolean(searchUrl || status || periode || metode || saluran);
  const dari = total ? (page - 1) * LIMIT + 1 : 0;
  const sampai = Math.min(page * LIMIT, total);

  return (
    <ResponsiveWrapper>
      <PageHeader
        eyebrow="Operasional"
        title="Log transaksi"
        description="Semua penjualan di toko dan lewat WhatsApp. Buka transaksi untuk melihat struk, bukti transfer, dan status bayar."
        actions={
          <Link to="/transaksi-baru" className={btn.primary}>
            <FiPlus aria-hidden="true" />
            Transaksi baru
          </Link>
        }
      />

      <Card className="p-4 sm:p-5">
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-[minmax(0,1.4fr)_repeat(3,minmax(0,1fr))]">
          <div className="relative sm:col-span-2 xl:col-span-1">
            <label htmlFor="cari-transaksi" className="sr-only">
              Cari transaksi
            </label>
            <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" aria-hidden="true" />
            <input
              id="cari-transaksi"
              type="search"
              value={cari}
              onChange={(e) => setCari(e.target.value)}
              placeholder="No. transaksi, pelanggan, WA, atau barang"
              className={`${inputClass} pl-10`}
            />
          </div>
          <Pilihan
            id="filter-periode"
            label="Periode"
            value={periode}
            options={PERIODE}
            onChange={(v) => ubahParam({ periode: v })}
          />
          <Pilihan
            id="filter-metode"
            label="Metode pembayaran"
            value={metode}
            options={METODE}
            onChange={(v) => ubahParam({ metode: v })}
          />
          <Pilihan
            id="filter-saluran"
            label="Saluran penjualan"
            value={saluran}
            options={SALURAN}
            onChange={(v) => ubahParam({ saluran: v })}
          />
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <div role="group" aria-label="Saring menurut status pembayaran" className="flex flex-wrap gap-2">
            {STATUS_TAB.map((t) => {
              const aktif = status === t.value;
              return (
                <button
                  key={t.key}
                  type="button"
                  aria-pressed={aktif}
                  onClick={() => ubahParam({ status: t.value })}
                  className={`h-9 px-3.5 rounded-full border text-[13px] font-bold transition ${
                    aktif
                      ? "bg-brand-600 border-brand-600 text-white shadow-[0_6px_14px_-8px_rgba(3,105,161,0.9)] dark:bg-brand-500 dark:border-brand-500"
                      : "bg-white dark:bg-slate-900 border-gray-300 dark:border-slate-700 text-gray-700 dark:text-slate-200 hover:bg-gray-50 dark:hover:bg-slate-800"
                  }`}
                >
                  {t.label}
                  {jumlah[t.key] !== undefined && (
                    <span className="ml-1.5 tabular-nums opacity-80">{jumlah[t.key]}</span>
                  )}
                </button>
              );
            })}
          </div>
          {hasil && (
            <p className="text-[13px] text-gray-600 dark:text-slate-400">
              Total {total} transaksi:{" "}
              <span className="font-extrabold text-gray-900 dark:text-white">{formatRupiah(hasil.total_nominal)}</span>
            </p>
          )}
        </div>
      </Card>

      <Card className="mt-4 overflow-hidden">
        <p className="sr-only" role="status" aria-live="polite">
          {hasil && !hasil.memuat ? `${total} transaksi ditemukan.` : ""}
        </p>

        {!hasil ? (
          <div className="p-5 space-y-3">
            {[0, 1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-14" />
            ))}
          </div>
        ) : data.length === 0 ? (
          <EmptyState
            icon={FiFileText}
            title={adaFilter ? "Tidak ada transaksi yang cocok" : "Belum ada transaksi"}
            description={adaFilter ? "Coba ubah kata kunci atau filter." : "Transaksi dari kasir akan muncul di sini."}
            action={
              adaFilter ? (
                <button
                  type="button"
                  className={btn.secondary}
                  onClick={() => {
                    setCari("");
                    ubahParam({ search: "", status: "", periode: "", metode: "", saluran: "" });
                  }}
                >
                  Hapus semua filter
                </button>
              ) : (
                <Link to="/transaksi-baru" className={btn.primary}>
                  Buka kasir
                </Link>
              )
            }
          />
        ) : (
          <div className={hasil.memuat ? "opacity-60 transition-opacity" : ""}>
            <table className="hidden lg:table w-full text-left">
              <caption className="sr-only">Daftar transaksi</caption>
              <thead className="bg-gray-50 dark:bg-slate-800/60 text-[12px] font-bold uppercase tracking-wider text-gray-600 dark:text-slate-400">
                <tr>
                  <th scope="col" className="px-5 py-3">
                    Transaksi
                  </th>
                  <th scope="col" className="px-3 py-3">
                    Pelanggan
                  </th>
                  <th scope="col" className="px-3 py-3">
                    Barang
                  </th>
                  <th scope="col" className="px-3 py-3">
                    Pembayaran
                  </th>
                  <th scope="col" className="px-3 py-3 text-right">
                    Total
                  </th>
                  <th scope="col" className="px-5 py-3 text-right">
                    <span className="sr-only">Aksi</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-slate-800">
                {data.map((t) => (
                  <tr key={t.id} className="hover:bg-gray-50/70 dark:hover:bg-slate-800/40">
                    <td className="px-5 py-3 whitespace-nowrap">
                      <div className="flex items-center gap-3">
                        <IconTile {...ikonMetode(t.metode_pembayaran)} size={38} />
                        <div>
                          <p className="text-[14px] font-bold text-gray-900 dark:text-white">{formatNoTransaksi(t.id)}</p>
                          <p className="text-[12px] text-gray-500 dark:text-slate-400">{formatTanggal(t.tanggal)}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3">
                      <p className="text-[14px] font-semibold text-gray-800 dark:text-slate-100">
                        {t.nama_pelanggan || "Pembeli umum"}
                      </p>
                      <Saluran saluran={t.saluran} />
                    </td>
                    <td className="px-3 py-3 max-w-[260px]">
                      <p className="truncate text-[13px] text-gray-700 dark:text-slate-300" title={t.ringkasan_item}>
                        {t.ringkasan_item}
                      </p>
                      <p className="text-[12px] text-gray-500 dark:text-slate-400">{t.jumlah_item} barang</p>
                    </td>
                    <td className="px-3 py-3">
                      <p className="mb-1 text-[13px] font-semibold text-gray-700 dark:text-slate-300">
                        {formatMetode(t.metode_pembayaran)}
                      </p>
                      <StatusBadge status={t.status_pembayaran} />
                    </td>
                    <td className="px-3 py-3 text-right text-[14px] font-extrabold tabular-nums text-gray-900 dark:text-white">
                      {formatRupiah(t.total_bayar)}
                    </td>
                    <td className="px-5 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => bukaDetail(t.id)}
                        aria-label={`Lihat detail ${formatNoTransaksi(t.id)}`}
                        className="h-9 px-3 rounded-lg border border-gray-300 dark:border-slate-700 text-[13px] font-bold text-gray-800 dark:text-slate-100 hover:bg-gray-100 dark:hover:bg-slate-800"
                      >
                        Detail
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <ul className="lg:hidden divide-y divide-gray-100 dark:divide-slate-800">
              {data.map((t) => (
                <li key={t.id}>
                  <button
                    type="button"
                    onClick={() => bukaDetail(t.id)}
                    className="w-full flex items-start gap-3 text-left px-4 py-3.5 hover:bg-gray-50 dark:hover:bg-slate-800/40"
                  >
                    <IconTile {...ikonMetode(t.metode_pembayaran)} size={42} />
                    <span className="min-w-0 flex-1">
                    <span className="flex items-start justify-between gap-3">
                      <span className="min-w-0">
                        <span className="block text-[14px] font-bold text-gray-900 dark:text-white">
                          {formatNoTransaksi(t.id)} · {t.nama_pelanggan || "Pembeli umum"}
                        </span>
                        <span className="block text-[12px] text-gray-500 dark:text-slate-400">
                          {formatTanggal(t.tanggal)}
                        </span>
                      </span>
                      <span className="text-[15px] font-extrabold tabular-nums text-gray-900 dark:text-white whitespace-nowrap">
                        {formatRupiah(t.total_bayar)}
                      </span>
                    </span>
                    <span className="mt-1 block truncate text-[13px] text-gray-700 dark:text-slate-300">
                      {t.ringkasan_item}
                    </span>
                    <span className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
                      <StatusBadge status={t.status_pembayaran} />
                      <span className="text-[12px] font-semibold text-gray-600 dark:text-slate-400">
                        {formatMetode(t.metode_pembayaran)}
                      </span>
                      <Saluran saluran={t.saluran} />
                    </span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>

            <nav
              aria-label="Halaman daftar transaksi"
              className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 dark:border-slate-800 px-4 sm:px-5 py-3"
            >
              <p className="text-[13px] text-gray-600 dark:text-slate-400">
                {dari}–{sampai} dari {total} transaksi
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => ubahParam({ page: String(page - 1) }, { resetPage: false })}
                  aria-label="Halaman sebelumnya"
                  className="w-10 h-10 rounded-xl border border-gray-300 dark:border-slate-700 flex items-center justify-center text-gray-700 dark:text-slate-200 hover:bg-gray-100 dark:hover:bg-slate-800 disabled:opacity-40"
                >
                  <FiChevronLeft />
                </button>
                <span className="text-[13px] font-bold text-gray-700 dark:text-slate-300 tabular-nums">
                  {page}/{Math.max(totalPages, 1)}
                </span>
                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => ubahParam({ page: String(page + 1) }, { resetPage: false })}
                  aria-label="Halaman berikutnya"
                  className="w-10 h-10 rounded-xl border border-gray-300 dark:border-slate-700 flex items-center justify-center text-gray-700 dark:text-slate-200 hover:bg-gray-100 dark:hover:bg-slate-800 disabled:opacity-40"
                >
                  <FiChevronRight />
                </button>
              </div>
            </nav>
          </div>
        )}
      </Card>

      <DetailTransaksi id={detailId} onClose={tutupDetail} onBerubah={() => setMuatUlang((n) => n + 1)} />
    </ResponsiveWrapper>
  );
};

export default LogTransaksi;
