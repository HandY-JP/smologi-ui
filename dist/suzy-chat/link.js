function supportChatLinkPattern(prefix = "/customer") {
  const esc = prefix.split(",").map((p) => p.trim().replace(/[.*+?^${}()|[\]\\\/]/g, "\\$&")).filter(Boolean).join("|");
  return `\\[([^\\]\\n]{1,80})\\]\\(((?:${esc})(?:[/?#][^\\s)\\\\]*)?)\\)`;
}
function supportChatLinkRegExp(prefix = "/customer") {
  return new RegExp(supportChatLinkPattern(prefix), "g");
}
export {
  supportChatLinkRegExp
};
//# sourceMappingURL=link.js.map