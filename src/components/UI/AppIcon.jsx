// Ikon berwarna khas Lapak Britney. Digambar sendiri (bukan pustaka ikon),
// tiap ikon memakai tiga nada dari satu warna: terang (l), utama (m), dan tua (d).
// Dipakai di menu, kartu ringkasan, kategori produk, dan layar sukses.
import { HUES } from "./appIconData";

const GLYPHS = {
  dasbor: ({ l, m, d }) => (
    <>
      <rect x="3" y="3" width="8" height="10" rx="2.2" fill={m} />
      <rect x="13" y="3" width="8" height="6" rx="2.2" fill={l} />
      <rect x="13" y="11" width="8" height="10" rx="2.2" fill={d} />
      <rect x="3" y="15" width="8" height="6" rx="2.2" fill={l} />
    </>
  ),
  kasir: ({ l, m, d }) => (
    <>
      <rect x="5" y="2.5" width="11" height="7" rx="1.8" fill={d} />
      <rect x="6.6" y="4.1" width="7.8" height="3.8" rx="1" fill={l} />
      <rect x="9.5" y="9.5" width="2" height="2" fill={d} />
      <rect x="2.5" y="11" width="19" height="7.5" rx="2.4" fill={m} />
      <rect x="5.5" y="13.2" width="3" height="1.7" rx=".85" fill={l} />
      <rect x="10.5" y="13.2" width="3" height="1.7" rx=".85" fill={l} />
      <rect x="15.5" y="13.2" width="3" height="1.7" rx=".85" fill={l} />
      <rect x="2.5" y="17" width="19" height="4.5" rx="1.6" fill={d} />
      <rect x="9" y="18.6" width="6" height="1.3" rx=".65" fill={l} />
    </>
  ),
  struk: ({ l, m, d }) => (
    <>
      <path d="M5 4.5A1.5 1.5 0 0 1 6.5 3h11A1.5 1.5 0 0 1 19 4.5V21l-2.33-1.4-2.34 1.4-2.33-1.4-2.33 1.4-2.34-1.4L5 21z" fill={l} />
      <path d="M6.5 3h11A1.5 1.5 0 0 1 19 4.5V7H5V4.5A1.5 1.5 0 0 1 6.5 3z" fill={m} />
      <rect x="8" y="9.6" width="8" height="1.6" rx=".8" fill={d} />
      <rect x="8" y="13" width="5" height="1.6" rx=".8" fill={d} opacity=".55" />
      <circle cx="17.2" cy="16.8" r="3.6" fill={d} />
      <path d="m15.6 16.9 1.1 1.1 2.1-2.2" fill="none" stroke="#fff" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  kotak: ({ l, m, d }) => (
    <>
      <path d="M12 2.8 20.5 7 12 11.2 3.5 7z" fill={l} />
      <path d="M3.5 7 12 11.2v10L3.5 17z" fill={m} />
      <path d="M20.5 7 12 11.2v10l8.5-4.2z" fill={d} />
      <path d="m7.6 4.8 8.6 4.3v3.2" fill="none" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" opacity=".75" />
    </>
  ),
  truk: ({ l, m, d }) => (
    <>
      <rect x="1.8" y="5.5" width="12.4" height="10" rx="1.8" fill={m} />
      <path d="M14.2 8.6h4.1a1.6 1.6 0 0 1 1.24.6l2.36 2.92v3.38H14.2z" fill={d} />
      <path d="M15.8 10.1h2.3l1.5 1.9h-3.8z" fill={l} />
      <rect x="4" y="8" width="6" height="1.5" rx=".75" fill={l} opacity=".8" />
      <circle cx="6.5" cy="17.3" r="2.5" fill={d} />
      <circle cx="6.5" cy="17.3" r="1" fill={l} />
      <circle cx="17.4" cy="17.3" r="2.5" fill={d} />
      <circle cx="17.4" cy="17.3" r="1" fill={l} />
    </>
  ),
  laporan: ({ l, m, d }) => (
    <>
      <rect x="3" y="4" width="18" height="12.5" rx="2" fill={l} />
      <rect x="2" y="3" width="20" height="2.4" rx="1.2" fill={d} />
      <rect x="6.6" y="10" width="2.6" height="4.4" rx="1" fill={m} />
      <rect x="10.7" y="7.2" width="2.6" height="7.2" rx="1" fill={d} />
      <rect x="14.8" y="11.4" width="2.6" height="3" rx="1" fill={m} />
      <path d="M12 16.5v2.6m-3.4 2.4 3.4-2.4 3.4 2.4" fill="none" stroke={d} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  dompet: ({ l, m, d }) => (
    <>
      <rect x="4.5" y="3.2" width="12" height="6" rx="1.4" fill={l} transform="rotate(-9 10.5 6.2)" />
      <rect x="2" y="6.5" width="20" height="14.5" rx="3" fill={m} />
      <rect x="13.5" y="11" width="8.5" height="6" rx="2" fill={d} />
      <circle cx="17" cy="14" r="1.25" fill={l} />
    </>
  ),
  pengguna: ({ l, m, d }) => (
    <>
      <path d="M3.8 20.2c0-4.1 3.7-6.7 8.2-6.7s8.2 2.6 8.2 6.7a1.3 1.3 0 0 1-1.3 1.3H5.1a1.3 1.3 0 0 1-1.3-1.3z" fill={l} />
      <circle cx="12" cy="8" r="4.3" fill={m} />
      <path d="M9.6 17.2h4.8" stroke={d} strokeWidth="1.6" strokeLinecap="round" />
    </>
  ),
  koin: ({ l, m, d }) => (
    <>
      <circle cx="16" cy="7.6" r="5.2" fill={l} />
      <circle cx="16" cy="7.6" r="3.1" fill="none" stroke={m} strokeWidth="1.3" />
      <path d="M2.8 16.2v2.3c0 1.7 2.9 3 6.5 3s6.5-1.3 6.5-3v-2.3z" fill={d} />
      <ellipse cx="9.3" cy="16.2" rx="6.5" ry="3" fill={m} />
      <path d="M2.8 12v2.3c0 1.7 2.9 3 6.5 3s6.5-1.3 6.5-3V12z" fill={d} />
      <ellipse cx="9.3" cy="12" rx="6.5" ry="3" fill={m} />
      <ellipse cx="9.3" cy="12" rx="3.6" ry="1.5" fill={l} />
    </>
  ),
  naik: ({ l, m, d }) => (
    <>
      <rect x="2.5" y="2.5" width="19" height="19" rx="5" fill={l} />
      <path d="m6.3 15.8 3.8-3.8 2.7 2.7 5-5" fill="none" stroke={d} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M14.4 9.6h3.5v3.5" fill="none" stroke={d} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="6.3" cy="15.8" r="1.5" fill={m} />
    </>
  ),
  tas: ({ l, m, d }) => (
    <>
      <path d="M8.8 8.5V6.8a3.2 3.2 0 0 1 6.4 0v1.7" fill="none" stroke={d} strokeWidth="1.8" strokeLinecap="round" />
      <path d="M4.6 8.4h14.8l-1.1 12a1.7 1.7 0 0 1-1.7 1.6H7.4a1.7 1.7 0 0 1-1.7-1.6z" fill={m} />
      <path d="M4.6 8.4h14.8l-.25 2.8H4.85z" fill={d} opacity=".55" />
      <circle cx="12" cy="15.2" r="2.1" fill={l} />
    </>
  ),
  jam: ({ l, m, d }) => (
    <>
      <circle cx="12" cy="12" r="9.5" fill={m} />
      <circle cx="12" cy="12" r="7" fill={l} />
      <path d="M12 8.2V12l2.8 1.9" fill="none" stroke={d} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  habis: ({ l, m, d }) => (
    <>
      <path d="M8.3 2.5h7.4l5.8 5.8v7.4l-5.8 5.8H8.3l-5.8-5.8V8.3z" fill={m} />
      <path d="M8.9 4h6.2L20 8.9v6.2L15.1 20H8.9L4 15.1V8.9z" fill={d} opacity=".25" />
      <rect x="10.9" y="6.8" width="2.2" height="7" rx="1.1" fill={l} />
      <circle cx="12" cy="16.6" r="1.3" fill={l} />
    </>
  ),
  menipis: ({ l, m, d }) => (
    <>
      <path d="M10.3 3.4a2 2 0 0 1 3.4 0l8.1 14.1a2 2 0 0 1-1.7 3H3.9a2 2 0 0 1-1.7-3z" fill={m} />
      <path d="M12 5.5 20.2 19.6H3.8z" fill={d} opacity=".18" />
      <rect x="10.95" y="9" width="2.1" height="6" rx="1.05" fill={l} />
      <circle cx="12" cy="17.4" r="1.2" fill={l} />
    </>
  ),
  kartu: ({ l, m, d }) => (
    <>
      <rect x="2" y="5" width="20" height="14" rx="2.6" fill={m} />
      <rect x="2" y="8.2" width="20" height="2.6" fill={d} />
      <rect x="4.6" y="13.4" width="4" height="3" rx=".8" fill={l} />
      <rect x="10.6" y="14.2" width="6" height="1.5" rx=".75" fill={l} opacity=".8" />
    </>
  ),
  sukses: ({ l, m, d }) => (
    <>
      <circle cx="12" cy="12" r="10" fill={m} />
      <circle cx="12" cy="12" r="7.6" fill={d} opacity=".22" />
      <path d="m7.6 12.3 3 3 5.8-6" fill="none" stroke={l} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  troli: ({ l, m, d }) => (
    <>
      <path d="M2.5 3.5h2.6l2.4 11.2a1.6 1.6 0 0 0 1.6 1.3h8.6a1.6 1.6 0 0 0 1.55-1.2L21 7.5H6.2" fill="none" stroke={d} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M6.6 7.5H21l-1.75 7.3a1.6 1.6 0 0 1-1.55 1.2H9.1z" fill={m} />
      <rect x="10.4" y="9.6" width="6.4" height="1.6" rx=".8" fill={l} />
      <circle cx="9.5" cy="19.6" r="1.7" fill={d} />
      <circle cx="17" cy="19.6" r="1.7" fill={d} />
    </>
  ),

  // Kategori produk
  hp: ({ l, m, d }) => (
    <>
      <rect x="5.5" y="1.8" width="13" height="20.4" rx="3.2" fill={d} />
      <rect x="7" y="4.2" width="10" height="14.6" rx="1.6" fill={l} />
      <rect x="10" y="2.6" width="4" height="1" rx=".5" fill={m} />
      <rect x="8.6" y="6.2" width="6.8" height="4.4" rx="1" fill={m} />
      <rect x="8.6" y="12" width="4.4" height="1.4" rx=".7" fill={m} opacity=".6" />
      <circle cx="12" cy="20.5" r=".8" fill={l} />
    </>
  ),
  audio: ({ l, m, d }) => (
    <>
      <path d="M4.2 14.5V12a7.8 7.8 0 0 1 15.6 0v2.5" fill="none" stroke={d} strokeWidth="2.1" strokeLinecap="round" />
      <rect x="2.8" y="12.6" width="5.6" height="8.6" rx="2.4" fill={m} />
      <rect x="15.6" y="12.6" width="5.6" height="8.6" rx="2.4" fill={m} />
      <rect x="4.6" y="14.6" width="2" height="4.6" rx="1" fill={l} />
      <rect x="17.4" y="14.6" width="2" height="4.6" rx="1" fill={l} />
    </>
  ),
  steker: ({ l, m, d }) => (
    <>
      <rect x="8.9" y="2.2" width="2" height="5.2" rx="1" fill={d} />
      <rect x="13.1" y="2.2" width="2" height="5.2" rx="1" fill={d} />
      <rect x="6.2" y="6.6" width="11.6" height="9.2" rx="3" fill={m} />
      <path d="m12.7 8.6-2.4 3.3h2.2l-1.1 2.6 2.6-3.6h-2.2z" fill={l} />
      <path d="M12 15.8v2.4a2.6 2.6 0 0 0 2.6 2.6h4.6" fill="none" stroke={d} strokeWidth="2" strokeLinecap="round" />
    </>
  ),
  komputer: ({ l, m, d }) => (
    <>
      <rect x="2" y="3" width="20" height="13.4" rx="2.2" fill={d} />
      <rect x="3.8" y="4.8" width="16.4" height="9.8" rx="1.2" fill={l} />
      <path d="m6.4 12 3-3 2.2 2 3.4-3.4" fill="none" stroke={m} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M10.3 16.4h3.4l.7 3.2H9.6z" fill={m} />
      <rect x="7" y="19.4" width="10" height="1.9" rx=".95" fill={d} />
    </>
  ),
  flashdisk: ({ l, m, d }) => (
    <>
      <rect x="9.2" y="2" width="5.6" height="6.4" rx="1" fill={l} />
      <rect x="10.4" y="3.6" width="1.2" height="1.4" rx=".3" fill={d} />
      <rect x="12.4" y="3.6" width="1.2" height="1.4" rx=".3" fill={d} />
      <rect x="7.4" y="7.6" width="9.2" height="14.4" rx="2.6" fill={m} />
      <rect x="9.6" y="11" width="4.8" height="1.5" rx=".75" fill={l} />
      <circle cx="12" cy="17.4" r="1.6" fill={d} />
    </>
  ),
  lampu: ({ l, m, d }) => (
    <>
      <path d="M12 2.2a7 7 0 0 0-4.3 12.5c.7.6 1.1 1.4 1.1 2.3h6.4c0-.9.4-1.7 1.1-2.3A7 7 0 0 0 12 2.2z" fill={m} />
      <path d="M9.4 6.4a3.6 3.6 0 0 1 3.6-1.6" fill="none" stroke={l} strokeWidth="1.6" strokeLinecap="round" />
      <rect x="8.8" y="17.4" width="6.4" height="2" rx=".8" fill={d} />
      <rect x="9.6" y="19.8" width="4.8" height="1.9" rx=".95" fill={d} opacity=".7" />
    </>
  ),
  // Printer struk: kertas keluar dari atas, badan printer, lampu menyala.
  printer: ({ l, m, d }) => (
    <>
      <path d="M7 2.5h10v8H7z" fill={l} />
      <rect x="9" y="4.6" width="6" height="1.3" rx=".65" fill={d} opacity=".55" />
      <rect x="9" y="7.2" width="4" height="1.3" rx=".65" fill={d} opacity=".55" />
      <rect x="3" y="9" width="18" height="9" rx="2.4" fill={m} />
      <circle cx="17.4" cy="12.2" r="1.2" fill={l} />
      <path d="M7 15.5h10v5.2l-1.7-1-1.6 1-1.7-1-1.7 1-1.6-1-1.7 1z" fill={d} />
    </>
  ),
};

/** Ikon berwarna tanpa latar. */
export const AppIcon = ({ name, hue = "sky", size = 24, className = "" }) => {
  const draw = GLYPHS[name] || GLYPHS.kotak;
  const colors = HUES[hue] || HUES.sky;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      aria-hidden="true"
      focusable="false"
      className={`shrink-0 ${className}`}
    >
      {draw(colors)}
    </svg>
  );
};

/** Ikon berwarna di dalam kotak bergradasi lembut, seperti ubin aplikasi. */
export const IconTile = ({ name, hue = "sky", size = 40, iconSize, className = "" }) => {
  const t = (HUES[hue] || HUES.sky).tint;
  return (
    <span
      aria-hidden="true"
      className={`inline-flex items-center justify-center shrink-0 ${className}`}
      style={{
        width: size,
        height: size,
        borderRadius: Math.round(size * 0.32),
        background: `linear-gradient(150deg, rgba(${t},0.20) 0%, rgba(${t},0.07) 100%)`,
        boxShadow: `inset 0 0 0 1px rgba(${t},0.16)`,
      }}
    >
      <AppIcon name={name} hue={hue} size={iconSize || Math.round(size * 0.6)} />
    </span>
  );
};
