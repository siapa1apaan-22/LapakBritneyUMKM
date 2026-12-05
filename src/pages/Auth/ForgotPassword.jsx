import { useState } from "react";
import { FiArrowLeft, FiCheckCircle, FiLock, FiMail } from "react-icons/fi";
import { Link } from "react-router-dom";
import { forgotPassword } from "../../Api/authApi";
import FormError, { inputErrorClass } from "../../components/UI/FormError";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  // Versi tanpa server tidak bisa mengirim email, jadi link reset ditampilkan di layar.
  const [resetPath, setResetPath] = useState("");
  const [message, setMessage] = useState("");
  const [fieldError, setFieldError] = useState("");
  const [generalError, setGeneralError] = useState("");
  const [loading, setLoading] = useState(false);

  const isValidEmail = (value) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFieldError("");
    setGeneralError("");
    setMessage("");

    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail) {
      setFieldError("Email admin wajib diisi.");
      return;
    }

    if (!isValidEmail(cleanEmail)) {
      setFieldError("Format email tidak valid.");
      return;
    }

    setLoading(true);

    try {
      const result = await forgotPassword(cleanEmail);

      setMessage(result.message || "Link reset password berhasil dikirim.");
      setResetPath(result.reset_path || "");
      setSubmitted(true);
    } catch (err) {
      setGeneralError(err.message || "Gagal mengirim link reset password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen overflow-hidden bg-[#eeeeec] px-4 sm:px-8 lg:px-12 py-6 sm:py-10 flex items-center justify-center">
      <section className="w-full h-full bg-white rounded-[28px] overflow-hidden shadow-[0_18px_65px_rgba(15,23,42,0.08)] grid grid-cols-1 lg:grid-cols-[0.95fr_1.05fr]">
        <div className="relative h-full flex flex-col px-7 py-6 md:px-10 md:py-8">
          <Link
            to="/login"
            className="mb-7 inline-flex items-center gap-2 text-[13px] font-semibold text-slate-500 hover:text-sky-500 transition"
          >
            <FiArrowLeft />
            Kembali ke Login
          </Link>
          <div className="h-12 flex items-center justify-center pt-17 shrink-0">
            <img
              src="/LogoBritney2.png"
              alt="Logo Britney"
              className="h-23 w-auto object-contain"
            />
          </div>

          <div className="flex-1 flex items-center justify-center overflow-hidden">
            <div className="w-full max-w-[360px]">
              {!submitted ? (
                <>
                  <div className="mb-7 text-center">
                    <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-50 text-sky-500">
                      <FiLock size={22} />
                    </div>

                    <h1 className="text-[25px] font-semibold text-slate-950 tracking-tight">
                      Lupa Password?
                    </h1>

                    <p className="mt-1.5 text-[13px] leading-6 text-slate-500">
                      Masukkan email admin yang sudah terdaftar pada sistem.
                    </p>
                  </div>

                  {generalError && (
                    <div className="mb-4 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-[13px] font-medium text-red-600">
                      {generalError}
                    </div>
                  )}

                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                      <label className="mb-1.5 block text-[13px] font-medium text-slate-700">
                        Email Admin
                      </label>

                      <div className="relative">
                        <FiMail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />

                        <input
                          type="email"
                          value={email}
                          onChange={(e) => {
                            setEmail(e.target.value);
                            setFieldError("");
                            setGeneralError("");
                          }}
                          disabled={loading}
                          placeholder="Contoh: admin@lapakbritney.test"
                          className={inputErrorClass(
                            Boolean(fieldError),
                            "h-11 w-full rounded-[9px] border bg-white pl-10 pr-4 text-[13px] text-slate-800 outline-none transition-all duration-300 placeholder:text-slate-300 focus:ring-4 disabled:bg-slate-50",
                          )}
                        />
                      </div>

                      <FormError message={fieldError} />
                    </div>

                    <button
                      type="submit"
                      disabled={loading}
                      className="h-11 w-full rounded-[9px] bg-sky-500 text-[13px] font-semibold text-white shadow-lg shadow-sky-500/25 transition-all duration-300 hover:bg-sky-600 hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                      {loading ? "Mengirim..." : "Kirim Link Reset"}
                    </button>
                  </form>
                </>
              ) : (
                <div className="text-center mt-16">
                  <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-500">
                    <FiCheckCircle size={28} />
                  </div>

                  <h1 className="text-[25px] font-semibold text-slate-950">
                    {resetPath ? "Link Reset Siap" : "Email Terkirim"}
                  </h1>

                  <p className="mt-3 text-[13px] leading-6 text-slate-500">
                    {resetPath
                      ? "Versi demo ini berjalan tanpa server email, jadi link reset ditampilkan di sini. Link berlaku 15 menit."
                      : message || "Link reset password sudah dikirim ke email admin."}
                  </p>

                  <div className="mt-5 rounded-xl border border-slate-100 bg-slate-50 p-4 text-left">
                    <p className="text-[11px] font-bold uppercase text-slate-400">
                      Email Admin
                    </p>
                    <p className="mt-1 break-words text-[13px] font-semibold text-slate-800">
                      {email}
                    </p>
                  </div>

                  {resetPath && (
                    <Link
                      to={resetPath}
                      className="mt-5 inline-flex h-11 w-full items-center justify-center rounded-[9px] bg-sky-500 text-[13px] font-semibold text-white transition hover:bg-sky-600"
                    >
                      Buka Halaman Reset Password
                    </Link>
                  )}

                  <Link
                    to="/login"
                    className={
                      resetPath
                        ? "mt-3 inline-flex h-11 w-full items-center justify-center rounded-[9px] border border-slate-200 text-[13px] font-semibold text-slate-600 transition hover:bg-slate-50"
                        : "mt-5 inline-flex h-11 w-full items-center justify-center rounded-[9px] bg-sky-500 text-[13px] font-semibold text-white transition hover:bg-sky-600"
                    }
                  >
                    Kembali ke Login
                  </Link>
                </div>
              )}
            </div>
          </div>

          <div className="h-8 flex items-center justify-between text-[11px] text-slate-400 shrink-0">
            <p>© 2026 Britney</p>
            <p>Pemulihan akun</p>
          </div>
        </div>

        <div className="hidden lg:flex h-full p-3">
          <div className="relative h-full w-full overflow-hidden rounded-[24px] bg-[#f5f5f3]">
            <div className="relative z-10 flex h-full flex-col justify-between px-8 py-8">
              <div className="relative flex flex-1 min-h-0 items-start justify-center overflow-hidden pt-2">
                <img
                  src="/Beranda.png"
                  alt="Dashboard Lapak Britney"
                  className="
                    relative z-10
                    h-[330px]
                    w-[140%]
                    max-w-none
                    object-cover
                    object-left-top
                    opacity-[1]
                    scale-[2.25]
                    translate-x-[-34%]
                    translate-y-[-60%]
                    origin-top-left
                  "
                />

                <div className="pointer-events-none absolute inset-0 z-20 bg-white/5" />

                <div className="pointer-events-none absolute inset-x-0 bottom-[-4px] z-30 h-[210px] bg-gradient-to-b from-transparent via-[#f4f4f2]/45 to-[#f4f4f2]" />

                <div className="pointer-events-none absolute right-0 top-0 z-30 h-full w-[110px] bg-gradient-to-r from-transparent to-[#f4f4f2bc]" />
              </div>

              <div className="relative z-20 pb-2">
                <h2 className="max-w-[560px] text-[25px] font-medium leading-snug text-slate-950">
                  Pulihkan akses admin tanpa mengganggu data toko.
                </h2>

                <p className="mt-3 max-w-[520px] text-[13px] leading-6 text-slate-500">
                  Sistem akan memeriksa email admin terlebih dahulu. Jika email
                  sesuai, link reset password akan dikirim melalui email.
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

export default ForgotPassword;
