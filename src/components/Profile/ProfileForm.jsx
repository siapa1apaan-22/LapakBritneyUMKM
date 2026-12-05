import { useState } from "react";
import { FaEnvelope, FaSave, FaUser, FaUserShield } from "react-icons/fa";

const ProfileForm = ({ form, setForm, errors, loading, onSubmit }) => {
  const [localErrors, setLocalErrors] = useState({});

  const combinedErrors = {
    ...errors,
    ...localErrors,
  };

  const handleChange = (field, value) => {
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }));

    setLocalErrors((prev) => {
      if (!prev[field]) return prev;

      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const validateForm = () => {
    const nextErrors = {};
    const usernameRegex = /^[a-zA-Z0-9_]+$/;

    if (!form.username?.trim()) {
      nextErrors.username = "Username wajib diisi.";
    } else if (!usernameRegex.test(form.username.trim())) {
      nextErrors.username = "Username hanya boleh menggunakan huruf, angka, dan underscore (_).";
    }

    setLocalErrors(nextErrors);

    return Object.keys(nextErrors).length === 0;
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 rounded-3xl p-6 shadow-sm transition-colors duration-300">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-11 h-11 rounded-2xl bg-brand-50 dark:bg-brand-500/10 text-brand-500 dark:text-brand-400 flex items-center justify-center">
          <FaUserShield />
        </div>

        <div>
          <h2 className="text-lg font-black text-gray-900 dark:text-white">Informasi Profil</h2>
          <p className="text-xs text-gray-500 dark:text-slate-500">Ubah nama lengkap, username, dan email admin.</p>
        </div>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();

          if (!validateForm()) return;

          onSubmit();
        }}
        className="space-y-5"
      >
        <div>
          <label className="block text-sm font-bold text-gray-700 dark:text-slate-300 mb-2">Nama Lengkap</label>

          <div className="relative">
            <FaUser className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />

            <input
              type="text"
              value={form.nama_lengkap}
              onChange={(e) => handleChange("nama_lengkap", e.target.value)}
              placeholder="Masukkan nama lengkap"
              className={`w-full h-12 rounded-2xl border bg-white dark:bg-slate-950 pl-11 pr-4 text-sm text-gray-800 dark:text-slate-100 outline-none transition-all duration-300 ${
                combinedErrors.nama_lengkap
                  ? "border-red-300 focus:ring-4 focus:ring-red-500/10"
                  : "border-gray-100 dark:border-slate-800 focus:border-brand-500 focus:ring-4 focus:ring-brand-500/10"
              }`}
            />
          </div>

          {combinedErrors.nama_lengkap && (
            <p className="mt-2 text-xs font-semibold text-red-500">{combinedErrors.nama_lengkap}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-bold text-gray-700 dark:text-slate-300 mb-2">Username</label>

          <div className="relative">
            <FaUserShield className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />

            <input
              type="text"
              value={form.username}
              onChange={(e) => handleChange("username", e.target.value)}
              placeholder="Masukkan username"
              className={`w-full h-12 rounded-2xl border bg-white dark:bg-slate-950 pl-11 pr-4 text-sm text-gray-800 dark:text-slate-100 outline-none transition-all duration-300 ${
                combinedErrors.username
                  ? "border-red-300 focus:ring-4 focus:ring-red-500/10"
                  : "border-gray-100 dark:border-slate-800 focus:border-brand-500 focus:ring-4 focus:ring-brand-500/10"
              }`}
            />
          </div>

          {combinedErrors.username && (
            <p className="mt-2 text-xs font-semibold text-red-500">{combinedErrors.username}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-bold text-gray-700 dark:text-slate-300 mb-2">Email Admin</label>

          <div className="relative">
            <FaEnvelope className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />

            <input
              type="email"
              value={form.email}
              onChange={(e) => handleChange("email", e.target.value)}
              placeholder="contoh@email.com"
              className={`w-full h-12 rounded-2xl border bg-white dark:bg-slate-950 pl-11 pr-4 text-sm text-gray-800 dark:text-slate-100 outline-none transition-all duration-300 ${
                combinedErrors.email
                  ? "border-red-300 focus:ring-4 focus:ring-red-500/10"
                  : "border-gray-100 dark:border-slate-800 focus:border-brand-500 focus:ring-4 focus:ring-brand-500/10"
              }`}
            />
          </div>

          {combinedErrors.email && <p className="mt-2 text-xs font-semibold text-red-500">{combinedErrors.email}</p>}

          <p className="mt-2 text-xs text-gray-500 dark:text-slate-500 leading-relaxed">
            Email ini digunakan untuk verifikasi dan reset password admin.
          </p>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full h-12 rounded-2xl bg-brand-500 text-white text-sm font-black shadow-lg shadow-brand-500/20 hover:bg-brand-600 transition-all duration-300 disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          <FaSave />
          {loading ? "Menyimpan..." : "Simpan Profil"}
        </button>
      </form>
    </div>
  );
};

export default ProfileForm;
