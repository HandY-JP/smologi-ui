import {
  SUPPORT_CHAT_CSV_MAX_LINE_CHARS,
  SUPPORT_CHAT_CSV_MAX_TOTAL_CHARS,
  SUPPORT_CHAT_CSV_SAMPLE_DATA_ROWS
} from "./attachment-limits.js";
const SUPPORT_CHAT_MAX_CSV_SOURCE_BYTES = 10 * 1024 * 1024;
function decodeCsvBytes(bytes) {
  try {
    return { text: new TextDecoder("utf-8", { fatal: true }).decode(bytes), encoding: "utf-8" };
  } catch {
    return { text: new TextDecoder("shift_jis").decode(bytes), encoding: "shift_jis" };
  }
}
function detectDelimiter(headerLine) {
  const tabs = (headerLine.match(/\t/g) ?? []).length;
  const commas = (headerLine.match(/,/g) ?? []).length;
  return tabs > commas ? "	" : ",";
}
function splitRecords(text) {
  const records = [];
  let cur = "";
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === '"') {
      inQuotes = !inQuotes;
      cur += ch;
    } else if ((ch === "\n" || ch === "\r") && !inQuotes) {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      if (cur.length > 0) records.push(cur);
      cur = "";
    } else {
      cur += ch;
    }
  }
  if (cur.length > 0) records.push(cur);
  return records;
}
function countColumns(record, delimiter) {
  let cols = 1;
  let inQuotes = false;
  for (const ch of record) {
    if (ch === '"') inQuotes = !inQuotes;
    else if (ch === delimiter && !inQuotes) cols++;
  }
  return cols;
}
function sampleCsvText(text) {
  const records = splitRecords(text);
  if (records.length === 0) return null;
  const delimiter = detectDelimiter(records[0]);
  const sample = records.slice(0, 1 + SUPPORT_CHAT_CSV_SAMPLE_DATA_ROWS).map((r) => r.replace(/\n/g, " ").slice(0, SUPPORT_CHAT_CSV_MAX_LINE_CHARS)).join("\n").slice(0, SUPPORT_CHAT_CSV_MAX_TOTAL_CHARS);
  return { totalRows: records.length, totalCols: countColumns(records[0], delimiter), sample };
}
function sampleCsvBytes(bytes) {
  const { text, encoding } = decodeCsvBytes(bytes);
  const sample = sampleCsvText(text);
  return sample ? { ...sample, encoding } : null;
}
function classifyAttachmentFile(name, type) {
  const lower = name.toLowerCase();
  if (/\.(xlsx|xls|xlsm)$/.test(lower)) return "excel";
  if (/\.(csv|tsv|txt)$/.test(lower) || type === "text/csv" || type === "text/tab-separated-values" || type === "text/plain") return "csv";
  if (type === "image/png" || type === "image/jpeg" || type === "image/webp") return "image";
  return "unsupported";
}
export {
  SUPPORT_CHAT_MAX_CSV_SOURCE_BYTES,
  classifyAttachmentFile,
  decodeCsvBytes,
  detectDelimiter,
  sampleCsvBytes,
  sampleCsvText
};
//# sourceMappingURL=csv.js.map