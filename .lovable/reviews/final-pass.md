# Final accessibility and Demo review

## Accessibility findings

**Critical: 1 shared issue fixed**
- `src/components/shell/AppShell.tsx`: the logo Home link had no screen-reader name on phone screens. Added a translated name.

**Warnings fixed**
- `src/components/home/HomeScreen.tsx`: amber heading text on green failed large-text contrast. The heading now uses the primary foreground token.
- `src/components/reviewer/ReviewerScreen.tsx`: custom tabs lacked proper arrow-key focus order. Replaced with Radix tabs; ArrowRight and Home now move focus and selection together.
- `src/components/shell/AppShell.tsx`, `src/routes/settings.tsx`, `src/styles.css`: small logo/switch/checkbox-label targets and enlarged-header overlap. Targets now meet the 56px rule (checkboxes retain small visuals but their labels are tappable); header controls wrap without overlap.
- `src/components/shell/LanguagePicker.tsx`, `src/components/report/ReceiptRow.tsx`: modal escape/focus restoration and deletion confirmation now use Radix primitives. The language dialog can close with Escape, including first launch, retaining the default language.

**Information improvements**
- Added named loading skeletons, empty search feedback, local retry actions, saved-device-data loading/error states, and unique microphone hint IDs.
- API requests have bounded waits (15 seconds by default; receipts remain 10 seconds).
- Added the contract's reviewer message and spoken-reading control on receipts without modifying the reviewed translation file.
- New labels have English fallback in a separate supplemental dictionary. The supplied `src/lib/i18n.ts` is unchanged.

## Verification

- All 10 existing content screens passed automated axe WCAG A/AA checks with styles loaded at 360px.
- 36 layouts checked: English, Hausa, Yoruba; 360px and 640px effective desktop-zoom width; Help me, Ask, Report, Track, Demo and Settings. No reported overflow or undersized primary controls after fixes.
- Easy mode, large text and high contrast checked separately on a 360px screen. Header overlap found during screenshots was fixed.
- Live Ask answer loaded its source. Live Demo claim submission updated the unit's verification notice; live report sync returned a receipt.
- Real offline report saved in IndexedDB, stayed visible in Waiting to send, then disappeared from the queue on reconnect and read back through a real Received receipt.
- Haptics observed: success 60ms, receipt [60,80,60], error 300ms; disabling vibration suppresses it. Physical vibration hardware was not tested.
- Reviewer keyboard tabs tested without making review decisions. Language dialog Escape worked. Automated screen-reader naming checks passed; a human screen-reader session was not performed.
- Current published Report page reopened after an offline reload with its worker installed. Preview has zero app-shell service-worker registrations.
- New all-page warming and bundled-font caching must still be checked after publishing this revision; no build was run manually and the new generated worker artifact is not available in this sandbox.

## Demo behavior

Footer-only `/demo` uses the shared live API and the existing IndexedDB-first report queue. It chooses SIM-00001, sends an editable rumour, rereads advisories, sends a report, reads the shared mixed-module queue, and provides two distinct reviewer decisions: resolve the demo claim, then handle the exact receipt-matched demo report with a public note. Changes are reread from the API; the page never invents a cleared advisory or handled receipt. Other open rumours may keep a verification notice present.

## External blocker: reviewer protection

The live API returned HTTP 200 and the queue when a deliberately invalid reviewer key was supplied. This contradicts the contract's required 401 rejection. No review decisions were made using that invalid key. Reviewer authorization must be corrected in the existing API service; hiding a link or checking a key only in this frontend cannot secure it. Authorized claim resolution, advisory disappearance and handled-receipt readback remain unverified until that protection is corrected and the owner enters their valid key.
