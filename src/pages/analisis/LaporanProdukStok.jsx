import { useEffect, useMemo, useState } from "react";
import { FaFileExcel, FaFilePdf, FaInfoCircle, FaSyncAlt } from "react-icons/fa";
import { laporanApi } from "../../Api/laporanApi";
import LaporanFilterBar from "../../components/Laporan/LaporanFilterBar";
import LaporanTable from "../../components/Laporan/LaporanTable";
import ModalKonfirmasiAksi from "../../components/UI/ModalKonfirmasiAksi";
import ResponsiveWrapper from "../../components/UI/ResponsiveWrapper";
import { useToast } from "../../components/UI/ToastProvider";
import { getTodayString, validateDateRange, validateSearchLength } from "../../utils/laporanValidation";
import { exportReportToPDF, exportReportToExcel, formatTanggalExport } from "../../utils/reportExportTemplate";

const today = getTodayString;

const tabs = {
  stok: "Stok Saat Ini",
  masuk: "Barang Masuk",
  keluar: "Barang Keluar",
  mutasi: "Mutasi Stok",
};

const columns = {
  stok: [
    { key: "produk", label: "Produk" },
    { key: "kategori", label: "Kategori" },
    { key: "stok", label: "Stok" },
    { key: "satuan", label: "Satuan" },
    { key: "stok_minimum", label: "Minimum" },
    { key: "status_stok", label: "Status" },
    { key: "harga", label: "Harga Jual", type: "money" },
  ],
  masuk: [
    { key: "tanggal", label: "Tanggal", type: "date" },
    { key: "produk", label: "Produk" },
    { key: "kategori", label: "Kategori" },
    { key: "jumlah", label: "Masuk" },
    { key: "satuan", label: "Satuan" },
    { key: "stok_sebelum", label: "Sebelum" },
    { key: "stok_sesudah", label: "Sesudah" },
    { key: "keterangan", label: "Keterangan" },
    { key: "admin", label: "Admin" },
  ],
  keluar: [
    { key: "tanggal", label: "Tanggal", type: "date" },
    { key: "produk", label: "Produk" },
    { key: "kategori", label: "Kategori" },
    { key: "jumlah", label: "Keluar" },
    { key: "satuan", label: "Satuan" },
    { key: "stok_sebelum", label: "Sebelum" },
    { key: "stok_sesudah", label: "Sesudah" },
    { key: "keterangan", label: "Keterangan" },
    { key: "admin", label: "Admin" },
  ],
  mutasi: [
    { key: "tanggal", label: "Tanggal", type: "date" },
    { key: "produk", label: "Produk" },
    { key: "kategori", label: "Kategori" },
    { key: "jenis", label: "Jenis" },
    { key: "jumlah", label: "Jumlah" },
    { key: "satuan", label: "Satuan" },
    { key: "stok_sebelum", label: "Sebelum" },
    { key: "stok_sesudah", label: "Sesudah" },
    { key: "keterangan", label: "Keterangan" },
    { key: "admin", label: "Admin" },
  ],
};

const sanitizeText = (value) => value.replace(/[<>]/g, "").slice(0, 60);

