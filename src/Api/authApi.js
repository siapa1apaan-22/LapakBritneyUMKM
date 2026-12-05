import api from "./axiosInstance";

// LOGIN
export const login = async (username, password) => {
  try {
    const res = await api.post("/auth/login", { username, password });
    return res.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || "Username atau kata sandi salah.");
  }
};

// GET ME
export const getMe = async () => {
  const res = await api.get("/auth/me");
  return res.data;
};

export const forgotPassword = async (email) => {
  try {
    const response = await api.post("/auth/forgot-password", {
      email,
    });

    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || "Gagal mengirim link reset password.");
  }
};

export const resetPassword = async ({ token, password_baru }) => {
  try {
    const response = await api.post("/auth/reset-password", {
      token,
      password_baru,
    });

    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || "Gagal memperbarui password.");
  }
};
