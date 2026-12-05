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
} from "react-icons/md";

export const NAV_GROUPS = [
  {
    label: "Operasional",
    items: [
      { name: "Dasbor", icon: MdDashboard, path: "/dasbor" },
      { name: "Kasir", icon: MdPointOfSale, path: "/transaksi-baru" },
      { name: "Log Transaksi", icon: MdReceiptLong, path: "/log-transaksi" },
    ],
  },
  {
    label: "Persediaan",
    items: [
      { name: "Inventaris Produk", icon: MdInventory2, path: "/inventaris" },
      { name: "Pembelian Stok", icon: MdLocalShipping, path: "/pembelian" },
    ],
  },
  {
    label: "Analisis",
    items: [
      {
        name: "Laporan",
        icon: MdInsights,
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
    items: [{ name: "Profil Admin", icon: MdPerson, path: "/profil-admin" }],
  },
];

// Menu bawah di HP: empat tujuan yang paling sering dipakai + tombol "Menu".
export const MOBILE_TABS = [
  { name: "Dasbor", icon: MdDashboard, path: "/dasbor" },
  { name: "Kasir", icon: MdPointOfSale, path: "/transaksi-baru" },
  { name: "Stok", icon: MdInventory2, path: "/inventaris" },
  { name: "Laporan", icon: MdInsights, path: "/laporan" },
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
];

export const pageTitle = (pathname) =>
  TITLES.find(([path]) => pathname === path || pathname.startsWith(path + "/"))?.[1] || "Lapak Britney";

export const isActivePath = (pathname, path) =>
  pathname === path ||
  (path !== "/laporan" && pathname.startsWith(path + "/")) ||
  (path === "/laporan" && pathname.startsWith("/laporan"));
