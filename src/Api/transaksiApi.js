import api from "./axiosInstance";

export const transaksiApi = {
  getAll: (params) => api.get("/transaksi", { params }),

  getById: (id) => api.get(`/transaksi/${id}`),

  create: (data) => api.post("/transaksi", data),

  uploadBuktiTransfer: (id, file) => {
    const formData = new FormData();
    formData.append("bukti_transfer", file);

    return api.put(`/transaksi/${id}/bukti-transfer`, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
  },

  updateStatusPembayaran: (id, status_pembayaran) =>
    api.put(`/transaksi/${id}/status-pembayaran`, {
      status_pembayaran,
    }),
};
