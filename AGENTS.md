# Project rules
- UI text goes through src/lib/i18n.ts (`t(key)`); English is the fallback for missing translations. Why: 5 languages to be filled later.
- All backend calls go through src/lib/api.ts (base URL from VITE_API_BASE_URL); network/HTTP errors are broadcast to ApiErrorBanner. Why: one place for typing and error UX.
- Admin X-API-Key is kept in memory only (setAdminKey), never in storage. Why: API contract requirement.
- Service worker: vite-plugin-pwa generateSW, registered only via src/lib/pwa.ts which refuses dev/preview/iframe hosts. Why: stale caches in previews.
- Language and a11y prefs (high contrast `html.hc`, large text `html.lt`) live in AppSettingsProvider + localStorage.
- Touch targets ≥48px (`tap-target` utility); colors only via semantic tokens in src/styles.css.
- Selected polling unit (`selectedUnitId` in AppSettingsProvider) is memory-only; Ask sends it as pu_id. Recent Ask questions are memory-only (module store, max 5).
- Reports: saved to IndexedDB (src/lib/report-queue.ts) before any network call; sync rules are pure in src/lib/sync-logic.ts (tested). Rejected ops are kept, never auto-deleted. Why: never lose data.
- Receipt/delete-code pairs are persisted atomically with sync results; report deletion uses the shared API client and marks the saved receipt deleted only after success. Why: retain deletion credentials and avoid hiding failed deletions.
