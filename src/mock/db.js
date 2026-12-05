// Penyimpanan data di browser (localStorage).
// Semua tabel disimpan sebagai satu objek JSON. Data contoh dibuat saat
// pertama kali aplikasi dibuka, atau saat pengguna menekan "Reset data demo".

import { buatDataContoh } from "./seed";

const KUNCI = "lapakbritney:db:v1";

let cache = null;

export const hashPassword = async (teks) => {
  const bytes = new TextEncoder().encode("lapak-britney:" + teks);
  if (globalThis.crypto?.subtle) {
    const hasil = await crypto.subtle.digest("SHA-256", bytes);
    return [...new Uint8Array(hasil)].map((b) => b.toString(16).padStart(2, "0")).join("");
  }
  // Cadangan untuk browser tanpa Web Crypto (mis. dibuka lewat http biasa).
  let h = 5381;
  for (const b of bytes) h = ((h << 5) + h + b) >>> 0;
  return "djb2-" + h.toString(16);
};

export const muatDb = async () => {
  if (cache) return cache;
  try {
    const teks = localStorage.getItem(KUNCI);
    if (teks) {
      cache = JSON.parse(teks);
      return cache;
    }
  } catch {
    // Data rusak: buat ulang dari awal.
  }
  cache = await buatDataContoh(hashPassword);
  simpanDb();
  return cache;
};

export const simpanDb = () => {
  if (!cache) return;
  try {
    localStorage.setItem(KUNCI, JSON.stringify(cache));
  } catch (err) {
    const e = new Error("Penyimpanan browser penuh. Hapus beberapa bukti transfer atau reset data demo.");
    e.cause = err;
    throw e;
  }
};

export const resetDb = async () => {
  cache = await buatDataContoh(hashPassword);
  simpanDb();
  return cache;
};

export const nextId = (rows) => rows.reduce((max, r) => Math.max(max, r.id), 0) + 1;
