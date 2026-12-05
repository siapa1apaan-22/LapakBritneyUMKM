// Komponen dasar yang dipakai berulang supaya semua halaman konsisten.
import { FiAlertOctagon, FiAlertTriangle, FiCheckCircle, FiClock, FiInfo } from "react-icons/fi";

export const btn = {
  primary:
    "inline-flex items-center justify-center gap-2 h-11 px-4 rounded-xl bg-brand-500 text-white text-sm font-bold hover:bg-brand-600 active:scale-[0.98] transition disabled:opacity-50 disabled:cursor-not-allowed",
  dark: "inline-flex items-center justify-center gap-2 h-11 px-4 rounded-xl bg-ink-900 text-white text-sm font-bold hover:bg-ink-800 active:scale-[0.98] transition disabled:opacity-50 disabled:cursor-not-allowed",
  secondary:
    "inline-flex items-center justify-center gap-2 h-11 px-4 rounded-xl bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 text-gray-800 dark:text-slate-100 text-sm font-bold hover:bg-gray-50 dark:hover:bg-slate-700 active:scale-[0.98] transition disabled:opacity-50 disabled:cursor-not-allowed",
  ghost:
    "inline-flex items-center justify-center gap-2 h-10 px-3 rounded-xl text-brand-600 text-sm font-bold hover:bg-brand-50 transition",
};

export const inputClass =
  "w-full h-11 rounded-xl border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 text-sm text-gray-900 dark:text-white placeholder:text-gray-400 focus:border-brand-500 focus:ring-4 focus:ring-brand-500/15 outline-none transition";

export const PageHeader = ({ title, description, actions, eyebrow }) => (
  <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
    <div className="min-w-0">
      {eyebrow && <p className="text-[13px] font-semibold text-brand-600 mb-1">{eyebrow}</p>}
      <h1 className="text-[22px] sm:text-[28px] font-extrabold tracking-tight text-gray-900 dark:text-white">
        {title}
      </h1>
      {description && <p className="mt-1 text-sm text-gray-600 dark:text-slate-400 max-w-2xl">{description}</p>}
    </div>
    {actions && (
      <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2 shrink-0 [&>*:only-child]:col-span-2">{actions}</div>
    )}
  </div>
);

export const Card = ({ as: Tag = "section", className = "", children, ...rest }) => (
  <Tag
    className={`bg-white dark:bg-slate-900 rounded-2xl border border-gray-200/80 dark:border-slate-800 shadow-[0_1px_2px_rgba(15,34,56,0.04)] ${className}`}
    {...rest}
  >
    {children}
  </Tag>
);

export const CardHeader = ({ title, description, action, icon: Icon, id }) => (
  <div className="flex items-start justify-between gap-3 px-5 pt-5 pb-3">
    <div className="min-w-0">
      <h2 id={id} className="flex items-center gap-2 text-[16px] font-extrabold text-gray-900 dark:text-white">
        {Icon && <Icon className="text-brand-500 shrink-0" size={18} aria-hidden="true" />}
        {title}
      </h2>
      {description && <p className="mt-0.5 text-[13px] text-gray-500 dark:text-slate-400">{description}</p>}
    </div>
    {action}
  </div>
);

// Status selalu memakai ikon + teks, tidak hanya warna.
const STATUS = {
  lunas: { label: "Lunas", icon: FiCheckCircle, cls: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  belum_bayar: { label: "Belum bayar", icon: FiClock, cls: "bg-amber-50 text-amber-700 border-amber-200" },
  aman: { label: "Aman", icon: FiCheckCircle, cls: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  menipis: { label: "Menipis", icon: FiAlertTriangle, cls: "bg-amber-50 text-amber-700 border-amber-200" },
  habis: { label: "Habis", icon: FiAlertOctagon, cls: "bg-red-50 text-red-700 border-red-200" },
  info: { label: "Info", icon: FiInfo, cls: "bg-brand-50 text-brand-700 border-brand-100" },
};

export const statusStok = (p) =>
  Number(p.stok) === 0 ? "habis" : Number(p.stok) <= Number(p.stok_minimum) ? "menipis" : "aman";

export const StatusBadge = ({ status, label }) => {
  const s = STATUS[status] || STATUS.info;
  const Icon = s.icon;
  return (
    <span
      className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full border px-2.5 py-1 text-[12px] font-bold ${s.cls}`}
    >
      <Icon size={12} aria-hidden="true" />
      {label || s.label}
    </span>
  );
};

export const EmptyState = ({ icon: Icon, title, description, action }) => (
  <div className="px-6 py-10 text-center">
    {Icon && (
      <div className="mx-auto mb-3 w-12 h-12 rounded-2xl bg-gray-100 dark:bg-slate-800 text-gray-500 flex items-center justify-center">
        <Icon size={22} aria-hidden="true" />
      </div>
    )}
    <p className="font-bold text-gray-800 dark:text-slate-100">{title}</p>
    {description && <p className="mt-1 text-sm text-gray-500 dark:text-slate-400">{description}</p>}
    {action && <div className="mt-4">{action}</div>}
  </div>
);

export const Skeleton = ({ className = "" }) => (
  <div className={`animate-pulse rounded-lg bg-gray-200/70 dark:bg-slate-800 ${className}`} aria-hidden="true" />
);
