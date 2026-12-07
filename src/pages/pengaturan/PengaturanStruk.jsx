// Halaman Struk & Printer: ukuran kertas, isi struk, dan cara mencetak.
// Pratinjau berubah langsung mengikuti isian, sebelum disimpan.
import { useEffect, useRef, useState } from "react";
import { FiAlertCircle, FiCheckCircle, FiMinus, FiPlus, FiPrinter, FiRotateCcw } from "react-icons/fi";
import { pengaturanApi } from "../../Api/pengaturanApi";
import AreaCetak from "../../components/Struk/AreaCetak";
import StrukKertas from "../../components/Struk/StrukKertas";
import FormError, { inputErrorClass } from "../../components/UI/FormError";
import ResponsiveWrapper from "../../components/UI/ResponsiveWrapper";
import { useToast } from "../../components/UI/ToastProvider";
import { Card, CardHeader, PageHeader, Skeleton, btn } from "../../components/UI/kit";
import { perbaruiPengaturanStruk } from "../../hooks/usePengaturanStruk";
import {
  BATAS_STRUK,
  STRUK_BAWAAN,
  TRANSAKSI_CONTOH,
  cetakStruk,
  namaKasir,
  rapikanStruk,
  validasiStruk,
} from "../../utils/pengaturanStruk";

const URUTAN_KOLOM = ["nama_toko", "keterangan", "alamat", "telepon", "teks_penutup", "catatan_kaki"];

const KERTAS = [
  { nilai: 58, judul: "58 mm", isi: "Printer kecil atau portabel. Paling banyak dipakai toko kecil.", lebar: 20 },
  { nilai: 80, judul: "80 mm", isi: "Printer kasir meja. Struk lebih lebar dan mudah dibaca.", lebar: 28 },
];

const HURUF = [
  { nilai: "kecil", judul: "Kecil" },
  { nilai: "normal", judul: "Normal" },
  { nilai: "besar", judul: "Besar" },
];

const dasarInput =
  "w-full rounded-xl border bg-white dark:bg-slate-900 px-3.5 text-sm text-gray-900 dark:text-white placeholder:text-gray-400 focus:ring-4 outline-none transition";

// Gambar kecil gulungan struk; lebarnya mengikuti ukuran kertas.
const GambarKertas = ({ lebar }) => (
  <svg viewBox="0 0 40 48" width="40" height="48" aria-hidden="true" className="shrink-0">
    <rect x="0" y="0" width="40" height="48" rx="10" className="fill-slate-100 dark:fill-slate-800" />
    <path
      d={`M${20 - lebar / 2} 9h${lebar}v26l-${lebar / 6} 3-${lebar / 6}-3-${lebar / 6} 3-${lebar / 6}-3-${lebar / 6} 3-${lebar / 6}-3z`}
      fill="#fff"
      stroke="#cbd5e1"
    />
    <rect x={20 - lebar / 2 + 3} y="14" width={lebar - 6} height="2" rx="1" fill="#94a3b8" />
    <rect x={20 - lebar / 2 + 3} y="19.5" width={lebar - 10} height="2" rx="1" fill="#cbd5e1" />
    <rect x={20 - lebar / 2 + 3} y="25" width={lebar - 6} height="2" rx="1" fill="#cbd5e1" />
  </svg>
);

// Saklar nyala/mati yang terbaca pembaca layar sebagai "switch".
const Saklar = ({ id, label, desc, checked, onChange }) => (
  <div className="flex items-start justify-between gap-4 py-3">
    <div className="min-w-0">
      <p id={`${id}-label`} className="text-[14px] font-bold text-gray-900 dark:text-white">
        {label}
      </p>
      {desc && (
        <p id={`${id}-desc`} className="mt-0.5 text-[12.5px] leading-relaxed text-gray-500 dark:text-slate-400">
          {desc}
        </p>
      )}
    </div>
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-labelledby={`${id}-label`}
      aria-describedby={desc ? `${id}-desc` : undefined}
      onClick={() => onChange(!checked)}
      className={`relative mt-0.5 h-7 w-12 shrink-0 rounded-full transition-colors outline-none focus-visible:ring-4 focus-visible:ring-brand-500/30 ${
        checked ? "bg-brand-600" : "bg-slate-300 dark:bg-slate-600"
      }`}
    >
      <span
        aria-hidden="true"
        className={`absolute top-0.5 left-0.5 h-6 w-6 rounded-full bg-[#fff] shadow-[0_1px_3px_rgba(15,23,42,0.35)] transition-transform ${
          checked ? "translate-x-5" : ""
        }`}
      />
    </button>
  </div>
);

