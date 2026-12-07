// Satu lembar struk seukuran kertas printer thermal (58 mm atau 80 mm).
// Dipakai untuk pratinjau di layar dan untuk area cetak, jadi yang terlihat sama dengan yang tercetak.
// Warna ditulis sebagai style langsung supaya kertas tetap putih di mode gelap.
import { formatMetode, formatNoTransaksi, formatRupiah } from "../../utils/transaksiFormat";

// Ukuran huruf (px) per lebar kertas. 58 mm muat sekitar 30 huruf per baris, 80 mm sekitar 40.
const UKURAN_HURUF = {
  58: { kecil: 10, normal: 11, besar: 12.5 },
  80: { kecil: 11, normal: 12.5, besar: 14 },
};

const waktuStruk = (t) =>
  new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "2-digit",
    year: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(t));

const Garis = () => <div aria-hidden="true" style={{ borderTop: "1px dashed #9ca3af", margin: "2mm 0" }} />;

const Baris = ({ kiri, kanan, tebal = false }) => (
  <div style={{ display: "flex", justifyContent: "space-between", gap: "2mm", fontWeight: tebal ? 800 : 400 }}>
    <span style={{ minWidth: 0 }}>{kiri}</span>
    <span style={{ whiteSpace: "nowrap" }}>{kanan}</span>
  </div>
);

const StrukKertas = ({ transaksi, pengaturan, kasir, className = "" }) => {
  const p = pengaturan;
  const lebar = p.ukuran_kertas === 80 ? 80 : 58;
  const huruf = UKURAN_HURUF[lebar][p.ukuran_huruf] || UKURAN_HURUF[lebar].normal;
  const lunas = transaksi.status_pembayaran === "lunas";
  const pudar = { color: "#4b5563" };

  return (
    <div
      className={`salinan-struk font-mono ${className}`}
      style={{
        width: `${lebar}mm`,
        padding: "4mm 3mm 5mm",
        background: "#fff",
        color: "#111827",
        fontSize: `${huruf}px`,
        lineHeight: 1.4,
        boxSizing: "border-box",
        overflowWrap: "anywhere",
      }}
    >
      <div style={{ textAlign: "center" }}>
        {p.tampil_logo && (
          <img
            src="/LogoBritney.png"
            alt=""
            style={{
              width: lebar === 58 ? "13mm" : "16mm",
              margin: "0 auto 1.5mm",
              display: "block",
              filter: "grayscale(1) contrast(1.3)",
            }}
          />
        )}
        <div style={{ fontWeight: 800, fontSize: "1.18em", letterSpacing: "0.12em" }}>{p.nama_toko}</div>
        {p.keterangan && <div style={pudar}>{p.keterangan}</div>}
        {p.alamat && <div style={{ ...pudar, whiteSpace: "pre-line" }}>{p.alamat}</div>}
        {p.telepon && <div style={pudar}>Telp/WA {p.telepon}</div>}
      </div>

      <Garis />
      <Baris kiri={formatNoTransaksi(transaksi.id)} kanan={waktuStruk(transaksi.tanggal)} />
      {p.tampil_kasir && kasir && <div>Kasir: {kasir}</div>}
      {p.tampil_pelanggan && transaksi.nama_pelanggan && <div>Pelanggan: {transaksi.nama_pelanggan}</div>}
      <Garis />

      {transaksi.detail.map((d) => (
        <div key={d.id_produk} style={{ marginBottom: "1mm" }}>
          <div>{d.nama_produk}</div>
          <Baris kiri={`${d.jumlah} x ${formatRupiah(d.harga_satuan)}`} kanan={formatRupiah(d.subtotal)} />
        </div>
      ))}

      <Garis />
      <div style={{ fontSize: "1.12em" }}>
        <Baris kiri="TOTAL" kanan={formatRupiah(transaksi.total_bayar)} tebal />
      </div>
      {p.tampil_pembayaran && (
        <Baris kiri={formatMetode(transaksi.metode_pembayaran)} kanan={lunas ? "LUNAS" : "BELUM BAYAR"} />
      )}
      {p.tampil_kembalian && transaksi.uang_diterima ? (
        <>
          <Baris kiri="Diterima" kanan={formatRupiah(transaksi.uang_diterima)} />
          <Baris kiri="Kembali" kanan={formatRupiah(transaksi.kembalian)} />
        </>
      ) : null}

      {(p.teks_penutup || p.catatan_kaki) && <Garis />}
      {p.teks_penutup && <div style={{ textAlign: "center", fontWeight: 700 }}>{p.teks_penutup}</div>}
      {p.catatan_kaki && (
        <div style={{ ...pudar, textAlign: "center", fontSize: "0.9em", marginTop: "1mm", whiteSpace: "pre-line" }}>
          {p.catatan_kaki}
        </div>
      )}
    </div>
  );
};

export default StrukKertas;
