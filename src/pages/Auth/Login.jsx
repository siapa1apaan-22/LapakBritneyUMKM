import { useEffect, useState } from "react";
import { FiEye, FiEyeOff, FiLock, FiUser } from "react-icons/fi";
import { Link, useNavigate } from "react-router-dom";
import { login } from "../../Api/authApi";
import FormError, { inputErrorClass } from "../../components/UI/FormError";
import { useToast } from "../../components/UI/ToastProvider";

const Login = () => {
  const toast = useToast();
  const [showPassword, setShowPassword] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [loginError, setLoginError] = useState("");

  const navigate = useNavigate();

  useEffect(() => {
    const rememberedUsername = localStorage.getItem("remember_admin");

    if (rememberedUsername) {
      setUsername(rememberedUsername);
      setRememberMe(true);
    } else {
      setRememberMe(false);
    }
  }, []);

  const clearFieldError = (field) => {
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const nextErrors = {};

    if (!username.trim()) {
      nextErrors.username = "Username wajib diisi.";
    }

    if (!password.trim()) {
      nextErrors.password = "Kata sandi wajib diisi.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setLoginError("");
    setLoading(true);

    try {
      const data = await login(username.trim(), password);

      localStorage.setItem("token", data.token);
      localStorage.setItem("admin", JSON.stringify(data.admin));

      if (rememberMe) {
        localStorage.setItem("remember_admin", username.trim());
      } else {
        localStorage.removeItem("remember_admin");
      }

      toast.success(
        "Login berhasil. Selamat datang di Lapak Britney.",
        "Login Berhasil",
      );

      navigate("/dasbor", { replace: true });
    } catch (err) {
      setLoginError(err.message || "Username atau kata sandi salah.");
    } finally {
      setLoading(false);
    }
  };

  const inputBase =
    "h-11 w-full rounded-[9px] border bg-white pl-10 pr-4 text-[13px] text-slate-800 outline-none transition-all duration-300 placeholder:text-slate-300 focus:ring-4 disabled:bg-slate-50";

  return (
    <main className="min-h-screen overflow-hidden bg-[#eeeeec] px-4 sm:px-8 lg:px-12 py-6 sm:py-10 flex items-center justify-center">
      <section className="w-full max-w-6xl min-h-[min(720px,90vh)] bg-white rounded-[28px] overflow-hidden shadow-[0_18px_65px_rgba(15,23,42,0.08)] grid grid-cols-1 lg:grid-cols-[0.95fr_1.05fr]">
        <div className="relative h-full flex flex-col px-7 py-6 md:px-10 md:py-8">
          <div className="h-12 flex items-center justify-center pt-4 sm:pt-8 shrink-0">
            <img
              src="/LogoBritney2.png"
              alt="Logo Britney"
              className="h-20 sm:h-23 w-auto object-contain"
            />
          </div>

          <div className="flex-1 flex items-center justify-center overflow-hidden">
            <div className="w-full max-w-[360px]">
              <div className="mb-7 text-center">
                <h1 className="text-[22px] sm:text-[25px] font-semibold text-slate-950 tracking-tight">
                  Masuk untuk Melanjutkan
                </h1>
                <p className="mt-1.5 text-[13px] text-slate-500">
                  Akses sistem penjualan Lapak Britney.
                </p>
              </div>

              {loginError && (
                <div className="mb-4 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-[13px] font-medium text-red-600">
                  {loginError}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="mb-1.5 block text-[13px] font-medium text-slate-700">
                    Username
                  </label>

                  <div className="relative">
                    <FiUser className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />

                    <input
                      type="text"
                      value={username}
                      onChange={(e) => {
                        setUsername(e.target.value);
                        clearFieldError("username");
                      }}
                      disabled={loading}
                      placeholder="Masukkan username"
                      className={inputErrorClass(
                        Boolean(errors.username),
                        `${inputBase} ${errors.username ? "pr-4" : "pr-4"} focus:ring-sky-500/10`,
                      )}
                    />
                  </div>

                  <FormError message={errors.username} />
                </div>

                <div>
                  <label className="mb-1.5 block text-[13px] font-medium text-slate-700">
                    Kata Sandi
                  </label>

                  <div className="relative">
                    <FiLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />

                    <input
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        clearFieldError("password");
                      }}
                      disabled={loading}
                      placeholder="Masukkan kata sandi"
                      className={inputErrorClass(
                        Boolean(errors.password),
                        `${inputBase} pl-10 pr-11 focus:ring-sky-500/10`,
                      )}
                    />

                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-sky-500 transition"
                      aria-label="Tampilkan atau sembunyikan kata sandi"
                    >
                      {showPassword ? <FiEyeOff /> : <FiEye />}
                    </button>
                  </div>

                  <FormError message={errors.password} />
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-1">
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="h-3.5 w-3.5 rounded border-slate-300 text-sky-500 focus:ring-sky-500"
                    />

                    <span className="text-[12px] font-medium text-slate-500">
                      Ingat saya
                    </span>
                  </label>

                  <Link
                    to="/lupa-password"
                    className="text-[12px] font-semibold text-slate-600 hover:text-sky-500 transition"
                  >
                    Lupa Password?
                  </Link>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="h-11 w-full rounded-[9px] bg-sky-500 text-[13px] font-semibold text-white shadow-lg shadow-sky-500/25 transition-all duration-300 hover:bg-sky-600 hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {loading ? "Memproses..." : "Masuk"}
                </button>
              </form>
            </div>
          </div>

          <div className="h-8 flex items-center justify-between text-[11px] text-slate-400 shrink-0">
            <p>© Mahasiswa TI Unika De La Salle</p>
          </div>
        </div>

        <div className="hidden lg:flex h-full p-3">
          <div className="relative h-full w-full overflow-hidden rounded-[24px] bg-[#f5f5f3]">
            <div className="relative z-10 flex h-full flex-col justify-between px-8 py-8">
              <div className="relative flex flex-1 min-h-0 items-start justify-center overflow-hidden pt-2">
                <img
                  src="/Beranda.png"
                  alt="Dashboard Lapak Britney"
                  className="relative z-10 h-[330px] w-[140%] max-w-none object-cover object-left-top opacity-[1.9] scale-[2.25] translate-x-[-34%] translate-y-[-60%] origin-top-left"
                />

                <div className="pointer-events-none absolute inset-0 z-20 bg-white/5" />
                <div className="pointer-events-none absolute inset-x-0 bottom-[-4px] z-30 h-[210px] bg-gradient-to-b from-transparent via-[#f4f4f2]/45 to-[#f4f4f2]" />
                <div className="pointer-events-none absolute right-0 top-0 z-30 h-full w-[110px] bg-gradient-to-r from-transparent to-[#f4f4f2bc]" />
              </div>

              <div className="relative z-20 pb-2">
                <h2 className="max-w-[560px] text-[25px] font-medium leading-snug text-slate-950">
                  Kelola penjualan, stok, dan laporan toko dari satu tempat.
                </h2>

                <p className="mt-3 max-w-[520px] text-[13px] leading-6 text-slate-500">
                  Lapak Britney membantu admin mencatat transaksi, memantau
                  stok, memverifikasi pembayaran, dan menyiapkan laporan toko.
                </p>

                <div className="mt-6 flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-sky-100 text-sm font-bold text-sky-600">
                    B
                  </div>

                  <div>
                    <p className="text-[13px] font-semibold text-slate-900">
                      Britney Management
                    </p>
                    <p className="text-[11px] text-slate-400">
                      Sistem penjualan barang elektronik
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
};

export default Login;
