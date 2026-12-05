const AuthPreviewPanel = ({
  title = "Kelola penjualan, stok, dan laporan toko dari satu tempat.",
  description = "Lapak Britney membantu admin mencatat transaksi, memantau stok, memverifikasi pembayaran, dan menyiapkan laporan toko.",
  label = "Britney Management",
  subLabel = "Sistem penjualan barang elektronik",
}) => {
  return (
    <div className="hidden lg:flex h-full p-3">
      <div className="relative z-10 flex h-full flex-col justify-between px-10 py-10">
        {/* AREA GAMBAR */}
        <div className="relative flex flex-1 min-h-0 items-start justify-center overflow-hidden pt-0">
          {/* cahaya lembut belakang gambar */}
          <div className="absolute top-[90px] right-[-80px] h-[430px] w-[95%] rounded-[32px] bg-white/80 blur-2xl" />

          <img
            src="/Beranda.png"
            alt="Dashboard Lapak Britney"
            className="
      relative z-10
      mt-[110px]
      h-[470px]
      w-[150%]
      max-w-none
      translate-x-[18%]
      object-cover
      object-left-top
      opacity-[0.82]
      saturate-[0.9]
      contrast-[0.96]
    "
          />

          {/* efek putih tipis supaya soft */}
          <div className="pointer-events-none absolute inset-0 z-20 bg-white/1" />

          {/* fade bawah, jangan terlalu tinggi */}
          <div className="pointer-events-none absolute inset-x-0 bottom-[-10px] z-30 h-[170px] bg-gradient-to-b from-transparent via-[#f4f4f2]/65 to-[#f4f4f26e]" />

          {/* fade kanan */}
          <div className="pointer-events-none absolute right-0 top-0 z-30 h-full w-[95px] bg-gradient-to-r from-transparent to-[#f4f4f200]" />
        </div>

        {/* AREA TEKS */}
        <div className="relative z-30 pb-3">
          <h2 className="max-w-[560px] text-[25px] font-medium leading-snug text-slate-950">
            {title}
          </h2>

          <p className="mt-3 max-w-[520px] text-[13px] leading-6 text-slate-500">
            {description}
          </p>

          <div className="mt-6 flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-sky-100 text-sm font-bold text-sky-600">
              B
            </div>

            <div>
              <p className="text-[13px] font-semibold text-slate-900">
                {label}
              </p>
              <p className="text-[11px] text-slate-400">{subLabel}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthPreviewPanel;
