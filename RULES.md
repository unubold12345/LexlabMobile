# Rules for future sessions (opencode)

## Context discipline

- After each finished task: update `START.md` (current state, commands, gotchas), add a new entry to `VERSION.md`, then compress the closed range with a short summary (decisions, paths, commands only).
- Never compress the active task. Do not paste full file contents into summaries; reference `path:line`.
- A fresh session resumes from `START.md`. `VERSION.md` is the implementation changelog; `AGENTS.md` contains the Expo/React Native platform rules.
- The backend is not in this repo. Server work belongs in `C:\Users\PC\Desktop\Codes\LawTest` and is versioned there.

## Versioning (`VERSION.md`)

- Every completed implementation gets a new version entry in `VERSION.md`. Add the newest entry at the top; never renumber, rewrite or delete old entries.
- Version IDs are `vYYYY.MM.DD.N`, where `N` is the next unused sequence for that date in the file. They are documentation versions, independent of the `package.json` app version.
- Each entry records date, status (`PUSHED <sha>`, `LOCAL`, `UNCOMMITTED`, `MIXED`), implementation scope/files, verification, and the product version after the change (or "no product-version change").
- `VERSION.md` has `## Product maturity` for the current product version and `## Retrospective product-version judgment` for how earlier batches were assessed. Update those judgments when a batch materially changes product completeness.
- Product version bump policy: a big new implementation increases the product version by 0.1 (for example 0.9.0 → 1.0.0); fixes and small additions increase it by 0.01 (1.0.0 → 1.0.1, one patch step). The AI agent doing the work judges the size by user-visible scope and product completeness, not line count, and prefers the smaller bump when unsure. Record the resulting product version in the entry and in `## Product maturity`; the date-based implementation ID never changes because of this.
- Update the `START.md` push-status line in the same task so the two files do not disagree.

## Working rules

- Build mode = do the work; plan mode = discuss only.
- Verify UI/logic changes with `cmd /c "npx tsc --noEmit"`. For behavior or layout changes also run a web export and/or `cmd /c "npx expo export --platform android"`; report the exact commands and results.
- `npx expo lint` is not configured (Expo/ESLint 9 does not lint `src` without a flat config). Do not add lint tooling/config unless the user asks.
- Use `npx expo install` for Expo/RN dependencies so versions match SDK 58. Do not hand-edit generated `ios/` or `android/` directories.
- Never commit or push without explicit user approval. Never stage `node_modules/`, `.expo/`, `dist/`, `dist-test/`, `.env*`, logs or generated native folders.
- Never write source files through PowerShell `Set-Content`/`Get-Content`: Cyrillic/UTF-8 gets corrupted. Use the editing tools and keep UTF-8 without BOM.
- Responsive layout: use `src/lib/responsive.ts` (`useResponsive`) instead of fixed phone widths. Tablet breakpoints are shortest side ≥600, large ≥834 or width ≥1180; gutters 20/28/40. Test phone and tablet layouts for UI changes.
- Dark design system (since `v2026.12.10.3`, tokens in `src/lib/theme.ts`). Every value comes from a published reference, so do not invent colours or effects; change a token only with a new reference.
  - Surfaces: black base `colors.bg`, then three brighter elevated levels `surface` `#1C1C1E`, `surfaceHigh` `#2C2C2E`, `surfaceHighest` `#3A3A3C` (Apple HIG Color, iOS dark systemGray6/5/4; HIG Dark Mode: dimmer base, brighter elevated surfaces). Cards are solid `surface`; inner tiles one level up.
  - Depth comes from lighter surfaces, never from shadows, glows, gradients or background patterns (HIG Dark Mode; Material dark theme).
  - Text: `text` 87% and `muted` 60% white (Material emphasis levels), `dim` = Apple systemGray, `disabled` (38%) only for disabled states. Contrast at least 4.5:1 (HIG Dark Mode), so `dim` text goes on `bg` or `surface`, not on `surfaceHigh`.
  - One accent, `colors.accent` `#6D7CFF` (Apple dark Indigo, the dark counterpart of the web's `--color-accent` `#6366f1`), for the primary action, selection and progress. Labels on accent fills use `colors.onAccent` (black, 5.98:1). States: `emerald`/`rose`/`amber` = Apple dark systemGreen/Red/Yellow.
  - Translucent glass only on the floating tab bar (HIG Materials: Liquid Glass is for controls and navigation, never the content layer; HIG Tab bars: the bar floats above content, single-word labels).
  - Type: no font size below 11 (HIG Typography minimum); no light weights; large bold headings.
  - Home is a bento grid of tiles of different sizes (2026 trend round-ups: dark-first, bento grids, bold type).
  - Use the existing `Screen`, `ui`, `TabBar`, sheets and theme tokens rather than adding a parallel style system.
- Secrets do not belong in this repo. `EXPO_PUBLIC_API_URL` is a non-secret override only; never put API keys or tokens in `app.json` or source.
- Backend boundary: this app consumes LawTest endpoints (`/api/mobile/login`, `/api/questions?full=1`, profile, attempts, mistakes, saved exams, study todos, announcements, payment requests, QPay invoice/check). Those routes, `mobileAuth.ts` and CORS live in LawTest; do not assume production supports a new endpoint or field until it is on LawTest `main`.
- Stay in step with the web: the whole app requires login (like the web's 2026 preparation), every session starts at the exam picker (like the web's `/exams`; editions in `src/lib/catalog.ts` mirror LawTest's catalog), payment is QPay only, prices come from the API, and `src/lib/terms.ts` is a verbatim copy of LawTest `src/components/TermsModal.tsx`. When the web changes one of these, change the app in the same way.
- Ask the user when a product decision or destructive change is ambiguous; do not guess.
