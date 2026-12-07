import { useCallback, useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { FiChevronLeft, FiChevronRight, FiEdit2, FiPackage, FiPlus, FiSearch, FiTrash2, FiTruck } from "react-icons/fi";
import { inventarisApi } from "../../Api/inventarisApi";
import DetailProduk from "../../components/Produk/DetailProduk";
import FormProduk from "../../components/Produk/FormProduk";
import ModalKonfirmasiAksi from "../../components/UI/ModalKonfirmasiAksi";
import ResponsiveWrapper from "../../components/UI/ResponsiveWrapper";
import { useToast } from "../../components/UI/ToastProvider";
import {
  Card,
  EmptyState,
  PageHeader,
  Skeleton,
  StatusBadge,
  btn,
  inputClass,
  statusStok,
} from "../../components/UI/kit";
import { formatRupiah } from "../../utils/transaksiFormat";
import { IconTile } from "../../components/UI/AppIcon";
import { ikonKategori } from "../../components/UI/appIconData";

const STATUS_TAB = [
  { value: "", label: "Semua", key: "semua" },
  { value: "aman", label: "Aman", key: "aman" },
  { value: "menipis", label: "Menipis", key: "menipis" },
  { value: "habis", label: "Habis", key: "habis" },
];

const URUTAN = [
  { value: "terbaru", label: "Terbaru" },
  { value: "nama", label: "Nama A–Z" },
  { value: "stok_sedikit", label: "Stok tersedikit" },
  { value: "harga_tinggi", label: "Harga tertinggi" },
];

const iconBtn =
  "w-10 h-10 rounded-xl flex items-center justify-center text-gray-600 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-800";

const InventarisProduk = () => {
  const toast = useToast();
  const [params, setParams] = useSearchParams();

  const status = params.get("status") || "";
  const kategori = params.get("kategori") || "";
  const urut = params.get("urut") || "terbaru";
  const page = Number(params.get("page")) || 1;
  const searchUrl = params.get("search") || "";

  const [cari, setCari] = useState(searchUrl);
  const [limit, setLimit] = useState(10);
  const [hasil, setHasil] = useState(null);
  const [kategoriList, setKategoriList] = useState([]);
  const [muatUlang, setMuatUlang] = useState(0);

  const [formOpen, setFormOpen] = useState(false);
  const [editData, setEditData] = useState(null);
  const [detail, setDetail] = useState(null);
  const [hapus, setHapus] = useState(null);
  const [saving, setSaving] = useState(false);

  // Ubah satu atau beberapa parameter URL; filter baru selalu kembali ke halaman 1.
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

  // Pencarian dari header (URL berubah) ikut mengisi kotak cari.
  useEffect(() => setCari(searchUrl), [searchUrl]);

  useEffect(() => {
    if (cari.trim() === searchUrl) return undefined;
    const t = setTimeout(() => ubahParam({ search: cari.trim() }), 300);
    return () => clearTimeout(t);
  }, [cari, searchUrl, ubahParam]);

  useEffect(() => {
    inventarisApi
      .getKategori()
      .then((res) => setKategoriList(res.data?.data || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    let batal = false;
    setHasil((h) => (h ? { ...h, memuat: true } : h));
    inventarisApi
      .getAll({
        search: searchUrl || undefined,
        status: status || undefined,
        id_kategori: kategori || undefined,
        urut,
        page,
        limit,
      })
      .then((res) => !batal && setHasil(res.data))
      .catch((err) => {
        if (batal) return;
        toast.error(err.message || "Data produk gagal dimuat.", "Gagal memuat");
        setHasil({ data: [], total: 0, totalPages: 0, jumlah_status: {} });
      });
    return () => {
      batal = true;
    };
  }, [searchUrl, status, kategori, urut, page, limit, muatUlang, toast]);

  const bukaTambah = () => {
    setEditData(null);
    setFormOpen(true);
  };

  const bukaEdit = (p) => {
    setDetail(null);
    setEditData(p);
    setFormOpen(true);
  };

  const simpan = async (data) => {
    setSaving(true);
    try {
      if (editData) await inventarisApi.update(editData.id, data);
      else await inventarisApi.create(data);
      setFormOpen(false);
      toast.success(
        editData ? `${data.nama} sudah diperbarui.` : `${data.nama} ditambahkan dan siap dijual di kasir.`,
        editData ? "Produk diperbarui" : "Produk ditambahkan",
      );
      setEditData(null);
      setMuatUlang((n) => n + 1);
    } finally {
      setSaving(false);
    }
  };

  const konfirmasiHapus = async () => {
    setSaving(true);
    try {
      await inventarisApi.delete(hapus.id);
      toast.success(`${hapus.nama} dihapus dari daftar produk.`, "Produk dihapus");
      setHapus(null);
      setMuatUlang((n) => n + 1);
    } catch (err) {
      toast.error(err.message || "Produk gagal dihapus.", "Gagal menghapus");
    } finally {
      setSaving(false);
    }
  };

  const adaFilter = Boolean(searchUrl || status || kategori);
  const jumlah = hasil?.jumlah_status || {};
  const data = hasil?.data || [];
  const dari = hasil?.total ? (page - 1) * limit + 1 : 0;
  const sampai = Math.min(page * limit, hasil?.total || 0);

  return (
    <ResponsiveWrapper>
      <PageHeader
        eyebrow="Persediaan"
        title="Inventaris produk"
        description="Stok berkurang otomatis saat ada penjualan dan bertambah saat pembelian dicatat."
        actions={
          <>
            <Link to="/pembelian" className={btn.secondary}>
              <FiTruck aria-hidden="true" />
              Catat pembelian
            </Link>
            <button type="button" onClick={bukaTambah} className={btn.primary}>
              <FiPlus aria-hidden="true" />
              Tambah produk
            </button>
          </>
        }
      />

      <Card className="p-4 sm:p-5">
        <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_200px_200px]">
          <div className="relative">
            <label htmlFor="cari-produk" className="sr-only">
              Cari produk
            </label>
            <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" aria-hidden="true" />
            <input
              id="cari-produk"
              type="search"
              value={cari}
              onChange={(e) => setCari(e.target.value)}
              placeholder="Cari nama atau kategori"
              className={`${inputClass} pl-10`}
            />
          </div>
          <div>
            <label htmlFor="filter-kategori" className="sr-only">
              Kategori
            </label>
            <select
              id="filter-kategori"
              value={kategori}
              onChange={(e) => ubahParam({ kategori: e.target.value })}
              className={inputClass}
            >
              <option value="">Semua kategori</option>
              {kategoriList.map((k) => (
                <option key={k.id} value={k.id}>
                  {k.nama}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="urut-produk" className="sr-only">
              Urutkan
            </label>
            <select
              id="urut-produk"
              value={urut}
              onChange={(e) => ubahParam({ urut: e.target.value === "terbaru" ? "" : e.target.value })}
              className={inputClass}
            >
              {URUTAN.map((u) => (
                <option key={u.value} value={u.value}>
                  Urut: {u.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <div role="group" aria-label="Saring menurut status stok" className="flex flex-wrap gap-2">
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
              Nilai stok (harga beli):{" "}
              <span className="font-extrabold text-gray-900 dark:text-white">{formatRupiah(hasil.nilai_stok)}</span>
            </p>
          )}
        </div>
      </Card>

      <Card className="mt-4 overflow-hidden">
        <p className="sr-only" role="status" aria-live="polite">
          {hasil && !hasil.memuat ? `${hasil.total} produk ditemukan.` : ""}
        </p>

        {!hasil ? (
          <div className="p-5 space-y-3">
            {[0, 1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-14" />
            ))}
          </div>
        ) : data.length === 0 ? (
          <EmptyState
            icon={FiPackage}
            title={adaFilter ? "Tidak ada produk yang cocok" : "Belum ada produk"}
            description={adaFilter ? "Coba kata kunci lain atau hapus filter." : "Tambahkan produk pertama toko."}
            action={
              adaFilter ? (
                <button
                  type="button"
                  className={btn.secondary}
                  onClick={() => {
                    setCari("");
                    ubahParam({ search: "", status: "", kategori: "" });
                  }}
                >
                  Hapus semua filter
                </button>
              ) : (
                <button type="button" className={btn.primary} onClick={bukaTambah}>
                  <FiPlus aria-hidden="true" /> Tambah produk
                </button>
              )
            }
          />
        ) : (
          <div className={hasil.memuat ? "opacity-60 transition-opacity" : ""}>
            {/* Tabel untuk layar lebar */}
            <table className="hidden md:table w-full text-left">
              <caption className="sr-only">Daftar produk</caption>
              <thead className="bg-gray-50 dark:bg-slate-800/60 text-[12px] font-bold uppercase tracking-wider text-gray-600 dark:text-slate-400">
                <tr>
                  <th scope="col" className="px-5 py-3">
                    Produk
                  </th>
                  <th scope="col" className="px-3 py-3 text-right">
                    Stok
                  </th>
                  <th scope="col" className="px-3 py-3">
                    Status
                  </th>
                  <th scope="col" className="px-3 py-3 text-right">
                    Harga beli
                  </th>
                  <th scope="col" className="px-3 py-3 text-right">
                    Harga jual
                  </th>
                  <th scope="col" className="px-5 py-3 text-right">
                    <span className="sr-only">Aksi</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-slate-800">
                {data.map((p) => (
                  <tr key={p.id} className="hover:bg-gray-50/70 dark:hover:bg-slate-800/40">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <IconTile {...ikonKategori(p.kategori)} size={38} />
                        <div className="min-w-0">
                          <button
                            type="button"
                            onClick={() => setDetail(p)}
                            className="text-left text-[14px] font-bold text-gray-900 dark:text-white hover:text-brand-600 hover:underline"
                          >
                            {p.nama}
                          </button>
                          <p className="text-[12px] text-gray-500 dark:text-slate-400">{p.kategori}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3 text-right tabular-nums">
                      <span className="text-[14px] font-extrabold text-gray-900 dark:text-white">{p.stok}</span>{" "}
                      <span className="text-[12px] text-gray-500 dark:text-slate-400">{p.satuan}</span>
                      <p className="text-[12px] text-gray-500 dark:text-slate-400">min {p.stok_minimum}</p>
                    </td>
                    <td className="px-3 py-3">
                      <StatusBadge status={statusStok(p)} />
                    </td>
                    <td className="px-3 py-3 text-right text-[14px] tabular-nums text-gray-700 dark:text-slate-300">
                      {p.harga_beli ? formatRupiah(p.harga_beli) : "-"}
                    </td>
                    <td className="px-3 py-3 text-right text-[14px] font-bold tabular-nums text-gray-900 dark:text-white">
                      {formatRupiah(p.harga)}
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => bukaEdit(p)}
                          aria-label={`Ubah ${p.nama}`}
                          className={iconBtn}
                        >
                          <FiEdit2 size={16} />
                        </button>
                        <button
                          type="button"
                          onClick={() => setHapus(p)}
                          aria-label={`Hapus ${p.nama}`}
                          className={`${iconBtn} hover:!bg-red-50 hover:!text-red-700 dark:hover:!bg-red-500/10`}
                        >
                          <FiTrash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Kartu untuk HP */}
            <ul className="md:hidden divide-y divide-gray-100 dark:divide-slate-800">
              {data.map((p) => (
                <li key={p.id} className="px-4 py-3.5">
                  <div className="flex items-start justify-between gap-3">
                    <IconTile {...ikonKategori(p.kategori)} size={42} />
                    <div className="min-w-0 flex-1">
                      <button
                        type="button"
                        onClick={() => setDetail(p)}
                        className="text-left text-[15px] font-bold leading-snug text-gray-900 dark:text-white"
                      >
                        {p.nama}
                      </button>
                      <p className="text-[12px] text-gray-500 dark:text-slate-400">{p.kategori}</p>
                    </div>
                    <StatusBadge status={statusStok(p)} />
                  </div>
                  <div className="mt-2 pl-[54px] flex items-end justify-between gap-3">
                    <div className="text-[13px] text-gray-600 dark:text-slate-300">
                      <p>
                        Stok{" "}
                        <span className="font-extrabold text-gray-900 dark:text-white tabular-nums">
                          {p.stok} {p.satuan}
                        </span>{" "}
                        · min {p.stok_minimum}
                      </p>
                      <p className="font-bold text-gray-900 dark:text-white tabular-nums">{formatRupiah(p.harga)}</p>
                    </div>
                    <div className="flex gap-1">
                      <button
                        type="button"
                        onClick={() => bukaEdit(p)}
                        aria-label={`Ubah ${p.nama}`}
                        className={iconBtn}
                      >
                        <FiEdit2 size={16} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setHapus(p)}
                        aria-label={`Hapus ${p.nama}`}
                        className={iconBtn}
                      >
                        <FiTrash2 size={16} />
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            <nav
              aria-label="Halaman daftar produk"
              className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 dark:border-slate-800 px-4 sm:px-5 py-3"
            >
              <p className="text-[13px] text-gray-600 dark:text-slate-400">
                {dari}–{sampai} dari {hasil.total} produk
              </p>
              <div className="flex items-center gap-2">
                <label htmlFor="per-halaman" className="sr-only">
                  Produk per halaman
                </label>
                <select
                  id="per-halaman"
                  value={limit}
                  onChange={(e) => {
                    setLimit(Number(e.target.value));
                    ubahParam({});
                  }}
                  className="h-10 rounded-xl border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 text-[13px] text-gray-800 dark:text-slate-100"
                >
                  {[10, 25, 50].map((n) => (
                    <option key={n} value={n}>
                      {n} / halaman
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => ubahParam({ page: String(page - 1) }, { resetPage: false })}
                  aria-label="Halaman sebelumnya"
                  className={`${iconBtn} border border-gray-300 dark:border-slate-700 disabled:opacity-40`}
                >
                  <FiChevronLeft />
                </button>
                <span className="text-[13px] font-bold text-gray-700 dark:text-slate-300 tabular-nums">
                  {page}/{Math.max(hasil.totalPages, 1)}
                </span>
                <button
                  type="button"
                  disabled={page >= hasil.totalPages}
                  onClick={() => ubahParam({ page: String(page + 1) }, { resetPage: false })}
                  aria-label="Halaman berikutnya"
                  className={`${iconBtn} border border-gray-300 dark:border-slate-700 disabled:opacity-40`}
                >
                  <FiChevronRight />
                </button>
              </div>
            </nav>
          </div>
        )}
      </Card>

      <FormProduk
        open={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditData(null);
        }}
        onSimpan={simpan}
        kategoriList={kategoriList}
        editData={editData}
        loading={saving}
      />

      <DetailProduk open={Boolean(detail)} produk={detail} onClose={() => setDetail(null)} onEdit={bukaEdit} />

      <ModalKonfirmasiAksi
        open={Boolean(hapus)}
        variant="danger"
        title={`Hapus ${hapus?.nama || "produk"}?`}
        message="Produk tidak akan muncul lagi di kasir dan daftar stok. Riwayat penjualannya tetap tersimpan di laporan."
        confirmText="Hapus produk"
        loading={saving}
        onClose={() => setHapus(null)}
        onConfirm={konfirmasiHapus}
      />
    </ResponsiveWrapper>
  );
};

export default InventarisProduk;
