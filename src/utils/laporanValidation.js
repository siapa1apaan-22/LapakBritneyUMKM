export const getTodayString = () => new Date().toISOString().slice(0, 10);

export const validateDateRange = ({ startDate, endDate, todayDate = getTodayString(), requireDates = true }) => {
  const errors = {};

  if (!requireDates) {
    return errors;
  }

  if (!startDate) {
    errors.startDate = "Tanggal awal wajib diisi.";
  }

  if (!endDate) {
    errors.endDate = "Tanggal akhir wajib diisi.";
  }

  if (startDate && startDate > todayDate) {
    errors.startDate = "Tanggal awal tidak boleh melebihi tanggal hari ini.";
  }

  if (endDate && endDate > todayDate) {
    errors.endDate = "Tanggal akhir tidak boleh melebihi tanggal hari ini.";
  }

  if (startDate && endDate && startDate > endDate) {
    errors.endDate = "Tanggal akhir tidak boleh lebih kecil dari tanggal awal.";
  }

  return errors;
};

export const validateSearchLength = (search, maxLength = 60) => {
  if (search.length > maxLength) {
    return {
      search: `Pencarian maksimal ${maxLength} karakter.`,
    };
  }

  return {};
};
