// Additional labels stay separate so the native-speaker-reviewed dictionary remains byte-for-byte unchanged.
import { translate, type Lang, type MessageKey } from "./i18n";

const additionalEn = {
  demoTitle: "Demo",
  demoNotice: "Simulated data. Every action below uses the live CivicSphere NG service and creates or updates real demo records.",
  demoUnit: "1. Choose the place to vote",
  demoPickUnit: "Choose SIM-00001",
  demoRumour: "2. Send a rumour",
  demoRumourText: "I heard voting is cancelled here. This is a hackathon demonstration, not a verified message.",
  demoReport: "3. Send a report",
  demoReportText: "Hackathon demonstration: a long queue and no shade at this simulated place to vote.",
  demoReview: "4. Review the shared queue",
  demoResolveClaim: "Resolve this rumour",
  demoOutcome: "5. Check the updated notices and receipt",
  demoReviewHint: "Reviewing the rumour clears its verification notice. Marking the report handled is a separate decision.",
  demoQueueLocked: "Enter your Reviewer key to see items from all modules in one queue.",
  demoWaiting: "Your report is saved on this device. Its receipt will appear after it is sent.",
  demoRetrySync: "Try sending your saved report again",
  demoRefresh: "Refresh notices and receipt",
  demoClaimResolved: "The service confirms this rumour is resolved.",
  demoAdvisoryCleared: "The service no longer shows a verification notice for this place to vote.",
  demoAdvisoryRemains: "A verification notice is still present. Other open rumours may still need review.",
  demoNotRefreshed: "The decision was saved, but the updated details could not be loaded. Try Refresh.",
  demoReportRejected: "The service did not accept this report. It remains saved on this device.",
  demoLiveOnly: "Connect to the internet to use the live demonstration.",
  demoNoReportItem: "The report is not in this queue yet. Refresh the queue before reviewing it.",
  demoClaimNote: "Hackathon demonstration reviewed. This decision is not an official INEC announcement.",
  noSearchResults: "No matching places. Try a different search.",
  reviewerMessage: "Message from the reviewer",
  readAloud: "Read aloud",
  speechUnavailable: "Spoken reading is not available on this device.",
  updatedOn: "Last updated",
  offlineShell: "You are offline. You can still write and save a report; live answers and updates need internet.",
  deviceStorageError: "We could not read reports saved on this device. Try again before sending a new report.",
  notFoundTitle: "Page not found",
  notFoundText: "The page you are looking for does not exist or has been moved.",
  goHome: "Go home",
  pageLoadFailedTitle: "This page did not load",
  pageLoadFailedText: "Try again, or go back to Help me.",
} as const;

export type UiMessageKey = MessageKey | keyof typeof additionalEn;
export function translateUi(lang: Lang, key: UiMessageKey, easyMode = false): string {
  if (Object.prototype.hasOwnProperty.call(additionalEn, key)) return additionalEn[key as keyof typeof additionalEn];
  return translate(lang, key as MessageKey, easyMode);
}