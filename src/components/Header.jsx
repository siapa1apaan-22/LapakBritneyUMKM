import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { FiSearch, FiMoon, FiSun, FiMenu, FiX } from "react-icons/fi";
import NotificationMenu from "./Header/NotificationMenu";
import { pageTitle } from "./layout/navigation";

// Kata kunci pencarian cepat diarahkan ke halaman yang paling cocok.
export const getSearchTarget = (keyword) => {
  const value = keyword.trim();
  const lower = value.toLowerCase();

  const isNomorHp = /^(\+62|62|0)[0-9-]{8,16}$/.test(value);
  const isNomorTransaksi = /^trx[-\s]?\d+$/i.test(value);

  const halaman = {
    dashboard: "/dasbor",
    dasbor: "/dasbor",
    laporan: "/laporan",
    report: "/laporan",
    kasir: "/transaksi-baru",
    "transaksi baru": "/transaksi-baru",
    pembelian: "/pembelian",
    restok: "/pembelian",
    profil: "/profil-admin",
  };
  if (halaman[lower]) return { path: halaman[lower], keyword: "" };

  if (isNomorHp || isNomorTransaksi) {
    return {
      path: "/log-transaksi",
      keyword: isNomorTransaksi ? value.replace(/^trx[-\s]?/i, "") : value,
    };
  }

  const transaksiPrefix = ["trx ", "transaksi ", "riwayat ", "pelanggan ", "customer ", "wa ", "whatsapp "].find(
    (prefix) => lower.startsWith(prefix),
  );
  if (transaksiPrefix) {
    return { path: "/log-transaksi", keyword: value.slice(transaksiPrefix.length).trim() };
  }

  const produkPrefix = ["produk ", "barang ", "stok ", "inventaris ", "item "].find((prefix) =>
    lower.startsWith(prefix),
  );
  if (produkPrefix) {
    return { path: "/inventaris", keyword: value.slice(produkPrefix.length).trim() };
  }

  return { path: "/inventaris", keyword: value };
};

const iconButton =
  "w-10 h-10 rounded-xl bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 text-gray-600 dark:text-slate-300 flex items-center justify-center hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors";

const Header = ({ onOpenMenu }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const searchRef = useRef(null);

  const [theme, setTheme] = useState(() => localStorage.getItem("theme") || "light");
  const [search, setSearch] = useState("");
  const [mobileSearch, setMobileSearch] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    localStorage.setItem("theme", theme);
  }, [theme]);

  useEffect(() => {
    if (mobileSearch) searchRef.current?.focus();
  }, [mobileSearch]);

  // Tombol "/" langsung ke kolom pencarian, seperti aplikasi kantor pada umumnya.
  useEffect(() => {
    const onKey = (e) => {
      const tag = document.activeElement?.tagName;
      if (e.key === "/" && !["INPUT", "TEXTAREA", "SELECT"].includes(tag)) {
        e.preventDefault();
        setMobileSearch(true);
        searchRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  const submitSearch = (e) => {
    e.preventDefault();
    const keyword = search.trim();
    if (!keyword) return;

    const target = getSearchTarget(keyword);
    navigate(
      target.keyword ? { pathname: target.path, search: `?search=${encodeURIComponent(target.keyword)}` } : target.path,
    );
    setSearch("");
    setMobileSearch(false);
  };

  const admin = (() => {
    try {
      return JSON.parse(localStorage.getItem("admin") || "{}");
    } catch {
      return {};
    }
  })();

  return (
    <header className="sticky top-0 z-30 bg-white/90 dark:bg-[#0b1726]/90 backdrop-blur-xl border-b border-gray-200 dark:border-slate-800">
      <div className="h-16 flex items-center gap-3 px-4 sm:px-6">
        <button type="button" onClick={onOpenMenu} className={`${iconButton} lg:hidden`} aria-label="Buka menu">
          <FiMenu size={19} />
        </button>

        <p className="lg:hidden flex-1 min-w-0 truncate text-[16px] font-extrabold text-gray-900 dark:text-white">
          {pageTitle(location.pathname)}
        </p>

        <form
          role="search"
          onSubmit={submitSearch}
          className={`${
            mobileSearch ? "flex" : "hidden"
          } md:flex absolute md:static left-0 right-0 top-16 md:top-auto px-4 py-3 md:p-0 bg-white dark:bg-[#0b1726] md:bg-transparent border-b md:border-0 border-gray-200 dark:border-slate-800 md:flex-1 md:max-w-md`}
        >
          <label htmlFor="cari-global" className="sr-only">
            Cari produk, transaksi, atau pelanggan
          </label>
          <div className="flex w-full items-center gap-2 px-3 h-10 rounded-xl bg-gray-100 dark:bg-slate-800 border border-transparent focus-within:border-brand-500 focus-within:bg-white">
            <FiSearch className="text-gray-500 shrink-0" size={16} aria-hidden="true" />
            <input
              id="cari-global"
              ref={searchRef}
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === "Escape" && setMobileSearch(false)}
              placeholder="Cari produk, TRX-012, no. WA…"
              className="w-full bg-transparent text-sm text-gray-800 dark:text-slate-100 placeholder:text-gray-500 focus:outline-none [&::-webkit-search-cancel-button]:hidden"
            />
            <kbd
              className="hidden md:inline-flex text-[11px] font-semibold text-gray-500 border border-gray-300 rounded px-1.5"
              aria-hidden="true"
            >
              /
            </kbd>
          </div>
        </form>

        <div className="hidden lg:block flex-1" />

        <div className="flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={() => setMobileSearch((v) => !v)}
            className={`${iconButton} md:hidden`}
            aria-label={mobileSearch ? "Tutup pencarian" : "Buka pencarian"}
            aria-expanded={mobileSearch}
          >
            {mobileSearch ? <FiX size={18} /> : <FiSearch size={18} />}
          </button>

          <button
            type="button"
            onClick={() => setTheme((t) => (t === "dark" ? "light" : "dark"))}
            className={iconButton}
            aria-label={theme === "dark" ? "Pakai tema terang" : "Pakai tema gelap"}
            title={theme === "dark" ? "Tema terang" : "Tema gelap"}
          >
            {theme === "dark" ? <FiSun size={18} /> : <FiMoon size={18} />}
          </button>

          <NotificationMenu navigate={navigate} />

          <button
            type="button"
            onClick={() => navigate("/profil-admin")}
            className="hidden sm:flex items-center gap-3 pl-3 ml-1 border-l border-gray-200 dark:border-slate-700 rounded-none"
            aria-label="Buka profil admin"
          >
            <span className="text-right">
              <span className="block text-sm font-bold text-gray-900 dark:text-white leading-none">
                {admin.nama_lengkap || "Admin"}
              </span>
              <span className="block text-xs text-gray-500 dark:text-slate-400 mt-1 capitalize">
                {admin.role || "admin"} · Lapak Britney
              </span>
            </span>
            <span className="w-10 h-10 rounded-full bg-brand-50 text-brand-600 flex items-center justify-center font-extrabold border border-brand-100">
              {(admin.nama_lengkap || "A").charAt(0).toUpperCase()}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;
