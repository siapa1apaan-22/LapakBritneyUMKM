import { useEffect, useState } from "react";
import { FaWhatsapp } from "react-icons/fa";
import { FiCheckCircle, FiDownload, FiImage, FiPrinter, FiRotateCcw, FiUpload, FiX } from "react-icons/fi";
import { transaksiApi } from "../../Api/transaksiApi";
import { nomorWa, teksStruk } from "../../utils/teksStruk";
import AreaCetak from "../Struk/AreaCetak";
import { usePengaturanStruk } from "../../hooks/usePengaturanStruk";
import { cetakStruk, namaKasir } from "../../utils/pengaturanStruk";
import Dialog from "../UI/Dialog";
import FormError from "../UI/FormError";
import ModalKonfirmasiAksi from "../UI/ModalKonfirmasiAksi";
import { useToast } from "../UI/ToastProvider";
import { Skeleton, StatusBadge, btn } from "../UI/kit";
import {
  formatMetode,
  formatNoTransaksi,
  formatRupiah,
  formatSaluran,
  formatTanggal,
} from "../../utils/transaksiFormat";

const TIPE_GAMBAR = ["image/jpeg", "image/png", "image/webp"];
const MAKS_UKURAN = 5 * 1024 * 1024;

const Info = ({ label, children }) => (
  <div className="flex justify-between gap-4 py-2">
    <dt className="text-[13px] text-gray-500 dark:text-slate-400">{label}</dt>
    <dd className="text-right text-[13px] font-bold text-gray-900 dark:text-white">{children}</dd>
  </div>
);

