// Area yang hanya muncul saat mencetak struk (lihat cetakStruk di utils/pengaturanStruk.js).
// Diletakkan langsung di <body> supaya semua isi halaman lain bisa disembunyikan saat cetak.
import { createPortal } from "react-dom";
import StrukKertas from "./StrukKertas";

const AreaCetak = ({ transaksi, pengaturan, kasir }) => {
  if (!transaksi?.detail) return null;
  const salinan = Math.min(3, Math.max(1, Number(pengaturan.jumlah_salinan) || 1));
  return createPortal(
    <div id="struk-cetak" aria-hidden="true">
      {Array.from({ length: salinan }, (_, i) => (
        <StrukKertas key={i} transaksi={transaksi} pengaturan={pengaturan} kasir={kasir} />
      ))}
    </div>,
    document.body,
  );
};

export default AreaCetak;
