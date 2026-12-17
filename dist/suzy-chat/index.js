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
import { extractSupportChatMarker, stripSupportChatPseudoTags } from "./markers.js";
import { supportChatLinkRegExp } from "./link.js";
import {
  FOLLOWUP_BADGE_POLL_MS,
  parseFollowups,
  fetchFollowups,
  reportFollowupsShown,
  countUnseenFollowups,
  followupBadgeText,
  showFollowupBadge,
  followupBadgeAriaLabel
} from "./followup-fetch.js";
import { parseSupportChatScreenContext, buildScreenContextLine } from "./screen-context.js";
import {
  IDLE_TIP_INTERVAL_MS,
  IDLE_TIP_NAV_DELAY_MS,
  IDLE_TIP_MAX_PER_OPEN,
  tipsForPath,
  pickIdleTip,
  canSpeakIdleTip,
  initialIdleState,
  stepIdle,
  readIdleTipsOff,
  writeIdleTipsOff,
  readSeenIdleTips,
  markIdleTipSeen
} from "./idle.js";
export {
  CLOSE_SUPPORT_CHAT_EVENT,
  FOLLOWUP_BADGE_POLL_MS,
  IDLE_TIP_INTERVAL_MS,
  IDLE_TIP_MAX_PER_OPEN,
  IDLE_TIP_NAV_DELAY_MS,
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
  buildScreenContextLine,
  canSpeakIdleTip,
  classifyAttachmentFile,
  cleanScreenText,
  closeSupportChat,
  collectScreenContext,
  countUnseenFollowups,
  decodeCsvBytes,
  detectDelimiter,
  extractSupportChatMarker,
  fetchFollowups,
  fetchHasAsked,
  followupBadgeAriaLabel,
  followupBadgeText,
  initialIdleState,
  isFollowupSeen,
  markAskedLocal,
  markFollowupSeen,
  markIdleTipSeen,
  maskPersonalText,
  openSupportChat,
  parseFollowups,
  parseSupportChatScreenContext,
  pickIdleTip,
  pickSecondBubble,
  readAskedLocal,
  readIdleTipsOff,
  readSeenFollowups,
  readSeenIdleTips,
  remainingFollowups,
  reportFollowupsShown,
  resizeImageForChat,
  sampleCsvBytes,
  sampleCsvText,
  shouldShowSuzyLabel,
  showFollowupBadge,
  stepIdle,
  stripSupportChatPseudoTags,
  supportChatLinkRegExp,
  tipsForPath,
  useSuzyPaneHandoff,
  withAttachmentMarker,
  writeIdleTipsOff
};
//# sourceMappingURL=index.js.map