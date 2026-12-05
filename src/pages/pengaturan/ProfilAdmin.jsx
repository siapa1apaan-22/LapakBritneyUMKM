import { useEffect, useState } from "react";
import { FaSyncAlt, FaUserCog } from "react-icons/fa";
import { profileApi } from "../../Api/profileApi";
import ProfileForm from "../../components/Profile/ProfileForm";
import PasswordForm from "../../components/Profile/PasswordForm";
import ModalKonfirmasiAksi from "../../components/UI/ModalKonfirmasiAksi";
import ResponsiveWrapper from "../../components/UI/ResponsiveWrapper";
import { useToast } from "../../components/UI/ToastProvider";

const ProfilAdmin = () => {
  const toast = useToast();
  const [profile, setProfile] = useState(null);
  const [loadingProfile, setLoadingProfile] = useState(false);
  const [loadingAction, setLoadingAction] = useState(false);

  const [profileForm, setProfileForm] = useState({
    nama_lengkap: "",
    username: "",
    email: "",
  });

  const [passwordForm, setPasswordForm] = useState({
    password_lama: "",
    password_baru: "",
    konfirmasi_password: "",
  });

  const [profileErrors, setProfileErrors] = useState({});
  const [passwordErrors, setPasswordErrors] = useState({});
  const [aksiAktif, setAksiAktif] = useState(null);

  const tampilkanHasil = ({ type, title, message }) => {
    if (type === "success") toast.success(message, title);
    else if (type === "error") toast.error(message, title);
    else if (type === "warning") toast.warning(message, title);
    else toast.info(message, title);
  };

  const getProfile = async () => {
    try {
      setLoadingProfile(true);

      const response = await profileApi.getProfile();
      const data = response.data?.data || null;

      setProfile(data);

      setProfileForm({
        nama_lengkap: data?.nama_lengkap || "",
        username: data?.username || "",
        email: data?.email || "",
      });
    } catch (error) {
      tampilkanHasil({
        type: "error",
        title: "Gagal Memuat Profil",
        message: error.message || "Data profil admin gagal diambil.",
      });
    } finally {
      setLoadingProfile(false);
    }
  };

  useEffect(() => {
    getProfile();
  }, []);

  const validateProfile = () => {
    const errors = {};

    const nama = profileForm.nama_lengkap.trim();
    const username = profileForm.username.trim();

    if (!nama) {
      errors.nama_lengkap = "Nama lengkap wajib diisi.";
    } else if (nama.length < 3) {
      errors.nama_lengkap = "Nama lengkap minimal 3 karakter.";
    } else if (nama.length > 100) {
      errors.nama_lengkap = "Nama lengkap maksimal 100 karakter.";
    }

    if (!username) {
      errors.username = "Username wajib diisi.";
    } else if (username.length < 4) {
      errors.username = "Username minimal 4 karakter.";
    } else if (username.length > 30) {
      errors.username = "Username maksimal 30 karakter.";
    } else if (!/^[a-zA-Z0-9_]+$/.test(username)) {
      errors.username = "Username hanya boleh berisi huruf, angka, dan underscore.";
    }

    const email = profileForm.email.trim().toLowerCase();

    if (!email) {
      errors.email = "Email admin wajib diisi.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.email = "Format email tidak valid.";
    }

    setProfileErrors(errors);

    return Object.keys(errors).length === 0;
  };

  const validatePassword = () => {
    const errors = {};

    if (!passwordForm.password_lama) {
      errors.password_lama = "Password saat ini wajib diisi.";
    }

    if (!passwordForm.password_baru) {
      errors.password_baru = "Password baru wajib diisi.";
    } else if (passwordForm.password_baru.length < 6) {
      errors.password_baru = "Password baru minimal 6 karakter.";
    } else if (passwordForm.password_baru.length > 100) {
      errors.password_baru = "Password baru terlalu panjang.";
    }

    if (!passwordForm.konfirmasi_password) {
      errors.konfirmasi_password = "Konfirmasi password wajib diisi.";
    } else if (passwordForm.password_baru !== passwordForm.konfirmasi_password) {
      errors.konfirmasi_password = "Konfirmasi password tidak sama.";
    }

    if (
      passwordForm.password_lama &&
      passwordForm.password_baru &&
      passwordForm.password_lama === passwordForm.password_baru
    ) {
      errors.password_baru = "Password baru tidak boleh sama dengan password lama.";
    }

    setPasswordErrors(errors);

    return Object.keys(errors).length === 0;
  };

  const handleRequestUpdateProfile = () => {
    if (!validateProfile()) return;

    setAksiAktif("profile");
  };

  const handleRequestChangePassword = () => {
    if (!validatePassword()) return;

    setAksiAktif("password");
  };

  const updateLocalStorageAdmin = (data) => {
    try {
      const oldAdmin = JSON.parse(localStorage.getItem("admin") || "{}");

      localStorage.setItem(
        "admin",
        JSON.stringify({
          ...oldAdmin,
          id: data.id,
          username: data.username,
          nama_lengkap: data.nama_lengkap,
          email: data.email,
          role: data.role,
        }),
      );
    } catch {
      localStorage.setItem("admin", JSON.stringify(data));
    }
  };

  const handleKonfirmasiAksi = async () => {
    const currentAction = aksiAktif;

    try {
      setLoadingAction(true);

      if (currentAction === "profile") {
        const payload = {
          nama_lengkap: profileForm.nama_lengkap.trim(),
          username: profileForm.username.trim(),
          email: profileForm.email.trim().toLowerCase(),
        };

        const response = await profileApi.updateProfile(payload);
        const updatedProfile = response.data?.data;

        setProfile(updatedProfile);
        updateLocalStorageAdmin(updatedProfile);
        setAksiAktif(null);

        tampilkanHasil({
          type: "success",
          title: "Profil Diperbarui",
          message: "Informasi akun admin berhasil diperbarui.",
        });
      }

      if (currentAction === "password") {
        await profileApi.changePassword({
          password_lama: passwordForm.password_lama,
          password_baru: passwordForm.password_baru,
        });

        setPasswordForm({
          password_lama: "",
          password_baru: "",
          konfirmasi_password: "",
        });

        setPasswordErrors({});
        setAksiAktif(null);

        tampilkanHasil({
          type: "success",
          title: "Password Diperbarui",
          message: "Password admin berhasil diperbarui. Gunakan password baru saat login berikutnya.",
        });
      }
    } catch (error) {
      setAksiAktif(null);

      tampilkanHasil({
        type: "error",
        title: currentAction === "profile" ? "Profil Gagal Diperbarui" : "Password Gagal Diperbarui",
        message: error.message || "Terjadi kesalahan saat memproses data.",
      });
    } finally {
      setLoadingAction(false);
    }
  };

  const getKonfirmasiTitle = () => {
    if (aksiAktif === "profile") return "Simpan Perubahan Profil?";
    if (aksiAktif === "password") return "Perbarui Password?";
    return "Konfirmasi Aksi";
  };

  const getKonfirmasiMessage = () => {
    if (aksiAktif === "profile") {
      return "Pastikan nama lengkap dan username admin sudah benar sebelum disimpan.";
    }

    if (aksiAktif === "password") {
      return "Password lama akan diganti dengan password baru.";
    }

    return "Apakah kamu yakin ingin melanjutkan aksi ini?";
  };

  const getKonfirmasiDetail = () => {
    if (aksiAktif === "profile") {
      return [
        `Nama lengkap: ${profileForm.nama_lengkap || "-"}`,
        `Username: ${profileForm.username || "-"}`,
        `Email: ${profileForm.email || "-"}`,
        `Role: ${profile?.role || "admin"}`,
      ].join("\n");
    }

    if (aksiAktif === "password") {
      return [
        "Password lama: sudah diisi",
        `Password baru: ${passwordForm.password_baru.length} karakter`,
        "Gunakan password baru saat login berikutnya.",
      ].join("\n");
    }

    return "";
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-950 transition-colors duration-300">
      <ResponsiveWrapper>
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-gray-900 dark:text-white">Profil Administrator</h1>

            <p className="text-gray-500 dark:text-slate-500 mt-1 text-sm">
              Kelola informasi akun dan keamanan akses admin Lapak Britney.
            </p>
          </div>

          <button
            type="button"
            onClick={getProfile}
            disabled={loadingProfile}
            className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 text-sm font-bold text-gray-700 dark:text-slate-300 hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors duration-300 disabled:opacity-60"
          >
            <FaSyncAlt className={loadingProfile ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>

        <div className="mb-6 rounded-3xl bg-brand-50 dark:bg-brand-500/10 border border-brand-100 dark:border-brand-500/20 p-5">
          <div className="flex items-start gap-3">
            <div className="w-11 h-11 rounded-2xl bg-white dark:bg-slate-900 text-brand-500 dark:text-brand-400 flex items-center justify-center border border-brand-100 dark:border-brand-500/20 shrink-0">
              <FaUserCog />
            </div>

            <div>
              <p className="text-sm font-black text-brand-700 dark:text-brand-300">Pengaturan Akun Admin</p>
              <p className="text-xs text-brand-600 dark:text-brand-400 mt-1 leading-relaxed">
                Perubahan username dan password memengaruhi akses login admin ke sistem.
              </p>
            </div>
          </div>
        </div>

        {loadingProfile ? (
          <div className="h-72 rounded-3xl bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 flex items-center justify-center">
            <p className="text-sm text-gray-500 dark:text-slate-500">Memuat profil admin...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
            <ProfileForm
              form={profileForm}
              setForm={setProfileForm}
              errors={profileErrors}
              loading={loadingAction && aksiAktif === "profile"}
              onSubmit={handleRequestUpdateProfile}
            />

            <PasswordForm
              form={passwordForm}
              setForm={setPasswordForm}
              errors={passwordErrors}
              loading={loadingAction && aksiAktif === "password"}
              onSubmit={handleRequestChangePassword}
            />
          </div>
        )}
      </ResponsiveWrapper>

      <ModalKonfirmasiAksi
        open={Boolean(aksiAktif)}
        title={getKonfirmasiTitle()}
        message={getKonfirmasiMessage()}
        detail={getKonfirmasiDetail()}
        confirmText={aksiAktif === "profile" ? "Simpan Profil" : "Perbarui Password"}
        cancelText="Batal"
        variant={aksiAktif === "password" ? "warning" : "info"}
        loading={loadingAction}
        onClose={() => {
          if (loadingAction) return;
          setAksiAktif(null);
        }}
        onConfirm={handleKonfirmasiAksi}
      />
    </div>
  );
};

export default ProfilAdmin;
