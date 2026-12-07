import { forwardRef, useMemo } from "react";
import { FiPackage, FiPlus, FiSearch } from "react-icons/fi";
import { formatRupiah } from "./formatRupiah";
import { Card } from "../UI/kit";
import { IconTile } from "../UI/AppIcon";
import { ikonKategori } from "../UI/appIconData";

// Satu kartu = satu tombol besar, mudah diketuk di HP dan bisa dipilih dengan keyboard.
const ProdukTile = ({ produk, jumlahDiKeranjang, onTambahItem }) => {
  const stok = Number(produk.stok) || 0;
  const habis = stok <= 0;
  const menipis = !habis && stok <= Number(produk.stok_minimum);
  const penuh = !habis && jumlahDiKeranjang >= stok;
  const sisa = stok - jumlahDiKeranjang;

  return (
    <button
      type="button"
      onClick={() => onTambahItem(produk)}
      disabled={habis || penuh}
      aria-label={`${produk.nama}, ${formatRupiah(produk.harga)}, stok ${stok}${jumlahDiKeranjang ? `, ${jumlahDiKeranjang} di keranjang` : ""}`}
      className={`group relative flex flex-col text-left rounded-2xl border p-3 sm:p-3.5 min-h-[150px] transition ${
        jumlahDiKeranjang > 0
          ? "border-brand-500 bg-brand-50/60 dark:bg-brand-500/10 shadow-[0_10px_24px_-16px_rgba(2,119,182,0.8)]"
          : "border-slate-200/80 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-brand-300 hover:shadow-[0_12px_28px_-18px_rgba(15,34,56,0.35)]"
      } disabled:cursor-not-allowed disabled:opacity-55 disabled:hover:shadow-none active:scale-[0.98]`}
    >
      {jumlahDiKeranjang > 0 && (
        <span className="absolute -top-2 -right-2 min-w-6 h-6 px-1.5 rounded-full bg-brand-500 text-white text-[12px] font-extrabold flex items-center justify-center shadow">
          {jumlahDiKeranjang}
        </span>
      )}

      <span className="flex items-center gap-2 min-w-0">
        <IconTile {...ikonKategori(produk.kategori)} size={34} />
        <span className="min-w-0 text-[10.5px] leading-tight font-bold uppercase tracking-wide text-gray-500 line-clamp-2">
          {produk.kategori || "Tanpa kategori"}
        </span>
      </span>
      <span className="mt-2 text-[14px] font-bold leading-snug text-gray-900 dark:text-white line-clamp-2">
        {produk.nama}
      </span>

      <span className="mt-auto pt-2 flex items-end justify-between gap-2">
        <span>
          <span className="tabular block text-[15px] font-extrabold text-gray-900 dark:text-white">
            {formatRupiah(produk.harga)}
          </span>
          <span
            className={`block text-[12px] font-semibold ${
              habis ? "text-red-700" : menipis ? "text-amber-700" : "text-gray-500"
            }`}
          >
            {habis ? "Stok habis" : `Sisa ${sisa} ${produk.satuan || "pcs"}`}
          </span>
        </span>
        {!habis && (
          <span
            aria-hidden="true"
            className="w-9 h-9 shrink-0 rounded-xl bg-linear-to-b from-brand-500 to-brand-600 text-white flex items-center justify-center shadow-[0_6px_14px_-6px_rgba(2,119,182,0.8)] group-hover:from-brand-600 group-hover:to-brand-700 group-disabled:from-gray-300 group-disabled:to-gray-300"
          >
            <FiPlus size={16} />
          </span>
        )}
      </span>
    </button>
  );
};