// Kolom teks dengan penghitung karakter dan pesan kesalahan.
const Kolom = ({ k, label, wajib, hint, baris, nilai, error, onUbah, ...rest }) => {
  const id = `ps-${k}`;
  const panjang = String(nilai || "").length;
  const batas = BATAS_STRUK[k];
  const keterangan = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") || undefined;
  const Tag = baris ? "textarea" : "input";
  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-[13px] font-bold text-gray-800 dark:text-slate-200">
          {label}
          {wajib ? <span className="text-red-600"> *</span> : <span className="font-medium text-gray-400"> (opsional)</span>}
        </label>
        <span
          className={`text-[11.5px] tabular-nums ${panjang > batas ? "font-bold text-red-600" : "text-gray-400"}`}
          aria-hidden="true"
        >
          {panjang}/{batas}
        </span>
      </div>
      <Tag
        id={id}
        value={nilai}
        rows={baris}
        onChange={(e) => onUbah(k, e.target.value)}
        aria-invalid={Boolean(error)}
        aria-describedby={keterangan}
        aria-required={wajib || undefined}
        className={inputErrorClass(Boolean(error), `${dasarInput} ${baris ? "py-2.5 resize-y" : "h-11"}`)}
        {...rest}
      />
      {hint && (
        <p id={`${id}-hint`} className="mt-1 text-[12px] text-gray-500 dark:text-slate-400">
          {hint}
        </p>
      )}
      <FormError id={`${id}-error`} message={error} />
    </div>
  );
};

