import axios from "axios";
import { mockAdapter } from "../mock/adapter";

// Versi AXIS: tidak ada server. Semua permintaan dijawab oleh mockAdapter
// yang menyimpan data di browser (lihat src/mock/).
const api = axios.create({
  baseURL: "/api",
  adapter: mockAdapter,
});

// Otomatis sisipkan token di setiap request
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

// Kalau sesi tidak berlaku → kembali ke halaman login
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const isLoginEndpoint = error.config?.url?.includes("/auth/login");

    if (error.response?.status === 401 && !isLoginEndpoint) {
      localStorage.removeItem("token");
      localStorage.removeItem("admin");
      window.location.href = "/login";
    }

    const wrapped = new Error(error.response?.data?.message || "Terjadi kesalahan");
    wrapped.response = error.response;
    return Promise.reject(wrapped);
  },
);

export default api;
