import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { FiChevronDown, FiPlus, FiTrash2, FiTruck, FiZap, FiClock, FiPackage } from "react-icons/fi";
import { inventarisApi } from "../../Api/inventarisApi";
import { pembelianApi } from "../../Api/pembelianApi";
import ResponsiveWrapper from "../../components/UI/ResponsiveWrapper";
import { useToast } from "../../components/UI/ToastProvider";
import { Card, CardHeader, EmptyState, PageHeader, Skeleton, StatusBadge, btn, inputClass } from "../../components/UI/kit";
import FormError from "../../components/UI/FormError";
import Dialog from "../../components/UI/Dialog";
import { formatRupiah } from "../../utils/transaksiFormat";

const barisKosong = () => ({ key: crypto.randomUUID?.() || String(Math.random()), id_produk: "", jumlah: "", harga_beli: "" });
const angkaSaja = (v) => String(v).replace(/[^0-9]/g, "");
const formatTanggal = (t) =>
  new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }).format(
    new Date(t),
  );

const FormPemasokBaru = ({ open, onClose, onSaved }) => {
  const toast = useToast();
  const [form, setForm] = useState({ nama: "", kontak: "", alamat: "" });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      setForm({ nama: "", kontak: "", alamat: "" });
      setErrors({});
    }
  }, [open]);

  const simpan = async (e) => {
    e.preventDefault();
    const err = {};
    if (form.nama.trim().length < 3) err.nama = "Nama pemasok minimal 3 karakter.";
    if (form.kontak.trim() && !/^[0-9+\-\s]{8,20}$/.test(form.kontak.trim()))
      err.kontak = "Nomor kontak hanya angka, spasi, + atau -, 8–20 karakter.";
    setErrors(err);
    if (Object.keys(err).length) {
      document.getElementById(err.nama ? "pemasok-nama" : "pemasok-kontak")?.focus();
      return;
    }
    try {
      setSaving(true);
      const res = await pembelianApi.createPemasok(form);
      toast.success(`${res.data.data.nama} ditambahkan.`, "Pemasok Baru");
      onSaved(res.data.data);
    } catch (error) {
      setErrors({ nama: error.message });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} labelledBy="judul-pemasok-baru">
      <form onSubmit={simpan} noValidate className="p-6 space-y-4">
        <h2 id="judul-pemasok-baru" className="text-lg font-extrabold text-gray-900 dark:text-white">
          Tambah pemasok
        </h2>
        <div>
          <label htmlFor="pemasok-nama" className="block text-[13px] font-bold mb-1.5">
            Nama pemasok <span className="text-red-700">*</span>
          </label>
          <input
            id="pemasok-nama"
            data-autofocus
            className={`${inputClass} ${errors.nama ? "!border-red-500" : ""}`}
            value={form.nama}
            maxLength={100}
            onChange={(e) => setForm({ ...form, nama: e.target.value })}
            aria-invalid={Boolean(errors.nama)}
            aria-describedby={errors.nama ? "err-pemasok-nama" : undefined}
            placeholder="Contoh: CV Sumber Elektrik"
          />
          <FormError id="err-pemasok-nama" message={errors.nama} />
        </div>
        <div>
          <label htmlFor="pemasok-kontak" className="block text-[13px] font-bold mb-1.5">
            Nomor kontak <span className="font-medium text-gray-500">(opsional)</span>
          </label>
          <input
            id="pemasok-kontak"
            type="tel"
            className={`${inputClass} ${errors.kontak ? "!border-red-500" : ""}`}
            value={form.kontak}
            onChange={(e) => setForm({ ...form, kontak: e.target.value })}
            aria-invalid={Boolean(errors.kontak)}
            aria-describedby={errors.kontak ? "err-pemasok-kontak" : undefined}
            placeholder="0812-0000-0000"
          />
          <FormError id="err-pemasok-kontak" message={errors.kontak} />
        </div>
        <div>
          <label htmlFor="pemasok-alamat" className="block text-[13px] font-bold mb-1.5">
            Alamat <span className="font-medium text-gray-500">(opsional)</span>
          </label>
          <input
            id="pemasok-alamat"
            className={inputClass}
            value={form.alamat}
            maxLength={150}
            onChange={(e) => setForm({ ...form, alamat: e.target.value })}
          />
        </div>
        <div className="grid grid-cols-2 gap-2 pt-2">
          <button type="button" onClick={onClose} className={btn.secondary}>
            Batal
          </button>
          <button type="submit" disabled={saving} className={btn.primary}>
            {saving ? "Menyimpan…" : "Simpan pemasok"}
          </button>
        </div>
      </form>
    </Dialog>
  );
};

