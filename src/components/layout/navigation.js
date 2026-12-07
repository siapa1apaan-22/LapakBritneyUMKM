// Satu sumber daftar menu, dipakai sidebar desktop, laci menu HP,
// menu bawah HP, dan judul halaman di header.
import {
  MdDashboard,
  MdPointOfSale,
  MdReceiptLong,
  MdInventory2,
  MdLocalShipping,
  MdInsights,
  MdPerson,
  MdPrint,
} from "react-icons/md";
import { FiFileText, FiHome, FiPackage } from "react-icons/fi";

export const NAV_GROUPS = [
  {
    label: "Operasional",
    items: [
      { name: "Dasbor", icon: MdDashboard, glyph: "dasbor", hue: "sky", path: "/dasbor" },
      { name: "Kasir", icon: MdPointOfSale, glyph: "kasir", hue: "blue", path: "/transaksi-baru" },
      { name: "Log Transaksi", icon: MdReceiptLong, glyph: "struk", hue: "teal", path: "/log-transaksi" },
    ],
  },
  {
    label: "Persediaan",
    items: [
      { name: "Inventaris Produk", icon: MdInventory2, glyph: "kotak", hue: "amber", path: "/inventaris" },
      { name: "Pembelian Stok", icon: MdLocalShipping, glyph: "truk", hue: "violet", path: "/pembelian" },
    ],
  },
  {
    label: "Analisis",
    items: [
      {
        name: "Laporan",
        icon: MdInsights,
        glyph: "laporan",
        hue: "rose",
        path: "/laporan",
        children: [
          { name: "Ringkasan", path: "/laporan" },
          { name: "Transaksi", path: "/laporan/transaksi" },
          { name: "Produk & Stok", path: "/laporan/produk-stok" },
          { name: "Keuangan & Rekap", path: "/laporan/keuangan" },
        ],
      },
    ],
  },
  {
    label: "Akun",
    items: [
      { name: "Struk & Printer", icon: MdPrint, glyph: "printer", hue: "emerald", path: "/pengaturan-struk" },
      { name: "Profil Admin", icon: MdPerson, glyph: "pengguna", hue: "indigo", path: "/profil-admin" },
    ],
  },
];

// Menu bawah di HP: Kasir di tengah sebagai tombol utama, lalu tujuan yang paling sering dipakai.
// Laporan, pembelian, dan profil ada di "Menu" serta di Menu utama dasbor.
export const MOBILE_TABS = [
  { name: "Dasbor", icon: FiHome, path: "/dasbor" },
  { name: "Transaksi", icon: FiFileText, path: "/log-transaksi" },
  { name: "Kasir", icon: MdPointOfSale, path: "/transaksi-baru", utama: true },
  { name: "Stok", icon: FiPackage, path: "/inventaris" },
];

const TITLES = [
  ["/laporan/transaksi", "Laporan Transaksi"],
  ["/laporan/produk-stok", "Laporan Produk & Stok"],
  ["/laporan/keuangan", "Laporan Keuangan"],
  ["/laporan", "Laporan"],
  ["/dasbor", "Dasbor"],
  ["/transaksi-baru", "Kasir"],
  ["/log-transaksi", "Log Transaksi"],
  ["/inventaris", "Inventaris Produk"],
  ["/pembelian", "Pembelian Stok"],
  ["/profil-admin", "Profil Admin"],
  ["/pengaturan-struk", "Struk & Printer"],
];

export const pageTitle = (pathname) =>
  TITLES.find(([path]) => pathname === path || pathname.startsWith(path + "/"))?.[1] || "Lapak Britney";

export const isActivePath = (pathname, path) =>
  pathname === path ||
  (path !== "/laporan" && pathname.startsWith(path + "/")) ||
  (path === "/laporan" && pathname.startsWith("/laporan"));
