import api from "./axiosInstance";

// Pembelian stok dari pemasok (barang masuk)
export const pembelianApi = {
  getAll: (params) => api.get("/pembelian", { params }),
  create: (data) => api.post("/pembelian", data),
  getPemasok: () => api.get("/pemasok"),
  createPemasok: (data) => api.post("/pemasok", data),
};
