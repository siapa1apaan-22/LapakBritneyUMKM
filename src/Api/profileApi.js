import api from "./axiosInstance";

export const profileApi = {
  getProfile: () => api.get("/profile/me"),
  updateProfile: (payload) => api.put("/profile/me", payload),
  changePassword: (payload) => api.put("/profile/password", payload),
};
