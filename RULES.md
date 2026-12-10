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
- Midnight design system (since `v2026.12.11.3`, branch `design/dark-2026`; `main` keeps the `v2026.12.11.2` M3 design). Every value comes from a published reference; do not invent colours, sizes or effects, and change a token only with a new reference.
  - Colour (Apple HIG Color, iOS dark/light system colours): accent = systemIndigo (dark `#6D7CFF` for icons, outlines and selection; increased-contrast `#A7AAFF` = `lilac` for small accent text). Filled buttons and the saturated tile use the light-mode indigo `#6155F5` (`indigoDeep`, `grad*`) because white on `#6D7CFF` is only 3.5:1, on `#6155F5` 5.1:1. Status: green `#30D158`, red `#FF4245`, yellow `#FFD600`, orange `#FF9230`. Apply colour sparingly: one accent, grey everywhere else.
  - Surfaces, dark: the page is pure black (iOS dark system background); every large surface is dark grey (2026 trend round-up on designstudiouiux.com): cards systemGray6 `#1C1C1E`, raised controls/inputs/chips systemGray5 `#2C2C2E`. Containment comes from fills, not outlines (`border` = systemGray5, `borderSoft` = systemGray6). Text white, secondary `rgba(235,235,245,0.6)` (iOS secondary label), tertiary systemGray `#8E8E93`. The HIG Color page does not print the background/label values; they are iOS's system values.
  - Surfaces, light: page systemGray6 `#F2F2F7`, cards white, raised `#E5E5EA`, outlines `#D1D1D6`, text black / `#3C3C43` / `#636366`, accent `#6155F5`. Light semantic colours keep the darker `#059669`/`#E11D48`/`#A16207` because Apple green on white is 2.2:1.
  - Type: the HIG iOS default type scale (`typeScale` in `src/lib/theme.tsx`): Large Title 34/41, Title1 28/34, Title2 22/28, Title3 20/25, Headline/Body 17/22, Callout 16/21, Subhead 15/20, Footnote 13/18, Caption1 12/16, Caption2 11/13. Nothing below 11pt; tab screens open with a Large Title; use bold/semibold, not light weights. Spread `...typeScale.x` instead of raw `fontSize`.
  - Layout and shape: bento grids (Google's expressive-design research on design.google: colour, shape, size and containment let people find key elements up to 4x faster; up to 87% preference among 18–24-year-olds; removing labels hurt usability, so keep labels). One saturated indigo tile per screen, the rest grey cards of different sizes by importance. Radii `xs 12 / sm 16 / md 20 / lg 28 / xl 34 / pill`; buttons and chips are pills, icon containers are circles. No glows, shadows or gradients; `sceneEffects` is false in both themes.
  - Selection: an active chip is a solid `text`-coloured pill with `bg`-coloured text; a selected card gets a violet outline plus a 15% violet tint; quiz answer states also show a check/cross so they never rely on colour alone.
  - Glass (blur) only on the floating tab bar (HIG Tab bars: the bar floats above content, five or fewer tabs, single-word labels, filled icons; HIG Materials: Liquid Glass is for controls and navigation, never the content layer).
  - Contrast at least 4.5:1, aiming for 7:1 for small text (HIG Dark Mode). On `#1C1C1E`: white 17.0, secondary 5.9, systemGray 5.2, `#A7AAFF` 8.0, green 8.4, red 5.0; white on `#6155F5` 5.1. Light: `#6155F5` on white 5.1.
- Preserve the indigo design system in `src/lib/theme.tsx` (dark = Midnight above, light = the Apple light greys with indigo) and semantic green/rose/danger colors. Use existing `Screen`, `ui`, `TabBar`, sheets and theme tokens rather than adding a parallel style system: `useColors()` + `useThemedStyles(makeStyles)` per component, `colors.veil(α)` for neutral washes, `colors.onBrand(α)` for content on indigo gradients, and the `grad*` tokens for gradients. Never hard-code a colour in a screen or component stylesheet; both themes must stay legible.
- Secrets do not belong in this repo. `EXPO_PUBLIC_API_URL` is a non-secret override only; never put API keys or tokens in `app.json` or source.
- Backend boundary: this app consumes LawTest endpoints (`/api/mobile/login`, `/api/questions?full=1`, profile, attempts, mistakes, saved exams, study todos, announcements, payment requests, QPay invoice/check). Those routes, `mobileAuth.ts` and CORS live in LawTest; do not assume production supports a new endpoint or field until it is on LawTest `main`.
- Stay in step with the web: the whole app requires login, every session starts at the exam picker (like the web's `/exams`; editions in `src/lib/catalog.ts` mirror LawTest's catalog), payment is QPay only, prices come from the API, and `src/lib/terms.ts` is a verbatim copy of LawTest `src/components/TermsModal.tsx`. When the web changes one of these, change the app in the same way.
- Ask the user when a product decision or destructive change is ambiguous; do not guess.
