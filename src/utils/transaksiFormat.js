export const formatRupiah = (value) => {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(Number(value) || 0);
};

export const formatTanggal = (tanggal) => {
  if (!tanggal) return "-";

  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(tanggal));
};

export const formatNoTransaksi = (id) => {
  return `TRX-${String(id).padStart(3, "0")}`;
};

export const formatMetode = (metode) => {
  const map = {
    tunai: "Tunai",
    transfer_bca: "BCA",
    transfer_bri: "BRI",
    transfer_bni: "BNI",
  };

  return map[metode] || metode || "-";
};

export const formatSaluran = (saluran) => {
  const map = {
    langsung: "Toko",
    whatsapp: "WhatsApp",
  };

  return map[saluran] || saluran || "-";
};
