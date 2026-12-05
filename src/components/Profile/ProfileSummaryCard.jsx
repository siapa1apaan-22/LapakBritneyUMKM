import { FaUserShield, FaCheckCircle, FaClock, FaCalendarAlt } from "react-icons/fa";

const formatTanggal = (value) => {
  if (!value) return "-";

  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
};

const ProfileSummaryCard = ({ profile }) => {
  const initial = profile?.nama_lengkap ? profile.nama_lengkap.charAt(0).toUpperCase() : "A";

  return (
    <div className="bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 rounded-3xl shadow-sm overflow-hidden transition-colors duration-300">
      <div className="p-6 border-b border-gray-100 dark:border-slate-800">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-3xl bg-brand-50 dark:bg-brand-500/10 text-brand-500 dark:text-brand-400 flex items-center justify-center text-2xl font-black border border-brand-100 dark:border-brand-500/20">
            {initial}
          </div>

          <div className="min-w-0">
            <h2 className="text-xl font-black text-gray-900 dark:text-white truncate">
              {profile?.nama_lengkap || "Admin"}
            </h2>

            <p className="text-sm text-gray-500 dark:text-slate-500 mt-1">@{profile?.username || "-"}</p>
          </div>
        </div>
      </div>

      <div className="p-6 space-y-4">
        <div className="flex items-center justify-between gap-4 rounded-2xl bg-gray-50 dark:bg-slate-800 p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-brand-50 dark:bg-brand-500/10 text-brand-500 dark:text-brand-400 flex items-center justify-center">
              <FaUserShield />
            </div>

            <div>
              <p className="text-xs text-gray-500 dark:text-slate-500">Role</p>
              <p className="text-sm font-bold text-gray-900 dark:text-white capitalize">{profile?.role || "admin"}</p>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between gap-4 rounded-2xl bg-gray-50 dark:bg-slate-800 p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-50 dark:bg-emerald-500/10 text-emerald-500 dark:text-emerald-400 flex items-center justify-center">
              <FaCheckCircle />
            </div>

            <div>
              <p className="text-xs text-gray-500 dark:text-slate-500">Status Akun</p>
              <p className="text-sm font-bold text-gray-900 dark:text-white">
                {profile?.is_active ? "Aktif" : "Tidak Aktif"}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl bg-gray-50 dark:bg-slate-800 p-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-50 dark:bg-amber-500/10 text-amber-500 dark:text-amber-400 flex items-center justify-center shrink-0">
              <FaClock />
            </div>

            <div>
              <p className="text-xs text-gray-500 dark:text-slate-500">Login Terakhir</p>
              <p className="text-sm font-bold text-gray-900 dark:text-white mt-1">
                {formatTanggal(profile?.last_login)}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl bg-gray-50 dark:bg-slate-800 p-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gray-100 dark:bg-slate-700 text-gray-500 dark:text-slate-300 flex items-center justify-center shrink-0">
              <FaCalendarAlt />
            </div>

            <div>
              <p className="text-xs text-gray-500 dark:text-slate-500">Dibuat Pada</p>
              <p className="text-sm font-bold text-gray-900 dark:text-white mt-1">
                {formatTanggal(profile?.created_at)}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileSummaryCard;
