const normalize = (text) => text.normalize("NFKC").toLowerCase().replace(/\s+/g, "");
function filterStaffCandidates(candidates, query) {
  const wanted = normalize(query);
  return candidates.filter((person) => !wanted || normalize(person.name).includes(wanted) || normalize(person.email).includes(wanted));
}
function checkInviteEmail(input, candidates) {
  const email = input.normalize("NFKC").trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { kind: "error", error: "\u30E1\u30FC\u30EB\u30A2\u30C9\u30EC\u30B9\u3092\u6B63\u3057\u304F\u5165\u308C\u3066\u304F\u3060\u3055\u3044\u3002" };
  const known = candidates.find((person) => person.email.toLowerCase() === email);
  if (!known) return { kind: "invite", email };
  if (known.state === "joined") return { kind: "error", error: "\u3082\u3046\u767B\u9332\u3055\u308C\u3066\u3044\u307E\u3059\u3002" };
  if (known.state === "stopped") return { kind: "error", error: "\u30DD\u30FC\u30BF\u30EB\u3067\u505C\u6B62\u4E2D\u306E\u4EBA\u3067\u3059\u3002" };
  return { kind: "grant", id: known.id };
}
export {
  checkInviteEmail,
  filterStaffCandidates
};
//# sourceMappingURL=model.js.map