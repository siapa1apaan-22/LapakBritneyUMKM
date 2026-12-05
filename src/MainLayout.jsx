import { useEffect, useRef, useState } from "react";
import { Navigate, NavLink, useLocation } from "react-router-dom";
import { MdMenu } from "react-icons/md";
import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
import { adaDialogTerbuka } from "./components/UI/Dialog";
import { MOBILE_TABS, isActivePath } from "./components/layout/navigation";

const MainLayout = ({ children }) => {
  const location = useLocation();
  const drawerRef = useRef(null);
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem("sidebarCollapsed") === "true");
  const [drawerOpen, setDrawerOpen] = useState(false);

  // Tutup laci menu setiap pindah halaman.
  useEffect(() => {
    setDrawerOpen(false);
  }, [location.pathname]);

  // Laci menu: Esc menutup, fokus masuk ke laci, dan halaman di belakang tidak ikut tergulir.
  useEffect(() => {
    if (!drawerOpen) return undefined;
    const kembali = document.activeElement;
    const onKey = (e) => {
      if (adaDialogTerbuka()) return; // dialog di atas laci yang menangani tombol
      if (e.key === "Escape") setDrawerOpen(false);
      if (e.key === "Tab" && drawerRef.current) {
        const fokus = drawerRef.current.querySelectorAll("a[href], button:not([disabled])");
        if (!fokus.length) return;
        const pertama = fokus[0];
        const terakhir = fokus[fokus.length - 1];
        if (e.shiftKey && document.activeElement === pertama) {
          e.preventDefault();
          terakhir.focus();
        } else if (!e.shiftKey && document.activeElement === terakhir) {
          e.preventDefault();
          pertama.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    drawerRef.current?.querySelector("a[href], button")?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      kembali?.focus?.();
    };
  }, [drawerOpen]);

  if (!localStorage.getItem("token")) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-950">
      <a href="#konten" className="skip-link">
        Lewati ke konten utama
      </a>

      {/* Sidebar layar lebar */}
      <aside className="hidden lg:block fixed inset-y-0 left-0 z-40">
        <Sidebar variant="desktop" collapsed={collapsed} setCollapsed={setCollapsed} />
      </aside>

      {/* Laci menu HP/tablet */}
      {drawerOpen && (
        <div className="lg:hidden fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="Menu navigasi">
          <div
            className="absolute inset-0 bg-ink-950/60 animate-[fade-in_200ms_ease-out]"
            onClick={() => setDrawerOpen(false)}
            aria-hidden="true"
          />
          <div ref={drawerRef} className="absolute inset-y-0 left-0 shadow-2xl animate-[drawer-in_240ms_ease-out]">
            <Sidebar variant="drawer" onClose={() => setDrawerOpen(false)} />
          </div>
        </div>
      )}

      <div
        className={`min-h-screen flex flex-col transition-[padding] duration-300 ${collapsed ? "lg:pl-20" : "lg:pl-64"}`}
      >
        <Header onOpenMenu={() => setDrawerOpen(true)} />
        <main id="konten" tabIndex={-1} className="flex-1 pb-24 lg:pb-0 focus:outline-none">
          {children}
        </main>
      </div>

      {/* Menu bawah HP */}
      <nav
        aria-label="Menu cepat"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 dark:bg-[#0b1726]/95 backdrop-blur border-t border-gray-200 dark:border-slate-800 pb-[env(safe-area-inset-bottom)]"
      >
        <ul className="grid grid-cols-5">
          {MOBILE_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = isActivePath(location.pathname, tab.path);
            return (
              <li key={tab.path}>
                <NavLink
                  to={tab.path}
                  aria-current={active ? "page" : undefined}
                  className={`flex flex-col items-center justify-center gap-0.5 h-16 text-[11px] font-bold ${
                    active ? "text-brand-600" : "text-gray-500 dark:text-slate-400"
                  }`}
                >
                  <span
                    className={`flex items-center justify-center w-12 h-7 rounded-full ${active ? "bg-brand-50" : ""}`}
                  >
                    <Icon size={21} />
                  </span>
                  {tab.name}
                </NavLink>
              </li>
            );
          })}
          <li>
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="w-full flex flex-col items-center justify-center gap-0.5 h-16 text-[11px] font-bold text-gray-500 dark:text-slate-400"
              aria-label="Buka semua menu"
            >
              <span className="flex items-center justify-center w-12 h-7 rounded-full">
                <MdMenu size={21} />
              </span>
              Menu
            </button>
          </li>
        </ul>
      </nav>
    </div>
  );
};

export default MainLayout;
