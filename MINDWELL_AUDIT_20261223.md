# MindWell Audit — 2026-12-23

## Scope & Protected Files
- Branch: `junie/hardening-20261223` (base `5f19a6e`), verified locally (`npm ci`, `tsc --noEmit`, Vitest, `node --test`, `next build`) before merging to `main`.
- Protected files untouched: `LICENSE`, `CITATION.cff`, `public/BingSiteAuth.xml`, `public/googlef18be80e3bd0e58b.html`, `public/.well-known/assetlinks.json`, `MEDICAL_DISCLAIMER.md`, `SAFETY.md`, `PRIVACY.md`, `TERMS.md`, `.github/workflows/*`.

## High — Fixed & Verified
1. **Bangladesh crisis helpline accuracy (`src/data/verified-crisis-hotlines.ts`, `src/data/crisis-resources.json`, `src/lib/crisis-info.ts`, `src/lib/constants.ts`, `src/app/verified-crisis-response/page.tsx`, `src/components/GlobalSearch.tsx`, `README.md`, 8 blog posts, `src/__tests__/crisis-info.test.ts`).** Replaced stale `09678 676 777` / `01779-554391` `"24/7"` labels with Kaan Pete Roi's verified primary helpline **`09612-119911` (Daily 3:00 PM–3:00 AM, no holidays)** (`tel:+8809612119911`) and unified emergency guidance to `999`.
2. **PHQ-9 item-9 safety escalation & disclaimer visibility (`src/lib/assessment-scoring.{ts,mjs,d.mts}`, `src/components/AssessmentModal.tsx`, `src/components/safety/AssessmentDisclaimer.tsx`).** Clamped invalid scores, triggered crisis support on PHQ-9 item-9 endorsement even below Severe total score, rendered disclaimers on both active and results views, linked clickable `tel:` numbers, and translated the Bengali disclaimer text from English into Bengali.
3. **Firestore security rules (`firestore.rules`).** Enforced strict `hasOnly`/`hasAll` schemas, length/type/enum caps (`title <= 200`, `content <= 10000`, `reply <= 5000`, `warningText <= 500`, `triggerWarnings` allowlist), `identityIsUnchanged()` locking both `authorId` and legacy `userId`, and atomic `existsAfter`/`getAfter` checks for `likesCount`/`commentsCount`. **Action required:** `firestore.rules` is not deployed by Vercel — run `firebase deploy --only firestore:rules` only after confirming existing legacy Firestore docs satisfy `hasAll`.
4. **Capacitor & Android hardening (`capacitor.config.ts`, `android/app/src/main/AndroidManifest.xml`).** Removed wildcard `'*.vercel.app'` from `allowNavigation` (now strictly `['mindwell-navy.vercel.app']`), set `android:allowBackup="false"`, and set `android:usesCleartextTraffic="false"`.
5. **API request hardening (`src/lib/api-validation.{ts,mjs,d.mts}`, `src/app/api/contact/route.ts`, `src/app/api/request-session/route.ts`).** Enforced exact key allowlists, actual UTF-8 byte-size checks (<= 64 KB), `x-real-ip` / `x-forwarded-for` + email rate limiting, fixed non-user-controlled email subject, prototype-safe `Object.hasOwn` enum validation, and `MAX_MESSAGE = 500` matching `src/app/request-session/page.tsx:310`.

## Medium — Fixed & Verified
1. **Security headers (`next.config.mjs`, `vercel.json`).** Added `Strict-Transport-Security: max-age=31536000` and aligned CSP for Firebase Auth + GA4 + Google frames (`X-Frame-Options: SAMEORIGIN`, `frame-ancestors 'self'`).
2. **Service Worker (`public/sw.js`).** Bumped `v1` → `v2`, scoped cache deletion to `CACHE_PREFIX = 'mindwell-'`, skipped cross-origin and `/__/auth/` OAuth paths, skipped non-GET caching, and rejected non-200/`opaque`/`opaqueredirect` responses.
3. **Mobile/layout & game fixes (`.agents/AGENTS.md`).** Added `min-w-0`/`break-words`/`flex-wrap` fixes across `DisordersModal`, `GamesModal`, `MeditationModal`, `BlogCard`, and `disorders/*` pages; added touch handlers + scale-aware hit testing to `FocusTracker`; added `ResizeObserver` + responsive height to `ZenGarden3D` (plus `CosmicMemoryPortal` fixes).
4. **README privacy accuracy (`README.md`).** Replaced inaccurate `"firewall-protected"` / `"no tracking"` claims with accurate descriptions of public-read Firestore community posts, auth-gated writes, and GA4 page-view measurement.
5. **Vitest / `node:test` compatibility (`vitest.config.ts`).** Excluded `tests/mindwell-audit.test.mjs` (`node:test`) from Vitest discovery so `npm test` exits `0`.

## Open / Manual Follow-Ups
- Deploy updated `firestore.rules` manually via `firebase deploy --only firestore:rules` after verifying existing legacy Firestore documents against required `hasAll` fields.
- Verify protected privacy/policy documents (`PRIVACY.md`, `TERMS.md`) match the GA4 + public-read disclosures updated in `README.md`.
- Real Android/WebView & mobile viewport checks for `ZenGarden3D`, `FocusTracker`, `CosmicMemoryPortal`, Firebase Google Auth, and `sw.js` offline navigation.

## Verification Evidence
- `tsc --noEmit`: **exit `0`**
- `npm test` (Vitest): run after `vitest.config.ts` exclusion (prior run: **5/5 existing suites, 37/37 passed**; only failure was Vitest picking up `tests/mindwell-audit.test.mjs`).
- `node --test tests/mindwell-audit.test.mjs`: **12/12 passed** (`267.91 ms`)
- `node scripts/validate-translations.mjs`: **passed (`190` keys)**
- `npm run build` (`next build`, Next.js `16.4.6`): **exit `0`**
- `git diff --check`: **exit `0`**
- Secret scan: **0 real hits** (only regex rule in `.github/workflows/pr-agent.yml:74` and placeholder `XXX...` in `android/app/google-services.json.example:23`).
