const APP_NAME = "BRITNEY";
const APP_SUBTITLE = "Manajemen";
const REPORT_SYSTEM_NAME = "Sistem Informasi Manajemen Penjualan Barang Elektronik";
const LOGO_PATH = "/LogoBritney2.png";

export const formatRupiahExport = (value) => {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(Number(value) || 0);
};

export const formatTanggalExport = (value) => {
  if (!value) return "-";

  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(new Date(value));
};

export const formatTanggalJamExport = (value = new Date()) => {
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
};

const escapeHtml = (value) => {
  return String(value ?? "-")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
};

const formatValue = (value, type) => {
  if (type === "money") return formatRupiahExport(value);
  if (type === "date") return formatTanggalExport(value);
  if (type === "datetime") return formatTanggalJamExport(value);
  if (value === null || value === undefined || value === "") return "-";
  return value;
};

const getSafeFileName = (text) => {
  return String(text || "laporan")
    .toLowerCase()
    .replaceAll(" ", "_")
    .replace(/[^\w-]/g, "");
};

const getTotalMoney = (data = [], columns = []) => {
  const moneyColumns = columns.filter((col) => col.type === "money");

  if (!moneyColumns.length) return null;

  const lastMoneyColumn = moneyColumns[moneyColumns.length - 1];

  const total = data.reduce((sum, row) => {
    return sum + (Number(row[lastMoneyColumn.key]) || 0);
  }, 0);

  return {
    key: lastMoneyColumn.key,
    label: lastMoneyColumn.label,
    value: total,
  };
};

const buildPdfTable = ({ columns = [], data = [] }) => {
  const totalMoney = getTotalMoney(data, columns);
  const totalColumns = columns.length + 1;

  const tableHead = columns.map((col) => `<th>${escapeHtml(col.label)}</th>`).join("");

  const tableRows = data.length
    ? data
        .map((row, index) => {
          const cells = columns
            .map((col) => {
              const value = formatValue(row[col.key], col.type);

              return `
                <td class="${col.type === "money" ? "text-right" : ""}">
                  ${escapeHtml(value)}
                </td>
              `;
            })
            .join("");

          return `
            <tr>
              <td class="text-center no-column">${index + 1}</td>
              ${cells}
            </tr>
          `;
        })
        .join("")
    : `
      <tr>
        <td colspan="${totalColumns}" class="empty-row">
          Tidak ada data laporan.
        </td>
      </tr>
    `;

  const totalRow =
    data.length && totalMoney
      ? `
        <tr class="total-row">
          <td colspan="${totalColumns - 1}" class="text-center">
            TOTAL
          </td>
          <td class="text-right">
            ${escapeHtml(formatRupiahExport(totalMoney.value))}
          </td>
        </tr>
      `
      : "";

  return `
    <section class="table-section">
      <div class="section-title">DATA LAPORAN</div>

      <table>
        <thead>
          <tr>
            <th class="no-column">No</th>
            ${tableHead}
          </tr>
        </thead>

        <tbody>
          ${tableRows}
          ${totalRow}
        </tbody>
      </table>
    </section>
  `;
};

