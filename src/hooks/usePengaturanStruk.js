import { useEffect, useState } from "react";
import { pengaturanApi } from "../Api/pengaturanApi";
import { STRUK_BAWAAN, rapikanStruk } from "../utils/pengaturanStruk";

// Satu salinan pengaturan untuk seluruh aplikasi, dimuat sekali lalu dibagi ke semua pemakai.
let simpanan = null;
const pendengar = new Set();

export const perbaruiPengaturanStruk = (data) => {
  simpanan = rapikanStruk(data);
  pendengar.forEach((fn) => fn(simpanan));
};

export const usePengaturanStruk = () => {
  const [pengaturan, setPengaturan] = useState(simpanan || STRUK_BAWAAN);

  useEffect(() => {
    pendengar.add(setPengaturan);
    if (!simpanan) {
      pengaturanApi
        .getStruk()
        .then((res) => perbaruiPengaturanStruk(res.data?.data))
        .catch(() => {});
    }
    return () => pendengar.delete(setPengaturan);
  }, []);

  return pengaturan;
};
