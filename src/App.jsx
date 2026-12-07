import { lazy, Suspense } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import MainLayout from "./MainLayout";

import Login from "./pages/Auth/Login";
import Dasbor from "./pages/operasional/Dasbor";
import TransaksiBaru from "./pages/operasional/TransaksiBaru";

// Halaman yang jarang dibuka atau memuat pustaka besar (PDF/Excel) dimuat saat dibutuhkan saja.
const ForgotPassword = lazy(() => import("./pages/Auth/ForgotPassword"));
const ResetPassword = lazy(() => import("./pages/Auth/ResetPassword"));
const LogTransaksi = lazy(() => import("./pages/operasional/LogTransaksi"));
const InventarisProduk = lazy(() => import("./pages/manajemen/InventarisProduk"));
const PembelianStok = lazy(() => import("./pages/manajemen/PembelianStok"));
const SistemLaporan = lazy(() => import("./pages/analisis/SistemLaporan"));
const LaporanTransaksi = lazy(() => import("./pages/analisis/LaporanTransaksi"));
const LaporanProdukStok = lazy(() => import("./pages/analisis/LaporanProdukStok"));
const LaporanKeuangan = lazy(() => import("./pages/analisis/LaporanKeuangan"));
const ProfilAdmin = lazy(() => import("./pages/pengaturan/ProfilAdmin"));
const PengaturanStruk = lazy(() => import("./pages/pengaturan/PengaturanStruk"));

const Memuat = () => (
  <div className="p-8 text-sm text-gray-500" role="status">
    Memuat halaman…
  </div>
);

const halamanAdmin = [
  ["/dasbor", Dasbor],
  ["/transaksi-baru", TransaksiBaru],
  ["/log-transaksi", LogTransaksi],
  ["/inventaris", InventarisProduk],
  ["/pembelian", PembelianStok],
  ["/laporan", SistemLaporan],
  ["/laporan/transaksi", LaporanTransaksi],
  ["/laporan/produk-stok", LaporanProdukStok],
  ["/laporan/keuangan", LaporanKeuangan],
  ["/profil-admin", ProfilAdmin],
  ["/pengaturan-struk", PengaturanStruk],
];

function App() {
  return (
    <Router>
      <Suspense fallback={<Memuat />}>
        <Routes>
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/login" element={<Login />} />
          <Route path="/lupa-password" element={<ForgotPassword />} />
          <Route path="/reset-password/:token" element={<ResetPassword />} />

          {halamanAdmin.map(([path, Halaman]) => (
            <Route
              key={path}
              path={path}
              element={
                <MainLayout>
                  <Suspense fallback={<Memuat />}>
                    <Halaman />
                  </Suspense>
                </MainLayout>
              }
            />
          ))}

          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </Suspense>
    </Router>
  );
}

export default App;