const PembelianStok = () => {
  const toast = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const [produk, setProduk] = useState([]);
  const [pemasok, setPemasok] = useState([]);
  const [riwayat, setRiwayat] = useState([]);
  const [saran, setSaran] = useState([]);
  const [loading, setLoading] = useState(true);

  const [idPemasok, setIdPemasok] = useState("");
  const [noFaktur, setNoFaktur] = useState("");
  const [catatan, setCatatan] = useState("");
  const [baris, setBaris] = useState([barisKosong()]);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [dialogPemasok, setDialogPemasok] = useState(false);
  const [terbuka, setTerbuka] = useState(null);

  const muat = useCallback(async () => {
    try {
      setLoading(true);
      const [p, s, r, sr] = await Promise.all([
        inventarisApi.getAll({ page: 1, limit: 500 }),
        pembelianApi.getPemasok(),
        pembelianApi.getAll(),
        inventarisApi.getSaranRestok(),
      ]);
      setProduk((p.data?.data || []).sort((a, b) => a.nama.localeCompare(b.nama)));
      setPemasok(s.data?.data || []);
      setRiwayat(r.data?.data || []);
      setSaran(sr.data?.data || []);
      return sr.data?.data || [];
    } catch (error) {
      toast.error(error.message || "Gagal memuat data pembelian.");
      return [];
    } finally {
      setLoading(false);
    }
  }, [toast]);

  const isiDariSaran = useCallback(
    (daftar) => {
      if (!daftar.length) {
        toast.info("Belum ada produk yang perlu direstok.", "Saran Restok");
        return;
      }
      setBaris(
        daftar.map((s) => ({
          key: `saran-${s.id}`,
          id_produk: String(s.id),
          jumlah: String(s.saran_beli),
          harga_beli: String(s.harga_beli),
        })),
      );
      setErrors({});
      toast.success(`${daftar.length} produk dimasukkan dari saran restok. Periksa jumlahnya sebelum disimpan.`, "Saran Dipakai");
    },
    [toast],
  );

  useEffect(() => {
    muat().then((daftarSaran) => {
      if (searchParams.get("saran") === "1") {
        isiDariSaran(daftarSaran);
        setSearchParams({}, { replace: true });
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const produkById = useMemo(() => new Map(produk.map((p) => [String(p.id), p])), [produk]);
  const total = baris.reduce((a, b) => a + (Number(b.jumlah) || 0) * (Number(b.harga_beli) || 0), 0);

  const ubahBaris = (key, field, value) => {
    setBaris((prev) =>
      prev.map((b) => {
        if (b.key !== key) return b;
        const next = { ...b, [field]: value };
        // Saat produk dipilih, harga beli diisi otomatis dari harga beli terakhir.
        if (field === "id_produk" && value) next.harga_beli = String(produkById.get(value)?.harga_beli || "");
        return next;
      }),
    );
    setErrors((e) => {
      const n = { ...e };
      delete n[`${key}.${field}`];
      delete n.items;
      return n;
    });
  };

  const tambahDariSaran = (s) => {
    if (baris.some((b) => b.id_produk === String(s.id))) {
      toast.info(`${s.nama} sudah ada di daftar.`);
      return;
    }
    const kosong = baris.find((b) => !b.id_produk);
    const baru = { key: `saran-${s.id}`, id_produk: String(s.id), jumlah: String(s.saran_beli), harga_beli: String(s.harga_beli) };
    setBaris((prev) => (kosong ? prev.map((b) => (b.key === kosong.key ? baru : b)) : [...prev, baru]));
  };

  const validasi = () => {
    const err = {};
    if (!idPemasok) err.pemasok = "Pilih pemasok terlebih dahulu.";
    const terisi = baris.filter((b) => b.id_produk || b.jumlah);
    if (!terisi.length) err.items = "Tambahkan minimal 1 produk yang dibeli.";
    const sudah = new Set();
    terisi.forEach((b) => {
      if (!b.id_produk) err[`${b.key}.id_produk`] = "Pilih produk.";
      else if (sudah.has(b.id_produk)) err[`${b.key}.id_produk`] = "Produk ini sudah ada di baris lain.";
      sudah.add(b.id_produk);
      const j = Number(b.jumlah);
      if (!b.jumlah || !Number.isInteger(j) || j <= 0) err[`${b.key}.jumlah`] = "Isi jumlah lebih dari 0.";
      else if (j > 10000) err[`${b.key}.jumlah`] = "Maksimal 10.000 per baris.";
      if (!(Number(b.harga_beli) > 0)) err[`${b.key}.harga_beli`] = "Isi harga beli.";
    });
    return { err, terisi };
  };

  const simpan = async (e) => {
    e.preventDefault();
    const { err, terisi } = validasi();
    setErrors(err);
    if (Object.keys(err).length) {
      const pertama = Object.keys(err)[0];
      const id = pertama === "pemasok" ? "pb-pemasok" : pertama === "items" ? null : `pb-${pertama.replace(".", "-")}`;
      if (id) document.getElementById(id)?.focus();
      return;
    }
    try {
      setSaving(true);
      const res = await pembelianApi.create({
        id_pemasok: Number(idPemasok),
        no_faktur: noFaktur.trim(),
        catatan: catatan.trim(),
        items: terisi.map((b) => ({ id_produk: Number(b.id_produk), jumlah: Number(b.jumlah), harga_beli: Number(b.harga_beli) })),
      });
      const d = res.data.data;
      toast.success(`${d.no_pembelian}: ${d.jumlah_item} barang masuk, total ${formatRupiah(d.total)}.`, "Pembelian Tersimpan");
      setBaris([barisKosong()]);
      setNoFaktur("");
      setCatatan("");
      setErrors({});
      await muat();
      setTerbuka(d.id);
    } catch (error) {
      toast.error(error.message || "Pembelian gagal disimpan.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <ResponsiveWrapper className="max-w-[1400px]">
      <PageHeader
        title="Pembelian Stok"
        description="Catat barang yang dibeli dari pemasok. Stok bertambah otomatis dan masuk ke laporan barang masuk."
      />

      <div className="grid grid-cols-1 xl:grid-cols-5 gap-4 sm:gap-6 items-start">
        {/* Form pembelian */}
        <Card className="xl:col-span-3" aria-labelledby="judul-form-pembelian">
          <CardHeader
            id="judul-form-pembelian"
            icon={FiTruck}
            title="Pembelian baru"
            description="Kolom bertanda * wajib diisi."
            action={
              <button type="button" onClick={() => isiDariSaran(saran)} className={`${btn.ghost} whitespace-nowrap`} disabled={loading}>
                <FiZap aria-hidden="true" /> Isi dari saran
              </button>
            }
          />
          <form onSubmit={simpan} noValidate className="px-5 pb-5 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="pb-pemasok" className="block text-[13px] font-bold mb-1.5">
                  Pemasok <span className="text-red-700">*</span>
                </label>
                <div className="flex gap-2">
                  <select
                    id="pb-pemasok"
                    value={idPemasok}
                    onChange={(e) => {
                      setIdPemasok(e.target.value);
                      setErrors((x) => ({ ...x, pemasok: undefined }));
                    }}
                    aria-invalid={Boolean(errors.pemasok)}
                    aria-describedby={errors.pemasok ? "err-pb-pemasok" : undefined}
                    className={`${inputClass} ${errors.pemasok ? "!border-red-500" : ""}`}
                  >
                    <option value="">Pilih pemasok…</option>
                    {pemasok.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.nama}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => setDialogPemasok(true)}
                    className={`${btn.secondary} w-11 px-0 shrink-0`}
                    aria-label="Tambah pemasok baru"
                    title="Tambah pemasok baru"
                  >
                    <FiPlus />
                  </button>
                </div>
                <FormError id="err-pb-pemasok" message={errors.pemasok} />
              </div>
              <div>
                <label htmlFor="pb-faktur" className="block text-[13px] font-bold mb-1.5">
                  No. faktur pemasok <span className="font-medium text-gray-500">(opsional)</span>
                </label>
                <input
                  id="pb-faktur"
                  className={inputClass}
                  value={noFaktur}
                  maxLength={40}
                  onChange={(e) => setNoFaktur(e.target.value)}
                  placeholder="Contoh: INV/2026/0412"
                />
              </div>
            </div>

            <fieldset>
              <legend className="text-[13px] font-bold mb-2">
                Barang yang dibeli <span className="text-red-700">*</span>
              </legend>
              <div className="hidden md:grid grid-cols-[minmax(0,1fr)_76px_124px_104px_40px] gap-2 px-1 pb-1 text-[12px] font-bold text-gray-500">
                <span>Produk</span>
                <span>Jumlah</span>
                <span>Harga beli / unit</span>
                <span className="text-right">Subtotal</span>
                <span />
              </div>
              <ul className="space-y-3 md:space-y-2">
                {baris.map((b, i) => {
                  const p = produkById.get(b.id_produk);
                  const sub = (Number(b.jumlah) || 0) * (Number(b.harga_beli) || 0);
                  const e = (f) => errors[`${b.key}.${f}`];
                  const idf = (f) => `pb-${b.key}-${f}`;
                  return (
                    <li
                      key={b.key}
                      className="rounded-xl border border-gray-200 dark:border-slate-700 p-3 md:p-0 md:border-0 grid grid-cols-2 md:grid-cols-[minmax(0,1fr)_76px_124px_104px_40px] gap-2 items-start"
                    >
                      <div className="col-span-2 md:col-span-1">
                        <label htmlFor={idf("id_produk")} className="md:sr-only block text-[12px] font-bold text-gray-600 mb-1">
                          Produk baris {i + 1}
                        </label>
                        <select
                          id={idf("id_produk")}
                          value={b.id_produk}
                          onChange={(ev) => ubahBaris(b.key, "id_produk", ev.target.value)}
                          aria-invalid={Boolean(e("id_produk"))}
                          aria-describedby={e("id_produk") ? `${idf("id_produk")}-err` : undefined}
                          className={`${inputClass} ${e("id_produk") ? "!border-red-500" : ""}`}
                        >
                          <option value="">Pilih produk…</option>
                          {produk.map((x) => (
                            <option key={x.id} value={x.id}>
                              {x.nama} (stok {x.stok})
                            </option>
                          ))}
                        </select>
                        <FormError id={`${idf("id_produk")}-err`} message={e("id_produk")} />
                      </div>
                      <div>
                        <label htmlFor={idf("jumlah")} className="md:sr-only block text-[12px] font-bold text-gray-600 mb-1">
                          Jumlah{p ? ` (${p.satuan})` : ""}
                        </label>
                        <input
                          id={idf("jumlah")}
                          inputMode="numeric"
                          value={b.jumlah}
                          onChange={(ev) => ubahBaris(b.key, "jumlah", angkaSaja(ev.target.value).slice(0, 5))}
                          aria-invalid={Boolean(e("jumlah"))}
                          aria-describedby={e("jumlah") ? `${idf("jumlah")}-err` : undefined}
                          className={`${inputClass} tabular ${e("jumlah") ? "!border-red-500" : ""}`}
                          placeholder="0"
                        />
                        <FormError id={`${idf("jumlah")}-err`} message={e("jumlah")} />
                      </div>
                      <div>
                        <label htmlFor={idf("harga_beli")} className="md:sr-only block text-[12px] font-bold text-gray-600 mb-1">
                          Harga beli / unit
                        </label>
                        <input
                          id={idf("harga_beli")}
                          inputMode="numeric"
                          value={b.harga_beli ? Number(b.harga_beli).toLocaleString("id-ID") : ""}
                          onChange={(ev) => ubahBaris(b.key, "harga_beli", angkaSaja(ev.target.value).slice(0, 10))}
                          aria-invalid={Boolean(e("harga_beli"))}
                          aria-describedby={e("harga_beli") ? `${idf("harga_beli")}-err` : undefined}
                          className={`${inputClass} tabular ${e("harga_beli") ? "!border-red-500" : ""}`}
                          placeholder="Rp"
                        />
                        <FormError id={`${idf("harga_beli")}-err`} message={e("harga_beli")} />
                      </div>
                      <p className="tabular md:h-11 md:flex md:items-center md:justify-end text-sm font-bold text-gray-900 dark:text-white">
                        <span className="md:hidden text-[12px] font-bold text-gray-600 mr-1">Subtotal:</span>
                        {formatRupiah(sub)}
                      </p>
                      <button
                        type="button"
                        onClick={() => setBaris((prev) => (prev.length > 1 ? prev.filter((x) => x.key !== b.key) : [barisKosong()]))}
                        className="justify-self-end w-10 h-10 md:h-11 rounded-lg text-red-700 hover:bg-red-50 flex items-center justify-center"
                        aria-label={`Hapus baris ${i + 1}${p ? `, ${p.nama}` : ""}`}
                      >
                        <FiTrash2 />
                      </button>
                    </li>
                  );
                })}
              </ul>
              <FormError message={errors.items} />
              <button type="button" onClick={() => setBaris((prev) => [...prev, barisKosong()])} className={`${btn.ghost} mt-2`}>
                <FiPlus aria-hidden="true" /> Tambah baris
              </button>
            </fieldset>

            <div>
              <label htmlFor="pb-catatan" className="block text-[13px] font-bold mb-1.5">
                Catatan <span className="font-medium text-gray-500">(opsional)</span>
              </label>
              <input
                id="pb-catatan"
                className={inputClass}
                value={catatan}
                maxLength={200}
                onChange={(e) => setCatatan(e.target.value)}
                placeholder="Contoh: dibayar tempo 14 hari"
              />
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-3 border-t border-gray-100 dark:border-slate-800">
              <p className="text-sm text-gray-600">
                Total pembelian{" "}
                <span className="tabular block text-[24px] font-extrabold text-gray-900 dark:text-white">{formatRupiah(total)}</span>
              </p>
              <button type="submit" disabled={saving} className={`${btn.primary} h-12 px-6`}>
                {saving ? "Menyimpan…" : "Simpan pembelian"}
              </button>
            </div>
          </form>
        </Card>

        <div className="xl:col-span-2 space-y-4 sm:space-y-6">
          {/* Saran restok */}
          <Card aria-labelledby="judul-saran">
            <CardHeader
              id="judul-saran"
              icon={FiZap}
              title="Saran restok"
              description="Dari rata-rata penjualan 14 hari. Target: cukup untuk 14 hari + stok minimum."
            />
            {loading ? (
              <div className="px-5 pb-5 space-y-2">
                <Skeleton className="h-12" />
                <Skeleton className="h-12" />
              </div>
            ) : saran.length === 0 ? (
              <EmptyState icon={FiPackage} title="Stok aman" description="Tidak ada produk yang diperkirakan habis minggu ini." />
            ) : (
              <ul className="divide-y divide-gray-100 dark:divide-slate-800 border-t border-gray-100 dark:border-slate-800">
                {saran.map((s) => (
                  <li key={s.id} className="flex items-center gap-3 px-5 py-3">
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-bold text-gray-900 dark:text-white truncate">{s.nama}</p>
                      <p className="text-[12px] text-gray-500">
                        Stok {s.stok} · laku ±{Number(s.rata_harian).toLocaleString("id-ID")}/hari ·{" "}
                        {s.perkiraan_habis_hari === null
                          ? "belum ada penjualan"
                          : s.perkiraan_habis_hari === 0
                            ? "habis"
                            : `habis ±${s.perkiraan_habis_hari} hari`}
                      </p>
                    </div>
                    <StatusBadge status={s.status_stok} />
                    <button
                      type="button"
                      onClick={() => tambahDariSaran(s)}
                      className="h-9 px-3 rounded-lg border border-brand-500 text-brand-600 text-[13px] font-bold hover:bg-brand-50 whitespace-nowrap"
                      aria-label={`Tambahkan ${s.nama} sebanyak ${s.saran_beli}`}
                    >
                      +{s.saran_beli}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          {/* Riwayat */}
          <Card aria-labelledby="judul-riwayat-pb">
            <CardHeader id="judul-riwayat-pb" icon={FiClock} title="Riwayat pembelian" description={`${riwayat.length} pembelian tercatat.`} />
            {loading ? (
              <div className="px-5 pb-5 space-y-2">
                <Skeleton className="h-12" />
                <Skeleton className="h-12" />
              </div>
            ) : (
              <ul className="divide-y divide-gray-100 dark:divide-slate-800 border-t border-gray-100 dark:border-slate-800 max-h-[520px] overflow-y-auto">
                {riwayat.slice(0, 30).map((r) => {
                  const buka = terbuka === r.id;
                  return (
                    <li key={r.id}>
                      <button
                        type="button"
                        onClick={() => setTerbuka(buka ? null : r.id)}
                        aria-expanded={buka}
                        aria-controls={`detail-pb-${r.id}`}
                        className="w-full flex items-center gap-3 px-5 py-3 text-left hover:bg-gray-50 dark:hover:bg-slate-800/60"
                      >
                        <span className="min-w-0 flex-1">
                          <span className="block text-sm font-bold text-gray-900 dark:text-white">
                            {r.no_pembelian} <span className="font-medium text-gray-500">· {r.nama_pemasok}</span>
                          </span>
                          <span className="block text-[12px] text-gray-500">
                            {formatTanggal(r.tanggal)} · {r.jumlah_item} barang
                          </span>
                        </span>
                        <span className="tabular text-sm font-extrabold text-gray-900 dark:text-white">{formatRupiah(r.total)}</span>
                        <FiChevronDown className={`shrink-0 transition-transform ${buka ? "rotate-180" : ""}`} aria-hidden="true" />
                      </button>
                      {buka && (
                        <div id={`detail-pb-${r.id}`} className="px-5 pb-4">
                          <ul className="rounded-xl bg-gray-50 dark:bg-slate-800/60 p-3 space-y-1.5 text-[13px]">
                            {r.items.map((it) => (
                              <li key={it.id_produk} className="flex justify-between gap-3">
                                <span className="min-w-0 truncate">
                                  {it.nama_produk} <span className="text-gray-500">× {it.jumlah}</span>
                                </span>
                                <span className="tabular font-semibold">{formatRupiah(it.subtotal)}</span>
                              </li>
                            ))}
                          </ul>
                          {(r.no_faktur || r.catatan) && (
                            <p className="mt-2 text-[12px] text-gray-500">
                              {r.no_faktur && <>Faktur {r.no_faktur}. </>}
                              {r.catatan}
                            </p>
                          )}
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </Card>
        </div>
      </div>

      <FormPemasokBaru
        open={dialogPemasok}
        onClose={() => setDialogPemasok(false)}
        onSaved={(baru) => {
          setPemasok((prev) => [...prev, baru].sort((a, b) => a.nama.localeCompare(b.nama)));
          setIdPemasok(String(baru.id));
          setErrors((x) => ({ ...x, pemasok: undefined }));
          setDialogPemasok(false);
        }}
      />
    </ResponsiveWrapper>
  );
};

export default PembelianStok;
