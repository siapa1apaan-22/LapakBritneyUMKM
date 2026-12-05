import api from "./axiosInstance";

export const dashboardApi = {
  getDashboard: () => api.get("/dashboard"),
};