const buildPdfHtml = ({ title, periodText, columns, data }) => {
  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="UTF-8" />
        <title>${escapeHtml(title)}</title>

        <style>
          * {
            box-sizing: border-box;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }

          html,
          body {
            margin: 0;
            padding: 0;
            background: #ffffff;
            color: #111827;
            font-family: Arial, Helvetica, sans-serif;
          }

          @page {
            size: A4 portrait;
            margin: 10mm;
          }

          body {
            width: 210mm;
            min-height: 297mm;
            padding: 0;
          }

          .page {
            width: 100%;
            padding: 0;
          }

          .header {
            display: grid;
            grid-template-columns: 46mm 1fr 45mm;
            align-items: center;
            column-gap: 12mm;
            padding-bottom: 8mm;
            border-bottom: 1px solid #b9c6d8;
          }

          .brand {
            display: flex;
            align-items: center;
            gap: 8px;
            min-width: 0;
          }

          .brand img {
            width:50mm;
            height: 50mm;
            object-fit: contain;
          }

          .brand-name {
            margin: 0;
            font-size: 21px;
            line-height: 1;
            font-weight: 900;
            color: #111827;
            letter-spacing: 0.5px;
          }

          .brand-subtitle {
            margin-top: 4px;
            font-size: 12px;
            color: #64748b;
            font-weight: 600;
          }

          .middle {
            border-left: 1px solid #cbd5e1;
            padding-left: 9mm;
          }

          .report-title {
            margin: 0;
            font-size: 22px;
            line-height: 1.15;
            color: #0758c8;
            font-weight: 900;
          }

          .system-name {
            margin-top: 5px;
            font-size: 11px;
            color: #334155;
            font-weight: 700;
            line-height: 1.35;
          }

          .period {
            margin-top: 7px;
            font-size: 11px;
            color: #111827;
            font-weight: 700;
          }

          .print-meta {
            display: flex;
            justify-content: flex-end;
            align-items: flex-start;
            gap: 8px;
          }

          .calendar-box {
            width: 12mm;
            height: 12mm;
            border: 1.5px solid #2563eb;
            border-radius: 6px;
            color: #2563eb;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 13px;
            font-weight: 900;
          }

          .print-label {
            font-size: 10px;
            color: #334155;
            margin-bottom: 3px;
          }

          .print-date {
            font-size: 10px;
            color: #111827;
            font-weight: 700;
            line-height: 1.45;
          }

          .table-section {
            margin-top: 9mm;
          }

          .section-title {
            margin-bottom: 4mm;
            padding: 7px 10px;
            background: #073b86;
            color: #ffffff;
            font-size: 13px;
            font-weight: 900;
            text-align: center;
            letter-spacing: 0.4px;
          }

          table {
            width: 100%;
            border-collapse: collapse;
            table-layout: fixed;
            border: 1px solid #8fa9c8;
          }

          th {
            background: #eef6ff;
            color: #0b2b5f;
            border: 1px solid #9db9d8;
            font-size: 9px;
            line-height: 1.2;
            font-weight: 900;
            padding: 6px 5px;
            text-align: center;
            vertical-align: middle;
          }

          td {
            border: 1px solid #cbd5e1;
            font-size: 8.8px;
            line-height: 1.25;
            padding: 5px 5px;
            color: #111827;
            vertical-align: middle;
            word-break: break-word;
          }

          tbody tr:nth-child(even) {
            background: #fbfdff;
          }

          .no-column {
            width: 8mm;
          }

          .text-center {
            text-align: center;
          }

          .text-right {
            text-align: right;
          }

          .empty-row {
            text-align: center;
            color: #64748b;
            padding: 14px;
          }

          .total-row td {
            background: #eef6ff;
            color: #0b2b5f;
            font-weight: 900;
            font-size: 9.5px;
          }

          .footer {
            margin-top: 10mm;
            padding-top: 6mm;
            border-top: 1px solid #b9c6d8;
            display: grid;
            grid-template-columns: 1fr 45mm 55mm;
            gap: 8mm;
            align-items: end;
            color: #334155;
            font-size: 9px;
          }

          .footer p {
            margin: 3px 0;
          }

          .page-number {
            text-align: center;
          }

          .signature {
            text-align: center;
            color: #111827;
          }

          .signature-space {
            height: 16mm;
          }

          .signature-line {
            border-top: 1px dashed #111827;
            padding-top: 4px;
          }

          @media print {
            html,
            body {
              width: 210mm;
              min-height: 297mm;
            }

            .page {
              page-break-after: auto;
            }

            thead {
              display: table-header-group;
            }

            tfoot {
              display: table-footer-group;
            }

            tr {
              page-break-inside: avoid;
            }
          }
        </style>
      </head>

      <body>
        <main class="page">
          <header class="header">
            <div class="brand">
              <img src="${LOGO_PATH}" alt="Logo Britney" />

             
            </div>

            <div class="middle">
              <h2 class="report-title">${escapeHtml(title)}</h2>
              <div class="system-name">${REPORT_SYSTEM_NAME}</div>
              <div class="period">${escapeHtml(periodText)}</div>
            </div>

            <div class="print-meta">
              
              <div>
                <div class="print-label">Tanggal Cetak</div>
                <div class="print-date">${escapeHtml(formatTanggalJamExport())}</div>
              </div>
            </div>
          </header>

          ${buildPdfTable({ columns, data })}

          <footer class="footer">
            <div>
              <p>Dokumen ini dihasilkan otomatis oleh sistem.</p>
              <p>Lapak Britney - ${REPORT_SYSTEM_NAME}</p>
            </div>

            <div class="page-number">
              Halaman 1 dari 1
            </div>

            <div class="signature">
              <p>Mengetahui,</p>
              <p>Pemilik Lapak Britney</p>
              <div class="signature-space"></div>
              <div class="signature-line">( ____________________ )</div>
            </div>
          </footer>
        </main>
      </body>
    </html>
  `;
};

const buildExcelHtml = ({ title, periodText, columns = [], data = [] }) => {
  const totalMoney = getTotalMoney(data, columns);
  const totalColumns = columns.length + 1;

  const tableHead = columns.map((col) => `<th>${escapeHtml(col.label)}</th>`).join("");

  const tableRows = data.length
    ? data
        .map((row, index) => {
          const cells = columns
            .map((col) => {
              const value = formatValue(row[col.key], col.type);

              return `
                <td class="${col.type === "money" ? "text-right" : ""}">
                  ${escapeHtml(value)}
                </td>
              `;
            })
            .join("");

          return `
            <tr>
              <td class="text-center">${index + 1}</td>
              ${cells}
            </tr>
          `;
        })
        .join("")
    : `
      <tr>
        <td colspan="${totalColumns}" class="empty-row">
          Tidak ada data laporan.
        </td>
      </tr>
    `;

  const totalRow =
    data.length && totalMoney
      ? `
        <tr class="total-row">
          <td colspan="${totalColumns - 1}" class="text-center">
            TOTAL
          </td>
          <td class="text-right">
            ${escapeHtml(formatRupiahExport(totalMoney.value))}
          </td>
        </tr>
      `
      : "";

  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="UTF-8" />
        <title>${escapeHtml(title)}</title>

        <style>
          body {
            font-family: Arial, Helvetica, sans-serif;
            color: #111827;
            background: #ffffff;
          }

          table {
            border-collapse: collapse;
            width: 100%;
          }

          .main-table {
            width: 100%;
          }

          .brand-main {
            font-size: 22px;
            font-weight: 900;
            color: #0b2b5f;
            white-space: nowrap;
            mso-number-format: "\\@";
          }

          .brand-sub {
            font-size: 14px;
            font-weight: 800;
            color: #0758c8;
            white-space: nowrap;
          }

          .excel-title {
            font-size: 22px;
            font-weight: 900;
            color: #0b2b5f;
            text-align: center;
          }

          .excel-system {
            font-size: 14px;
            font-weight: 800;
            color: #0758c8;
            text-align: center;
          }

          .excel-period {
            font-size: 12px;
            font-weight: 800;
            text-align: center;
          }

          .excel-date {
            font-size: 11px;
            text-align: right;
            color: #111827;
            white-space: nowrap;
          }

          .section-title {
            background: #073b86;
            color: #ffffff;
            font-size: 13px;
            font-weight: 900;
            text-align: center;
            padding: 8px;
            border: 1px solid #073b86;
          }

          th {
            background: #eef6ff;
            color: #0b2b5f;
            border: 1px solid #9db9d8;
            font-size: 12px;
            font-weight: 900;
            padding: 8px;
            text-align: center;
          }

          td {
            border: 1px solid #cbd5e1;
            font-size: 12px;
            padding: 7px;
            vertical-align: middle;
          }

          .text-center {
            text-align: center;
          }

          .text-right {
            text-align: right;
          }

          .empty-row {
            text-align: center;
            color: #64748b;
            padding: 20px;
          }

          .total-row td {
            background: #eef6ff;
            color: #0b2b5f;
            font-weight: 900;
          }

          .spacer td {
            border: none;
            height: 10px;
          }
        </style>
      </head>

      <body>
        <table class="main-table">
          <tr>
            <td colspan="2" class="brand-main">${APP_NAME}</td>
            <td colspan="${Math.max(totalColumns - 4, 2)}" class="excel-title">
              ${escapeHtml(title)}
            </td>
            <td colspan="3" class="excel-date">
              Tanggal Cetak: ${escapeHtml(formatTanggalJamExport())}
            </td>
          </tr>

          <tr>
            <td colspan="2" class="brand-sub">${APP_SUBTITLE}</td>
            <td colspan="${Math.max(totalColumns - 2, 3)}" class="excel-system">
              ${REPORT_SYSTEM_NAME}
            </td>
          </tr>

          <tr>
            <td colspan="${totalColumns}" class="excel-period">
              ${escapeHtml(periodText)}
            </td>
          </tr>

          <tr class="spacer">
            <td colspan="${totalColumns}"></td>
          </tr>

          <tr>
            <td colspan="${totalColumns}" class="section-title">
              DATA LAPORAN
            </td>
          </tr>

          <tr>
            <th>No</th>
            ${tableHead}
          </tr>

          ${tableRows}
          ${totalRow}
        </table>
      </body>
    </html>
  `;
};

export const exportReportToPDF = ({ title, periodText, columns = [], data = [] }) => {
  if (!columns.length) {
    throw new Error("Kolom laporan belum tersedia.");
  }

  const printWindow = window.open("", "_blank", "width=900,height=1000");

  if (!printWindow) {
    throw new Error("Popup browser diblokir. Izinkan popup untuk export PDF.");
  }

  const html = buildPdfHtml({
    title,
    periodText,
    columns,
    data,
  });

  printWindow.document.open();
  printWindow.document.write(html);
  printWindow.document.close();

  printWindow.onload = () => {
    printWindow.focus();
    printWindow.print();
  };
};

export const exportReportToExcel = ({ title, periodText, columns = [], data = [] }) => {
  if (!columns.length) {
    throw new Error("Kolom laporan belum tersedia.");
  }

  const html = buildExcelHtml({
    title,
    periodText,
    columns,
    data,
  });

  const blob = new Blob([html], {
    type: "application/vnd.ms-excel;charset=utf-8;",
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = `${getSafeFileName(title)}_${new Date().toISOString().slice(0, 10)}.xls`;

  link.click();

  URL.revokeObjectURL(url);
};