const PengaturanStruk = () => {
  const toast = useToast();
  const [form, setForm] = useState(STRUK_BAWAAN);
  const [tersimpan, setTersimpan] = useState(STRUK_BAWAAN);
  const [errors, setErrors] = useState({});
  const [memuat, setMemuat] = useState(true);
  const [menyimpan, setMenyimpan] = useState(false);
  const formRef = useRef(null);

  useEffect(() => {
    let aktif = true;
    pengaturanApi
      .getStruk()
      .then((res) => {
        if (!aktif) return;
        const data = rapikanStruk(res.data?.data);
        setForm(data);
        setTersimpan(data);
      })
      .catch((err) => toast.error(err.message || "Pengaturan struk gagal dimuat.", "Gagal memuat"))
      .finally(() => aktif && setMemuat(false));
    return () => {
      aktif = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const ubah = (k, v) => {
    const baru = { ...form, [k]: v };
    setForm(baru);
    // Pesan kesalahan hilang begitu isian sudah benar.
    if (errors[k] && !validasiStruk(baru)[k]) setErrors((e) => ({ ...e, [k]: undefined }));
  };

  const rapi = rapikanStruk(form);
  const berubah = JSON.stringify(rapi) !== JSON.stringify(tersimpan);

  const simpan = async (e) => {
    e.preventDefault();
    const kesalahan = validasiStruk(form);
    setErrors(kesalahan);
    const pertama = URUTAN_KOLOM.find((k) => kesalahan[k]);
    if (pertama) {
      formRef.current?.querySelector(`#ps-${pertama}`)?.focus();
      toast.error("Periksa lagi isian yang ditandai merah.", "Belum bisa disimpan");
      return;
    }
    setMenyimpan(true);
    try {
      const res = await pengaturanApi.updateStruk(rapi);
      const data = rapikanStruk(res.data?.data);
      setForm(data);
      setTersimpan(data);
      perbaruiPengaturanStruk(data);
      toast.success("Struk berikutnya memakai pengaturan ini.", "Pengaturan disimpan");
    } catch (err) {
      toast.error(err.message || "Pengaturan gagal disimpan.", "Gagal menyimpan");
    } finally {
      setMenyimpan(false);
    }
  };

  const kembalikanBawaan = () => {
    setForm(STRUK_BAWAAN);
    setErrors({});
    toast.info("Tekan Simpan untuk memakai pengaturan bawaan.", "Nilai bawaan dipasang");
  };

  return (
    <ResponsiveWrapper className="max-w-[1200px]">
      <PageHeader
        eyebrow="Akun"
        title="Struk & Printer"
        description="Atur ukuran kertas, isi struk, dan cara mencetaknya. Pratinjau berubah langsung saat Anda mengisi."
      />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start">
        {/* Pratinjau: di atas pada HP, menempel di kanan pada layar lebar */}
        <Card className="lg:order-last lg:sticky lg:top-24" aria-labelledby="ps-pratinjau">
          <CardHeader
            id="ps-pratinjau"
            glyph="struk"
            hue="teal"
            title="Pratinjau"
            description={`Contoh struk di kertas ${rapi.ukuran_kertas} mm`}
          />
          <div className="px-5 pb-5">
            <div className="flex justify-center overflow-x-auto rounded-2xl bg-slate-100 dark:bg-slate-800 px-2 py-5">
              {memuat ? (
                <Skeleton className="h-96 w-[219px]" />
              ) : (
                <StrukKertas
                  transaksi={TRANSAKSI_CONTOH}
                  pengaturan={rapi}
                  kasir={namaKasir()}
                  className="shrink-0 rounded-sm shadow-[0_1px_2px_rgba(15,23,42,0.08),0_14px_30px_-16px_rgba(15,23,42,0.4)]"
                />
              )}
            </div>
            <button
              type="button"
              disabled={memuat}
              onClick={() => cetakStruk(rapi.ukuran_kertas)}
              className={`${btn.secondary} mt-3 w-full`}
            >
              <FiPrinter aria-hidden="true" /> Cetak tes
            </button>
            <p className="mt-2 text-center text-[12px] text-gray-500 dark:text-slate-400">
              Cetak tes memakai isian di halaman ini, walau belum disimpan.
            </p>
          </div>
        </Card>

        <form ref={formRef} onSubmit={simpan} noValidate className="space-y-6 min-w-0">
          <Card aria-labelledby="ps-kertas">
            <CardHeader
              id="ps-kertas"
              glyph="printer"
              hue="emerald"
              title="Kertas & printer"
              description="Samakan dengan lebar kertas di printer thermal Anda."
            />
            <div className="space-y-5 px-5 pb-4">
              <fieldset>
                <legend className="mb-2 text-[13px] font-bold text-gray-800 dark:text-slate-200">Ukuran kertas</legend>
                <div className="grid gap-2 sm:grid-cols-2">
                  {KERTAS.map((k) => (
                    <label
                      key={k.nilai}
                      className="flex cursor-pointer items-start gap-3 rounded-2xl border-2 border-slate-200 dark:border-slate-700 p-3.5 transition has-[:checked]:border-brand-500 has-[:checked]:bg-brand-50 dark:has-[:checked]:bg-brand-500/10 has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-brand-500/25"
                    >
                      <input
                        type="radio"
                        name="ukuran_kertas"
                        value={k.nilai}
                        checked={form.ukuran_kertas === k.nilai}
                        onChange={() => ubah("ukuran_kertas", k.nilai)}
                        className="sr-only"
                      />
                      <GambarKertas lebar={k.lebar} />
                      <span className="min-w-0 flex-1">
                        <span className="block text-[15px] font-extrabold text-gray-900 dark:text-white">{k.judul}</span>
                        <span className="mt-0.5 block text-[12.5px] leading-relaxed text-gray-500 dark:text-slate-400">
                          {k.isi}
                        </span>
                      </span>
                      <span
                        aria-hidden="true"
                        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${
                          form.ukuran_kertas === k.nilai ? "border-brand-600" : "border-slate-300 dark:border-slate-600"
                        }`}
                      >
                        {form.ukuran_kertas === k.nilai && <span className="h-2.5 w-2.5 rounded-full bg-brand-600" />}
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <fieldset>
                <legend className="mb-2 text-[13px] font-bold text-gray-800 dark:text-slate-200">Ukuran huruf</legend>
                <div className="grid grid-cols-3 gap-1 rounded-xl bg-slate-100 dark:bg-slate-800 p-1">
                  {HURUF.map((h) => (
                    <label
                      key={h.nilai}
                      className="flex h-10 cursor-pointer items-center justify-center rounded-lg text-[13px] font-bold text-gray-600 dark:text-slate-300 transition has-[:checked]:bg-[#fff] has-[:checked]:text-brand-700 has-[:checked]:shadow-sm dark:has-[:checked]:bg-slate-950 dark:has-[:checked]:text-brand-300 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand-500"
                    >
                      <input
                        type="radio"
                        name="ukuran_huruf"
                        value={h.nilai}
                        checked={form.ukuran_huruf === h.nilai}
                        onChange={() => ubah("ukuran_huruf", h.nilai)}
                        className="sr-only"
                      />
                      {h.judul}
                    </label>
                  ))}
                </div>
              </fieldset>

              <div className="flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <p id="ps-salinan-label" className="text-[14px] font-bold text-gray-900 dark:text-white">
                    Jumlah salinan
                  </p>
                  <p className="mt-0.5 text-[12.5px] leading-relaxed text-gray-500 dark:text-slate-400">
                    Misalnya 2: satu untuk pembeli, satu untuk arsip toko.
                  </p>
                </div>
                <div role="group" aria-labelledby="ps-salinan-label" className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    aria-label="Kurangi salinan"
                    disabled={form.jumlah_salinan <= 1}
                    onClick={() => ubah("jumlah_salinan", form.jumlah_salinan - 1)}
                    className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 text-gray-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40"
                  >
                    <FiMinus aria-hidden="true" />
                  </button>
                  <output
                    aria-live="polite"
                    className="w-9 text-center text-[17px] font-extrabold tabular-nums text-gray-900 dark:text-white"
                  >
                    {form.jumlah_salinan}
                  </output>
                  <button
                    type="button"
                    aria-label="Tambah salinan"
                    disabled={form.jumlah_salinan >= 3}
                    onClick={() => ubah("jumlah_salinan", form.jumlah_salinan + 1)}
                    className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 text-gray-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40"
                  >
                    <FiPlus aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="border-t border-slate-100 dark:border-slate-800">
                <Saklar
                  id="ps-otomatis"
                  label="Cetak otomatis setelah bayar"
                  desc="Jendela cetak langsung terbuka begitu transaksi di kasir selesai."
                  checked={form.cetak_otomatis}
                  onChange={(v) => ubah("cetak_otomatis", v)}
                />
              </div>
            </div>
          </Card>

          <Card aria-labelledby="ps-kepala">
            <CardHeader
              id="ps-kepala"
              glyph="tas"
              hue="sky"
              title="Kepala struk"
              description="Identitas toko di bagian atas struk."
            />
            <div className="space-y-4 px-5 pb-5">
              <div className="border-b border-slate-100 dark:border-slate-800">
                <Saklar
                  id="ps-logo"
                  label="Tampilkan logo"
                  desc="Logo dicetak hitam putih supaya jelas di kertas thermal."
                  checked={form.tampil_logo}
                  onChange={(v) => ubah("tampil_logo", v)}
                />
              </div>
              {memuat ? (
                <div className="space-y-3" aria-hidden="true">
                  <Skeleton className="h-11" />
                  <Skeleton className="h-11" />
                </div>
              ) : (
                <>
                  <Kolom
                    k="nama_toko"
                    label="Nama toko"
                    wajib
                    nilai={form.nama_toko}
                    error={errors.nama_toko}
                    onUbah={ubah}
                    autoComplete="organization"
                  />
                  <Kolom
                    k="keterangan"
                    label="Keterangan singkat"
                    hint="Contoh: jenis barang yang dijual."
                    nilai={form.keterangan}
                    error={errors.keterangan}
                    onUbah={ubah}
                  />
                  <Kolom
                    k="alamat"
                    label="Alamat"
                    baris={2}
                    nilai={form.alamat}
                    error={errors.alamat}
                    onUbah={ubah}
                    autoComplete="street-address"
                  />
                  <Kolom
                    k="telepon"
                    label="Nomor telepon atau WhatsApp"
                    nilai={form.telepon}
                    error={errors.telepon}
                    onUbah={ubah}
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    placeholder="0812-3456-7890"
                  />
                </>
              )}
            </div>
          </Card>

          <Card aria-labelledby="ps-isi">
            <CardHeader
              id="ps-isi"
              glyph="struk"
              hue="teal"
              title="Isi struk"
              description="Pilih keterangan yang ikut tercetak. Daftar barang dan total selalu tercetak."
            />
            <div className="divide-y divide-slate-100 dark:divide-slate-800 px-5 pb-2">
              <Saklar
                id="ps-kasir"
                label="Nama kasir"
                checked={form.tampil_kasir}
                onChange={(v) => ubah("tampil_kasir", v)}
              />
              <Saklar
                id="ps-pelanggan"
                label="Nama pelanggan"
                desc="Hanya muncul kalau nama pelanggan diisi saat transaksi."
                checked={form.tampil_pelanggan}
                onChange={(v) => ubah("tampil_pelanggan", v)}
              />
              <Saklar
                id="ps-pembayaran"
                label="Metode dan status pembayaran"
                desc="Contoh: Tunai · LUNAS, atau BCA · BELUM BAYAR."
                checked={form.tampil_pembayaran}
                onChange={(v) => ubah("tampil_pembayaran", v)}
              />
              <Saklar
                id="ps-kembalian"
                label="Uang tunai dan kembalian"
                desc="Hanya untuk pembayaran tunai."
                checked={form.tampil_kembalian}
                onChange={(v) => ubah("tampil_kembalian", v)}
              />
            </div>
          </Card>

          <Card aria-labelledby="ps-kaki">
            <CardHeader
              id="ps-kaki"
              glyph="sukses"
              hue="violet"
              title="Kaki struk"
              description="Pesan di bagian bawah struk."
            />
            <div className="space-y-4 px-5 pb-5">
              {memuat ? (
                <Skeleton className="h-11" />
              ) : (
                <>
                  <Kolom
                    k="teks_penutup"
                    label="Ucapan penutup"
                    nilai={form.teks_penutup}
                    error={errors.teks_penutup}
                    onUbah={ubah}
                  />
                  <Kolom
                    k="catatan_kaki"
                    label="Catatan tambahan"
                    hint="Contoh: aturan garansi atau penukaran barang."
                    baris={3}
                    nilai={form.catatan_kaki}
                    error={errors.catatan_kaki}
                    onUbah={ubah}
                  />
                </>
              )}
            </div>
          </Card>

          <Card aria-labelledby="ps-cara">
            <CardHeader
              id="ps-cara"
              glyph="lampu"
              hue="amber"
              title="Cara mencetak"
              description="Struk dicetak lewat jendela cetak browser."
            />
            <ol className="space-y-3 px-5 pb-5 text-[13.5px] leading-relaxed text-gray-700 dark:text-slate-300">
              {[
                "Sambungkan printer thermal ke komputer atau HP (kabel USB atau Bluetooth), lalu pasang driver-nya sampai printer muncul di daftar printer.",
                "Tekan Cetak struk. Di jendela cetak, pilih printer thermal tersebut.",
                "Atur Margin: Tidak ada (None), Skala: 100%, dan matikan Header dan footer. Cukup sekali, browser biasanya mengingatnya.",
                "Belum punya printer? Pilih Simpan sebagai PDF untuk menyimpan struk.",
              ].map((teks, i) => (
                <li key={i} className="flex gap-3">
                  <span
                    aria-hidden="true"
                    className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-amber-100 dark:bg-amber-500/15 text-[12px] font-extrabold text-amber-800 dark:text-amber-300"
                  >
                    {i + 1}
                  </span>
                  <span>{teks}</span>
                </li>
              ))}
            </ol>
          </Card>

          <button
            type="button"
            onClick={kembalikanBawaan}
            className="inline-flex items-center gap-2 text-[13px] font-bold text-gray-600 dark:text-slate-300 hover:text-brand-700 dark:hover:text-brand-300"
          >
            <FiRotateCcw aria-hidden="true" /> Kembalikan semua ke pengaturan bawaan
          </button>

          {/* Bilah simpan menempel di bawah supaya selalu terjangkau, juga di HP */}
          <div className="sticky bottom-24 lg:bottom-4 z-10 flex items-center justify-between gap-3 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white/95 dark:bg-slate-900/95 backdrop-blur px-4 py-3 shadow-[0_16px_36px_-18px_rgba(15,34,56,0.45)]">
            <p
              aria-live="polite"
              className={`inline-flex min-w-0 items-center gap-2 text-[13px] font-semibold ${
                berubah ? "text-amber-700 dark:text-amber-300" : "text-emerald-700 dark:text-emerald-300"
              }`}
            >
              {berubah ? (
                <>
                  <FiAlertCircle className="shrink-0" aria-hidden="true" /> Ada perubahan belum disimpan
                </>
              ) : (
                <>
                  <FiCheckCircle className="shrink-0" aria-hidden="true" /> Semua sudah tersimpan
                </>
              )}
            </p>
            <button type="submit" disabled={memuat || menyimpan || !berubah} className={`${btn.primary} shrink-0`}>
              {menyimpan ? "Menyimpan…" : "Simpan"}
            </button>
          </div>
        </form>
      </div>

      {!memuat && <AreaCetak transaksi={TRANSAKSI_CONTOH} pengaturan={rapi} kasir={namaKasir()} />}
    </ResponsiveWrapper>
  );
};

export default PengaturanStruk;
