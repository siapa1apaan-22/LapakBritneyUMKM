import { FiMinus, FiPlus, FiShoppingCart, FiTrash2, FiX } from "react-icons/fi";
import { FaWhatsapp, FaStore } from "react-icons/fa";
import { formatRupiah } from "./formatRupiah";
import FormError from "../UI/FormError";
import { inputClass } from "../UI/kit";

const METODE = [
  { value: "tunai", label: "Tunai", note: "Langsung lunas" },
  { value: "transfer_bca", label: "BCA", note: "Transfer" },
  { value: "transfer_bri", label: "BRI", note: "Transfer" },
  { value: "transfer_bni", label: "BNI", note: "Transfer" },
];

// Pecahan uang yang paling sering diterima kasir.
const pecahanCepat = (total) => {
  const pilihan = [total];
  [10000, 20000, 50000, 100000].forEach((kelipatan) => {
    const bulat = Math.ceil(total / kelipatan) * kelipatan;
    if (bulat > total && !pilihan.includes(bulat)) pilihan.push(bulat);
  });
  return pilihan.slice(0, 4);
};

const angkaSaja = (v) => String(v).replace(/[^0-9]/g, "");

const Pilihan = ({ name, value, current, onChange, children, tone = "brand" }) => {
  const aktif = value === current;
  return (
    <label
      className={`relative flex cursor-pointer items-center gap-2 rounded-xl border px-3 h-12 text-sm font-bold transition has-[:focus-visible]:outline has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-brand-400 ${
        aktif
          ? tone === "wa"
            ? "border-emerald-600 bg-emerald-50 text-emerald-800"
            : "border-brand-500 bg-brand-50 text-brand-700 dark:bg-brand-500/10"
          : "border-gray-300 dark:border-slate-700 text-gray-700 dark:text-slate-300 hover:bg-gray-50 dark:hover:bg-slate-800"
      }`}
    >
      <input
        type="radio"
        name={name}
        value={value}
        checked={aktif}
        onChange={() => onChange(value)}
        className="sr-only"
      />
      {children}
    </label>
  );
};

