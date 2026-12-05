const formatRupiah = (value) => {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(Number(value) || 0);
};

const LaporanStatRingkas = ({ ringkasan }) => {
  const cards = [
    {
      label: "Pendapatan",
      value: formatRupiah(ringkasan?.total_pendapatan),
    },
    {
      label: "Keuntungan",
      value: formatRupiah(ringkasan?.total_keuntungan),
    },
    {
      label: "Transaksi",
      value: ringkasan?.total_transaksi || 0,
    },
    {
      label: "Barang Terjual",
      value: ringkasan?.total_barang_terjual || 0,
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
      {cards.map((card) => (
        <div
          key={card.label}
          className="bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 rounded-2xl px-5 py-4 shadow-sm transition-colors duration-300"
        >
          <p className="text-xs font-black uppercase tracking-wide text-gray-500 dark:text-slate-500">{card.label}</p>

          <p className="text-2xl font-black text-gray-900 dark:text-white mt-2">{card.value}</p>
        </div>
      ))}
    </div>
  );
};

export default LaporanStatRingkas;
