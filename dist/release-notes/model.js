const RELEASE_NOTE_KIND_LABEL = {
  release: "\u30EA\u30EA\u30FC\u30B9",
  notice: "\u304A\u77E5\u3089\u305B",
  incident: "\u969C\u5BB3",
  maintenance: "\u30E1\u30F3\u30C6\u30CA\u30F3\u30B9"
};
function latestReleaseNoteDate(notes) {
  return notes.reduce((latest, note) => note.date > latest ? note.date : latest, "");
}
function hasReleaseNotesAfter(seen, notes, onlyNotify = false) {
  return notes.some((note) => (!onlyNotify || note.notify) && (!seen || note.date > seen));
}
function filterReleaseNotes(notes, query) {
  const q = query.trim().toLowerCase();
  if (!q) return [...notes];
  return notes.filter((note) => `${note.title} ${RELEASE_NOTE_KIND_LABEL[note.kind]} ${note.tag ?? ""}`.toLowerCase().includes(q));
}
function groupReleaseNotesByMonth(notes, countFrom = notes) {
  const groups = [];
  for (const note of [...notes].sort((a, b) => b.date.localeCompare(a.date))) {
    const month = note.date.slice(0, 7);
    const last = groups[groups.length - 1];
    if (last && last.month === month) last.notes.push(note);
    else groups.push({ month, total: 0, notes: [note] });
  }
  for (const group of groups) group.total = countFrom.filter((note) => note.date.startsWith(group.month)).length;
  return groups;
}
function groupReleaseNotesByDay(notes) {
  const days = [];
  for (const note of notes) {
    const last = days[days.length - 1];
    if (last?.date === note.date) last.notes.push(note);
    else days.push({ date: note.date, notes: [note] });
  }
  return days;
}
function formatReleaseNoteMonth(month) {
  const [y, m] = month.split("-");
  return `${y}\u5E74${Number(m)}\u6708`;
}
const WEEKDAYS = ["\u65E5", "\u6708", "\u706B", "\u6C34", "\u6728", "\u91D1", "\u571F"];
function formatReleaseNoteDay(date) {
  const [y, m, d] = date.split("-").map(Number);
  const weekday = WEEKDAYS[new Date(Date.UTC(y, m - 1, d)).getUTCDay()];
  return `${m}\u6708${d}\u65E5\uFF08${weekday}\uFF09`;
}
function releaseNoteKey(note) {
  return `${note.date}:${note.title}`;
}
export {
  RELEASE_NOTE_KIND_LABEL,
  filterReleaseNotes,
  formatReleaseNoteDay,
  formatReleaseNoteMonth,
  groupReleaseNotesByDay,
  groupReleaseNotesByMonth,
  hasReleaseNotesAfter,
  latestReleaseNoteDate,
  releaseNoteKey
};
//# sourceMappingURL=model.js.map