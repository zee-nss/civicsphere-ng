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
  aboutTitle: "About this app",
  aboutWhatTitle: "What this is",
  aboutWhatText: "A prototype for the #AI4Elections Hackathon. It uses simulated data. It is not an INEC service and is not approved for use in a real election.",
  aboutAnswersTitle: "How answers work",
  aboutAnswersText: "Answers come only from approved texts written from INEC sources and checked by our reviewers. We do not use AI to write answers. If we have no approved answer, we say so and point you to INEC.",
  aboutPeopleTitle: "People decide",
  aboutPeopleText: "Fact-checkers review rumours. Reviewers review reports and result checks. The app never gives a verdict and never sends reports to the police or security agencies.",
  aboutPrivacyTitle: "Your privacy",
  aboutPrivacyText: "We do not ask for your name, phone number or voter ID. Reports are anonymous; your receipt and delete code are saved only on this device. You can delete your report at any time.",
  aboutVoiceTitle: "Voice",
  aboutVoiceText: "Your recording is turned into text by YarnGPT, an outside service, or by our own server if YarnGPT is unavailable. We do not keep your recording. If you prefer, type instead.",
  aboutLanguagesTitle: "Languages",
  aboutLanguagesText: "Every screen and answer is available in English, Pidgin, Hausa, Yoruba and Igbo, checked by native speakers.",
  aboutNonpartisanTitle: "Nonpartisan",
  aboutNonpartisanText: "We do not support any party or candidate, and we never tell you who to vote for.",
  aboutLimitsTitle: "Limits",
  aboutLimitsText: "It covers common voting questions only. Answers are based on the 2023 INEC procedures; always confirm with INEC for the next election.",
  aboutBuiltTitle: "How we built it",
  aboutBuiltText: "Built by team Nexus SafeSphere with help from AI tools (Claude for code and documents, Lovable for this app), checked by our team and tests.",
  aboutContactTitle: "Contact",
  aboutContactLink: "Report a problem with this app",
  moreAboutDesc: "How answers, privacy and voice work",
  voiceConsentTitle: "Before you use voice",
  voiceConsentText: "Your voice will be turned into text by YarnGPT, an outside service, or by our own server. We do not keep your recording.",
  voiceConsentAccept: "OK, use voice",
  voiceConsentType: "Type instead",
  voiceSetting: "Voice",
  voiceSettingHint: "Allow Hold to talk on Ask and Help me.",
  accessibilityBarrierHint: "Describe the barrier at the venue, for example no ramp or steps only.",
  viewPhotos: "View photos",
  photosReviewerWarning: "Photos may show people. Do not download or share them.",
} as const;

