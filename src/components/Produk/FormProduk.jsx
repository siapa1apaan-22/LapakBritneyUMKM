import { useEffect, useState } from "react";
import { FiX } from "react-icons/fi";
import Dialog from "../UI/Dialog";
import FormError from "../UI/FormError";
import { btn, inputClass } from "../UI/kit";
import { formatRupiah } from "../../utils/transaksiFormat";

const KOSONG = {
  nama: "",
  id_kategori: "",
  satuan: "pcs",
  deskripsi: "",
  stok: "",
  stok_minimum: "5",
  harga_beli: "",
  harga: "",
};

const SATUAN = ["pcs", "unit", "box", "roll", "meter", "set", "pack", "lusin"];
const NAMA_VALID = /^[a-zA-Z0-9\s.,/+()#&'-]+$/;
const URUTAN_FIELD = ["nama", "id_kategori", "satuan", "deskripsi", "stok", "stok_minimum", "harga_beli", "harga"];

const hanyaAngka = (v) => v.replace(/\D/g, "").slice(0, 10);

export const validasiFormProduk = (f) => {
  const e = {};
  const nama = f.nama.trim();
  if (!nama) e.nama = "Nama produk wajib diisi.";
  else if (nama.length < 3) e.nama = "Nama produk minimal 3 karakter.";
  else if (nama.length > 100) e.nama = "Nama produk maksimal 100 karakter.";
  else if (!NAMA_VALID.test(nama)) e.nama = "Gunakan huruf, angka, spasi, dan simbol umum saja.";

  if (!f.id_kategori) e.id_kategori = "Pilih kategori produk.";
  if (f.deskripsi.trim().length > 255) e.deskripsi = "Deskripsi maksimal 255 karakter.";

  if (f.stok === "") e.stok = "Isi jumlah stok saat ini (boleh 0).";
  else if (Number(f.stok) > 100000) e.stok = "Stok maksimal 100.000.";

  if (f.stok_minimum === "") e.stok_minimum = "Isi batas stok minimum.";
  else if (Number(f.stok_minimum) > 100000) e.stok_minimum = "Stok minimum maksimal 100.000.";

  if (f.harga === "") e.harga = "Harga jual wajib diisi.";
  else if (Number(f.harga) <= 0) e.harga = "Harga jual harus lebih dari 0.";
  else if (Number(f.harga) > 100000000) e.harga = "Harga jual maksimal Rp100.000.000.";

  if (f.harga_beli !== "" && Number(f.harga_beli) > 100000000) e.harga_beli = "Harga beli maksimal Rp100.000.000.";
  return e;
};

const Margin = ({ hargaBeli, harga }) => {
  const beli = Number(hargaBeli);
  const jual = Number(harga);
  if (!beli || !jual) {
    return (
      <p className="text-[13px] text-gray-500 dark:text-slate-400">Isi kedua harga untuk melihat untung per item.</p>
    );
  }
  const selisih = jual - beli;
  const persen = ((selisih / jual) * 100).toFixed(1).replace(".", ",");
  if (selisih < 0) {
    return (
      <p className="text-[13px] font-bold text-red-700 dark:text-red-300">
        Rugi {formatRupiah(-selisih)} per item. Harga jual lebih rendah dari harga beli.
      </p>
    );
  }
  return (
    <p className="text-[13px] font-bold text-emerald-700 dark:text-emerald-300">
      Untung {formatRupiah(selisih)} per item ({persen}% dari harga jual)
    </p>
  );
};

const Field = ({ id, label, hint, error, children, opsional }) => (
  <div>
    <label
      htmlFor={id}
      className="mb-1.5 flex items-baseline gap-1.5 text-[13px] font-bold text-gray-800 dark:text-slate-200"
    >
      {label}
      {opsional && <span className="font-medium text-gray-500 dark:text-slate-400">(opsional)</span>}
    </label>
    {children}
    {hint && !error && (
      <p id={`${id}-hint`} className="mt-1 text-[12px] text-gray-500 dark:text-slate-400">
        {hint}
      </p>
    )}
    <FormError id={`${id}-err`} message={error} />
  </div>
);

const FormProduk = ({ open, onClose, onSimpan, kategoriList, editData, loading }) => {
  const [form, setForm] = useState(KOSONG);
  const [errors, setErrors] = useState({});
  const isEdit = Boolean(editData);

  useEffect(() => {
    if (!open) return;
    setErrors({});
    setForm(
      editData
        ? {
            nama: editData.nama || "",
            id_kategori: String(editData.id_kategori || ""),
            satuan: editData.satuan || "pcs",
            deskripsi: editData.deskripsi || "",
            stok: String(editData.stok ?? ""),
            stok_minimum: String(editData.stok_minimum ?? ""),
            harga_beli: editData.harga_beli ? String(editData.harga_beli) : "",
            harga: String(editData.harga ?? ""),
          }
        : KOSONG,
    );
  }, [open, editData]);

  const set = (name, value) => {
    setForm((f) => ({ ...f, [name]: value }));
    setErrors((e) => (e[name] || e.general ? { ...e, [name]: "", general: "" } : e));
  };

  const ariaField = (name) => ({
    id: `fp-${name}`,
    "aria-invalid": Boolean(errors[name]),
    "aria-describedby": errors[name] ? `fp-${name}-err` : `fp-${name}-hint`,
  });

  const submit = async (e) => {
    e.preventDefault();
    const next = validasiFormProduk(form);
    if (Object.keys(next).length) {
      setErrors(next);
      const pertama = URUTAN_FIELD.find((k) => next[k]);
      document.getElementById(`fp-${pertama}`)?.focus();
      return;
    }
    try {
      await onSimpan({
        ...form,
        nama: form.nama.trim(),
        deskripsi: form.deskripsi.trim(),
        id_kategori: Number(form.id_kategori),
        stok: Number(form.stok),
        stok_minimum: Number(form.stok_minimum),
        harga: Number(form.harga),
        harga_beli: form.harga_beli === "" ? 0 : Number(form.harga_beli),
      });
    } catch (err) {
      setErrors({ general: err.message || "Produk gagal disimpan." });
    }
  };

  const errCls = (name) => (errors[name] ? "!border-red-500" : "");
  const judul = isEdit ? "Ubah produk" : "Tambah produk";

  return (
    <Dialog open={open} onClose={() => !loading && onClose()} labelledBy="fp-judul" variant="sheet" size="sm:max-w-2xl">
      <form onSubmit={submit} noValidate className="flex min-h-0 flex-1 flex-col">
        <div className="flex items-center justify-between gap-3 border-b border-gray-100 dark:border-slate-800 px-5 py-4">
          <div>
            <h2 id="fp-judul" className="text-[18px] font-extrabold text-gray-900 dark:text-white">
              {judul}
            </h2>
            <p className="text-[13px] text-gray-500 dark:text-slate-400">
              {isEdit ? editData.nama : "Produk baru langsung muncul di kasir."}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            aria-label="Tutup"
            className="w-10 h-10 rounded-xl flex items-center justify-center text-gray-600 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-800"
          >
            <FiX size={18} />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5 space-y-6">
          {errors.general && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 dark:border-red-900 dark:bg-red-950/40 px-4 py-3 text-[13px] font-semibold text-red-700 dark:text-red-300"
            >
              {errors.general}
            </div>
          )}

          <fieldset className="space-y-4">
            <legend className="mb-3 text-[12px] font-extrabold uppercase tracking-wider text-gray-500 dark:text-slate-400">
              Data produk
            </legend>
            <Field id="fp-nama" label="Nama produk" error={errors.nama} hint="Contoh: Kabel Data USB-C 1m">
              <input
                {...ariaField("nama")}
                data-autofocus
                value={form.nama}
                onChange={(e) => set("nama", e.target.value)}
                maxLength={100}
                autoComplete="off"
                className={`${inputClass} ${errCls("nama")}`}
              />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field id="fp-id_kategori" label="Kategori" error={errors.id_kategori}>
                <select
                  {...ariaField("id_kategori")}
                  value={form.id_kategori}
                  onChange={(e) => set("id_kategori", e.target.value)}
                  className={`${inputClass} ${errCls("id_kategori")}`}
                >
                  <option value="">Pilih kategori</option>
                  {kategoriList.map((k) => (
                    <option key={k.id} value={k.id}>
                      {k.nama}
                    </option>
                  ))}
                </select>
              </Field>
              <Field id="fp-satuan" label="Satuan" error={errors.satuan}>
                <select
                  {...ariaField("satuan")}
                  value={form.satuan}
                  onChange={(e) => set("satuan", e.target.value)}
                  className={inputClass}
                >
                  {SATUAN.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </Field>
            </div>
            <Field
              id="fp-deskripsi"
              label="Deskripsi"
              opsional
              error={errors.deskripsi}
              hint={`${form.deskripsi.length}/255 karakter`}
            >
              <textarea
                {...ariaField("deskripsi")}
                value={form.deskripsi}
                onChange={(e) => set("deskripsi", e.target.value)}
                rows={2}
                className={`${inputClass} h-auto py-2.5 ${errCls("deskripsi")}`}
              />
            </Field>
          </fieldset>

          <fieldset className="space-y-4">
            <legend className="mb-3 text-[12px] font-extrabold uppercase tracking-wider text-gray-500 dark:text-slate-400">
              Stok
            </legend>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                id="fp-stok"
                label={`Stok saat ini (${form.satuan})`}
                error={errors.stok}
                hint={isEdit ? "Perubahan stok dicatat di kartu stok." : "Jumlah barang yang ada sekarang."}
              >
                <input
                  {...ariaField("stok")}
                  inputMode="numeric"
                  value={form.stok}
                  onChange={(e) => set("stok", hanyaAngka(e.target.value))}
                  className={`${inputClass} ${errCls("stok")}`}
                />
              </Field>
              <Field
                id="fp-stok_minimum"
                label="Stok minimum"
                error={errors.stok_minimum}
                hint="Di bawah angka ini, produk ditandai Menipis."
              >
                <input
                  {...ariaField("stok_minimum")}
                  inputMode="numeric"
                  value={form.stok_minimum}
                  onChange={(e) => set("stok_minimum", hanyaAngka(e.target.value))}
                  className={`${inputClass} ${errCls("stok_minimum")}`}
                />
              </Field>
            </div>
          </fieldset>

          <fieldset className="space-y-4">
            <legend className="mb-3 text-[12px] font-extrabold uppercase tracking-wider text-gray-500 dark:text-slate-400">
              Harga
            </legend>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                id="fp-harga_beli"
                label="Harga beli (modal)"
                opsional
                error={errors.harga_beli}
                hint={form.harga_beli ? formatRupiah(form.harga_beli) : "Dipakai untuk menghitung keuntungan."}
              >
                <div className="relative">
                  <span
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-bold text-gray-500"
                    aria-hidden="true"
                  >
                    Rp
                  </span>
                  <input
                    {...ariaField("harga_beli")}
                    inputMode="numeric"
                    value={form.harga_beli}
                    onChange={(e) => set("harga_beli", hanyaAngka(e.target.value))}
                    className={`${inputClass} pl-10 ${errCls("harga_beli")}`}
                  />
                </div>
              </Field>
              <Field
                id="fp-harga"
                label="Harga jual"
                error={errors.harga}
                hint={form.harga ? formatRupiah(form.harga) : "Harga yang dibayar pembeli."}
              >
                <div className="relative">
                  <span
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-bold text-gray-500"
                    aria-hidden="true"
                  >
                    Rp
                  </span>
                  <input
                    {...ariaField("harga")}
                    inputMode="numeric"
                    value={form.harga}
                    onChange={(e) => set("harga", hanyaAngka(e.target.value))}
                    className={`${inputClass} pl-10 ${errCls("harga")}`}
                  />
                </div>
              </Field>
            </div>
            <div className="rounded-xl bg-gray-50 dark:bg-slate-800/60 px-4 py-3" aria-live="polite">
              <Margin hargaBeli={form.harga_beli} harga={form.harga} />
            </div>
          </fieldset>
        </div>

        <div className="grid grid-cols-2 sm:flex sm:justify-end gap-2 border-t border-gray-100 dark:border-slate-800 bg-gray-50 dark:bg-slate-900 px-5 py-4">
          <button type="button" onClick={onClose} disabled={loading} className={btn.secondary}>
            Batal
          </button>
          <button type="submit" disabled={loading} className={btn.primary}>
            {loading ? "Menyimpan…" : isEdit ? "Simpan perubahan" : "Tambah produk"}
          </button>
        </div>
      </form>
    </Dialog>
  );
};

export default FormProduk;
