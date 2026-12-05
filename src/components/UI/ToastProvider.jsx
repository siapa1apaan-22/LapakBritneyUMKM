import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { FaCheck, FaExclamationTriangle, FaInfo, FaTimes } from "react-icons/fa";

const ToastContext = createContext(null);

const toastStyles = {
  success: {
    icon: <FaCheck size={14} />,
    bar: "bg-emerald-500",
    iconBox: "bg-emerald-500 text-white",
    title: "text-emerald-700 dark:text-emerald-300",
  },
  error: {
    icon: <FaTimes size={14} />,
    bar: "bg-red-500",
    iconBox: "bg-red-500 text-white",
    title: "text-red-700 dark:text-red-300",
  },
  warning: {
    icon: <FaExclamationTriangle size={14} />,
    bar: "bg-amber-500",
    iconBox: "bg-amber-500 text-white",
    title: "text-amber-700 dark:text-amber-300",
  },
  info: {
    icon: <FaInfo size={14} />,
    bar: "bg-brand-500",
    iconBox: "bg-brand-500 text-white",
    title: "text-brand-700 dark:text-brand-300",
  },
};

const ToastItem = ({ toast, onDismiss }) => {
  const style = toastStyles[toast.type] || toastStyles.info;

  return (
    <div
      role="status"
      className="pointer-events-auto w-full max-w-sm overflow-hidden rounded-2xl border border-gray-100 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xl shadow-slate-900/10 animate-[toast-in_0.28s_ease-out]"
    >
      <div className={`h-1 ${style.bar}`} />

      <div className="flex items-start gap-3 p-4">
        <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${style.iconBox}`}>
          {style.icon}
        </div>

        <div className="flex-1 min-w-0 pr-1">
          {toast.title && <p className={`text-sm font-bold ${style.title}`}>{toast.title}</p>}
          <p className="text-sm text-gray-600 dark:text-slate-500 mt-0.5 leading-relaxed">{toast.message}</p>
        </div>

        <button
          type="button"
          onClick={() => onDismiss(toast.id)}
          className="shrink-0 w-7 h-7 rounded-lg text-gray-500 hover:text-gray-600 dark:hover:text-slate-200 hover:bg-gray-100 dark:hover:bg-slate-800 flex items-center justify-center transition-colors"
          aria-label="Tutup notifikasi"
        >
          <FaTimes size={12} />
        </button>
      </div>
    </div>
  );
};

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const dismiss = useCallback((id) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const show = useCallback(
    ({ type = "success", title = "", message = "", duration = 4500 }) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

      setToasts((prev) => [...prev, { id, type, title, message }]);

      if (duration > 0) {
        window.setTimeout(() => dismiss(id), duration);
      }

      return id;
    },
    [dismiss],
  );

  const toast = useMemo(
    () => ({
      show,
      dismiss,
      success: (message, title = "Berhasil") => show({ type: "success", title, message }),
      error: (message, title = "Gagal") => show({ type: "error", title, message }),
      warning: (message, title = "Perhatian") => show({ type: "warning", title, message }),
      info: (message, title = "Informasi") => show({ type: "info", title, message }),
    }),
    [show, dismiss],
  );

  return (
    <ToastContext.Provider value={toast}>
      {children}

      <div
        aria-live="polite"
        className="fixed bottom-20 lg:bottom-auto lg:top-4 right-3 left-3 sm:left-auto sm:right-4 z-[100] flex flex-col-reverse lg:flex-col gap-2 sm:w-auto sm:max-w-sm pointer-events-none"
      >
        {toasts.map((item) => (
          <ToastItem key={item.id} toast={item} onDismiss={dismiss} />
        ))}
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const context = useContext(ToastContext);

  if (!context) {
    throw new Error("useToast harus digunakan di dalam ToastProvider");
  }

  return context;
};

export default ToastProvider;
