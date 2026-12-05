import api from "./axiosInstance";

export const inventarisApi = {
  getAll: (params) => api.get("/produk", { params }),
  getById: (id) => api.get(`/produk/${id}`),
  create: (data) => api.post("/produk", data),
  update: (id, data) => api.put(`/produk/${id}`, data),
  delete: (id) => api.delete(`/produk/${id}`),
  getLowStok: () => api.get("/produk/low-stok"),
  getKategori: () => api.get("/produk/kategori"),
  // Kartu stok: riwayat masuk/keluar satu produk
  getRiwayatStok: (id, params) => api.get(`/produk/${id}/riwayat-stok`, { params }),
  // Saran restok dari rata-rata penjualan 14 hari terakhir
  getSaranRestok: (params) => api.get("/produk/saran-restok", { params }),
};
