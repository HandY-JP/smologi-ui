const OPEN_BRACKETS = "\\[\uFF3B\u3010\u3014";
const CLOSE_BRACKETS = "\\]\uFF3D\u3011\u3015";
function extractSupportChatMarker(raw, spec) {
  const name = spec.pattern ?? spec.word;
  const partialTail = new RegExp(`\\[\\[?\\s*${spec.word.split("").map((c) => `${c}?`).join("")}\\s*$`, "i");
  if (spec.shape === "bare") {
    const marker = new RegExp(`[${OPEN_BRACKETS}]+\\s*${name}\\s*[${CLOSE_BRACKETS}]*`, "gi");
    const closed = new RegExp(`[${OPEN_BRACKETS}]+\\s*${name}\\s*[${CLOSE_BRACKETS}]+`, "i");
    return { text: raw.replace(marker, "").replace(partialTail, "").trim(), payloads: [], found: closed.test(raw) };
  }
  const complete = new RegExp(`\\[\\[\\s*${name}\\s*:([^\\]]*)\\]\\]`, "gi");
  const payloads = Array.from(raw.matchAll(complete), (m) => m[1]);
  const text = raw.replace(complete, "").replace(new RegExp(`\\[\\[\\s*${name}\\b[\\s\\S]*$`, "i"), "").replace(new RegExp(`[${OPEN_BRACKETS}]\\s*${name}[^\\n]*`, "gi"), "").replace(partialTail, "").trim();
  return { text, payloads, found: payloads.length > 0 };
}
const LT = "[<\uFF1C]";
const GT = "[>\uFF1E]";
const TAG_NAME = "[a-z][a-z0-9_]*";
const THOUGHT_WORDS = ["thinking", "thought", "reasoning", "analysis", "scratchpad"];
function stripSupportChatPseudoTags(raw) {
  const wordsPattern = THOUGHT_WORDS.join("|");
  const partials = THOUGHT_WORDS.flatMap((w) => Array.from({ length: w.length - 2 }, (_, i) => w.slice(0, i + 3)));
  const tail = new RegExp(`${LT}\\/?(?:${partials.join("|")})[a-z_]*${GT}?\\s*$`, "i");
  const thought = `${LT}((?:${wordsPattern})[a-z_]*)${GT}[\\s\\S]*?${LT}\\/\\1${GT}`;
  let text = raw.replace(new RegExp(`^[ \\t]*${thought}[ \\t]*(?:\\r?\\n|$)`, "gim"), "").replace(new RegExp(thought, "gi"), "").replace(new RegExp(`^[ \\t]*${LT}(${TAG_NAME})${GT}[^<\uFF1C>\uFF1E\\n]{0,40}${LT}\\/\\1${GT}[ \\t]*(?:\\r?\\n|$)`, "gim"), "").replace(new RegExp(`${LT}(${TAG_NAME})${GT}[^<\uFF1C>\uFF1E\\n]{0,40}${LT}\\/\\1${GT}`, "gi"), "").replace(new RegExp(`^[ \\t]*${LT}\\/?${TAG_NAME}${GT}[ \\t]*(?:\\r?\\n|$)`, "gim"), "").replace(tail, "");
  text = text.replace(/\n{3,}/g, "\n\n");
  return text.trim();
}
export {
  extractSupportChatMarker,
  stripSupportChatPseudoTags
};
//# sourceMappingURL=markers.js.map