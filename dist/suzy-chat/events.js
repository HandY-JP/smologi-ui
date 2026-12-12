const OPEN_SUPPORT_CHAT_EVENT = "smologi:open-support-chat";
function openSupportChat() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(OPEN_SUPPORT_CHAT_EVENT));
}
const CLOSE_SUPPORT_CHAT_EVENT = "smologi:close-support-chat";
function closeSupportChat() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(CLOSE_SUPPORT_CHAT_EVENT));
}
export {
  CLOSE_SUPPORT_CHAT_EVENT,
  OPEN_SUPPORT_CHAT_EVENT,
  closeSupportChat,
  openSupportChat
};
//# sourceMappingURL=events.js.map