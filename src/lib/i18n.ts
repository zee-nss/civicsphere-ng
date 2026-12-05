// All UI labels live here. Fill other languages later; missing keys fall back to English.
export const LANGUAGES = [
  { code: "en", name: "English", native: "English" },
  { code: "pcm", name: "Pidgin", native: "Naijá Pidgin" },
  { code: "ha", name: "Hausa", native: "Hausa" },
  { code: "yo", name: "Yoruba", native: "Yorùbá" },
  { code: "ig", name: "Igbo", native: "Igbo" },
] as const;

export type Lang = (typeof LANGUAGES)[number]["code"];

const en = {
  appName: "CivicSphere NG",
  tagline: "Nonpartisan voter information for Nigeria",
  skipToContent: "Skip to main content",
  chooseLanguage: "Choose your language",
  chooseLanguageHint: "You can change this any time from the top of the screen.",
  changeLanguage: "Change language",
  currentLanguage: "Language",
  close: "Close",
  settings: "Settings",
  settingsIntro: "Make the app easier to see and read.",
  highContrast: "High contrast",
  highContrastHint: "Stronger colours and thicker outlines.",
  largeText: "Large text",
  largeTextHint: "Makes all words bigger.",
  mainNav: "Main sections",
  tabAsk: "Ask",
  tabUnit: "My unit",
  tabReport: "Report",
  tabRumours: "Rumours",
  tabReviewer: "Reviewer",
  askTitle: "Ask a voting question",
  askIntro: "Get answers about voting, with the source of each answer.",
  unitTitle: "My polling unit",
  unitIntro: "Find your polling unit and see notices for it.",
  reportTitle: "Report what you see",
  reportIntro: "Tell us about queues, delays or problems at a polling unit. Works offline.",
  rumoursTitle: "Check a rumour",
  rumoursIntro: "Send something you heard. A fact-checker will review it.",
  reviewerTitle: "Reviewer dashboard",
  reviewerIntro: "For trained reviewers to check reports and flags.",
  comingSoon: "This screen is coming soon.",
  simulatedData: "Simulated data",
  footerNotice:
    "Prototype for the #AI4Elections Hackathon. Uses simulated data. Not an official INEC service.",
  errorNetwork: "We couldn't reach the server. Check your internet connection and try again.",
  errorRateLimited: "Too many requests. Please wait a minute and try again.",
  errorServer: "Something went wrong on the server. Please try again later.",
  errorAuth: "The reviewer key was not accepted.",
  errorUnavailable: "This feature is switched off right now.",
  errorValidation: "Some details are missing or incorrect.",
  dismiss: "Dismiss",
  offline: "You are offline. Some features may not work.",
  askLabel: "Your question",
  askPlaceholder: "Type your question about voting…",
  askSend: "Send",
  askSending: "Getting answer…",
  askStarters: "Try one of these",
  starter1: "Where can I vote?",
  starter2: "What do I need to vote?",
  starter3: "What is BVAS?",
  starter4: "How do I get a new PVC?",
  starter5: "Where do I see results?",
  askUnitNote: "Answers include notices for your polling unit",
  answerHeading: "Answer",
  source: "Source",
  sourceDate: "Date",
  draftTranslation: "Draft translation, not yet reviewed by a native speaker",
  abstainedHeading: "We can't answer this one",
  openInec: "Open INEC official channels",
  why: "Why?",
  handoffHeading: "This needs a different tool",
  handoffClaim: "Check this rumour",
  handoffObserve: "Report what you see",
  playAudio: "Play audio answer",
  stopAudio: "Stop audio",
  advisoryClimate: "Weather notice",
  advisoryAccess: "Access notice",
  advisoryVerification: "Verification notice",
  advisoryOther: "Notice",
  recentQuestions: "Recent questions",
  askAgain: "Ask again",
  askFailed: "We couldn't get an answer. Please try again.",
} as const;

export type MessageKey = keyof typeof en;
type Dict = Partial<Record<MessageKey, string>>;

export const dictionaries: Record<Lang, Dict> = {
  en,
  pcm: {},
  ha: {},
  yo: {},
  ig: {},
};

export function translate(lang: Lang, key: MessageKey): string {
  return dictionaries[lang][key] ?? en[key];
}

export function isLang(v: unknown): v is Lang {
  return LANGUAGES.some((l) => l.code === v);
}
