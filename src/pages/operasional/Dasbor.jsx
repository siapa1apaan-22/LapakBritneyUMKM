import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FiArrowRight, FiChevronRight, FiRefreshCw, FiTruck } from "react-icons/fi";
import { MdPointOfSale } from "react-icons/md";
import { Bar, BarChart, CartesianGrid, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import { dashboardApi } from "../../Api/dashboardApi";
import { inventarisApi } from "../../Api/inventarisApi";
import ResponsiveWrapper from "../../components/UI/ResponsiveWrapper";
import { useToast } from "../../components/UI/ToastProvider";
import { Card, CardHeader, EmptyState, PageHeader, Skeleton, StatusBadge, btn } from "../../components/UI/kit";
import { AppIcon, IconTile } from "../../components/UI/AppIcon";
import { ikonKategori } from "../../components/UI/appIconData";
import { useMediaQuery } from "../../hooks/useMediaQuery";
import { formatMetode, formatNoTransaksi, formatRupiah } from "../../utils/transaksiFormat";

const initialData = {
  ringkasan: {
    transaksi_hari_ini: 0,
    pendapatan_hari_ini: 0,
    produk_aktif: 0,
    stok_menipis: 0,
    transaksi_belum_bayar: 0,
    stok_habis: 0,
    keuntungan_hari_ini: 0,
  },
  penjualan_mingguan: [],
  stok_menipis: [],
  transaksi_terbaru: [],
  produk_terlaris: [],
};

// "1,2 jt" / "850 rb": label ringkas di atas kolom grafik
const rupiahRingkas = (n) => {
  const v = Number(n) || 0;
  if (v >= 1_000_000) return `${(v / 1_000_000).toLocaleString("id-ID", { maximumFractionDigits: 1 })}jt`;
  if (v >= 1_000) return `${Math.round(v / 1_000)}rb`;
  return String(v);
};

const sapaan = () => {
  const jam = new Date().getHours();
  if (jam < 11) return "Selamat pagi";
  if (jam < 15) return "Selamat siang";
  if (jam < 19) return "Selamat sore";
  return "Selamat malam";
};

const jamSaja = (tanggal) =>
  new Intl.DateTimeFormat("id-ID", { hour: "2-digit", minute: "2-digit" }).format(new Date(tanggal));

const hariLabel = (tanggal) => {
  const d = new Date(tanggal);
  const hariIni = new Date();
  const kemarin = new Date();
  kemarin.setDate(hariIni.getDate() - 1);
  if (d.toDateString() === hariIni.toDateString()) return "Hari ini";
  if (d.toDateString() === kemarin.toDateString()) return "Kemarin";
  return new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short" }).format(d);
};

// Kartu utama: pendapatan dan keuntungan hari ini di atas gradasi biru tua.
// Teks putih dan sky-100 di atas #0369a1 ke #0c4a6e tetap di atas kontras 4,5:1.
const HeroCard = ({ pendapatan, keuntungan, loading }) => (
  <section
    aria-labelledby="judul-pendapatan"
    className="col-span-2 relative overflow-hidden rounded-3xl p-5 sm:p-6 text-white bg-[linear-gradient(135deg,#0369a1_0%,#075985_55%,#0c4a6e_100%)] shadow-[0_22px_44px_-24px_rgba(3,105,161,0.95)]"
  >
    <span
      aria-hidden="true"
      className="absolute -right-16 -bottom-24 w-64 h-64 rounded-full bg-[radial-gradient(circle_at_35%_35%,rgba(56,189,248,0.38),rgba(14,165,233,0)_70%)]"
    />
    <span aria-hidden="true" className="absolute -right-8 -top-14 w-40 h-40 rounded-full border-[22px] border-white/[0.06]" />
    <span aria-hidden="true" className="absolute right-28 top-6 w-2 h-2 rounded-full bg-sky-300/70" />
    <span aria-hidden="true" className="absolute right-16 top-16 w-1.5 h-1.5 rounded-full bg-white/50" />

    <div className="relative flex items-start justify-between gap-3">
      <div className="min-w-0">
        <p id="judul-pendapatan" className="text-[13px] font-bold text-sky-100">
          Pendapatan hari ini
        </p>
        {loading ? (
          <Skeleton className="h-9 w-40 mt-2 !bg-white/20" />
        ) : (
          <p className="tabular mt-1 text-[30px] sm:text-[34px] leading-tight font-extrabold tracking-tight">
            {formatRupiah(pendapatan)}
          </p>
        )}
        <p className="mt-0.5 text-[12.5px] text-sky-100">Dari transaksi lunas</p>
      </div>
      <span className="w-12 h-12 shrink-0 rounded-2xl bg-white/10 ring-1 ring-white/20 flex items-center justify-center">
        <AppIcon name="koin" hue="sky" size={28} />
      </span>
    </div>

    <div className="relative mt-4 pt-4 border-t border-white/15 flex items-end justify-between gap-3">
      <div className="min-w-0">
        <p className="text-[12.5px] text-sky-100">Keuntungan hari ini</p>
        {loading ? (
          <Skeleton className="h-6 w-28 mt-1 !bg-white/20" />
        ) : (
          <p className="tabular text-[18px] font-extrabold leading-tight">{formatRupiah(keuntungan)}</p>
        )}
        <p className="text-[12px] text-sky-100">Pendapatan − harga beli</p>
      </div>
      <Link
        to="/laporan/keuangan"
        className="shrink-0 inline-flex items-center gap-1 h-9 px-3.5 rounded-full bg-white text-brand-700 text-[13px] font-extrabold hover:bg-sky-50 transition"
      >
        Laporan <FiChevronRight aria-hidden="true" />
      </Link>
    </div>
  </section>
);

const StatTile = ({ label, value, note, glyph, hue, loading, to }) => {
  const isi = (
    <>
      <div className="flex items-start justify-between gap-2">
        <IconTile name={glyph} hue={hue} size={42} />
        {to && <FiChevronRight className="text-gray-400 mt-1" aria-hidden="true" />}
      </div>
      <div className="mt-auto pt-3">
        <p className="text-[12.5px] sm:text-[13px] font-bold text-gray-500 dark:text-slate-400">{label}</p>
        {loading ? (
          <Skeleton className="h-8 w-16 mt-1" />
        ) : (
          <p className="tabular text-[26px] sm:text-[32px] leading-tight font-extrabold tracking-tight text-gray-900 dark:text-white">
            {value}
          </p>
        )}
        {note && <p className="mt-0.5 text-[12px] sm:text-[13px] text-gray-500 dark:text-slate-400">{note}</p>}
      </div>
    </>
  );
  return to ? (
    <Card
      as={Link}
      to={to}
      className="flex flex-col h-full p-4 sm:p-5 hover:border-brand-200 hover:-translate-y-0.5 transition"
    >
      {isi}
    </Card>
  ) : (
    <Card className="flex flex-col h-full p-4 sm:p-5">{isi}</Card>
  );
};

// Menu utama di HP dan tablet: pintasan ke pekerjaan yang paling sering.
const MenuUtama = ({ saranCount }) => {
  const menu = [
    { to: "/transaksi-baru", glyph: "kasir", hue: "blue", title: "Kasir", text: "Catat penjualan baru" },
    { to: "/inventaris", glyph: "kotak", hue: "amber", title: "Inventaris", text: "Cek dan tambah barang" },
    {
      to: "/pembelian",
      glyph: "truk",
      hue: "violet",
      title: "Pembelian stok",
      text: "Catat barang masuk",
      pill: saranCount > 0 ? `${saranCount} saran` : null,
    },
    { to: "/laporan", glyph: "laporan", hue: "rose", title: "Laporan", text: "Untung rugi dan rekap" },
  ];
  return (
    <section aria-labelledby="judul-menu-utama" className="lg:hidden mb-5">
      <h2 id="judul-menu-utama" className="mb-2.5 text-[16px] font-extrabold text-gray-900 dark:text-white">
        Menu utama
      </h2>
      <ul className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {menu.map((m) => (
          <li key={m.to}>
            <Card
              as={Link}
              to={m.to}
              className="relative flex flex-col h-full p-3.5 hover:border-brand-200 active:scale-[0.98] transition"
            >
              <span className="flex items-start justify-between gap-2">
                <IconTile name={m.glyph} hue={m.hue} size={40} />
                {m.pill && (
                  <span className="inline-flex items-center gap-1 h-6 px-2 rounded-full bg-amber-50 text-amber-800 text-[11px] font-bold border border-amber-200">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500" aria-hidden="true" />
                    {m.pill}
                  </span>
                )}
              </span>
              <span className="mt-3 text-[14px] font-extrabold text-gray-900 dark:text-white">{m.title}</span>
              <span className="text-[12px] text-gray-500 dark:text-slate-400">{m.text}</span>
            </Card>
          </li>
        ))}
      </ul>
    </section>
  );
};

const ChartTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  const item = payload[0].payload;
  return (
    <div className="rounded-xl bg-ink-900 text-white px-3 py-2 shadow-lg text-[13px]">
      <p className="font-semibold text-slate-300">
        {new Intl.DateTimeFormat("id-ID", { weekday: "long", day: "numeric", month: "long" }).format(
          new Date(item.tanggal),
        )}
      </p>
      <p className="tabular font-extrabold">{formatRupiah(item.total)}</p>
    </div>
  );
};

