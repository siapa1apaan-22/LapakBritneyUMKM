import { useEffect, useMemo, useState } from "react";
import { FaFileExcel, FaFilePdf, FaInfoCircle, FaSyncAlt } from "react-icons/fa";
import { laporanApi } from "../../Api/laporanApi";
import LaporanFilterBar from "../../components/Laporan/LaporanFilterBar";
import LaporanStatRingkas from "../../components/Laporan/LaporanStatRingkas";
import LaporanTable from "../../components/Laporan/LaporanTable";
import ModalKonfirmasiAksi from "../../components/UI/ModalKonfirmasiAksi";
import ResponsiveWrapper from "../../components/UI/ResponsiveWrapper";
import { useToast } from "../../components/UI/ToastProvider";
import { getTodayString, validateDateRange, validateSearchLength } from "../../utils/laporanValidation";
import {
  exportReportToPDF,
  exportReportToExcel,
  formatRupiahExport,
  formatTanggalExport,
} from "../../utils/reportExportTemplate";

const today = getTodayString;
const getCurrentYear = () => new Date().getFullYear();

const tabs = {
  keuntungan: "Laporan Keuntungan",
  rekap_bulanan: "Rekap Bulanan",
};

const columns = {
  keuntungan: [
    { key: "produk", label: "Produk" },
    { key: "kategori", label: "Kategori" },
    { key: "satuan", label: "Satuan" },
    { key: "jumlah_terjual", label: "Terjual" },
    { key: "pendapatan", label: "Pendapatan", type: "money" },
    { key: "modal", label: "Modal", type: "money" },
    { key: "keuntungan", label: "Keuntungan", type: "money" },
    { key: "margin_persen", label: "Margin %" },
  ],
  rekap_bulanan: [
    { key: "bulan", label: "Bulan" },
    { key: "nama_bulan", label: "Nama Bulan" },
    { key: "total_transaksi", label: "Transaksi" },
    { key: "total_barang_terjual", label: "Barang Terjual" },
    { key: "total_pendapatan", label: "Pendapatan", type: "money" },
    { key: "total_modal", label: "Modal", type: "money" },
    { key: "keuntungan", label: "Keuntungan", type: "money" },
  ],
};

const sanitizeSearch = (value) => value.replace(/[<>]/g, "").slice(0, 60);