const LaporanProdukStok = () => {
  const toast = useToast();
  const [tab, setTab] = useState("stok");
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingExport, setLoadingExport] = useState(false);

  const [startDate, setStartDate] = useState(today());
  const [endDate, setEndDate] = useState(today());
  const [search, setSearch] = useState("");
  const [kategori, setKategori] = useState("");
  const [statusStok, setStatusStok] = useState("");

  const [aksiExport, setAksiExport] = useState(null);
  const [filterErrors, setFilterErrors] = useState({});

  const namaLaporan = tabs[tab];
  const activeColumns = columns[tab] || [];

  const showDateFilter = tab !== "stok";
  const showStatusStok = tab === "stok";

  const params = useMemo(() => {
    const payload = {
      search: search.trim() || undefined,
      kategori: kategori.trim() || undefined,
    };

    if (tab !== "stok") {
      payload.start_date = startDate;
      payload.end_date = endDate;
    }

    if (tab === "stok") {
      payload.status_stok = statusStok || undefined;
    }

    return payload;
  }, [tab, startDate, endDate, search, kategori, statusStok]);

  const periodText =
    tab === "stok"
      ? "Periode Laporan: Kondisi stok saat laporan dibuat"
      : `Periode Laporan: ${formatTanggalExport(startDate)} - ${formatTanggalExport(endDate)}`;

  const summaryItems = [
    {
      label: "Total Data",
      value: data.length,
      note: "Jumlah baris laporan",
    },
    {
      label: "Jenis Laporan",
      value: namaLaporan,
      note: "Kategori laporan aktif",
    },
    {
      label: "Filter Produk",
      value: search || "Semua",
      note: "Berdasarkan pencarian",
    },
    {
      label: "Kategori",
      value: kategori || "Semua",
      note: "Kategori produk",
    },
  ];

  const validateInput = () => {
    const todayDate = today();
    let errors = { ...validateSearchLength(search) };

    if (kategori.length > 60) {
      errors = { ...errors, kategori: "Kategori maksimal 60 karakter." };
    }

    if (tab !== "stok") {
      errors = {
        ...errors,
        ...validateDateRange({ startDate, endDate, todayDate }),
      };
    }

    return errors;
  };

  const fetchData = async () => {
    const errors = validateInput();

    if (Object.keys(errors).length > 0) {
      setFilterErrors(errors);
      return;
    }

    setFilterErrors({});
    setLoading(true);

    try {
      let res;

      if (tab === "stok") res = await laporanApi.getStokSaatIni(params);
      if (tab === "masuk") res = await laporanApi.getBarangMasuk(params);
      if (tab === "keluar") res = await laporanApi.getBarangKeluar(params);
      if (tab === "mutasi") res = await laporanApi.getMutasiStok(params);

      setData(res?.data?.data || []);
    } catch (error) {
      toast.error(
        error?.response?.data?.message || error.message || "Data laporan produk dan stok belum bisa ditampilkan.",
        "Laporan Gagal Dimuat",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [tab]);

  const handleStartDateChange = (value) => {
    const todayDate = today();
    setStartDate(value);
    setFilterErrors((prev) => {
      const next = { ...prev };
      delete next.startDate;

      if (value > todayDate) {
        next.startDate = "Tanggal awal tidak boleh melebihi tanggal hari ini.";
      }

      if (endDate && value > endDate) {
        next.endDate = "Tanggal akhir tidak boleh lebih kecil dari tanggal awal.";
      }

      return next;
    });
  };

  const handleEndDateChange = (value) => {
    const todayDate = today();
    setEndDate(value);
    setFilterErrors((prev) => {
      const next = { ...prev };
      delete next.endDate;

      if (value > todayDate) {
        next.endDate = "Tanggal akhir tidak boleh melebihi tanggal hari ini.";
      }

      if (startDate && startDate > value) {
        next.endDate = "Tanggal akhir tidak boleh lebih kecil dari tanggal awal.";
      }

      return next;
    });
  };

  const handleRequestExport = (type) => {
    const errors = validateInput();

    if (Object.keys(errors).length > 0) {
      setFilterErrors(errors);
      return;
    }

    setFilterErrors({});

    if (!data.length) {
      toast.warning("Klik Muat Data terlebih dahulu sebelum export laporan.", "Data Masih Kosong");
      return;
    }

    setAksiExport(type);
  };

  const handleExportPDF = () => {
    exportReportToPDF({
      title: namaLaporan,
      periodText,
      summaryItems,
      columns: activeColumns,
      data,
    });
  };

  const handleExportExcel = () => {
    exportReportToExcel({
      title: namaLaporan,
      periodText,
      summaryItems,
      columns: activeColumns,
      data,
    });
  };

  const handleConfirmExport = async () => {
    try {
      setLoadingExport(true);

      if (aksiExport === "pdf") handleExportPDF();
      if (aksiExport === "excel") handleExportExcel();

      const label = aksiExport === "pdf" ? "PDF" : "Excel";

      setAksiExport(null);

      toast.success(
        aksiExport === "pdf"
          ? "Halaman cetak berhasil dibuka. Pilih Save as PDF untuk menyimpan."
          : "File Excel berhasil dibuat dan siap dibuka.",
        `Export ${label} Berhasil`,
      );
    } catch (error) {
      setAksiExport(null);

      toast.error(error.message || "Laporan belum bisa diexport.", "Export Gagal");
    } finally {
      setLoadingExport(false);
    }
  };

  const handleShowInfo = () => {
    toast.info(
      "Halaman ini dipakai untuk memantau stok dan pergerakan barang. Tab Stok Saat Ini menampilkan jumlah stok terbaru. Tab Barang Masuk menampilkan penambahan stok. Tab Barang Keluar menampilkan pengurangan stok. Tab Mutasi Stok menampilkan semua perubahan stok. Pilih tanggal jika ingin melihat barang masuk atau keluar pada periode tertentu, lalu klik Muat Data.",
      "Panduan Laporan Produk & Stok",
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-950 transition-colors duration-300">
      <ResponsiveWrapper>
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-gray-900 dark:text-white">Laporan Produk & Stok</h1>
            <p className="text-sm text-gray-500 dark:text-slate-500 mt-1">
              Pantau stok, barang masuk, barang keluar, dan perubahan stok.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleShowInfo}
              className="inline-flex items-center gap-2 px-4 py-3 rounded-2xl bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 text-sm font-bold text-gray-700 dark:text-slate-300 hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors"
            >
              <FaInfoCircle />
              Info
            </button>

            <button
              type="button"
              onClick={fetchData}
              disabled={loading}
              className="inline-flex items-center gap-2 px-4 py-3 rounded-2xl bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 text-sm font-bold text-gray-700 dark:text-slate-300 hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors disabled:opacity-60"
            >
              <FaSyncAlt className={loading ? "animate-spin" : ""} />
              Muat Data
            </button>

            <button
              type="button"
              onClick={() => handleRequestExport("pdf")}
              className="inline-flex items-center gap-2 px-4 py-3 rounded-2xl bg-red-500 hover:bg-red-600 text-white text-sm font-bold transition-colors"
            >
              <FaFilePdf />
              PDF
            </button>

            <button
              type="button"
              onClick={() => handleRequestExport("excel")}
              className="inline-flex items-center gap-2 px-4 py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white text-sm font-bold transition-colors"
            >
              <FaFileExcel />
              Excel
            </button>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 rounded-3xl p-4 mb-5 transition-colors duration-300">
          <div className="flex flex-wrap gap-2">
            {Object.entries(tabs).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setTab(key)}
                className={`px-4 py-2 rounded-full text-sm font-bold transition-colors ${
                  tab === key
                    ? "bg-brand-500 text-white"
                    : "bg-gray-50 dark:bg-slate-800 text-gray-600 dark:text-slate-300 hover:bg-brand-50 dark:hover:bg-brand-500/10 hover:text-brand-600 dark:hover:text-brand-400"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <LaporanFilterBar
          startDate={showDateFilter ? startDate : ""}
          setStartDate={showDateFilter ? handleStartDateChange : () => {}}
          endDate={showDateFilter ? endDate : ""}
          setEndDate={showDateFilter ? handleEndDateChange : () => {}}
          search={search}
          setSearch={(value) => {
            setSearch(sanitizeText(value));
            setFilterErrors((prev) => {
              const next = { ...prev };
              delete next.search;
              return next;
            });
          }}
          onLoad={fetchData}
          hideDate={!showDateFilter}
          errors={filterErrors}
          extra={
            <>
              <div>
                <input
                  value={kategori}
                  onChange={(e) => {
                    setKategori(sanitizeText(e.target.value));
                    setFilterErrors((prev) => {
                      const next = { ...prev };
                      delete next.kategori;
                      return next;
                    });
                  }}
                  placeholder="Kategori"
                  className={`w-full px-4 py-3 rounded-2xl border bg-gray-50 dark:bg-slate-800 text-sm dark:text-white focus:outline-none focus:ring-2 ${
                    filterErrors.kategori
                      ? "border-red-300 dark:border-red-500/50 focus:ring-red-100"
                      : "border-gray-200 dark:border-slate-700 focus:ring-brand-100"
                  }`}
                />
                {filterErrors.kategori && (
                  <p className="text-xs text-red-500 dark:text-red-400 mt-1.5">{filterErrors.kategori}</p>
                )}
              </div>

              {showStatusStok && (
                <select
                  value={statusStok}
                  onChange={(e) => setStatusStok(e.target.value)}
                  className="px-4 py-3 rounded-2xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-sm dark:text-white"
                >
                  <option value="">Semua Status Stok</option>
                  <option value="aman">Aman</option>
                  <option value="menipis">Menipis</option>
                  <option value="habis">Habis</option>
                </select>
              )}
            </>
          }
        />

        <LaporanTable
          title={namaLaporan}
          description="Data laporan produk dan stok sesuai filter yang dipilih."
          columns={activeColumns}
          data={data}
          loading={loading}
        />
      </ResponsiveWrapper>

      <ModalKonfirmasiAksi
        open={Boolean(aksiExport)}
        title={aksiExport === "pdf" ? "Export PDF?" : "Export Excel?"}
        message="Pastikan data laporan sudah sesuai sebelum diexport."
        detail={[`Jenis laporan: ${namaLaporan}`, periodText, `Jumlah data: ${data.length}`].join("\n")}
        confirmText={aksiExport === "pdf" ? "Export PDF" : "Export Excel"}
        cancelText="Batal"
        variant="info"
        loading={loadingExport}
        onClose={() => {
          if (loadingExport) return;
          setAksiExport(null);
        }}
        onConfirm={handleConfirmExport}
      />
    </div>
  );
};

export default LaporanProdukStok;
