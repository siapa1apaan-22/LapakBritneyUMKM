import { useState } from "react";
import {
  FiArrowLeft,
  FiCheckCircle,
  FiEye,
  FiEyeOff,
  FiLock,
} from "react-icons/fi";
import { Link, useNavigate, useParams } from "react-router-dom";
import { resetPassword } from "../../Api/authApi";
import FormError, { inputErrorClass } from "../../components/UI/FormError";
import { useToast } from "../../components/UI/ToastProvider";

const ResetPassword = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const toast = useToast();

  const [passwordBaru, setPasswordBaru] = useState("");
  const [konfirmasiPassword, setKonfirmasiPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showKonfirmasi, setShowKonfirmasi] = useState(false);
  const [success, setSuccess] = useState(false);
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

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

    if (!passwordBaru.trim()) {
      nextErrors.password_baru = "Password baru wajib diisi.";
    } else if (passwordBaru.length < 6) {
      nextErrors.password_baru = "Password baru minimal 6 karakter.";
    }

    if (!konfirmasiPassword.trim()) {
      nextErrors.konfirmasi_password = "Konfirmasi password wajib diisi.";
    } else if (passwordBaru !== konfirmasiPassword) {
      nextErrors.konfirmasi_password = "Konfirmasi password tidak sama.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setLoading(true);

    try {
      const result = await resetPassword({
        token,
        password_baru: passwordBaru,
      });

      setSuccess(true);
      setMessage(result.message || "Password berhasil diperbarui.");
      toast.success("Password berhasil diperbarui.", "Reset Password Berhasil");

      setTimeout(() => {
        navigate("/login", { replace: true });
      }, 1800);
    } catch (err) {
      setErrors({
        general: err.message || "Gagal memperbarui password.",
      });
    } finally {
      setLoading(false);
    }
  };

  const inputBase =
    "h-11 w-full rounded-[9px] border bg-white pl-10 pr-11 text-[13px] text-slate-800 outline-none transition-all duration-300 placeholder:text-slate-300 focus:ring-4 disabled:bg-slate-50";

  return (
    <main className="min-h-screen overflow-hidden bg-[#eeeeec] px-4 sm:px-8 lg:px-12 py-6 sm:py-10 flex items-center justify-center">
      <section className="w-full max-w-6xl min-h-[min(720px,90vh)] bg-white rounded-[28px] overflow-hidden shadow-[0_18px_65px_rgba(15,23,42,0.08)] grid grid-cols-1 lg:grid-cols-[0.95fr_1.05fr]">
        <div className="relative h-full flex flex-col px-7 py-6 md:px-10 md:py-8">
          <Link
            to="/login"
            className="mb-7 inline-flex items-center gap-2 text-[13px] font-semibold text-slate-500 hover:text-sky-500 transition"
          >
            <FiArrowLeft />
            Kembali ke Login
          </Link>

          <div className="h-12 flex items-center justify-center pt-4 sm:pt-8 shrink-0">
            <img
              src="/LogoBritney2.png"
              alt="Logo Britney"
              className="h-20 sm:h-23 w-auto object-contain"
            />
          </div>

          <div className="flex-1 flex items-center justify-center overflow-hidden">
            <div className="w-full max-w-[360px]">
              {!success ? (
                <>
                  <div className="mb-7 text-center">
                    <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-50 text-sky-500">
                      <FiLock size={22} />
                    </div>

                    <h1 className="text-[22px] sm:text-[25px] font-semibold text-slate-950 tracking-tight">
                      Buat Password Baru
                    </h1>

                    <p className="mt-1.5 text-[13px] leading-6 text-slate-500">
                      Masukkan password baru untuk akun admin Lapak Britney.
                    </p>
                  </div>

                  {errors.general && (
                    <div className="mb-4 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-[13px] font-medium text-red-600">
                      {errors.general}
                    </div>
                  )}

                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                      <label className="mb-1.5 block text-[13px] font-medium text-slate-700">
                        Password Baru
                      </label>

                      <div className="relative">
                        <FiLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />

                        <input
                          type={showPassword ? "text" : "password"}
                          value={passwordBaru}
                          onChange={(e) => {
                            setPasswordBaru(e.target.value);
                            clearFieldError("password_baru");
                            clearFieldError("general");
                          }}
                          disabled={loading}
                          placeholder="Minimal 6 karakter"
                          className={inputErrorClass(
                            Boolean(errors.password_baru),
                            `${inputBase} focus:ring-sky-500/10`,
                          )}
                        />

                        <button
                          type="button"
                          onClick={() => setShowPassword((prev) => !prev)}
                          className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-sky-500 transition"
                        >
                          {showPassword ? <FiEyeOff /> : <FiEye />}
                        </button>
                      </div>

                      <FormError message={errors.password_baru} />
                    </div>

                    <div>
                      <label className="mb-1.5 block text-[13px] font-medium text-slate-700">
                        Konfirmasi Password
                      </label>

                      <div className="relative">
                        <FiLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />

                        <input
                          type={showKonfirmasi ? "text" : "password"}
                          value={konfirmasiPassword}
                          onChange={(e) => {
                            setKonfirmasiPassword(e.target.value);
                            clearFieldError("konfirmasi_password");
                            clearFieldError("general");
                          }}
                          disabled={loading}
                          placeholder="Ulangi password baru"
                          className={inputErrorClass(
                            Boolean(errors.konfirmasi_password),
                            `${inputBase} focus:ring-sky-500/10`,
                          )}
                        />

                        <button
                          type="button"
                          onClick={() => setShowKonfirmasi((prev) => !prev)}
                          className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-sky-500 transition"
                        >
                          {showKonfirmasi ? <FiEyeOff /> : <FiEye />}
                        </button>
                      </div>

                      <FormError message={errors.konfirmasi_password} />
                    </div>

                    <button
                      type="submit"
                      disabled={loading}
                      className="h-11 w-full rounded-[9px] bg-sky-500 text-[13px] font-semibold text-white shadow-lg shadow-sky-500/25 transition-all duration-300 hover:bg-sky-600 hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                      {loading ? "Menyimpan..." : "Simpan Password Baru"}
                    </button>
                  </form>
                </>
              ) : (
                <div className="text-center">
                  <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-500">
                    <FiCheckCircle size={28} />
                  </div>

                  <h1 className="text-[25px] font-semibold text-slate-950">
                    Password Berhasil Diubah
                  </h1>

                  <p className="mt-3 text-[13px] leading-6 text-slate-500">
                    {message} Anda akan diarahkan kembali ke halaman login.
                  </p>
                </div>
              )}
            </div>
          </div>

          <div className="h-8 flex items-center justify-between text-[11px] text-slate-400 shrink-0">
            <p>© 2026 Britney</p>
            <p>Reset password</p>
          </div>
        </div>

        <div className="hidden lg:flex h-full p-3">
          <div className="relative h-full w-full overflow-hidden rounded-[24px] bg-[#f5f5f3]">
            <div className="relative z-10 flex h-full flex-col justify-between px-8 py-8">
              <div className="relative flex flex-1 min-h-0 items-start justify-center overflow-hidden pt-2">
                <img
                  src="/Beranda.png"
                  alt="Dashboard Lapak Britney"
                  className="relative z-10 h-[330px] w-[140%] max-w-none object-cover object-left-top opacity-[1] scale-[2.25] translate-x-[-34%] translate-y-[-60%] origin-top-left"
                />

                <div className="pointer-events-none absolute inset-0 z-20 bg-white/5" />
                <div className="pointer-events-none absolute inset-x-0 bottom-[-4px] z-30 h-[210px] bg-gradient-to-b from-transparent via-[#f4f4f2]/45 to-[#f4f4f2]" />
                <div className="pointer-events-none absolute right-0 top-0 z-30 h-full w-[110px] bg-gradient-to-r from-transparent to-[#f4f4f2bc]" />
              </div>

              <div className="relative z-20 pb-2">
                <h2 className="max-w-[560px] text-[25px] font-medium leading-snug text-slate-950">
                  Buat password baru dengan aman.
                </h2>

                <p className="mt-3 max-w-[520px] text-[13px] leading-6 text-slate-500">
                  Setelah password diperbarui, token reset akan otomatis dihapus
                  agar tidak bisa digunakan kembali.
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
                      Keamanan akun admin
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

export default ResetPassword;
