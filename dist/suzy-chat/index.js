import { fetchHasAsked, readAskedLocal, markAskedLocal, shouldShowSuzyLabel } from "./asked.js";
import {
  SUPPORT_CHAT_FOLLOWUPS_SEEN_KEY,
  readSeenFollowups,
  isFollowupSeen,
  markFollowupSeen,
  remainingFollowups
} from "./followup-seen.js";
import {
  SUPPORT_CHAT_MAX_IMAGE_BASE64_CHARS,
  SUPPORT_CHAT_MAX_IMAGE_SOURCE_BYTES,
  SUPPORT_CHAT_CSV_SAMPLE_DATA_ROWS,
  SUPPORT_CHAT_CSV_MAX_LINE_CHARS,
  SUPPORT_CHAT_CSV_MAX_TOTAL_CHARS,
  withAttachmentMarker
} from "./attachment-limits.js";
import {
  SUPPORT_CHAT_MAX_CSV_SOURCE_BYTES,
  decodeCsvBytes,
  detectDelimiter,
  sampleCsvText,
  sampleCsvBytes,
  classifyAttachmentFile
} from "./csv.js";
import { resizeImageForChat } from "./image.js";
import {
  SCREEN_CONTEXT_MAX_ERRORS,
  maskPersonalText,
  cleanScreenText,
  pickSecondBubble,
  buildErrorAskTalk,
  buildErrorAskQuestion
} from "./screen-text.js";
import { SUPPORT_CHAT_PANEL_ATTR, collectScreenContext } from "./screen-collect.js";
import {
  OPEN_SUPPORT_CHAT_EVENT,
  CLOSE_SUPPORT_CHAT_EVENT,
  openSupportChat,
  closeSupportChat
} from "./events.js";
import { useSuzyPaneHandoff } from "./use-suzy-pane-handoff.js";
export {
  CLOSE_SUPPORT_CHAT_EVENT,
  OPEN_SUPPORT_CHAT_EVENT,
  SCREEN_CONTEXT_MAX_ERRORS,
  SUPPORT_CHAT_CSV_MAX_LINE_CHARS,
  SUPPORT_CHAT_CSV_MAX_TOTAL_CHARS,
  SUPPORT_CHAT_CSV_SAMPLE_DATA_ROWS,
  SUPPORT_CHAT_FOLLOWUPS_SEEN_KEY,
  SUPPORT_CHAT_MAX_CSV_SOURCE_BYTES,
  SUPPORT_CHAT_MAX_IMAGE_BASE64_CHARS,
  SUPPORT_CHAT_MAX_IMAGE_SOURCE_BYTES,
  SUPPORT_CHAT_PANEL_ATTR,
  buildErrorAskQuestion,
  buildErrorAskTalk,
  classifyAttachmentFile,
  cleanScreenText,
  closeSupportChat,
  collectScreenContext,
  decodeCsvBytes,
  detectDelimiter,
  fetchHasAsked,
  isFollowupSeen,
  markAskedLocal,
  markFollowupSeen,
  maskPersonalText,
  openSupportChat,
  pickSecondBubble,
  readAskedLocal,
  readSeenFollowups,
  remainingFollowups,
  resizeImageForChat,
  sampleCsvBytes,
  sampleCsvText,
  shouldShowSuzyLabel,
  useSuzyPaneHandoff,
  withAttachmentMarker
};
//# sourceMappingURL=index.js.map