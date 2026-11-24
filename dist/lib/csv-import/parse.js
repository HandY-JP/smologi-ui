async function decodeCsvFile(file) {
  const buffer = await file.arrayBuffer();
  let text;
  try {
    text = new TextDecoder("utf-8", { fatal: true }).decode(buffer);
  } catch {
    text = new TextDecoder("shift-jis").decode(buffer);
  }
  return text.charCodeAt(0) === 65279 ? text.slice(1) : text;
}
function parseCsvRows(text, delimiter = ",") {
  const rows = [];
  let row = [];
  let cur = "";
  let inQuote = false;
  const endCell = () => {
    row.push(cur.trim());
    cur = "";
  };
  const endRow = () => {
    endCell();
    if (row.length > 1 || row[0] !== "") rows.push(row);
    row = [];
  };
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuote) {
      if (ch !== '"') {
        cur += ch;
        continue;
      }
      if (text[i + 1] === '"') {
        cur += '"';
        i++;
        continue;
      }
      inQuote = false;
      continue;
    }
    if (ch === '"') {
      inQuote = true;
      continue;
    }
    if (ch === delimiter) {
      endCell();
      continue;
    }
    if (ch === "\n") {
      endRow();
      continue;
    }
    if (ch === "\r") {
      if (text[i + 1] === "\n") i++;
      endRow();
      continue;
    }
    cur += ch;
  }
  if (cur !== "" || row.length > 0) endRow();
  return rows;
}
export {
  decodeCsvFile,
  parseCsvRows
};
//# sourceMappingURL=parse.js.map
