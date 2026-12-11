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
- Opal design system (since `v2026.12.11.4`, branch `design/opal`; `design/dark-2026` keeps Midnight, `main` keeps the `v2026.12.11.2` M3 design). The design is a copy of one real app the user picked, Opal (App Store id1497465230, opalapp.com); it is not invented. Change a token or a layout only by looking at Opal's real screens again, or at another real top app the user picks. Never design from trend articles or design-system docs, and never make Home look like the website dashboard.
  - Colour, dark (sampled from Opal's App Store screenshots and read from opalapp.com's CSS): page `#07080A` with a slate light from the top (`sceneTop #161D23`, drawn by `Aurora`), frosted cards `#111315` with a hairline edge `#23272B`, raised `#1B1E22`. Text white, secondary `#C4C8CC` (about white 78%), tertiary `#8A8F94` (about white 54%). One accent: ice blue `#ABEEFB` (`accent`; `lilac`/`violet`/`indigo` point to it) for key numbers, progress, selection and active icons; the ring sweep is `#86C5D4` to `#A0F9FF` (`gradAccent`). Streak gold `#F3CD7E`. Fills under white labels use the ice-tinted dark glass `#1F4450` (`indigoDeep`, `grad*`). Status: green `#7CE2A8`, red `#FF8088`. The main button is a white pill with dark text (`cta`/`onCta`), or the frosted "glass" pill with the ice sheen (`glassSheen`) for the one main action on a hero screen.
  - Colour, light: page `#F3F5F7`, cards white, text `#0A0C0E` / `#3D4349` / `#5F666D`, accent `#0B6F86` (the ice accent darkened to 5.8:1 on white), main button ink `#0A0C0E`. No scene light in light mode.
  - Type: Inter (`@expo-google-fonts/inter`, Regular 400 / Medium 500 / SemiBold 600 / Bold 700), the closest open match to Opal's system font (SF Pro) with Mongolian Cyrillic. Phone-sized scale (`typeScale`): Large Title 26/32, Title1 22/28, Title2 18/24, Title3 16/22, Headline/Body 15/20-21, Callout 14/20, Subhead 13/18, Footnote 12/16, Caption1 11/14, Caption2 10/13. One large number per screen (36/42, Medium). Small uppercase labels with 0.8 tracking (`Label`). No extra-bold weights. Spread `...typeScale.x` instead of raw `fontSize`.
  - Layout: no grids of boxes. A screen is one hero (a ring or a number), one main action (pill), then plain rows inside one frosted card with hairlines between them (`ListCard` + `ListRow`). Headings above a card are small grey text, optionally with a chevron. Keep words to a minimum: no taglines, eyebrows, helper paragraphs or step lists; a row gets a title and at most one short subtitle. Login is the wordmark, two fields, one button, two links.
  - Home (`src/app/(tabs)/index.tsx`) follows Opal's home and timer screens: wordmark, streak and avatar on top; the coverage ring with one number; a question-count stepper, the glass «Эхлэх» pill and a «Хугацаатай» chip; then the subjects card and the review card.
  - Shape: pills for buttons, chips and fields; circles for avatars and round controls; cards `radii.lg` 24. Radii `xs 10 / sm 14 / md 18 / lg 24 / xl 30 / pill`.
  - Icons: filled Ionicons glyphs through `@react-native-vector-icons/ionicons` (Expo's recommended replacement for `@expo/vector-icons`), mapped from the app's own names in `src/components/Icon.tsx`. No hand-drawn SVG icons and no drawn logo: the brand is the text wordmark (`Wordmark` in `ui.tsx`). Default icon size 20; row icons 16; tab icons 19.
  - Glass (blur) only on the floating tab bar capsule. The active tab is ice-coloured; there is no active pill behind it.
  - Do not copy Opal's name, logo, gem artwork or photos.
- Preserve the Opal design system in `src/lib/theme.tsx` and its semantic green/rose colours. Use existing `Screen`, `ui` (`PillButton`, `ListCard`, `ListRow`, `Label`, `Wordmark`, `Chip`, `GlassCard`), `TabBar`, sheets and theme tokens rather than adding a parallel style system: `useColors()` + `useThemedStyles(makeStyles)` per component, `colors.veil(α)` for neutral washes, `colors.onBrand(α)` for content on filled accents, and the `grad*` tokens for gradients. Never hard-code a colour in a screen or component stylesheet; both themes must stay legible.
- Secrets do not belong in this repo. `EXPO_PUBLIC_API_URL` is a non-secret override only; never put API keys or tokens in `app.json` or source.
- Backend boundary: this app consumes LawTest endpoints (`/api/mobile/login`, `/api/questions?full=1`, profile, attempts, mistakes, saved exams, study todos, announcements, payment requests, QPay invoice/check). Those routes, `mobileAuth.ts` and CORS live in LawTest; do not assume production supports a new endpoint or field until it is on LawTest `main`.
- Stay in step with the web: the whole app requires login, every session starts at the exam picker (like the web's `/exams`; editions in `src/lib/catalog.ts` mirror LawTest's catalog), payment is QPay only, prices come from the API, and `src/lib/terms.ts` is a verbatim copy of LawTest `src/components/TermsModal.tsx`. When the web changes one of these, change the app in the same way.
- Ask the user when a product decision or destructive change is ambiguous; do not guess.