// Photo evidence keys, reviewed in all five languages; copied exactly from photo_ui_translations.json.
const photoMessages = {
  "en": {
    "photoAdd": "Add a photo (optional)",
    "photoHint": "Do not photograph faces, ballot papers or anyone's voter card. We remove the location and camera details. Only reviewers can see the photo.",
    "photoLimit": "Up to 3 photos.",
    "photoRemove": "Remove photo",
    "photoAdded": "Photo added",
    "photoFailed": "We could not add that photo. Try another one.",
    "photoTooLarge": "That photo is too large. Try a smaller one.",
    "photoWaiting": "The photo will be sent when you are back online.",
    "photoAlt": "Photo you added",
    "photoDemoNote": "Prototype: please use test photos only."
  },
  "pcm": {
    "photoAdd": "Add picture (if you want)",
    "photoHint": "No snap people face, ballot paper or anybody voter card. We go comot the location and camera details. Na only reviewers fit see the picture.",
    "photoLimit": "You fit add up to 3 pictures.",
    "photoRemove": "Remove picture",
    "photoAdded": "Picture don enter",
    "photoFailed": "We no fit add that picture. Try another one.",
    "photoTooLarge": "That picture too big. Try smaller one.",
    "photoWaiting": "We go send the picture when network come back.",
    "photoAlt": "Picture wey you add",
    "photoDemoNote": "Na prototype: abeg use only test pictures."
  },
  "ha": {
    "photoAdd": "Ƙara hoto (ba dole ba)",
    "photoHint": "Kada ka ɗauki hoton fuskokin mutane, takardun zaɓe ko katin zaɓen kowa. Muna cire bayanan wuri da na kyamara. Masu bita kaɗai ne za su iya ganin hoton.",
    "photoLimit": "Har zuwa hotuna 3.",
    "photoRemove": "Cire hoto",
    "photoAdded": "An ƙara hoto",
    "photoFailed": "Ba mu iya ƙara wannan hoton ba. Gwada wani.",
    "photoTooLarge": "Hoton ya yi girma da yawa. Gwada ƙarami.",
    "photoWaiting": "Za a aika hoton idan intanet ya dawo.",
    "photoAlt": "Hoton da ka ƙara",
    "photoDemoNote": "Samfuri ne: don Allah yi amfani da hotunan gwaji kawai."
  },
  "yo": {
    "photoAdd": "Fi fọ́tò kún un (kò pọn dandan)",
    "photoHint": "Má ṣe ya fọ́tò ojú ènìyàn, bébà ìdìbò tàbí káàdì ìdìbò ẹnikẹ́ni. A máa ń yọ ìwífún ibi tí o wà àti ti kámẹ́rà kúrò. Àwọn olùyẹ̀wò nìkan ló lè rí fọ́tò náà.",
    "photoLimit": "Tó fọ́tò 3.",
    "photoRemove": "Yọ fọ́tò kúrò",
    "photoAdded": "A ti fi fọ́tò kún un",
    "photoFailed": "A kò lè fi fọ́tò yẹn kún un. Gbìyànjú òmíràn.",
    "photoTooLarge": "Fọ́tò yẹn ti tóbi jù. Gbìyànjú èyí tó kéré.",
    "photoWaiting": "A ó fi fọ́tò náà ránṣẹ́ nígbà tí ẹ̀rọ ayélujára bá padà.",
    "photoAlt": "Fọ́tò tí o fi kún un",
    "photoDemoNote": "Àpẹẹrẹ ni: jọ̀wọ́ lo fọ́tò àyẹ̀wò nìkan."
  },
  "ig": {
    "photoAdd": "Tinye foto (ọ bụghị iwu)",
    "photoHint": "Esela foto ihu mmadụ, akwụkwọ ntụ vootu ma ọ bụ kaadị ntuli aka onye ọ bụla. Anyị na-ewepụ ozi ebe ị nọ na nke igwefoto. Naanị ndị nyocha nwere ike ịhụ foto ahụ.",
    "photoLimit": "Ruo foto 3.",
    "photoRemove": "Wepụ foto",
    "photoAdded": "Etinyela foto",
    "photoFailed": "Anyị enweghị ike itinye foto ahụ. Nwaa nke ọzọ.",
    "photoTooLarge": "Foto ahụ buru oke ibu. Nwaa nke dị obere.",
    "photoWaiting": "A ga-eziga foto ahụ mgbe ịntanetị laghachiri.",
    "photoAlt": "Foto i tinyere",
    "photoDemoNote": "Ọ bụ ihe nlereanya: biko jiri naanị foto nnwale."
  }
} as const;


export type PhotoMessageKey = keyof typeof photoMessages.en;
export type UiMessageKey = MessageKey | keyof typeof additionalEn | PhotoMessageKey;
export function translateUi(lang: Lang, key: UiMessageKey, easyMode = false): string {
  if (Object.prototype.hasOwnProperty.call(photoMessages.en, key)) {
    const k = key as PhotoMessageKey;
    return (photoMessages as Record<string, Record<PhotoMessageKey, string>>)[lang]?.[k] ?? photoMessages.en[k];
  }
  if (Object.prototype.hasOwnProperty.call(additionalEn, key)) return additionalEn[key as keyof typeof additionalEn];
  return translate(lang, key as MessageKey, easyMode);
}