# Project rules
- UI text goes through src/lib/i18n.ts (`t(key)`); English is the fallback for missing translations. Why: 5 languages to be filled later.
- All backend calls go through src/lib/api.ts (base URL from VITE_API_BASE_URL); network/HTTP errors are broadcast to ApiErrorBanner. Why: one place for typing and error UX.
- Admin X-API-Key is kept in memory only (setAdminKey), never in storage. Why: API contract requirement.
- Service worker: vite-plugin-pwa generateSW, registered only via src/lib/pwa.ts which refuses dev/preview/iframe hosts. Why: stale caches in previews.
- Language and a11y prefs (high contrast `html.hc`, large text `html.lt`) live in AppSettingsProvider + localStorage.
- Touch targets ≥56px (`tap-target` + unlayered overrides in src/styles.css); type scale, thin borders and 65ch lines are set globally there; colors only via semantic tokens. Why: one visual system without touching each screen.
- Selected polling unit (`selectedUnitId` in AppSettingsProvider) is memory-only; Ask sends it as pu_id. Recent Ask questions are memory-only (module store, max 5).
- Reports: saved to IndexedDB (src/lib/report-queue.ts) before any network call; sync rules are pure in src/lib/sync-logic.ts (tested). Rejected ops are kept, never auto-deleted. Why: never lose data.
- Receipt/delete-code pairs are persisted atomically with sync results; report deletion uses the shared API client and marks the saved receipt deleted only after success. Why: retain deletion credentials and avoid hiding failed deletions.
- Help me guide (src/components/help) uses only fixed i18n wording; speech is matched by pure src/lib/help-match.ts and always needs a tap to confirm. Why: never generate or auto-pick answers.
- "/" is the Help me guide; the marketing home page lives at /home. Why: Help me is the default screen.
- Reviewer sections are tabs (Queue, Reports, Result checks, Shield); Reports lives in src/components/reviewer/ReportsSection.tsx and requires a note for "confirmed". Why: report notes are shown publicly on receipts.
- Bottom nav is Help me, Ask, Report, Rumours, More; /more links My place to vote, Track my report, Reviewer, Settings. Why: max five tabs.

- Keep supplemental UI labels in src/lib/ui-messages.ts and delegate reviewed keys unchanged to src/lib/i18n.ts; this preserves the reviewed source exactly while allowing new features with English fallback.
- Demo uses the shared API and IndexedDB-first reporting; only resolve the claim ID and receipt-matched report created by the current demo run, then reread the spine and receipt instead of faking outcomes.
- Warm public shell pages and brand assets only after guarded published-worker registration; precache local Noto Sans fonts and never cache API or reviewer responses, so offline navigation does not expose stale private data.
- Use Radix tabs/dialogs for keyboard navigation and focus restoration; keep route focus on the primary landmark after navigation.
- Keep the delayed voice notice in useVoiceWait and pass actual voice pending state to HoldToTalkButton; this shares timer cleanup between Ask and Help me without delaying typed requests.