// Bukti transfer: pratinjau, unduh, dan unggah/ganti foto bukti.
const BuktiTransfer = ({ trx, onTersimpan }) => {
  const toast = useToast();
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const inputId = `bukti-${trx.id}`;

  useEffect(() => {
    if (!file) return setPreview("");
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const pilih = (e) => {
    const f = e.target.files?.[0];
    setError("");
    if (!f) return setFile(null);
    if (!TIPE_GAMBAR.includes(f.type)) {
      setError("Pilih foto JPG, PNG, atau WEBP.");
      e.target.value = "";
      return setFile(null);
    }
    if (f.size > MAKS_UKURAN) {
      setError("Ukuran foto maksimal 5 MB.");
      e.target.value = "";
      return setFile(null);
    }
    setFile(f);
  };

  const simpan = async () => {
    if (!file) {
      setError("Pilih foto bukti transfer dulu.");
      document.getElementById(inputId)?.focus();
      return;
    }
    setLoading(true);
    try {
      await transaksiApi.uploadBuktiTransfer(trx.id, file);
      toast.success("Bukti transfer tersimpan di transaksi ini.", "Bukti tersimpan");
      setFile(null);
      onTersimpan();
    } catch (err) {
      setError(err.message || "Bukti transfer gagal disimpan.");
    } finally {
      setLoading(false);
    }
  };

  const gambar = preview || trx.gambar_bukti_bayar;

  return (
    <section aria-labelledby="judul-bukti" className="rounded-xl border border-gray-200 dark:border-slate-800 p-4">
      <h3 id="judul-bukti" className="flex items-center gap-2 text-[14px] font-extrabold text-gray-900 dark:text-white">
        <FiImage aria-hidden="true" className="text-brand-500" />
        Bukti transfer
      </h3>

      {gambar ? (
        <figure className="mt-3">
          <img
            src={gambar}
            alt={preview ? "Pratinjau bukti transfer yang dipilih" : `Bukti transfer ${formatNoTransaksi(trx.id)}`}
            className="max-h-64 w-full rounded-lg border border-gray-200 dark:border-slate-700 bg-gray-50 object-contain"
          />
          {!preview && (
            <a
              href={trx.gambar_bukti_bayar}
              download={`bukti-${formatNoTransaksi(trx.id)}`}
              className="mt-2 inline-flex items-center gap-1.5 text-[13px] font-bold text-brand-600 dark:text-brand-300 hover:underline"
            >
              <FiDownload aria-hidden="true" /> Unduh bukti
            </a>
          )}
        </figure>
      ) : (
        <p className="mt-1 text-[13px] text-gray-600 dark:text-slate-400">
          Belum ada bukti. Unggah foto atau tangkapan layar dari pelanggan.
        </p>
      )}

      <div className="mt-3 flex flex-col sm:flex-row sm:items-start gap-2">
        <div className="flex-1">
          <label htmlFor={inputId} className="sr-only">
            {trx.gambar_bukti_bayar ? "Ganti foto bukti transfer" : "Pilih foto bukti transfer"}
          </label>
          <input
            id={inputId}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={pilih}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? `${inputId}-err` : undefined}
            className="block w-full text-[13px] text-gray-700 dark:text-slate-300 file:mr-3 file:h-10 file:rounded-lg file:border-0 file:bg-brand-50 file:px-3 file:font-bold file:text-brand-700 dark:file:bg-brand-500/10 dark:file:text-brand-200"
          />
          <FormError id={`${inputId}-err`} message={error} />
        </div>
        <button type="button" onClick={simpan} disabled={loading} className={`${btn.secondary} h-10`}>
          <FiUpload aria-hidden="true" />
          {loading ? "Menyimpan…" : trx.gambar_bukti_bayar ? "Ganti bukti" : "Simpan bukti"}
        </button>
      </div>
    </section>
  );
};

const DetailTransaksi = ({ id, onClose, onBerubah }) => {
  const toast = useToast();
  const pengaturan = usePengaturanStruk();
  const [trx, setTrx] = useState(null);
  const [gagal, setGagal] = useState("");
  const [konfirmasi, setKonfirmasi] = useState(null);
  const [loadingStatus, setLoadingStatus] = useState(false);

  const muat = async (idTrx) => {
    try {
      const res = await transaksiApi.getById(idTrx);
      setTrx(res.data?.data || null);
    } catch (err) {
      setGagal(err.message || "Detail transaksi gagal dimuat.");
    }
  };

  useEffect(() => {
    if (!id) return;
    setTrx(null);
    setGagal("");
    muat(id);
  }, [id]);

  const ubahStatus = async () => {
    setLoadingStatus(true);
    try {
      await transaksiApi.updateStatusPembayaran(trx.id, konfirmasi);
      toast.success(
        konfirmasi === "lunas"
          ? `${formatNoTransaksi(trx.id)} ditandai lunas.`
          : `${formatNoTransaksi(trx.id)} dikembalikan ke belum bayar.`,
        "Status diperbarui",
      );
      setKonfirmasi(null);
      await muat(trx.id);
      onBerubah();
    } catch (err) {
      toast.error(err.message || "Status gagal diperbarui.", "Gagal");
    } finally {
      setLoadingStatus(false);
    }
  };

  const transfer = trx && trx.metode_pembayaran !== "tunai";
  const tanpaBukti = transfer && !trx.gambar_bukti_bayar;
  const wa = trx ? nomorWa(trx.no_whatsapp) : "";
  const waUrl = trx?.detail ? `https://wa.me/${wa}?text=${encodeURIComponent(teksStruk(trx, pengaturan))}` : "#";

  return (
    <>
      <Dialog open={Boolean(id)} onClose={onClose} labelledBy="dt-judul" variant="sheet" size="sm:max-w-xl">
        <div className="flex items-start justify-between gap-3 border-b border-gray-100 dark:border-slate-800 px-5 py-4">
          <div>
            <h2 id="dt-judul" className="text-[18px] font-extrabold text-gray-900 dark:text-white">
              {id ? formatNoTransaksi(id) : ""}
            </h2>
            {trx && (
              <div className="mt-1 flex flex-wrap items-center gap-2">
                <span className="text-[13px] text-gray-500 dark:text-slate-400">{formatTanggal(trx.tanggal)}</span>
                <StatusBadge status={trx.status_pembayaran} />
              </div>
            )}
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

        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4 space-y-5">
          {gagal ? (
            <p role="alert" className="text-sm font-semibold text-red-700 dark:text-red-300">
              {gagal}
            </p>
          ) : !trx ? (
            <div className="space-y-2" aria-hidden="true">
              <Skeleton className="h-6 w-1/2" />
              <Skeleton className="h-24" />
              <Skeleton className="h-16" />
            </div>
          ) : (
            <>
              <section aria-labelledby="dt-barang">
                <h3 id="dt-barang" className="sr-only">
                  Barang
                </h3>
                <ul className="divide-y divide-gray-100 dark:divide-slate-800">
                  {trx.detail.map((d) => (
                    <li key={d.id} className="flex justify-between gap-3 py-2.5">
                      <span className="min-w-0">
                        <span className="block text-[14px] font-bold text-gray-900 dark:text-white">
                          {d.nama_produk}
                        </span>
                        <span className="block text-[12px] text-gray-500 dark:text-slate-400 tabular-nums">
                          {d.jumlah} × {formatRupiah(d.harga_satuan)}
                        </span>
                      </span>
                      <span className="text-[14px] font-bold text-gray-900 dark:text-white tabular-nums">
                        {formatRupiah(d.subtotal)}
                      </span>
                    </li>
                  ))}
                </ul>
                <div className="mt-1 flex justify-between border-t-2 border-gray-900 dark:border-slate-200 pt-2.5">
                  <span className="text-[14px] font-extrabold text-gray-900 dark:text-white">Total</span>
                  <span className="text-[18px] font-extrabold text-gray-900 dark:text-white tabular-nums">
                    {formatRupiah(trx.total_bayar)}
                  </span>
                </div>
              </section>

              <dl className="divide-y divide-gray-100 dark:divide-slate-800 rounded-xl bg-gray-50 dark:bg-slate-800/50 px-4">
                <Info label="Pelanggan">{trx.nama_pelanggan || "Pembeli umum"}</Info>
                {trx.no_whatsapp && <Info label="WhatsApp">{trx.no_whatsapp}</Info>}
                <Info label="Saluran">{formatSaluran(trx.saluran)}</Info>
                <Info label="Pembayaran">{formatMetode(trx.metode_pembayaran)}</Info>
                {trx.uang_diterima ? (
                  <Info label="Uang diterima / kembali">
                    {formatRupiah(trx.uang_diterima)} / {formatRupiah(trx.kembalian)}
                  </Info>
                ) : null}
                {trx.nama_admin && <Info label="Dicatat oleh">{trx.nama_admin}</Info>}
              </dl>

              {trx.catatan && (
                <p className="rounded-xl border border-gray-200 dark:border-slate-800 px-4 py-3 text-[13px] text-gray-700 dark:text-slate-300">
                  <span className="font-bold">Catatan: </span>
                  {trx.catatan}
                </p>
              )}

              {transfer && (
                <BuktiTransfer
                  trx={trx}
                  onTersimpan={async () => {
                    await muat(trx.id);
                    onBerubah();
                  }}
                />
              )}
            </>
          )}
        </div>

        {trx && (
          <div className="grid grid-cols-2 sm:flex sm:justify-end gap-2 border-t border-gray-100 dark:border-slate-800 bg-gray-50 dark:bg-slate-900 px-5 py-4">
            <button type="button" onClick={() => cetakStruk(pengaturan.ukuran_kertas)} className={btn.secondary}>
              <FiPrinter aria-hidden="true" />
              Cetak struk
            </button>
            <a href={waUrl} target="_blank" rel="noreferrer" className={btn.secondary}>
              <FaWhatsapp aria-hidden="true" className="text-[#128c4b]" />
              {wa ? "Kirim struk" : "Bagikan struk"}
            </a>
            {transfer && trx.status_pembayaran === "belum_bayar" ? (
              <button
                type="button"
                onClick={() => setKonfirmasi("lunas")}
                className={`${btn.primary} col-span-2 sm:col-span-1`}
              >
                <FiCheckCircle aria-hidden="true" />
                Tandai lunas
              </button>
            ) : transfer ? (
              <button
                type="button"
                onClick={() => setKonfirmasi("belum_bayar")}
                className={`${btn.secondary} col-span-2 sm:col-span-1`}
              >
                <FiRotateCcw aria-hidden="true" />
                Batalkan lunas
              </button>
            ) : (
              <button type="button" onClick={onClose} className={`${btn.primary} col-span-2 sm:col-span-1`}>
                Selesai
              </button>
            )}
          </div>
        )}
        {trx?.detail && <AreaCetak transaksi={trx} pengaturan={pengaturan} kasir={trx.nama_admin || namaKasir()} />}
      </Dialog>

      <ModalKonfirmasiAksi
        open={Boolean(konfirmasi)}
        variant={konfirmasi === "lunas" && tanpaBukti ? "warning" : "info"}
        title={
          konfirmasi === "lunas"
            ? tanpaBukti
              ? "Tandai lunas tanpa bukti?"
              : "Tandai transaksi lunas?"
            : "Kembalikan ke belum bayar?"
        }
        message={
          konfirmasi === "lunas"
            ? tanpaBukti
              ? "Belum ada bukti transfer. Lanjutkan hanya jika uang sudah benar-benar masuk ke rekening. Catatan verifikasi akan ditambahkan otomatis."
              : "Pastikan nominal di bukti transfer sama dengan total transaksi."
            : "Transaksi akan masuk lagi ke daftar belum dibayar."
        }
        detail={
          trx
            ? `${formatNoTransaksi(trx.id)} · ${formatRupiah(trx.total_bayar)} · ${formatMetode(trx.metode_pembayaran)}`
            : ""
        }
        confirmText={konfirmasi === "lunas" ? "Ya, tandai lunas" : "Ya, kembalikan"}
        loading={loadingStatus}
        onClose={() => setKonfirmasi(null)}
        onConfirm={ubahStatus}
      />
    </>
  );
};

export default DetailTransaksi;
