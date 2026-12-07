// Warna dan pemetaan ikon Lapak Britney. Dipisah dari AppIcon.jsx supaya file komponen hanya berisi komponen.

export const HUES = {
  sky: { l: "#bae6fd", m: "#0ea5e9", d: "#0369a1", tint: "14,165,233" },
  blue: { l: "#bfdbfe", m: "#3b82f6", d: "#1d4ed8", tint: "59,130,246" },
  indigo: { l: "#c7d2fe", m: "#6366f1", d: "#4338ca", tint: "99,102,241" },
  violet: { l: "#ddd6fe", m: "#8b5cf6", d: "#6d28d9", tint: "139,92,246" },
  rose: { l: "#fecdd3", m: "#f43f5e", d: "#be123c", tint: "244,63,94" },
  amber: { l: "#fde68a", m: "#f59e0b", d: "#b45309", tint: "245,158,11" },
  orange: { l: "#fed7aa", m: "#f97316", d: "#c2410c", tint: "249,115,22" },
  emerald: { l: "#a7f3d0", m: "#10b981", d: "#047857", tint: "16,185,129" },
  teal: { l: "#99f6e4", m: "#14b8a6", d: "#0f766e", tint: "20,184,166" },
  slate: { l: "#e2e8f0", m: "#64748b", d: "#334155", tint: "100,116,139" },
};

// Ikon dan warna tiap kategori produk. Kategori baru yang belum terdaftar memakai kotak.
const KATEGORI_IKON = {
  "aksesoris hp": { name: "hp", hue: "indigo" },
  audio: { name: "audio", hue: "rose" },
  "charger & kabel": { name: "steker", hue: "amber" },
  komputer: { name: "komputer", hue: "teal" },
  penyimpanan: { name: "flashdisk", hue: "emerald" },
  "perangkat rumah": { name: "lampu", hue: "orange" },
};

export const ikonKategori = (kategori) =>
  KATEGORI_IKON[String(kategori || "").trim().toLowerCase()] || { name: "kotak", hue: "slate" };
