import api from "./axiosInstance";

export const notificationApi = {
  getAll: () => api.get("/notifikasi"),
};
