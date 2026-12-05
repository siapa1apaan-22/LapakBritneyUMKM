const LaporanFilterBar = ({
  startDate,
  setStartDate,
  endDate,
  setEndDate,
  search,
  setSearch,
  onLoad,
  extra,
  hideDate = false,
  errors = {},
}) => {
  const dateInputClass = (hasError) =>
    `w-full px-4 py-3 rounded-2xl border bg-gray-50 dark:bg-slate-800 text-sm text-gray-700 dark:text-white focus:outline-none focus:ring-2 ${
      hasError
        ? "border-red-300 dark:border-red-500/50 focus:ring-red-100 dark:focus:ring-red-500/10"
        : "border-gray-200 dark:border-slate-700 focus:ring-brand-100 dark:focus:ring-brand-500/10"
    }`;

  const searchInputClass = (hasError) =>
    `w-full px-4 py-3 rounded-2xl border bg-gray-50 dark:bg-slate-800 text-sm text-gray-700 dark:text-white placeholder-gray-400 dark:placeholder-slate-400 focus:outline-none focus:ring-2 ${
      hasError
        ? "border-red-300 dark:border-red-500/50 focus:ring-red-100 dark:focus:ring-red-500/10"
        : "border-gray-200 dark:border-slate-700 focus:ring-brand-100 dark:focus:ring-brand-500/10"
    }`;

  return (
    <div className="bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 rounded-3xl p-4 sm:p-5 mb-6 transition-colors duration-300">
      <div className={`grid grid-cols-1 gap-3 ${hideDate ? "md:grid-cols-2" : "md:grid-cols-2 xl:grid-cols-4"}`}>
        {!hideDate && (
          <>
            <div>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className={dateInputClass(Boolean(errors.startDate))}
              />
              {errors.startDate && <p className="text-xs text-red-500 dark:text-red-400 mt-1.5">{errors.startDate}</p>}
            </div>

            <div>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className={dateInputClass(Boolean(errors.endDate))}
              />
              {errors.endDate && <p className="text-xs text-red-500 dark:text-red-400 mt-1.5">{errors.endDate}</p>}
            </div>
          </>
        )}

        <div>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari produk, kategori, atau keterangan..."
            className={searchInputClass(Boolean(errors.search))}
          />
          {errors.search && <p className="text-xs text-red-500 dark:text-red-400 mt-1.5">{errors.search}</p>}
        </div>

        <button
          type="button"
          onClick={onLoad}
          className="px-4 py-3 rounded-2xl bg-brand-500 text-white text-sm font-bold hover:bg-brand-600 transition-colors h-fit"
        >
          Muat Data
        </button>
      </div>

      {extra && <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">{extra}</div>}
    </div>
  );
};

export default LaporanFilterBar;
