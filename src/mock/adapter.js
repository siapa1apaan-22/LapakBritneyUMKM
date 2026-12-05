// Adapter axios: permintaan HTTP tidak dikirim ke internet, tetapi dijawab
// oleh "server" di dalam browser (routes.js). File di folder Api/ tetap sama.

import { AxiosError, AxiosHeaders } from "axios";
import { tanganiPermintaan } from "./routes";

const JEDA_MS = 120; // sedikit jeda supaya indikator "memuat" tetap terasa wajar

const tunggu = (ms) => new Promise((r) => setTimeout(r, ms));

export const mockAdapter = async (config) => {
  const method = (config.method || "get").toUpperCase();
  const path = (config.url || "/").split("?")[0];

  let body = {};
  let formData = null;
  if (typeof FormData !== "undefined" && config.data instanceof FormData) {
    formData = config.data;
  } else if (typeof config.data === "string" && config.data) {
    try {
      body = JSON.parse(config.data);
    } catch {
      body = {};
    }
  } else if (config.data && typeof config.data === "object") {
    body = config.data;
  }

  const query = {};
  Object.entries(config.params || {}).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== "") query[k] = String(v);
  });

  const headers = AxiosHeaders.from(config.headers || {}).toJSON();

  await tunggu(JEDA_MS);
  const { status, body: data } = await tanganiPermintaan({ method, path, query, body, formData, headers });

  const response = {
    data,
    status,
    statusText: status < 400 ? "OK" : "Error",
    headers: { "content-type": "application/json" },
    config,
    request: null,
  };

  if (status >= 400) {
    throw new AxiosError(
      data?.message || `Request failed with status code ${status}`,
      status >= 500 ? AxiosError.ERR_BAD_RESPONSE : AxiosError.ERR_BAD_REQUEST,
      config,
      null,
      response,
    );
  }
  return response;
};
