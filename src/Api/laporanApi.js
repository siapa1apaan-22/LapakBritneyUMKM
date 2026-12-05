import api from "./axiosInstance";

export const laporanApi = {
  getSummary: (params) => api.get("/laporan/summary", { params }),

  getRiwayatTransaksi: (params) => api.get("/laporan/transaksi/riwayat", { params }),

  getPenjualanProduk: (params) => api.get("/laporan/transaksi/produk", { params }),

  getPenjualanKategori: (params) => api.get("/laporan/transaksi/kategori", { params }),

  getBelumBayar: (params) => api.get("/laporan/transaksi/belum-bayar", { params }),

  getStokSaatIni: (params) => api.get("/laporan/produk-stok/saat-ini", { params }),

  getBarangMasuk: (params) => api.get("/laporan/produk-stok/barang-masuk", { params }),

  getBarangKeluar: (params) => api.get("/laporan/produk-stok/barang-keluar", { params }),

  getMutasiStok: (params) => api.get("/laporan/produk-stok/mutasi", { params }),

  getKeuntungan: (params) => api.get("/laporan/keuangan/keuntungan", { params }),

  getRekapBulanan: (params) => api.get("/laporan/keuangan/rekap-bulanan", { params }),
};
