import { useState } from "react";
import { FaEye, FaEyeSlash, FaLock, FaShieldAlt } from "react-icons/fa";

const PasswordInput = ({ label, value, onChange, placeholder, error }) => {
  const [show, setShow] = useState(false);

  return (
    <div>
      <label className="block text-sm font-bold text-gray-900 dark:text-white mb-2">{label}</label>

      <div className="relative">
        <FaLock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 dark:text-slate-500" />

        <input
          type={show ? "text" : "password"}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          className={`w-full pl-11 pr-12 py-3 rounded-2xl border bg-gray-50 dark:bg-slate-800 text-sm text-gray-800 dark:text-slate-100 placeholder-gray-400 dark:placeholder-slate-400 focus:outline-none focus:ring-2 transition-colors duration-300 ${
            error
              ? "border-red-300 dark:border-red-500/40 focus:border-red-400 focus:ring-red-100 dark:focus:ring-red-500/10"
              : "border-gray-200 dark:border-slate-700 focus:border-brand-400 focus:ring-brand-100 dark:focus:ring-brand-500/10"
          }`}
        />

        <button
          type="button"
          onClick={() => setShow((prev) => !prev)}
          className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 dark:text-slate-500 hover:text-gray-700 dark:hover:text-slate-200"
        >
          {show ? <FaEyeSlash /> : <FaEye />}
        </button>
      </div>

      {error && <p className="text-xs text-red-500 dark:text-red-400 mt-2">{error}</p>}
    </div>
  );
};

const PasswordForm = ({ form, setForm, errors, loading, onSubmit }) => {
  const setField = (name, value) => {
    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const passwordRules = [
    {
      label: "Minimal 6 karakter",
      active: form.password_baru.length >= 6,
    },
    {
      label: "Konfirmasi harus sama",
      active: form.password_baru.length > 0 && form.password_baru === form.konfirmasi_password,
    },
    {
      label: "Berbeda dari password lama",
      active: form.password_baru.length > 0 && form.password_baru !== form.password_lama,
    },
  ];

  return (
    <div className="bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 rounded-3xl shadow-sm overflow-hidden transition-colors duration-300">
      <div className="p-6 border-b border-gray-100 dark:border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-brand-50 dark:bg-brand-500/10 text-brand-500 dark:text-brand-400 flex items-center justify-center">
            <FaShieldAlt />
          </div>

          <div>
            <h2 className="text-lg font-black text-gray-900 dark:text-white">Keamanan Akun</h2>
            <p className="text-sm text-gray-500 dark:text-slate-500 mt-1">
              Perbarui password untuk menjaga keamanan akses.
            </p>
          </div>
        </div>
      </div>

      <div className="p-6 space-y-5">
        <PasswordInput
          label="Password Saat Ini"
          value={form.password_lama}
          onChange={(e) => setField("password_lama", e.target.value)}
          placeholder="Masukkan password saat ini"
          error={errors.password_lama}
        />

        <PasswordInput
          label="Password Baru"
          value={form.password_baru}
          onChange={(e) => setField("password_baru", e.target.value)}
          placeholder="Masukkan password baru"
          error={errors.password_baru}
        />

        <PasswordInput
          label="Konfirmasi Password Baru"
          value={form.konfirmasi_password}
          onChange={(e) => setField("konfirmasi_password", e.target.value)}
          placeholder="Ulangi password baru"
          error={errors.konfirmasi_password}
        />

        <div className="rounded-2xl bg-gray-50 dark:bg-slate-800 border border-gray-100 dark:border-slate-700 p-4">
          <p className="text-sm font-bold text-gray-900 dark:text-white mb-3">Validasi Password</p>

          <div className="space-y-2">
            {passwordRules.map((rule) => (
              <div key={rule.label} className="flex items-center justify-between gap-4">
                <span className="text-xs text-gray-500 dark:text-slate-500">{rule.label}</span>

                <span
                  className={`w-2.5 h-2.5 rounded-full ${
                    rule.active ? "bg-emerald-500" : "bg-gray-300 dark:bg-slate-600"
                  }`}
                />
              </div>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={onSubmit}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-slate-900 dark:bg-brand-500 hover:bg-slate-800 dark:hover:bg-brand-600 text-white text-sm font-bold transition-all duration-300 active:scale-95 disabled:bg-gray-300 dark:disabled:bg-slate-700 disabled:cursor-not-allowed"
        >
          <FaLock />
          {loading ? "Memproses..." : "Perbarui Password"}
        </button>
      </div>
    </div>
  );
};

export default PasswordForm;