const LaporanKeuangan = () => {
  const toast = useToast();
  const [tab, setTab] = useState("keuntungan");
  const [data, setData] = useState([]);
  const [ringkasan, setRingkasan] = useState({});
  const [loading, setLoading] = useState(false);
  const [loadingExport, setLoadingExport] = useState(false);

  const [startDate, setStartDate] = useState(today());
  const [endDate, setEndDate] = useState(today());
  const [search, setSearch] = useState("");
  const [tahun, setTahun] = useState(getCurrentYear());

  const [aksiExport, setAksiExport] = useState(null);
  const [filterErrors, setFilterErrors] = useState({});

  const currentYear = getCurrentYear();
  const minYear = 2020;

  const namaLaporan = tabs[tab];
  const activeColumns = columns[tab] || [];

  const params = useMemo(() => {
    return {
      start_date: startDate,
      end_date: endDate,
      search: search.trim() || undefined,
      tahun: Number(tahun),
    };
  }, [startDate, endDate, search, tahun]);

  const summaryItems = [
    {
      label: "Total Pendapatan",
      value: formatRupiahExport(ringkasan?.total_pendapatan),
      note: "Dari transaksi lunas",
    },
    {
      label: "Keuntungan",
      value: formatRupiahExport(ringkasan?.total_keuntungan),
      note: "Pendapatan dikurangi modal",
    },
    {
      label: "Total Transaksi",
      value: ringkasan?.total_transaksi || 0,
      note: "Jumlah transaksi",
    },
    {
      label: "Barang Terjual",
      value: ringkasan?.total_barang_terjual || 0,
      note: "Jumlah barang terjual",
    },
  ];

  const periodText =
    tab === "rekap_bulanan"
      ? `Periode Laporan: Tahun ${tahun}`
      : `Periode Laporan: ${formatTanggalExport(startDate)} - ${formatTanggalExport(endDate)}`;

  const validateInput = () => {
    const selectedYear = Number(tahun);
    const todayDate = today();
    const errors = {
      ...validateDateRange({ startDate, endDate, todayDate }),
      ...validateSearchLength(search),
    };

    if (!selectedYear || Number.isNaN(selectedYear)) {
      errors.tahun = "Tahun wajib diisi dengan angka.";
    } else if (selectedYear < minYear) {
      errors.tahun = `Tahun tidak boleh kurang dari ${minYear}.`;
    } else if (selectedYear > currentYear) {
      errors.tahun = `Tahun tidak boleh lebih dari ${currentYear}.`;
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
      const summaryRes = await laporanApi.getSummary(params);
      setRingkasan(summaryRes.data?.data || {});

      let res;

      if (tab === "keuntungan") {
        res = await laporanApi.getKeuntungan(params);
      }

      if (tab === "rekap_bulanan") {
        res = await laporanApi.getRekapBulanan({
          tahun: Number(tahun),
        });
      }

      setData(res?.data?.data || []);
    } catch (error) {
      toast.error(
        error?.response?.data?.message || error.message || "Data laporan keuangan belum bisa ditampilkan.",
        "Laporan Gagal Dimuat",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [tab]);

  const handleYearChange = (value) => {
    const cleanValue = value.replace(/\D/g, "").slice(0, 4);
    setTahun(cleanValue);

    setFilterErrors((prev) => {
      const next = { ...prev };
      delete next.tahun;

      if (!cleanValue) return next;

      const numberValue = Number(cleanValue);

      if (numberValue > currentYear) {
        next.tahun = `Tahun tidak boleh lebih dari ${currentYear}.`;
      } else if (numberValue < minYear) {
        next.tahun = `Tahun tidak boleh kurang dari ${minYear}.`;
      }

      return next;
    });
  };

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
      "Halaman ini dipakai untuk melihat hasil keuangan toko. Laporan Keuntungan menampilkan pendapatan, modal, dan keuntungan dari produk yang terjual. Rekap Bulanan menampilkan ringkasan penjualan per bulan dalam satu tahun. Atur tanggal atau tahun, lalu klik Muat Data. Setelah data tampil, laporan bisa diexport ke PDF atau Excel.",
      "Panduan Laporan Keuangan",
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-950 transition-colors duration-300">
      <ResponsiveWrapper>
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-gray-900 dark:text-white">Laporan Keuangan & Rekap</h1>
            <p className="text-sm text-gray-500 dark:text-slate-500 mt-1">
              Lihat pendapatan, modal, keuntungan, dan rekap bulanan.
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

        <LaporanStatRingkas ringkasan={ringkasan} />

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
          startDate={startDate}
          setStartDate={handleStartDateChange}
          endDate={endDate}
          setEndDate={handleEndDateChange}
          search={search}
          setSearch={(value) => {
            setSearch(sanitizeSearch(value));
            setFilterErrors((prev) => {
              const next = { ...prev };
              delete next.search;
              return next;
            });
          }}
          onLoad={fetchData}
          errors={filterErrors}
          extra={
            <div>
              <input
                type="text"
                inputMode="numeric"
                value={tahun}
                onChange={(e) => handleYearChange(e.target.value)}
                placeholder="Tahun"
                className={`w-full px-4 py-3 rounded-2xl border bg-gray-50 dark:bg-slate-800 text-sm dark:text-white focus:outline-none focus:ring-2 ${
                  filterErrors.tahun
                    ? "border-red-300 dark:border-red-500/50 focus:ring-red-100"
                    : "border-gray-200 dark:border-slate-700 focus:ring-brand-100"
                }`}
              />
              {filterErrors.tahun ? (
                <p className="text-xs text-red-500 dark:text-red-400 mt-1.5">{filterErrors.tahun}</p>
              ) : (
                <p className="text-xs text-gray-500 dark:text-slate-500 mt-1.5">
                  Tahun hanya boleh {minYear} sampai {currentYear}.
                </p>
              )}
            </div>
          }
        />

        <LaporanTable
          title={namaLaporan}
          description="Data laporan keuangan sesuai filter yang dipilih."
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

export default LaporanKeuangan;
