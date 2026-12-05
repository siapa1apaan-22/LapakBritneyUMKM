const formatRupiah = (value) => {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(Number(value) || 0);
};

const formatDate = (value) => {
  if (!value) return "-";

  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
};

const formatValue = (value, type) => {
  if (type === "money") return formatRupiah(value);
  if (type === "date") return formatDate(value);
  if (value === null || value === undefined || value === "") return "-";
  return value;
};

const LaporanTable = ({ title, description, columns, data, loading }) => {
  return (
    <section className="bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 rounded-3xl overflow-hidden">
      <div className="px-6 py-5 border-b border-gray-100 dark:border-slate-800">
        <h2 className="text-xl font-black text-gray-900 dark:text-white">{title}</h2>
        <p className="text-sm text-gray-500 dark:text-slate-500 mt-1">{description}</p>
      </div>

      {loading ? (
        <div className="h-72 flex items-center justify-center">
          <p className="text-sm text-gray-500 dark:text-slate-500">Memuat data laporan...</p>
        </div>
      ) : data.length === 0 ? (
        <div className="h-72 flex items-center justify-center">
          <p className="text-sm text-gray-500 dark:text-slate-500">Tidak ada data laporan.</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 dark:bg-slate-800">
              <tr>
                <th className="px-5 py-4 text-left text-xs font-black text-gray-500 dark:text-slate-500 uppercase">
                  No
                </th>

                {columns.map((col) => (
                  <th
                    key={col.key}
                    className="px-5 py-4 text-left text-xs font-black text-gray-500 dark:text-slate-500 uppercase whitespace-nowrap"
                  >
                    {col.label}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100 dark:divide-slate-800">
              {data.map((row, index) => (
                <tr key={index} className="hover:bg-gray-50 dark:hover:bg-slate-800/60 transition-colors">
                  <td className="px-5 py-4 text-gray-500 dark:text-slate-500">{index + 1}</td>

                  {columns.map((col) => (
                    <td key={col.key} className="px-5 py-4 text-gray-700 dark:text-slate-300 whitespace-nowrap">
                      {formatValue(row[col.key], col.type)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
};

export default LaporanTable;