const PanelPesanan = ({
  daftarItem,
  onTambahQty,
  onKurangQty,
  onHapusItem,
  saluran,
  setSaluran,
  namaPelanggan,
  setNamaPelanggan,
  noWhatsapp,
  setNoWhatsapp,
  metodePembayaran,
  setMetodePembayaran,
  uangDiterima,
  setUangDiterima,
  catatan,
  setCatatan,
  totalJumlah,
  totalBayar,
  loadingSimpan,
  onSimpan,
  onReset,
  errors = {},
  onClearError,
  onClose,
}) => {
  const tunai = metodePembayaran === "tunai";
  const uang = Number(uangDiterima) || 0;
  const kembalian = uang - totalBayar;

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSimpan();
      }}
      noValidate
      className="flex flex-col h-full"
      aria-labelledby="judul-pesanan"
    >
      <div className="flex items-center justify-between gap-3 px-5 pt-5 pb-3 border-b border-gray-100 dark:border-slate-800">
        <div>
          <h2 id="judul-pesanan" className="text-[16px] font-extrabold text-gray-900 dark:text-white">
            Pesanan
          </h2>
          <p className="text-[13px] text-gray-500">
            {totalJumlah > 0 ? `${totalJumlah} barang · ${daftarItem.length} produk` : "Belum ada barang"}
          </p>
        </div>
        <div className="flex items-center gap-1">
          {daftarItem.length > 0 && (
            <button
              type="button"
              onClick={onReset}
              className="h-9 px-3 rounded-lg text-[13px] font-bold text-gray-600 hover:bg-gray-100 dark:hover:bg-slate-800"
            >
              Kosongkan
            </button>
          )}
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="w-10 h-10 rounded-xl flex items-center justify-center text-gray-600 hover:bg-gray-100"
              aria-label="Tutup pesanan"
            >
              <FiX size={20} />
            </button>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {/* Keranjang */}
        {daftarItem.length === 0 ? (
          <div className="px-5 py-8 text-center">
            <div className="mx-auto mb-2 w-11 h-11 rounded-2xl bg-gray-100 dark:bg-slate-800 text-gray-500 flex items-center justify-center">
              <FiShoppingCart size={20} aria-hidden="true" />
            </div>
            <p className="text-sm font-bold text-gray-800 dark:text-slate-200">Keranjang kosong</p>
            <p className="text-[13px] text-gray-500 mt-0.5">Ketuk produk untuk menambahkannya.</p>
            <FormError message={errors.keranjang} />
          </div>
        ) : (
          <ul className="divide-y divide-gray-100 dark:divide-slate-800" aria-label="Isi keranjang">
            {daftarItem.map((item) => (
              <li key={item.id_produk} className="px-5 py-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-gray-900 dark:text-white leading-snug">{item.nama_produk}</p>
                    <p className="tabular text-[12px] text-gray-500">
                      {formatRupiah(item.harga_satuan)} / {item.satuan}
                    </p>
                  </div>
                  <p className="tabular text-sm font-extrabold text-gray-900 dark:text-white whitespace-nowrap">
                    {formatRupiah(item.subtotal)}
                  </p>
                </div>
                <div className="mt-2 flex items-center justify-between">
                  <div className="flex items-center rounded-lg border border-gray-300 dark:border-slate-700 overflow-hidden">
                    <button
                      type="button"
                      onClick={() => onKurangQty(item)}
                      className="w-9 h-9 flex items-center justify-center text-gray-700 dark:text-slate-200 hover:bg-gray-100 dark:hover:bg-slate-800"
                      aria-label={`Kurangi ${item.nama_produk}`}
                    >
                      <FiMinus size={15} />
                    </button>
                    <span
                      className="tabular w-10 text-center text-sm font-extrabold"
                      aria-live="polite"
                      aria-label={`Jumlah ${item.jumlah}`}
                    >
                      {item.jumlah}
                    </span>
                    <button
                      type="button"
                      onClick={() => onTambahQty(item)}
                      disabled={Number(item.jumlah) >= Number(item.stok)}
                      className="w-9 h-9 flex items-center justify-center text-gray-700 dark:text-slate-200 hover:bg-gray-100 dark:hover:bg-slate-800 disabled:opacity-40"
                      aria-label={`Tambah ${item.nama_produk}`}
                    >
                      <FiPlus size={15} />
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => onHapusItem(item.id_produk)}
                    className="h-9 px-2.5 rounded-lg text-[13px] font-bold text-red-700 hover:bg-red-50 inline-flex items-center gap-1.5"
                  >
                    <FiTrash2 size={14} aria-hidden="true" />
                    Hapus
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}

        {/* Detail pembayaran */}
        <div className="px-5 py-4 space-y-4 border-t border-gray-100 dark:border-slate-800">
          <fieldset>
            <legend className="text-[13px] font-bold text-gray-800 dark:text-slate-200 mb-2">Saluran penjualan</legend>
            <div className="grid grid-cols-2 gap-2">
              <Pilihan name="saluran" value="langsung" current={saluran} onChange={setSaluran}>
                <FaStore aria-hidden="true" /> Di toko
              </Pilihan>
              <Pilihan name="saluran" value="whatsapp" current={saluran} onChange={setSaluran} tone="wa">
                <FaWhatsapp aria-hidden="true" /> WhatsApp
              </Pilihan>
            </div>
          </fieldset>

          <div className={saluran === "whatsapp" ? "grid grid-cols-1 gap-3" : ""}>
            <div>
              <label
                htmlFor="nama-pelanggan"
                className="block text-[13px] font-bold text-gray-800 dark:text-slate-200 mb-1.5"
              >
                Nama pelanggan{" "}
                {saluran === "whatsapp" ? (
                  <span className="text-red-700">*</span>
                ) : (
                  <span className="font-medium text-gray-500">(opsional)</span>
                )}
              </label>
              <input
                id="nama-pelanggan"
                type="text"
                value={namaPelanggan}
                onChange={(e) => {
                  setNamaPelanggan(e.target.value);
                  onClearError?.("namaPelanggan");
                }}
                maxLength={60}
                autoComplete="off"
                placeholder={saluran === "whatsapp" ? "Contoh: Rian" : "Kosongkan untuk pembeli umum"}
                aria-invalid={Boolean(errors.namaPelanggan)}
                aria-describedby={errors.namaPelanggan ? "err-nama-pelanggan" : undefined}
                className={`${inputClass} ${errors.namaPelanggan ? "!border-red-500" : ""}`}
              />
              <FormError id="err-nama-pelanggan" message={errors.namaPelanggan} />
            </div>

            {saluran === "whatsapp" && (
              <div>
                <label htmlFor="no-wa" className="block text-[13px] font-bold text-gray-800 dark:text-slate-200 mb-1.5">
                  Nomor WhatsApp <span className="text-red-700">*</span>
                </label>
                <input
                  id="no-wa"
                  type="tel"
                  inputMode="tel"
                  value={noWhatsapp}
                  onChange={(e) => {
                    setNoWhatsapp(e.target.value);
                    onClearError?.("noWhatsapp");
                  }}
                  placeholder="08123456789"
                  aria-invalid={Boolean(errors.noWhatsapp)}
                  aria-describedby={errors.noWhatsapp ? "err-no-wa" : "bantuan-no-wa"}
                  className={`${inputClass} ${errors.noWhatsapp ? "!border-red-500" : ""}`}
                />
                {errors.noWhatsapp ? (
                  <FormError id="err-no-wa" message={errors.noWhatsapp} />
                ) : (
                  <p id="bantuan-no-wa" className="text-[12px] text-gray-500 mt-1">
                    Dipakai untuk mengirim struk lewat WhatsApp.
                  </p>
                )}
              </div>
            )}
          </div>

          <fieldset>
            <legend className="text-[13px] font-bold text-gray-800 dark:text-slate-200 mb-2">Metode pembayaran</legend>
            <div className="grid grid-cols-4 gap-2">
              {METODE.map((m) => (
                <Pilihan
                  key={m.value}
                  name="metode"
                  value={m.value}
                  current={metodePembayaran}
                  onChange={setMetodePembayaran}
                >
                  <span className="w-full text-center">{m.label}</span>
                </Pilihan>
              ))}
            </div>
            {!tunai && (
              <p className="mt-2 text-[12px] text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                Status awal <b>belum bayar</b>. Unggah bukti dan tandai lunas di Log Transaksi.
              </p>
            )}
          </fieldset>

          {tunai && totalBayar > 0 && (
            <div>
              <label
                htmlFor="uang-diterima"
                className="block text-[13px] font-bold text-gray-800 dark:text-slate-200 mb-1.5"
              >
                Uang diterima <span className="font-medium text-gray-500">(opsional)</span>
              </label>
              <div className="relative">
                <span
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-bold text-gray-500"
                  aria-hidden="true"
                >
                  Rp
                </span>
                <input
                  id="uang-diterima"
                  type="text"
                  inputMode="numeric"
                  value={uangDiterima ? Number(uangDiterima).toLocaleString("id-ID") : ""}
                  onChange={(e) => {
                    setUangDiterima(angkaSaja(e.target.value).slice(0, 10));
                    onClearError?.("uangDiterima");
                  }}
                  placeholder="0"
                  aria-invalid={Boolean(errors.uangDiterima)}
                  aria-describedby={errors.uangDiterima ? "err-uang" : "info-kembalian"}
                  className={`${inputClass} tabular pl-10 ${errors.uangDiterima ? "!border-red-500" : ""}`}
                />
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5" role="group" aria-label="Isi cepat uang diterima">
                {pecahanCepat(totalBayar).map((n, i) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => {
                      setUangDiterima(String(n));
                      onClearError?.("uangDiterima");
                    }}
                    className="tabular h-8 px-2.5 rounded-lg border border-gray-300 dark:border-slate-700 text-[12px] font-bold text-gray-700 dark:text-slate-200 hover:bg-gray-50"
                  >
                    {i === 0 ? "Uang pas" : formatRupiah(n)}
                  </button>
                ))}
              </div>
              {errors.uangDiterima ? (
                <FormError id="err-uang" message={errors.uangDiterima} />
              ) : (
                uang > 0 && (
                  <p id="info-kembalian" className="tabular mt-2 text-sm" aria-live="polite">
                    {kembalian >= 0 ? (
                      <>
                        Kembalian <b className="text-emerald-700">{formatRupiah(kembalian)}</b>
                      </>
                    ) : (
                      <span className="text-red-700 font-semibold">Kurang {formatRupiah(-kembalian)}</span>
                    )}
                  </p>
                )
              )}
            </div>
          )}

          <div>
            <label
              htmlFor="catatan-trx"
              className="block text-[13px] font-bold text-gray-800 dark:text-slate-200 mb-1.5"
            >
              Catatan <span className="font-medium text-gray-500">(opsional)</span>
            </label>
            <textarea
              id="catatan-trx"
              rows={2}
              maxLength={200}
              value={catatan}
              onChange={(e) => setCatatan(e.target.value)}
              placeholder="Contoh: barang diambil sore"
              className={`${inputClass} h-auto py-2.5 resize-none`}
            />
          </div>
        </div>
      </div>

      {/* Total + simpan, selalu terlihat di bawah panel */}
      <div className="border-t border-gray-200 dark:border-slate-800 px-5 py-4 bg-gray-50/80 dark:bg-slate-900">
        <div className="flex items-end justify-between mb-3">
          <span className="text-sm font-bold text-gray-600 dark:text-slate-300">Total bayar</span>
          <span
            className="tabular text-[26px] leading-none font-extrabold text-gray-900 dark:text-white"
            aria-live="polite"
          >
            {formatRupiah(totalBayar)}
          </span>
        </div>
        <button
          type="submit"
          disabled={loadingSimpan}
          className="w-full h-12 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-extrabold text-[15px] disabled:opacity-50 active:scale-[0.99] transition"
        >
          {loadingSimpan ? "Menyimpan…" : "Simpan transaksi"}
        </button>
      </div>
    </form>
  );
};

export default PanelPesanan;