const Dasbor = () => {
  const toast = useToast();
  const layarLebar = useMediaQuery("(min-width: 1024px)");
  const [data, setData] = useState(initialData);
  const [saran, setSaran] = useState([]);
  const [loading, setLoading] = useState(true);

  const admin = (() => {
    try {
      return JSON.parse(localStorage.getItem("admin") || "{}");
    } catch {
      return {};
    }
  })();

  const muat = useCallback(async () => {
    try {
      setLoading(true);
      const [dash, restok] = await Promise.all([dashboardApi.getDashboard(), inventarisApi.getSaranRestok()]);
      setData(dash.data?.data || initialData);
      setSaran(restok.data?.data || []);
    } catch (error) {
      toast.error(error.message || "Gagal mengambil data dasbor", "Gagal Memuat Dasbor");
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    muat();
  }, [muat]);

  const r = data.ringkasan || initialData.ringkasan;
  const mingguan = data.penjualan_mingguan || [];
  const totalMinggu = mingguan.reduce((a, b) => a + (Number(b.total) || 0), 0);
  const terlaris = data.produk_terlaris || [];
  const maksTerjual = Math.max(1, ...terlaris.map((p) => Number(p.total_terjual) || 0));
  const biayaRestok = saran.reduce((a, b) => a + (Number(b.perkiraan_biaya) || 0), 0);
  const habis = (data.stok_menipis || []).filter((p) => Number(p.stok) === 0);
  const menipis = (data.stok_menipis || []).filter((p) => Number(p.stok) > 0);

  const tindakan = [
    habis.length > 0 && {
      key: "habis",
      glyph: "habis",
      hue: "rose",
      title: `${r.stok_habis} produk habis`,
      text: habis.map((p) => p.nama).join(", "),
      to: "/inventaris?status=habis",
      cta: "Cek stok",
    },
    menipis.length > 0 && {
      key: "menipis",
      glyph: "menipis",
      hue: "amber",
      title: `${r.stok_menipis - r.stok_habis} produk menipis`,
      text: menipis.map((p) => `${p.nama} (${p.stok} ${p.satuan})`).join(", "),
      to: "/inventaris?status=menipis",
      cta: "Lihat",
    },
    r.transaksi_belum_bayar > 0 && {
      key: "bayar",
      glyph: "kartu",
      hue: "blue",
      title: `${r.transaksi_belum_bayar} transfer belum dibayar`,
      text: "Cocokkan bukti transfer lalu tandai lunas.",
      to: "/log-transaksi?status=belum_bayar",
      cta: "Verifikasi",
    },
  ].filter(Boolean);

  return (
    <ResponsiveWrapper className="max-w-[1400px]">
      <PageHeader
        eyebrow={new Intl.DateTimeFormat("id-ID", {
          weekday: "long",
          day: "numeric",
          month: "long",
          year: "numeric",
        }).format(new Date())}
        title={`${sapaan()}, ${(admin.nama_lengkap || "Admin").split(" ")[0]}`}
        description="Ringkasan penjualan dan stok Lapak Britney hari ini."
        actions={
          layarLebar && (
            <>
              <button
                type="button"
                onClick={muat}
                disabled={loading}
                className={`${btn.secondary} max-sm:hidden`}
                aria-label="Muat ulang dasbor"
              >
                <FiRefreshCw className={loading ? "animate-spin" : ""} aria-hidden="true" />
                <span className="hidden sm:inline">Muat ulang</span>
              </button>
              <Link to="/pembelian" className={btn.secondary}>
                <FiTruck aria-hidden="true" />
                Catat pembelian
              </Link>
              <Link to="/transaksi-baru" className={btn.primary}>
                <MdPointOfSale size={18} aria-hidden="true" />
                Buka kasir
              </Link>
            </>
          )
        }
      />

      {/* Angka utama hari ini */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-5 sm:mb-6">
        <HeroCard pendapatan={r.pendapatan_hari_ini} keuntungan={r.keuntungan_hari_ini} loading={loading} />
        <StatTile
          glyph="tas"
          hue="violet"
          label="Transaksi hari ini"
          value={r.transaksi_hari_ini}
          note={`${r.produk_aktif} produk aktif`}
          loading={loading}
        />
        <StatTile
          glyph="jam"
          hue="amber"
          label="Belum dibayar"
          value={r.transaksi_belum_bayar}
          note="Transfer menunggu verifikasi"
          loading={loading}
          to="/log-transaksi?status=belum_bayar"
        />
      </div>

      <MenuUtama saranCount={saran.length} />

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 sm:gap-6 mb-4 sm:mb-6">
        {/* Grafik pendapatan 7 hari */}
        <Card className="xl:col-span-2 flex flex-col" aria-labelledby="judul-grafik">
          <CardHeader
            id="judul-grafik"
            glyph="laporan"
            hue="sky"
            title="Pendapatan 7 hari terakhir"
            description={`Total ${formatRupiah(totalMinggu)} dari transaksi lunas.`}
          />
          {/* Tinggi tetap di bawah xl: flex-1 tanpa tinggi pasti membuat grafik setinggi 0 di HP dan tablet. */}
          <div className="h-[240px] sm:h-[280px] xl:h-auto xl:flex-1 xl:min-h-[280px] px-2 sm:px-4 pb-4" aria-hidden="true">
            {loading ? (
              <Skeleton className="h-full w-full" />
            ) : (
              <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 320, height: 240 }}>
                <BarChart data={mingguan} margin={{ top: 22, right: 8, left: 0, bottom: 0 }}>
                  <CartesianGrid vertical={false} stroke="var(--chart-grid)" />
                  <XAxis
                    dataKey="hari"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 12, fill: "var(--chart-text)" }}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    width={48}
                    tick={{ fontSize: 11, fill: "var(--chart-text)" }}
                    tickFormatter={rupiahRingkas}
                  />
                  <Tooltip content={<ChartTooltip />} cursor={{ fill: "var(--chart-grid)", opacity: 0.6 }} />
                  <Bar dataKey="total" fill="var(--chart-1)" radius={[4, 4, 0, 0]} maxBarSize={24}>
                    <LabelList
                      dataKey="total"
                      position="top"
                      formatter={rupiahRingkas}
                      style={{ fontSize: 11, fontWeight: 700, fill: "var(--chart-text)" }}
                    />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
          {/* Versi tabel untuk pembaca layar */}
          <table className="sr-only">
            <caption>Pendapatan harian 7 hari terakhir</caption>
            <thead>
              <tr>
                <th scope="col">Tanggal</th>
                <th scope="col">Pendapatan</th>
              </tr>
            </thead>
            <tbody>
              {mingguan.map((m) => (
                <tr key={m.tanggal}>
                  <td>
                    {new Intl.DateTimeFormat("id-ID", { weekday: "long", day: "numeric", month: "long" }).format(
                      new Date(m.tanggal),
                    )}
                  </td>
                  <td>{formatRupiah(m.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>

        {/* Hal yang perlu dikerjakan */}
        <Card aria-labelledby="judul-tindakan">
          <CardHeader
            id="judul-tindakan"
            glyph="menipis"
            hue="amber"
            title="Perlu tindakan"
            description="Diurutkan dari yang paling mendesak."
          />
          {loading ? (
            <div className="px-5 pb-5 space-y-3">
              <Skeleton className="h-16" />
              <Skeleton className="h-16" />
            </div>
          ) : tindakan.length === 0 && saran.length === 0 ? (
            <EmptyState
              glyph="sukses"
              hue="emerald"
              title="Semua aman"
              description="Tidak ada stok kritis atau pembayaran tertunda."
            />
          ) : (
            <ul className="px-3 pb-3 space-y-1">
              {tindakan.map((t) => {
                return (
                  <li key={t.key}>
                    <Link
                      to={t.to}
                      className="flex items-start gap-3 rounded-xl p-3 hover:bg-gray-50 dark:hover:bg-slate-800 group"
                    >
                      <IconTile name={t.glyph} hue={t.hue} size={40} />
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-bold text-gray-900 dark:text-white">{t.title}</span>
                        <span className="block text-[13px] text-gray-500 dark:text-slate-400 line-clamp-2">
                          {t.text}
                        </span>
                      </span>
                      <span className="text-[13px] font-bold text-brand-600 whitespace-nowrap pt-0.5 group-hover:underline">
                        {t.cta}
                      </span>
                    </Link>
                  </li>
                );
              })}

              {saran.length > 0 && (
                <li className="mt-2 rounded-2xl border border-dashed border-brand-200 bg-brand-50/60 dark:bg-brand-500/5 p-3">
                  <p className="flex items-center gap-2 text-sm font-bold text-gray-900 dark:text-white">
                    <AppIcon name="troli" hue="sky" size={20} />
                    Saran restok minggu ini
                  </p>
                  <p className="text-[13px] text-gray-600 dark:text-slate-400 mt-0.5">
                    {saran.length} produk diperkirakan habis dalam 7 hari. Perkiraan biaya{" "}
                    <span className="tabular font-bold text-gray-900 dark:text-white">{formatRupiah(biayaRestok)}</span>
                    .
                  </p>
                  <Link to="/pembelian?saran=1" className={`${btn.primary} h-10 mt-3 w-full`}>
                    Buat pesanan dari saran
                    <FiArrowRight aria-hidden="true" />
                  </Link>
                </li>
              )}
            </ul>
          )}
        </Card>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 sm:gap-6">
        {/* Transaksi terbaru */}
        <Card className="xl:col-span-2" aria-labelledby="judul-terbaru">
          <CardHeader
            id="judul-terbaru"
            glyph="struk"
            hue="teal"
            title="Transaksi terbaru"
            action={
              <Link to="/log-transaksi" className={btn.ghost}>
                Semua <FiArrowRight aria-hidden="true" />
              </Link>
            }
          />
          {loading ? (
            <div className="px-5 pb-5 space-y-3">
              {[0, 1, 2].map((i) => (
                <Skeleton key={i} className="h-12" />
              ))}
            </div>
          ) : (data.transaksi_terbaru || []).length === 0 ? (
            <EmptyState
              glyph="struk"
              hue="teal"
              title="Belum ada transaksi"
              description="Transaksi dari kasir akan tampil di sini."
            />
          ) : (
            <ul className="divide-y divide-gray-100 dark:divide-slate-800 border-t border-gray-100 dark:border-slate-800">
              {data.transaksi_terbaru.map((t) => (
                <li key={t.id}>
                  <Link
                    to={`/log-transaksi?detail=${t.id}`}
                    className="flex items-center gap-3 px-4 sm:px-5 py-3 hover:bg-gray-50 dark:hover:bg-slate-800/60"
                  >
                    <IconTile
                      name={t.metode_pembayaran === "tunai" ? "dompet" : "kartu"}
                      hue={t.metode_pembayaran === "tunai" ? "emerald" : "blue"}
                      size={40}
                    />
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-2">
                        <span className="text-sm font-bold text-gray-900 dark:text-white">
                          {formatNoTransaksi(t.id)}
                        </span>
                        <span className="text-[12px] text-gray-500">
                          {hariLabel(t.tanggal)}, {jamSaja(t.tanggal)}
                        </span>
                      </span>
                      <span className="block text-[13px] text-gray-500 dark:text-slate-400 truncate">
                        {t.nama_pelanggan || "Pelanggan toko"} · {formatMetode(t.metode_pembayaran)}
                        {t.saluran === "whatsapp" ? " · WhatsApp" : ""}
                      </span>
                    </span>
                    <span className="text-right shrink-0">
                      <span className="tabular block text-sm font-extrabold text-gray-900 dark:text-white">
                        {formatRupiah(t.total_bayar)}
                      </span>
                      <span className="mt-1 inline-block">
                        <StatusBadge status={t.status_pembayaran} />
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>

        {/* Produk terlaris: panjang batang = jumlah terjual */}
        <Card aria-labelledby="judul-terlaris">
          <CardHeader
            id="judul-terlaris"
            glyph="naik"
            hue="emerald"
            title="Produk terlaris"
            description="Jumlah terjual dari transaksi lunas."
          />
          {loading ? (
            <div className="px-5 pb-5 space-y-3">
              {[0, 1, 2].map((i) => (
                <Skeleton key={i} className="h-10" />
              ))}
            </div>
          ) : (
            <ol className="px-5 pb-5 space-y-4">
              {terlaris.map((p, i) => (
                <li key={p.id} className="flex items-start gap-3">
                  <IconTile {...ikonKategori(p.kategori)} size={36} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="min-w-0 text-sm font-bold text-gray-900 dark:text-white truncate">
                        <span className="text-gray-500 mr-1.5">{i + 1}.</span>
                        {p.nama}
                      </span>
                      <span className="tabular text-[13px] font-bold text-gray-700 dark:text-slate-200 whitespace-nowrap">
                        {p.total_terjual} {p.satuan}
                      </span>
                    </div>
                    <div className="mt-1.5 h-2 rounded-full bg-gray-100 dark:bg-slate-800" aria-hidden="true">
                      <div
                        className="h-2 rounded-full"
                        style={{
                          width: `${(Number(p.total_terjual) / maksTerjual) * 100}%`,
                          background: "var(--chart-1)",
                        }}
                      />
                    </div>
                    <p className="tabular mt-1 text-[12px] text-gray-500">{formatRupiah(p.total_pendapatan)}</p>
                  </div>
                </li>
              ))}
            </ol>
          )}
        </Card>
      </div>
    </ResponsiveWrapper>
  );
};

export default Dasbor;
