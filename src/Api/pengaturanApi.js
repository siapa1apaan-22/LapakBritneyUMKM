import api from "./axiosInstance";

export const pengaturanApi = {
  getStruk: () => api.get("/pengaturan/struk"),
  updateStruk: (payload) => api.put("/pengaturan/struk", payload),
};