const TransaksiProdukPicker = forwardRef(
  (
    {
      produkList,
      loading,
      searchProduk,
      setSearchProduk,
      kategoriAktif,
      setKategoriAktif,
      onTambahItem,
      getJumlahDiKeranjang,
    },
    searchRef,
  ) => {
    const kategoriList = useMemo(
      () => ["Semua", ...new Set(produkList.map((p) => p.kategori || "Tanpa kategori"))],
      [produkList],
    );

    const produkTampil = useMemo(() => {
      const keyword = searchProduk.trim().toLowerCase();
      return produkList
        .filter((p) => {
          const kategori = p.kategori || "Tanpa kategori";
          const cocokKategori = kategoriAktif === "Semua" || kategori === kategoriAktif;
          const cocokSearch =
            !keyword ||
            p.nama?.toLowerCase().includes(keyword) ||
            p.deskripsi?.toLowerCase().includes(keyword) ||
            kategori.toLowerCase().includes(keyword);
          return cocokKategori && cocokSearch;
        })
        .sort((a, b) => {
          const habisA = Number(a.stok) <= 0;
          const habisB = Number(b.stok) <= 0;
          if (habisA !== habisB) return habisA ? 1 : -1;
          return a.nama.localeCompare(b.nama);
        });
    }, [produkList, searchProduk, kategoriAktif]);

    // Enter di kolom cari = tambahkan produk teratas yang masih ada stoknya.
    const handleKeyDown = (e) => {
      if (e.key !== "Enter") return;
      e.preventDefault();
      const pertama = produkTampil.find((p) => Number(p.stok) - getJumlahDiKeranjang(p.id) > 0);
      if (pertama) onTambahItem(pertama);
    };

    return (
      <Card className="overflow-hidden" aria-labelledby="judul-pilih-produk">
        <div className="p-4 sm:p-5 border-b border-gray-100 dark:border-slate-800 space-y-3">
          <div className="flex items-baseline justify-between gap-3">
            <h2 id="judul-pilih-produk" className="text-[16px] font-extrabold text-gray-900 dark:text-white">
              Pilih produk
            </h2>
            <p className="text-[13px] text-gray-500" aria-live="polite">
              {produkTampil.length} produk
            </p>
          </div>

          <div className="relative">
            <label htmlFor="cari-produk-kasir" className="sr-only">
              Cari produk
            </label>
            <FiSearch
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500"
              size={16}
              aria-hidden="true"
            />
            <input
              id="cari-produk-kasir"
              ref={searchRef}
              type="search"
              value={searchProduk}
              onChange={(e) => setSearchProduk(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Cari nama produk, lalu Enter untuk menambah"
              aria-describedby="petunjuk-cari-kasir"
              className="w-full h-11 pl-10 pr-4 rounded-xl border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-gray-900 dark:text-slate-100 placeholder:text-gray-400 focus:border-brand-500 focus:ring-4 focus:ring-brand-500/15 outline-none"
            />
            <span id="petunjuk-cari-kasir" className="sr-only">
              Tekan Enter untuk menambahkan produk teratas ke keranjang.
            </span>
          </div>

          <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1" role="group" aria-label="Filter kategori">
            {kategoriList.map((kategori) => (
              <button
                key={kategori}
                type="button"
                onClick={() => setKategoriAktif(kategori)}
                aria-pressed={kategoriAktif === kategori}
                className={`shrink-0 h-9 px-3.5 rounded-full text-[13px] font-bold border transition ${
                  kategoriAktif === kategori
                    ? "bg-brand-600 text-white border-brand-600 shadow-[0_6px_14px_-8px_rgba(3,105,161,0.9)]"
                    : "bg-white dark:bg-slate-900 text-gray-700 dark:text-slate-300 border-gray-300 dark:border-slate-700 hover:bg-gray-50"
                }`}
              >
                {kategori}
              </button>
            ))}
          </div>
        </div>

        <div className="p-3 sm:p-4">
          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 2xl:grid-cols-4 gap-3">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="h-[150px] rounded-2xl bg-gray-100 dark:bg-slate-800 animate-pulse" />
              ))}
            </div>
          ) : produkTampil.length === 0 ? (
            <div className="py-14 text-center">
              <div className="mx-auto mb-3 w-12 h-12 rounded-2xl bg-gray-100 dark:bg-slate-800 text-gray-500 flex items-center justify-center">
                <FiPackage size={22} aria-hidden="true" />
              </div>
              <p className="text-sm font-bold text-gray-800 dark:text-slate-200">Produk tidak ditemukan</p>
              <p className="text-[13px] text-gray-500 mt-1">Coba kata kunci atau kategori lain.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 2xl:grid-cols-4 gap-3">
              {produkTampil.map((produk) => (
                <ProdukTile
                  key={produk.id}
                  produk={produk}
                  jumlahDiKeranjang={getJumlahDiKeranjang(produk.id)}
                  onTambahItem={onTambahItem}
                />
              ))}
            </div>
          )}
        </div>
      </Card>
    );
  },
);

TransaksiProdukPicker.displayName = "TransaksiProdukPicker";

export default TransaksiProdukPicker;
