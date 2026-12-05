import { useEffect, useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  MdKeyboardArrowDown,
  MdKeyboardDoubleArrowLeft,
  MdKeyboardDoubleArrowRight,
  MdLogout,
  MdClose,
  MdRestartAlt,
} from "react-icons/md";
import ModalKonfirmasiAksi from "./UI/ModalKonfirmasiAksi";
import { useToast } from "./UI/ToastProvider";
import { NAV_GROUPS, isActivePath } from "./layout/navigation";
import api from "../Api/axiosInstance";

/**
 * Menu navigasi.
 * - variant "desktop": menempel di kiri layar lebar, bisa dikecilkan.
 * - variant "drawer": laci menu di HP/tablet, dibuka dari tombol di header.
 */
const Sidebar = ({ variant = "desktop", collapsed = false, setCollapsed, onClose }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();
  const isDrawer = variant === "drawer";
  const mini = !isDrawer && collapsed;

  const [laporanOpen, setLaporanOpen] = useState(location.pathname.startsWith("/laporan"));
  const [modal, setModal] = useState(null); // "logout" | "reset" | null
  const [resetting, setResetting] = useState(false);

  useEffect(() => {
    if (location.pathname.startsWith("/laporan")) setLaporanOpen(true);
  }, [location.pathname]);

  const admin = (() => {
    try {
      return JSON.parse(localStorage.getItem("admin") || "{}");
    } catch {
      return {};
    }
  })();

  const toggleCollapsed = () => {
    const next = !collapsed;
    setCollapsed?.(next);
    localStorage.setItem("sidebarCollapsed", String(next));
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("admin");
    setModal(null);
    toast.success("Anda telah keluar dari sistem.", "Logout Berhasil");
    navigate("/login", { replace: true });
  };

  const handleResetDemo = async () => {
    setResetting(true);
    try {
      await api.post("/demo/reset");
      setModal(null);
      toast.success("Data contoh sudah dikembalikan seperti semula.", "Data Demo Direset");
      onClose?.();
      // Muat ulang supaya semua halaman membaca data yang baru.
      setTimeout(() => window.location.assign("/dasbor"), 400);
    } catch (err) {
      toast.error(err.message || "Gagal mereset data demo.");
    } finally {
      setResetting(false);
    }
  };

  const itemClass = (active) =>
    `group relative flex items-center rounded-xl text-[14px] font-semibold transition-colors duration-200 ${
      mini ? "justify-center h-11 w-11 mx-auto" : "gap-3 px-3 h-11"
    } ${
      active
        ? "bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-white"
        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
    }`;

  const ActiveBar = ({ active }) =>
    active ? (
      <span aria-hidden="true" className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-brand-400" />
    ) : null;

  return (
    <>
      <div
        className={`h-full flex flex-col bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-r border-gray-200 dark:border-slate-800 ${
          isDrawer ? "w-[min(19rem,86vw)]" : mini ? "w-20" : "w-64"
        } transition-[width] duration-300 ease-out`}
      >
        {/* Logo */}
        <div
          className={`h-16 shrink-0 flex items-center border-b border-gray-100 dark:border-slate-800 ${mini ? "justify-center px-2" : "justify-between px-4"}`}
        >
          <NavLink to="/dasbor" onClick={onClose} className="flex items-center gap-2.5 rounded-lg min-w-0">
            <img src="/LogoBritney.png" alt="" className="w-9 h-9 object-contain shrink-0" />
            {!mini && (
              <span className="min-w-0">
                <span className="block text-[16px] font-extrabold tracking-[0.14em] text-slate-900 dark:text-white leading-none">
                  BRITNEY
                </span>
                <span className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mt-1">
                  Kasir & Stok Toko
                </span>
              </span>
            )}
            <span className="sr-only">Lapak Britney, ke dasbor</span>
          </NavLink>

          {isDrawer && (
            <button
              type="button"
              onClick={onClose}
              className="w-10 h-10 rounded-xl flex items-center justify-center text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
              aria-label="Tutup menu"
            >
              <MdClose size={22} />
            </button>
          )}
        </div>

        {/* Menu */}
        <nav aria-label="Menu utama" className={`flex-1 overflow-y-auto py-4 ${mini ? "px-2" : "px-3"}`}>
          {NAV_GROUPS.map((group) => (
            <div key={group.label} className="mb-4">
              {mini ? (
                <div className="mx-auto mb-2 h-px w-8 bg-gray-200 dark:bg-slate-700" aria-hidden="true" />
              ) : (
                <p className="px-3 mb-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400">
                  {group.label}
                </p>
              )}

              <ul className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = isActivePath(location.pathname, item.path);

                  if (item.children && !mini) {
                    return (
                      <li key={item.path}>
                        <button
                          type="button"
                          onClick={() => setLaporanOpen((v) => !v)}
                          aria-expanded={laporanOpen}
                          aria-controls="submenu-laporan"
                          className={`${itemClass(active)} w-full`}
                        >
                          <ActiveBar active={active} />
                          <Icon
                            size={21}
                            className={
                              active
                                ? "text-brand-500 dark:text-brand-300"
                                : "text-slate-500 group-hover:text-brand-500 dark:text-slate-400 dark:group-hover:text-brand-300"
                            }
                          />
                          <span className="flex-1 text-left">{item.name}</span>
                          <MdKeyboardArrowDown
                            size={20}
                            className={`transition-transform duration-200 ${laporanOpen ? "rotate-180" : ""}`}
                          />
                        </button>

                        {laporanOpen && (
                          <ul
                            id="submenu-laporan"
                            className="mt-1 ml-[22px] pl-3 border-l border-gray-200 dark:border-slate-700 space-y-0.5"
                          >
                            {item.children.map((child) => (
                              <li key={child.path}>
                                <NavLink
                                  to={child.path}
                                  end
                                  onClick={onClose}
                                  className={({ isActive }) =>
                                    `block rounded-lg px-3 py-2 text-[13px] font-semibold transition-colors ${
                                      isActive
                                        ? "text-brand-700 bg-brand-50 dark:text-white dark:bg-brand-500/15"
                                        : "text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-white dark:hover:bg-slate-800"
                                    }`
                                  }
                                >
                                  {child.name}
                                </NavLink>
                              </li>
                            ))}
                          </ul>
                        )}
                      </li>
                    );
                  }

                  return (
                    <li key={item.path}>
                      <NavLink
                        to={item.path}
                        onClick={onClose}
                        title={mini ? item.name : undefined}
                        aria-current={active ? "page" : undefined}
                        className={itemClass(active)}
                      >
                        <ActiveBar active={active} />
                        <Icon
                          size={21}
                          className={
                            active
                              ? "text-brand-500 dark:text-brand-300"
                              : "text-slate-500 group-hover:text-brand-500 dark:text-slate-400 dark:group-hover:text-brand-300"
                          }
                        />
                        {mini ? <span className="sr-only">{item.name}</span> : <span>{item.name}</span>}
                      </NavLink>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        {/* Bawah: akun, reset demo, keluar */}
        <div
          className={`shrink-0 border-t border-gray-100 dark:border-slate-800 ${mini ? "p-2 space-y-1" : "p-3 space-y-1"}`}
        >
          {!mini && (
            <div className="flex items-center gap-3 px-3 py-2 mb-1">
              <span className="w-9 h-9 rounded-full bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-300 flex items-center justify-center font-extrabold text-sm shrink-0">
                {(admin.nama_lengkap || "A").charAt(0).toUpperCase()}
              </span>
              <span className="min-w-0">
                <span className="block text-[13px] font-bold text-slate-900 dark:text-white truncate">
                  {admin.nama_lengkap || "Admin"}
                </span>
                <span className="block text-[12px] text-slate-500 dark:text-slate-400 truncate">
                  @{admin.username || "admin"}
                </span>
              </span>
            </div>
          )}

          <button
            type="button"
            onClick={() => setModal("reset")}
            title={mini ? "Reset data demo" : undefined}
            className={`${itemClass(false)} w-full`}
          >
            <MdRestartAlt
              size={21}
              className="text-slate-500 group-hover:text-amber-600 dark:group-hover:text-amber-300"
            />
            {mini ? <span className="sr-only">Reset data demo</span> : <span>Reset data demo</span>}
          </button>

          <button
            type="button"
            onClick={() => setModal("logout")}
            title={mini ? "Keluar" : undefined}
            className={`${itemClass(false)} w-full hover:!text-rose-700 dark:hover:!text-rose-300`}
          >
            <MdLogout size={21} className="text-slate-500 group-hover:text-rose-600 dark:group-hover:text-rose-300" />
            {mini ? <span className="sr-only">Keluar</span> : <span>Keluar</span>}
          </button>

          {!isDrawer && (
            <button
              type="button"
              onClick={toggleCollapsed}
              aria-label={collapsed ? "Lebarkan menu" : "Kecilkan menu"}
              title={collapsed ? "Lebarkan menu" : "Kecilkan menu"}
              className={`${itemClass(false)} w-full`}
            >
              {collapsed ? <MdKeyboardDoubleArrowRight size={21} /> : <MdKeyboardDoubleArrowLeft size={21} />}
              {!mini && <span className="text-[13px]">Kecilkan menu</span>}
            </button>
          )}
        </div>
      </div>

      <ModalKonfirmasiAksi
        open={modal === "logout"}
        title="Keluar dari Sistem?"
        message="Sesi login akan diakhiri."
        detail="Data yang sudah disimpan tetap ada. Kamu perlu login lagi untuk masuk."
        confirmText="Ya, Keluar"
        cancelText="Batal"
        variant="warning"
        onClose={() => setModal(null)}
        onConfirm={handleLogout}
      />

      <ModalKonfirmasiAksi
        open={modal === "reset"}
        title="Reset Data Demo?"
        message="Semua produk, transaksi, pembelian, dan perubahan profil akan kembali ke data contoh awal."
        detail="Gunakan ini kalau ingin mencoba alur dari awal. Tindakan ini tidak bisa dibatalkan."
        confirmText="Ya, Reset"
        cancelText="Batal"
        variant="danger"
        loading={resetting}
        onClose={() => setModal(null)}
        onConfirm={handleResetDemo}
      />
    </>
  );
};

export default Sidebar;
