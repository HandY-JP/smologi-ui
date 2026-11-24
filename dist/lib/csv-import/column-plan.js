import { normalizeHeader, suggestMapping } from "./header-match.js";
const NO_IMPORT_FIELD = "";
const HEADER_SCAN_ROWS = 5;
const IMPORT_CHUNK_SIZE = 500;
function headerSignature(headers) {
  const normalized = Array.from(
    new Set(headers.map((h) => normalizeHeader(h)).filter(Boolean))
  ).sort();
  if (normalized.length === 0) return "";
  const text = normalized.join("");
  let hash = 2166136261;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619) >>> 0;
  }
  return `${normalized.length.toString(36)}-${hash.toString(16).padStart(8, "0")}`;
}
function detectHeaderRowIndex(rows, fields, maxScan = HEADER_SCAN_ROWS) {
  const exactAliases = /* @__PURE__ */ new Set();
  for (const f of fields) {
    for (const a of [f.label, ...f.aliases ?? []]) {
      const n = normalizeHeader(a);
      if (n) exactAliases.add(n);
    }
  }
  let best = 0;
  let bestScore = 0;
  const limit = Math.min(maxScan, rows.length);
  for (let i = 0; i < limit; i++) {
    const cells = rows[i] ?? [];
    const filled = cells.filter((c) => (c ?? "").trim() !== "").length;
    if (filled < 2) continue;
    const score = new Set(
      cells.map((c) => normalizeHeader(c)).filter((n) => n && exactAliases.has(n))
    ).size;
    if (score > bestScore) {
      bestScore = score;
      best = i;
    }
  }
  return bestScore === 0 ? 0 : best;
}
function columnSamples(rows, index, count = 2) {
  const out = [];
  for (const row of rows) {
    const v = (row[index] ?? "").trim();
    if (!v) continue;
    out.push(v);
    if (out.length >= count) break;
  }
  return out;
}
function buildColumnPlan(headers, rows, fields) {
  const mapping = suggestMapping(headers, fields);
  const headerToField = /* @__PURE__ */ new Map();
  for (const [fieldKey, header] of Object.entries(mapping)) {
    if (header && !headerToField.has(header)) headerToField.set(header, fieldKey);
  }
  const taken = /* @__PURE__ */ new Set();
  return headers.map((header, index) => {
    const candidate = headerToField.get(header) ?? "";
    const fieldKey = candidate && !taken.has(candidate) ? candidate : "";
    if (fieldKey) taken.add(fieldKey);
    return { index, header, samples: columnSamples(rows, index), fieldKey, auto: fieldKey !== "" };
  });
}
function applyFieldMapping(plan, mapping) {
  const headerToField = /* @__PURE__ */ new Map();
  for (const [fieldKey, header] of Object.entries(mapping)) {
    if (header && !headerToField.has(header)) headerToField.set(header, fieldKey);
  }
  const taken = /* @__PURE__ */ new Set();
  return plan.map((entry) => {
    const candidate = headerToField.get(entry.header) ?? "";
    const fieldKey = candidate && !taken.has(candidate) ? candidate : "";
    if (fieldKey) taken.add(fieldKey);
    return { ...entry, fieldKey, auto: fieldKey !== "" };
  });
}
function toFieldMapping(plan) {
  const out = {};
  for (const entry of plan) {
    if (entry.fieldKey && !out[entry.fieldKey]) out[entry.fieldKey] = entry.header;
  }
  return out;
}
function duplicateFieldKeys(plan) {
  const seen = /* @__PURE__ */ new Set();
  const dup = /* @__PURE__ */ new Set();
  for (const entry of plan) {
    if (!entry.fieldKey) continue;
    if (seen.has(entry.fieldKey)) dup.add(entry.fieldKey);
    seen.add(entry.fieldKey);
  }
  return Array.from(dup);
}
function rowToValues(cols, plan) {
  const out = {};
  for (const entry of plan) {
    if (!entry.fieldKey) continue;
    if (out[entry.fieldKey] !== void 0) continue;
    out[entry.fieldKey] = (cols[entry.index] ?? "").trim();
  }
  return out;
}
function chunkRows(rows, size = IMPORT_CHUNK_SIZE) {
  if (size <= 0) return [rows];
  const out = [];
  for (let i = 0; i < rows.length; i += size) out.push(rows.slice(i, i + size));
  return out;
}
export {
  HEADER_SCAN_ROWS,
  IMPORT_CHUNK_SIZE,
  NO_IMPORT_FIELD,
  applyFieldMapping,
  buildColumnPlan,
  chunkRows,
  columnSamples,
  detectHeaderRowIndex,
  duplicateFieldKeys,
  headerSignature,
  rowToValues,
  toFieldMapping
};
//# sourceMappingURL=column-plan.js.map
