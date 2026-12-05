import { useEffect, useRef, useState } from "react";
import { FiBell, FiX, FiRefreshCw } from "react-icons/fi";
import { notificationApi } from "../../Api/notificationApi";
import NotificationItem from "./NotificationItem";

const NotificationMenu = ({ navigate }) => {
  const notifRef = useRef(null);

  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);

  const getNotifications = async () => {
    try {
      setLoading(true);

      const response = await notificationApi.getAll();

      setNotifications(response.data?.data || []);
      setTotal(response.data?.total || 0);
    } catch (error) {
      console.error("Gagal mengambil notifikasi:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getNotifications();

    const interval = setInterval(() => {
      getNotifications();
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handler = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setOpen(false);
      }
    };

    const onKey = (e) => {
      if (e.key === "Escape") setOpen(false);
    };

    document.addEventListener("mousedown", handler);
    document.addEventListener("keydown", onKey);

    return () => {
      document.removeEventListener("mousedown", handler);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  const handleClickNotification = (notif) => {
    setOpen(false);

    if (!notif.target_search) {
      navigate(notif.target_path);
      return;
    }

    navigate({
      pathname: notif.target_path,
      search: `?search=${encodeURIComponent(notif.target_search)}`,
    });
  };

  return (
    <div className="relative" ref={notifRef}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="relative w-10 h-10 rounded-xl bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 text-gray-600 dark:text-slate-300 flex items-center justify-center hover:bg-gray-100 dark:hover:bg-slate-700 transition-all duration-300 active:scale-95"
        aria-label={`Notifikasi${total > 0 ? `, ${total} baru` : ""}`}
        aria-expanded={open}
        title="Notifikasi"
      >
        <FiBell size={18} />

        {total > 0 && (
          <span className="absolute -top-1 -right-1 min-w-5 h-5 px-1 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center shadow-sm">
            {total > 9 ? "9+" : total}
          </span>
        )}
      </button>

      <div
        className={`fixed sm:absolute left-3 right-3 sm:left-auto sm:right-0 top-16 sm:top-12 sm:w-[370px] bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 rounded-2xl shadow-2xl overflow-hidden z-50 origin-top-right transition-all duration-300 ease-out ${
          open
            ? "opacity-100 scale-100 translate-y-0 pointer-events-auto visible"
            : "opacity-0 scale-95 -translate-y-2 pointer-events-none invisible"
        }`}
      >
        <div className="px-5 py-4 border-b border-gray-100 dark:border-slate-800 flex items-center justify-between">
          <div>
            <h3 className="font-bold text-gray-900 dark:text-white">Notifikasi</h3>
            <p className="text-xs text-gray-500 dark:text-slate-500 mt-1">{total} peringatan operasional</p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={getNotifications}
              className="w-8 h-8 rounded-xl bg-gray-50 dark:bg-slate-800 text-gray-500 dark:text-slate-300 flex items-center justify-center hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors duration-200"
              title="Muat ulang notifikasi"
              aria-label="Muat ulang notifikasi"
            >
              <FiRefreshCw size={15} className={loading ? "animate-spin" : ""} />
            </button>

            <button
              type="button"
              onClick={() => setOpen(false)}
              className="w-8 h-8 rounded-xl bg-gray-50 dark:bg-slate-800 text-gray-500 dark:text-slate-300 flex items-center justify-center hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors duration-200"
              title="Tutup"
              aria-label="Tutup notifikasi"
            >
              <FiX size={16} />
            </button>
          </div>
        </div>

        <div className="max-h-[380px] overflow-y-auto">
          {notifications.length === 0 ? (
            <div className="px-5 py-10 text-center">
              <p className="text-sm font-semibold text-gray-700 dark:text-slate-200">Tidak ada notifikasi.</p>

              <p className="text-xs text-gray-500 dark:text-slate-500 mt-1">Semua kondisi operasional aman.</p>
            </div>
          ) : (
            notifications.map((notif) => (
              <NotificationItem key={notif.id} notif={notif} onClick={handleClickNotification} />
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default NotificationMenu;
