import { useId } from "react";
import { FiAlertTriangle, FiHelpCircle } from "react-icons/fi";
import Dialog from "./Dialog";

const GAYA = {
  info: {
    icon: FiHelpCircle,
    box: "bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-300",
    tombol: "bg-brand-500 hover:bg-brand-600",
  },
  warning: {
    icon: FiAlertTriangle,
    box: "bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300",
    tombol: "bg-amber-600 hover:bg-amber-700",
  },
  danger: {
    icon: FiAlertTriangle,
    box: "bg-red-50 text-red-600 dark:bg-red-500/10 dark:text-red-300",
    tombol: "bg-red-600 hover:bg-red-700",
  },
};

// Dialog konfirmasi. Untuk aksi berbahaya, fokus awal ada di tombol Batal
// supaya menekan Enter tanpa sengaja tidak langsung menghapus data.
const ModalKonfirmasiAksi = ({
  open,
  title = "Konfirmasi",
  message = "Lanjutkan aksi ini?",
  detail,
  confirmText = "Ya, lanjutkan",
  cancelText = "Batal",
  loading = false,
  variant = "info",
  onClose,
  onConfirm,
}) => {
  const id = useId();
  const gaya = GAYA[variant] || GAYA.info;
  const Icon = gaya.icon;
  const bahaya = variant === "danger";
  const tutup = () => {
    if (!loading) onClose?.();
  };

  return (
    <Dialog open={open} onClose={tutup} labelledBy={`${id}-judul`} size="sm:max-w-md">
      <div className="p-6">
        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${gaya.box}`}>
          <Icon size={22} aria-hidden="true" />
        </div>
        <h2 id={`${id}-judul`} className="mt-4 text-[19px] font-extrabold text-gray-900 dark:text-white">
          {title}
        </h2>
        <p className="mt-1.5 text-sm text-gray-600 dark:text-slate-300 leading-relaxed">{message}</p>
        {detail && (
          <div className="mt-4 rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800/70 px-4 py-3">
            <p className="text-sm text-gray-700 dark:text-slate-200 leading-relaxed whitespace-pre-line">{detail}</p>
          </div>
        )}
      </div>

      <div className="px-6 py-4 border-t border-gray-100 dark:border-slate-800 bg-gray-50 dark:bg-slate-900 grid grid-cols-2 sm:flex sm:justify-end gap-2">
        <button
          type="button"
          onClick={tutup}
          disabled={loading}
          data-autofocus={bahaya ? "" : undefined}
          className="h-11 px-4 rounded-xl border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-bold text-gray-700 dark:text-slate-200 hover:bg-gray-100 dark:hover:bg-slate-800 disabled:opacity-50"
        >
          {cancelText}
        </button>
        <button
          type="button"
          onClick={onConfirm}
          disabled={loading}
          data-autofocus={bahaya ? undefined : ""}
          className={`h-11 px-5 rounded-xl text-sm font-bold text-white disabled:opacity-60 ${gaya.tombol}`}
        >
          {loading ? "Memproses…" : confirmText}
        </button>
      </div>
    </Dialog>
  );
};

export default ModalKonfirmasiAksi;
