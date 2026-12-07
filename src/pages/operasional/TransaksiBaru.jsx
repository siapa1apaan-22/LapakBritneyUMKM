import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { FiChevronUp, FiShoppingCart } from "react-icons/fi";
import { inventarisApi } from "../../Api/inventarisApi";
import { transaksiApi } from "../../Api/transaksiApi";
import TransaksiProdukPicker from "../../components/Transaksi/TransaksiProdukPicker";
import PanelPesanan from "../../components/Transaksi/PanelPesanan";
import StrukTransaksi from "../../components/Transaksi/StrukTransaksi";
import Dialog from "../../components/UI/Dialog";
import ResponsiveWrapper from "../../components/UI/ResponsiveWrapper";
import { useToast } from "../../components/UI/ToastProvider";
import { PageHeader } from "../../components/UI/kit";
import { formatRupiah } from "../../components/Transaksi/formatRupiah";
import { useMediaQuery } from "../../hooks/useMediaQuery";

const POLA_WA = /^(\+62|62|0)8[0-9]{7,13}$/;

const TransaksiBaru = () => {
  const toast = useToast();
  const searchRef = useRef(null);
  const layarLebar = useMediaQuery("(min-width: 1280px)");

  const [produkList, setProdukList] = useState([]);
  const [loadingProduk, setLoadingProduk] = useState(true);
  const [loadingSimpan, setLoadingSimpan] = useState(false);

  const [searchProduk, setSearchProduk] = useState("");
  const [kategoriAktif, setKategoriAktif] = useState("Semua");
  const [daftarItem, setDaftarItem] = useState([]);

  const [saluran, setSaluran] = useState("langsung");
  const [namaPelanggan, setNamaPelanggan] = useState("");
  const [noWhatsapp, setNoWhatsapp] = useState("");
  const [metodePembayaran, setMetodePembayaran] = useState("tunai");
  const [uangDiterima, setUangDiterima] = useState("");
  const [catatan, setCatatan] = useState("");

  const [formErrors, setFormErrors] = useState({});
  const [panelHpOpen, setPanelHpOpen] = useState(false);
  const [struk, setStruk] = useState(null);

  const totalJumlah = useMemo(() => daftarItem.reduce((t, i) => t + Number(i.jumlah), 0), [daftarItem]);
  const totalBayar = useMemo(() => daftarItem.reduce((t, i) => t + Number(i.subtotal), 0), [daftarItem]);

  const clearFormError = useCallback((field) => {
    setFormErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  }, []);

  const getProduk = useCallback(async () => {
    try {
      setLoadingProduk(true);
      const response = await inventarisApi.getAll({ page: 1, limit: 500 });
      setProdukList(response.data?.data || []);
    } catch (error) {
      toast.error(error.message || "Data produk gagal dimuat.", "Gagal Memuat Produk");
    } finally {
      setLoadingProduk(false);
    }
  }, [toast]);

  useEffect(() => {
    getProduk();
  }, [getProduk]);

  const getJumlahDiKeranjang = (idProduk) => {
    const item = daftarItem.find((c) => c.id_produk === idProduk);
    return item ? Number(item.jumlah) : 0;
  };

  const ubahJumlah = (idProduk, jumlahBaru) => {
    setDaftarItem((prev) =>
      jumlahBaru <= 0
        ? prev.filter((i) => i.id_produk !== idProduk)
        : prev.map((i) =>
            i.id_produk === idProduk ? { ...i, jumlah: jumlahBaru, subtotal: jumlahBaru * Number(i.harga_satuan) } : i,
          ),
    );
  };

  const handleTambahItem = (produk) => {
    const stok = Number(produk.stok) || 0;
    const jumlahLama = getJumlahDiKeranjang(produk.id);

    if (stok <= 0) {
      toast.warning(`${produk.nama} sedang habis.`, "Stok Habis");
      return;
    }
    if (jumlahLama + 1 > stok) {
      toast.warning(`Stok ${produk.nama} hanya ${stok} ${produk.satuan || "pcs"}.`, "Stok Tidak Cukup");
      return;
    }

    clearFormError("keranjang");
    if (jumlahLama > 0) {
      ubahJumlah(produk.id, jumlahLama + 1);
    } else {
      setDaftarItem((prev) => [
        ...prev,
        {
          id_produk: produk.id,
          nama_produk: produk.nama,
          jumlah: 1,
          harga_satuan: Number(produk.harga),
          subtotal: Number(produk.harga),
          stok,
          satuan: produk.satuan || "pcs",
          kategori: produk.kategori || "-",
        },
      ]);
    }
  };

  const handleTambahQty = (item) => {
    if (Number(item.jumlah) + 1 > Number(item.stok)) {
      toast.warning(`Jumlah ${item.nama_produk} sudah sama dengan stok tersedia.`, "Stok Tidak Cukup");
      return;
    }
    ubahJumlah(item.id_produk, Number(item.jumlah) + 1);
  };

  const resetForm = () => {
    setDaftarItem([]);
    setSearchProduk("");
    setKategoriAktif("Semua");
    setSaluran("langsung");
    setNamaPelanggan("");
    setNoWhatsapp("");
    setMetodePembayaran("tunai");
    setUangDiterima("");
    setCatatan("");
    setFormErrors({});
  };

  const validasi = () => {
    const errors = {};
    if (daftarItem.length === 0) errors.keranjang = "Tambahkan minimal 1 produk ke keranjang.";
    if (saluran === "whatsapp") {
      if (namaPelanggan.trim().length < 2) errors.namaPelanggan = "Nama pelanggan wajib diisi untuk pesanan WhatsApp.";
      const wa = noWhatsapp.trim().replace(/[\s-]/g, "");
      if (!wa) errors.noWhatsapp = "Nomor WhatsApp wajib diisi untuk pesanan WhatsApp.";
      else if (!POLA_WA.test(wa)) errors.noWhatsapp = "Nomor WhatsApp tidak valid. Contoh: 08123456789.";
    }
    if (metodePembayaran === "tunai" && uangDiterima && Number(uangDiterima) < totalBayar) {
      errors.uangDiterima = `Uang diterima kurang ${formatRupiah(totalBayar - Number(uangDiterima))}.`;
    }
    return errors;
  };

  const handleSimpan = async () => {
    const errors = validasi();
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      // Pindahkan fokus ke kolom pertama yang salah supaya mudah diperbaiki.
      const urutan = [
        ["namaPelanggan", "nama-pelanggan"],
        ["noWhatsapp", "no-wa"],
        ["uangDiterima", "uang-diterima"],
      ];
      const pertama = urutan.find(([k]) => errors[k]);
      if (pertama) document.getElementById(pertama[1])?.focus();
      else if (errors.keranjang) toast.warning(errors.keranjang, "Keranjang Kosong");
      return;
    }

    const noWa = saluran === "whatsapp" ? noWhatsapp.trim().replace(/[\s-]/g, "") : null;
    const payload = {
      pelanggan: namaPelanggan.trim() ? { nama: namaPelanggan.trim(), no_whatsapp: noWa } : null,
      saluran,
      metode_pembayaran: metodePembayaran,
      uang_diterima: metodePembayaran === "tunai" && uangDiterima ? Number(uangDiterima) : null,
      catatan: catatan.trim() || null,
      items: daftarItem.map((i) => ({ id_produk: i.id_produk, jumlah: Number(i.jumlah) })),
    };

    try {
      setLoadingSimpan(true);
      const res = await transaksiApi.create(payload);
      const data = res.data?.data;
      setPanelHpOpen(false);
      setStruk({ ...data, nama_pelanggan: payload.pelanggan?.nama || null, no_whatsapp: noWa });
      resetForm();
      getProduk();
    } catch (error) {
      toast.error(error.message || "Transaksi gagal disimpan.", "Transaksi Gagal");
    } finally {
      setLoadingSimpan(false);
    }
  };

  const panelProps = {
    daftarItem,
    onTambahQty: handleTambahQty,
    onKurangQty: (item) => ubahJumlah(item.id_produk, Number(item.jumlah) - 1),
    onHapusItem: (id) => ubahJumlah(id, 0),
    saluran,
    setSaluran: (v) => {
      setSaluran(v);
      if (v === "langsung") {
        setNoWhatsapp("");
        clearFormError("noWhatsapp");
        clearFormError("namaPelanggan");
      }
    },
    namaPelanggan,
    setNamaPelanggan,
    noWhatsapp,
    setNoWhatsapp,
    metodePembayaran,
    setMetodePembayaran: (v) => {
      setMetodePembayaran(v);
      if (v !== "tunai") {
        setUangDiterima("");
        clearFormError("uangDiterima");
      }
    },
    uangDiterima,
    setUangDiterima,
    catatan,
    setCatatan,
    totalJumlah,
    totalBayar,
    loadingSimpan,
    onSimpan: handleSimpan,
    onReset: resetForm,
    errors: formErrors,
    onClearError: clearFormError,
  };

  return (
    <ResponsiveWrapper className="max-w-[1500px] pb-24 xl:pb-8">
      <PageHeader
        title="Kasir"
        description="Ketuk produk untuk menambahkannya, isi pembayaran, lalu simpan. Stok berkurang otomatis."
      />

      <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_400px] gap-6 items-start">
        <TransaksiProdukPicker
          ref={searchRef}
          produkList={produkList}
          loading={loadingProduk}
          searchProduk={searchProduk}
          setSearchProduk={setSearchProduk}
          kategoriAktif={kategoriAktif}
          setKategoriAktif={setKategoriAktif}
          onTambahItem={handleTambahItem}
          getJumlahDiKeranjang={getJumlahDiKeranjang}
        />

        {/* Layar lebar: panel pesanan menempel di kanan */}
        {layarLebar && (
          <aside className="sticky top-20 h-[calc(100vh-6rem)] bg-white dark:bg-slate-900 rounded-2xl border border-gray-200/80 dark:border-slate-800 overflow-hidden">
            <PanelPesanan {...panelProps} />
          </aside>
        )}
      </div>

      {/* HP/tablet: bilah ringkas di atas menu bawah, buka panel pesanan sebagai lembar bawah */}
      {!layarLebar && (
        <>
          {/* pb-8: memberi ruang untuk tombol Kasir bulat yang menonjol di menu bawah */}
          <div className="fixed inset-x-0 bottom-16 z-20 px-3 pb-8 pointer-events-none">
            <button
              type="button"
              onClick={() => setPanelHpOpen(true)}
              className="pointer-events-auto w-full h-[60px] rounded-2xl bg-[linear-gradient(135deg,#0c4a6e_0%,#082f49_100%)] text-white shadow-[0_18px_34px_-14px_rgba(8,47,73,0.85)] ring-1 ring-white/10 flex items-center gap-3 pl-4 pr-2.5"
              aria-label={`Buka pesanan: ${totalJumlah} barang, total ${formatRupiah(totalBayar)}`}
            >
              <span className="min-w-0 flex-1 text-left">
                <span className="block text-[12px] font-semibold text-sky-100">
                  {totalJumlah > 0 ? `${totalJumlah} barang ditambahkan` : "Keranjang masih kosong"}
                </span>
                <span className="tabular block text-[17px] leading-tight font-extrabold">{formatRupiah(totalBayar)}</span>
              </span>
              <span className="inline-flex items-center gap-2 h-11 px-3.5 rounded-xl bg-white/10 ring-1 ring-white/15 text-[13px] font-extrabold">
                <span className="relative mr-2">
                  <FiShoppingCart size={19} aria-hidden="true" />
                  {totalJumlah > 0 && (
                    <span className="absolute -top-2 -right-2.5 min-w-5 h-5 px-1 rounded-full bg-sky-300 text-ink-950 text-[11px] font-extrabold flex items-center justify-center">
                      {totalJumlah}
                    </span>
                  )}
                </span>
                {totalJumlah > 0 ? "Bayar" : "Lihat"}
                <FiChevronUp aria-hidden="true" />
              </span>
            </button>
          </div>

          <Dialog
            open={panelHpOpen}
            onClose={() => setPanelHpOpen(false)}
            variant="sheet"
            labelledBy="judul-pesanan"
            className="h-[92vh] sm:h-[85vh]"
          >
            <PanelPesanan {...panelProps} onClose={() => setPanelHpOpen(false)} />
          </Dialog>
        </>
      )}

      <StrukTransaksi
        transaksi={struk}
        onClose={() => {
          setStruk(null);
          setTimeout(() => searchRef.current?.focus(), 50);
        }}
      />
    </ResponsiveWrapper>
  );
};

export default TransaksiBaru;
