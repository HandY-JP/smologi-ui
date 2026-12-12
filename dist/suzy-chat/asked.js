const ASKED_KEY = "smologi:suzy-asked";
async function fetchHasAsked(apiBase, fetcher) {
  try {
    const res = await fetcher(`${apiBase}/status`);
    if (!res.ok) return null;
    const json = await res.json().catch(() => null);
    return typeof json?.asked === "boolean" ? json.asked : null;
  } catch {
    return null;
  }
}
function readAskedLocal() {
  try {
    return window.localStorage.getItem(ASKED_KEY) === "1";
  } catch {
    return false;
  }
}
function markAskedLocal() {
  try {
    window.localStorage.setItem(ASKED_KEY, "1");
  } catch {
  }
}
function shouldShowSuzyLabel(serverAsked, askedHere) {
  return serverAsked === false && !askedHere;
}
export {
  fetchHasAsked,
  markAskedLocal,
  readAskedLocal,
  shouldShowSuzyLabel
};
//# sourceMappingURL=asked.js.map