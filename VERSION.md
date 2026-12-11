# Lexlab Mobile — implementation versions

Repo: `C:\Users\PC\Desktop\Codes\LexlabMobile` · package version: `1.0.0` (`package.json`)

Append-only implementation changelog for the Expo client. Version IDs are date-based implementation versions, independent of the app version. Newest entries are at the top.

Status labels: `PUSHED <sha>`, `LOCAL`, `UNCOMMITTED`, `MIXED`. Every completed implementation gets a new entry here and a current-state update in `START.md`. The client consumes the LawTest API in `C:\Users\PC\Desktop\Codes\LawTest`; server changes are tracked in LawTest, not in this repo.

## Product maturity

- **Product version: 0.9.9 — release candidate, branch `design/opal`** (assessed 2026-12-11; `design/dark-2026` is 0.9.5, `main` is 0.9.4). The `design/opal` branch rebuilds the look as a copy of the Opal app chosen by the user (see `v2026.12.11.4`). Core mobile flows are feature-complete and the app is account-only, in step with the web 1.4.5 (QPay checkout with the API price, Terms, maintenance notice, exam picker at the start of every session). This branch is a full visual redesign ("Midnight"): bento layouts, the iOS type scale and Apple system colours on a black page with dark grey cards, all from published references; the light theme and the Гэрэл/Харанхуй switch stay. Still not 1.0 until the production payment flow is verified and real-device/store release QA passes. The Expo app version `1.0.0` is configuration metadata, not a product-release claim.

## Retrospective product-version judgment

The date-based IDs below remain the implementation record. This table is a retrospective judgment of how complete the mobile app was after each batch; it is not a claim that these were tagged releases. The current product version is **0.9.9** on `design/opal` (0.9.5 on `design/dark-2026`, 0.9.4 on `main`).

| Implementation | Effective product version | Judgment |
| --- | --- | --- |
| v2026.10.22.1 | 0.1.0 | Visual foundation: graphite/silver theme and shared components. |
| v2026.10.22.2 | 0.2.0 | Subjects navigation shell and card grid. |
| v2026.10.22.3 | 0.2.1 | Study-mode tabs; superseded by the full-height card layout. |
| v2026.10.22.4 | 0.3.0 | Functional alpha: Expo app, bearer auth and live question bank. |
| v2026.10.23.1 | 0.4.0 | Complete practice hub and quiz runner. |
| v2026.10.23.2 | 0.5.0 | Notifications, UI cleanup and bank recovery. |
| v2026.10.23.3 | 0.6.0 | Upgrade and payment-request flow. |
| v2026.10.23.4 | 0.7.0 | Tablet and large-tablet layout coverage. |
| v2026.10.23.5 | 0.8.0 | Full-range question-count control. |
| v2026.10.23.6 | 0.8.1 | Shared question-grid navigation. |
| v2026.10.23.7 | 0.8.2 | Drill category UX correction. |
| v2026.10.23.8 | 0.8.3 | Picker minimization across study setup. |
| v2026.10.23.9 | 0.9.0 | Versioning and release-candidate documentation. |
| v2026.10.30.3 | 0.9.1 | Account-only release hardening: guarded routes, guest removal, flush tab bar, cleaner login. |
| v2026.11.05.1 | 0.9.2 | Light/dark theme system; dark theme re-hued from graphite to dark indigo; theme switch in settings. |
| v2026.12.11.1 | 0.9.3 | Web 1.4.5 sync (QPay, Terms, maintenance, lexlab.site) and exam picker, ported onto the local design. |
| v2026.12.11.2 | 0.9.4 | Darker, minimal dark theme from references (M3 scheme from #6366F1, HIG dark mode). |
| v2026.12.11.3 | 0.9.5 | Full "Midnight" redesign on branch `design/dark-2026`: bento layouts, HIG type scale, Apple system colours. |
| v2026.12.11.4 | 0.9.6 | "Opal" redesign on branch `design/opal`: a copy of the Opal app the user picked; lists instead of box grids, new Home, Inter, filled icons. |
| v2026.12.11.5 | 0.9.7 | Opal light mode: sky-to-white page, white frosted controls, deep sky-blue accent. |
| v2026.12.11.6 | 0.9.8 | Outline icons, original logo with a heavier name, light theme rebuilt as the inverse of dark. |
| v2026.12.11.7 | 0.9.9 | Neutral list icons, no tab titles or sync info, quiz grid pill, bigger skip button, number-order lists. |

## Versions (newest first)

### v2026.12.11.7 — Cleanup from user screenshots — LOCAL (branch `design/opal`)

**Date:** 2026-12-11 · **Product version after:** 0.9.9 (this branch only)

- Why: the user sent six screenshots and four numbered problems.
- List icons: `ListRow` lost its `iconTint` prop; every row icon is `colors.muted` (Home "Давтах", Profile, Subjects, Practice).
- Removed: the "Сэдэв" and "Дасгал" tab titles (a spacer of the same height stays), the sync chip on Practice and on the drill screen, the "Синхрон хийх" row and the disclaimer footer on Profile, the server-update note on the drill screen, and the exam-mode hint under the answers in the quiz. `ScreenTitle` was deleted from `ui.tsx` (no users left). Progress still syncs by itself on sign-in (`src/lib/progress.tsx`), and Home still shows a retry line when the question bank fails to load.
- Quiz (`src/app/quiz.tsx`): the question counter is now a bordered pill with a grid icon and a down arrow that opens the question grid; the old unlabelled round button is gone. "Алгасах" in practice mode is a 48 px pill instead of a text link. The "Асуулт N" tag is centred on the same line as the category name (the tag's own `alignSelf` had pinned it to the top of the row).
- Order: `compareNumbered` in `src/lib/bank.tsx` sorts main and sub categories by their leading numbers part by part, so 1.2 comes before 1.10.
- Icons: `grid` maps to the grid glyph; new `chevronDown`.
- Verified: `npx tsc --noEmit` clean. Expo web dev server at 390x844, dark: Home, Subjects, Practice, Profile, drill list order (1.1 to 1.46 read from the page), practice quiz with the grid opened from the pill. Not checked: exam-mode quiz after the hint removal, light mode for these changes, a native build.

### v2026.12.11.6 — Outline icons, original logo, light theme again — LOCAL (branch `design/opal`)

**Date:** 2026-12-11 · **Product version after:** 0.9.8 (this branch only)

- Why: the user asked for "cool transparent minimalistic icons", said the light theme was not as good as the dark one, and asked for the original Lexlab logo and a heavier Lexlab name.
- Icons: `src/components/Icon.tsx` now maps every name to an outline Ionicons glyph instead of a filled one. No call sites changed.
- Logo: `src/components/LogoMark.tsx` is back as the original mark (same drawing and gradient as `assets/icon.png`). `Wordmark` in `ui.tsx` shows the mark beside the name, or above it with `stacked` (login, launch screen). New palette tokens `brandMark` and `brandMarkFill`.
- Name: new `fonts.brand` = Inter 800 (`Inter_800ExtraBold`, loaded in `src/app/_layout.tsx`), used only by `Wordmark`.
- Light theme (`src/lib/theme.tsx`, light only): replaces the sky-blue scheme of `v2026.12.11.5`. Pearl page with a soft cool light at the top, white cards, ink solid buttons, and the dark theme's ice hue deepened to `#0B6B84` as the one accent. `indigoDeep` and `gradAction` are ink in light, so filled buttons and the main exam card match the main button instead of being blue. The "glass" pill no longer falls back to the solid pill in light: it is a white pill with the ice light. New token `sceneBottom`; `Aurora` now draws top, page, bottom.
- Dark theme: palette values unchanged; it gets the outline icons and the logo.
- Verified: `npx tsc --noEmit` clean. Expo web dev server at 390x844: light login, exam picker, Home, Subjects, Practice, Profile, exam setup, quiz with a selected answer; dark Home and Subjects. Not checked: result, drill, custom, browse, plan, saved, mistakes, upgrade, tablet widths, a native build.

### v2026.12.11.5 — Opal light mode colours — LOCAL (branch `design/opal`)

**Date:** 2026-12-11 · **Product version after:** 0.9.7 (this branch only)

- Why: the user approved the Opal dark mode and asked for the light mode colours to be polished. Before this, light was a flat grey page with a teal accent and grey controls.
- Reference: the light panels of Opal's App Store screenshots (sky `#BBEAFC` to `#9CC3EA`, type `#0A1116`), sampled in a canvas.
- Tokens (`src/lib/theme.tsx`, light only): page `#EEF5FA` with a `#CFEBFA` sky light from the top (`sceneEffects` on), white cards with a cool hairline, text `#0A1116` / `#3A4650` / `#5A6772`, accent `#1668A8`, ring `#6DB6E8` to `#1668A8`, darker green/red/amber for 4.5:1 on white. New tokens in both themes: `glass`, `glassEdge`, `track`.
- Frosted controls (login fields, chips, quiet pill, Home stepper and chip, avatars, tab bar edge) and ring/bar tracks now use the new tokens instead of `veil()`, so they are milky white in light. In dark the same tokens are within 0.03 alpha of the old values.
- Verified: `npx tsc --noEmit` clean. Expo web dev server at 390x844 in light: login, exam picker, Home, Practice, Profile, exam setup, quiz (idle and selected answer). Dark Home rechecked and unchanged. Not checked in light: result, drill, custom, browse, plan, saved, mistakes, upgrade, tablet widths.

### v2026.12.11.4 — "Opal" redesign on branch `design/opal` — LOCAL (branch `design/opal`, cut from `design/dark-2026`; `main` unchanged)

**Date:** 2026-12-11 · **Product version after:** 0.9.6 (this branch only)

- Why: the user rejected Midnight and the five follow-up designs (`design/editorial`, `design/glass`, `design/expressive`, `design/path`, `design/brutal`) as guessed, web-like and beginner-level, and asked for a clone of a real top app. From a board of seven real study and focus apps they picked Opal, and asked for: a simple exam picker, few words, no grids of square boxes, no useless text on login, no hand-drawn SVG icons, a completely new Home that is not a wall of statistics, colours and fonts first, and smaller phone-sized type.
- Reference: Opal's six App Store screenshots (id1497465230) and opalapp.com. Colours were sampled from the screenshots in a canvas and read from the site's CSS; see `RULES.md` "Opal design system".
- Tokens (`src/lib/theme.tsx`): near-black page with a slate light from the top, frosted `#111315` cards with hairline edges, white text at three strengths, one ice accent `#ABEEFB`, new `accent`/`onAccent`/`cta`/`onCta`/`glassSheen`. Font Manrope → Inter (`@expo-google-fonts/inter`). Smaller `typeScale` (body 15, title 22) and `radii`. 40 hard-coded sizes on other screens reduced to match.
- Icons: all hand-drawn SVG icons replaced by filled Ionicons (`@react-native-vector-icons/ionicons`, config plugin added to `app.json`); the drawn logo (`LogoMark.tsx`) is deleted and the brand is a text wordmark.
- Shared UI (`ui.tsx`): `PillButton` (solid, glass, quiet), `ListCard` + `ListRow`, `Label`, `Wordmark`; cards get a hairline edge; chips and section headings made smaller. Tab bar is a smaller frosted capsule with an ice active icon.
- Screens: Login is the wordmark, two pill fields, one white button, two links and a terms link. The exam picker is one title and one row per exam. Home is new: coverage ring with one number, question-count stepper, glass «Эхлэх» pill, «Хугацаатай» chip, then subject rows and review rows. Subjects, Practice and Profile are lists instead of tile grids (Profile: avatar, three numbers, rows). The launch screen is the wordmark and a thin line. Quiz, result and the setup screens keep their layouts and take the new colours, font, sizes and icons.
- Removed text: login tagline and field labels, exam picker hero copy, "how it works" steps and "coming soon" card, Home greeting and bank summary, static Language and Privacy rows in Profile, the Profile footer brand line.
- Verified: `npx tsc --noEmit` clean; `npx expo export --platform web` succeeds. Expo web dev server at 390x844 in dark: login, exam picker, Home, Subjects, Practice, Profile, quiz. The preview ran without the API, so it used the bundled question bank and a seeded test session; a real sign-in was not tested. Light mode, tablet widths and the remaining secondary screens (result, exam setup, drill, custom, browse, plan, saved, mistakes, upgrade) were not checked by eye in this pass.

### v2026.12.11.3 — "Midnight" full redesign on branch `design/dark-2026` — LOCAL (branch `design/dark-2026`; `main` unchanged)

**Date:** 2026-12-11 · **Product version after:** 0.9.5 (this branch only)

- Why: the `v2026.12.11.2` palette change was too subtle to notice. The user asked for a complete redesign on a new branch, keeping the current design on `main`, under the same brief: darker, references only, 2026 Gen Z mobile design, minimal with good features. No features were added or removed; every screen keeps its actions and data.
- Tokens (`src/lib/theme.tsx`): dark page `#000000`, cards `#1C1C1E`, raised `#2C2C2E`, iOS label colours, systemIndigo accents (`#6D7CFF`, `#A7AAFF`), filled indigo `#6155F5`, Apple status colours; light = Apple light greys + `#6155F5`. New `radii` (12/16/20/28/34/pill) and `typeScale` (the HIG iOS sizes). `sceneEffects` off in both themes. 258 `fontSize` values across 26 files were remapped onto the HIG steps (nothing below 11pt). Splash/root background `#000000` (`app.json`).
- Shared UI: cards are filled with no outline or sheen; chips are pills with a solid white (dark) / black (light) active state; floating glass capsule tab bar (`TabBar.tsx`), the only blurred surface.
- Screens: Home is a bento grid (indigo focus tile with coverage ring and «Эхлэх», tall streak tile, XP and accuracy tiles, quick 10-question exam, 7-day chart with today highlighted, mistakes and saved tiles, subjects carousel, latest results). Subjects and Practice are bento grids with Large Titles. Profile gets a Large Title, iOS-style switch and setting rows, pill buttons. Quiz answers are filled cards whose selected/correct/wrong states use a solid badge, outline and tint plus the check/cross icon; round icon buttons, pill bottom bar, larger explanation text. Result, exam setup, the quiz setup sheet, custom and browse use the same selection and pill styles. Remaining hard-coded rgba/hex colours in screens were replaced with tokens.
- References and rules: `RULES.md` "Midnight design system" (Apple HIG Color, Dark Mode, Typography, Materials and Tab bars; Google expressive-design research; the 2026 trend round-up on designstudiouiux.com).
- Verified: `npx tsc --noEmit` clean; `npx expo export --platform web` succeeds. Expo web dev server at 375x812, dark and light: exam picker, Home, Subjects, Practice, Profile, Quiz (selected/correct/wrong), Result, exam setup, drill, custom, browse. `expo lint` is still not configured; a temporary flat config outside the repo reported 9 errors, all React Compiler rules on existing Reanimated/effect code, none on lines this change touched.

### v2026.12.11.2 — Darker reference-based dark design on the local theme — PUSHED (see `START.md`)

**Date:** 2026-12-11 · **Product version after:** 0.9.4

- Replaces the cloud's `v2026.12.10.3` dark design, which was built on the old graphite theme and is not on `main`. This one is built on the local light/dark theme system.
- `src/lib/theme.tsx` dark palette: the Material 3 "Content" dark scheme generated from `#6366F1` with `@material/material-color-utilities` 0.3.0 (`SchemeContent`, dark). Page `#0D0D15` (N4), cards `#1B1B23` (N10), elevated/sheet `#292932` (N17), borders N17/N22, text `#E4E1ED` / `#C7C4D7` / `#908FA0`, accent tones `#2F2EBE`–`#C0C1FF`. Dark gradients are solid fills; `veil` is neutral. Light palette unchanged.
- New `sceneEffects` token: dark draws a plain page (no aurora glow, dot grid or vignette); light keeps them. `src/components/Aurora.tsx` honours it. `app.json` splash/root background `#0D0D15`.
- References and rules: `RULES.md` "Dark design system" (Apple HIG Dark Mode and Color, the 2026 trend round-up on designstudiouiux.com, M3 colour utilities).
- Verified: `npx tsc --noEmit` clean; Expo web dev server at 375x812 with a stored preview session: exam picker, Home, Profile, QPay checkout and the Terms sheet render in the new dark design, light mode still renders, no console errors apart from the expected network/CORS failures (no local API). Contrast computed for every text token on every surface (all ≥ 4.5:1).

### v2026.12.11.1 — Web 1.4.5 sync and exam picker ported onto the local design — PUSHED (see `START.md`)

**Date:** 2026-12-11 · **Product version after:** 0.9.3

- The cloud session (PR #1, `3004267`, `db1af31`) built these features on the old graphite design. They are re-applied here on top of the local light/dark work (`d12816f`), keeping the local design: QPay checkout (invoice, bank-app buttons, QR, polling + «Шалгах», automatic unlock), price from the API, Terms copied from the web (`src/lib/terms.ts`, `src/components/TermsSheet.tsx`) linked from checkout and login, maintenance notice, production API `https://lexlab.site`, exam picker `/exams` at the start of every session with Home's exam chip, and a website purchase opening access without a restart.
- Local pieces kept where both sides changed: root `Stack.Protected` guards, simplified login (now with the Terms footer), `PlanBoard`, profile account card. New screens (`exams`, `upgrade`, `TermsSheet`) use `useColors()` + `useThemedStyles`.
- Verified: `npx tsc --noEmit` clean.

### v2026.11.05.1 — Light/dark theming + dark-indigo palette + theme switch in settings — PUSHED `d12816f`

**Date:** 2026-11-05 · **Product version after:** 0.9.2

- **Theme runtime:** `src/lib/theme.ts` was replaced by `src/lib/theme.tsx`, which exports `darkColors` / `lightColors` palettes (`Palette` type), a `ThemeProvider` (AsyncStorage key `lexlab.theme.v1`, default `dark`) and the `useTheme()` / `useColors()` / `useThemeMode()` / `useThemedStyles(factory)` hooks. Every screen/component's module-level `StyleSheet.create` became `const makeStyles = (colors: Palette) => StyleSheet.create(...)` resolved with `useThemedStyles(makeStyles)`, so all styles rebuild on theme change. `useThemedStyles` memoizes per palette, and `makeStyles` factories are module-level so identity is stable.
- **Dark theme is now dark indigo, not graphite:** page `#0A0918`, aurora top `#151233`, indigo-tinted glass (`card` `rgba(165,180,252,0.065)`), indigo borders, accent `lilac #C7D2FE` / `violet #818CF8`, and indigo brand/action/avatar gradients (`#4F46E5 → #4338CA → #312E81`). Semantic emerald/rose kept; the old grey `amber` is now a soft gold (PRO/pending/streak).
- **Light theme:** `#F3F4FD` paper background, white glass cards, ink text `#15153A`, indigo accents `#4F46E5`, light indigo aurora.
- **New tokens:** `colors.veil(α)` (translucent neutral wash: indigo-white in dark, indigo ink in light), `colors.onBrand(α)` (always-white content on saturated indigo gradients), gradient tuples `gradBrand/gradAction/gradAvatar/gradAccent/gradCard/gradGold/gradSuccess/gradDanger`, and surfaces `sheet`, `scrim`, `barTint`, `shadow`, `blurTint`, `statusBarStyle`. ~200 hard-coded `rgba(255,255,255,α)` and grey `#5D6470/#343A43`-style gradients across 24 files were replaced with these tokens.
- **Settings UI:** Profile → Тохиргоо now has a «Горим» row with a Гэрэл / Харанхуй segmented control (`ThemeSettingRow` in `src/app/(tabs)/profile.tsx`); the choice persists and applies instantly without a remount. New `sun` icon in `src/components/Icon.tsx` (dark uses the existing `moon`).
- **App chrome:** `src/app/_layout.tsx` wraps the tree in `ThemeProvider`, drives `<StatusBar style={colors.statusBarStyle}>`, the stack `contentStyle` and the hydrated placeholder; tab layout `sceneStyle` and the `Screen` root follow the palette. `TabBar` uses `BlurView tint={colors.blurTint}` + `colors.barTint`; `Aurora` uses `sceneTop/sceneGlow/dotsFill/vignette`; modals/sheets use `colors.sheet`/`colors.scrim`; `app.json` `userInterfaceStyle` is `automatic` (was `dark`) with root/splash background `#0A0918`, and `Appearance.setColorScheme(mode)` keeps native alerts/keyboards in sync.
- Files touched: `src/lib/theme.tsx` (new), `app.json`, `src/app/_layout.tsx`, `(tabs)/_layout.tsx`, `index`, `practice`, `subjects`, `profile`, `browse`, `custom`, `drill`, `exam-setup`, `login`, `mistakes`, `quiz`, `result`, `saved`, `upgrade`, `Aurora`, `ConfirmDialog`, `Icon`, `LoadingScreen`, `LogoMark`, `NotificationBell`, `PageHeader`, `PlanBoard`, `ProgressRing`, `QuestionGridModal`, `QuizOption`, `QuizSetupSheet`, `Screen`, `SubjectPickerSheet`, `TabBar`, `ui`. Layout, copy, logic, animations and props were preserved; only colour wiring changed.
- Verified: `cmd /c "npx tsc --noEmit"` clean; `cmd /c "npx expo export --platform web --output-dir dist-test"` green (20 web bundles); Playwright at 390x844 against that static build with `/api/profile` mocked and other API calls aborted — login, home, profile, subjects, exam-setup and quiz all render with zero page errors in **both** themes; clicking «Гэрэл» flips the live profile screen to light and writes `lexlab.theme.v1=light`, clicking «Харанхуй» restores the identical dark rendering (same screenshot hash) and writes `dark`; light/dark loading screen checked too. `npx expo lint` remains unconfigured (per RULES.md).
- Uncommitted in this repo; no push.

### v2026.10.30.3 — Account-only app + login/tab-bar UX — PUSHED `d12816f`

**Date:** 2026-10-30 · **Product version after:** 0.9.1

- Removed guest mode: no guest button/divider on login, no guest profile card, no guest plan note, and the bank no longer fetches/caches guest questions. `src/lib/bank.tsx` now requires a signed-in user + token.
- `src/app/_layout.tsx` now uses Expo Router `Stack.Protected` (`guard={auth.hydrated && !!auth.user}`) for every app screen and `guard={!signedIn}` for `/login` (`redirectTo="/login"` / `"/"`). Signed-out deep links (`/quiz`, `/browse`, `/plan`, `/upgrade`) land on login; sign-out flips back automatically. A blank view is shown while auth storage hydrates.
- Tab bar is flush with the bottom: `src/components/TabBar.tsx` wrapper `bottom: 0`, full-width glass surface, safe-area padding moved inside the bar (`Math.max(insets.bottom, 8)`), row 64/72, no floating vertical gap. `testID="tab-bar"` / `"tab-bar-surface"` added for layout checks.
- Login simplified in `src/app/login.tsx`: removed close button, secure pill, benefits chips, guest divider/button and terms footer; compact centered logo/title/subtitle + form card + forgot/register links. Phone and password labels (and the field containers) are pressable and focus their inputs via refs; submit validation re-focuses the invalid field.
- Keyboard UX: `src/components/Screen.tsx` ScrollViews now default to `keyboardShouldPersistTaps="handled"` and `keyboardDismissMode` (`interactive` iOS / `on-drag`), and the login keeps `KeyboardAvoidingView` (`padding` iOS) with a `flexGrow` centered content container.
- Verified: `npx tsc --noEmit` clean; `npx expo export --platform web --no-minify` green; `npx expo export --platform android` green (1,683 modules); Playwright 25/25 at 390x844 and 1024x768 — signed-out redirects, guest UI absent, label→phone focus, login form → tabs, sign-out → login, tab-bar bottom = viewport bottom (phone full width; tablet capped 720). Screenshots reviewed for login/home/profile.
- Uncommitted in this repo; no push.

### v2026.10.30.2 — Production mobile backend deployed — MIXED (LawTest `a5ad9fe`)

**Date:** 2026-10-30 · **Product version after:** 0.9.0 (unchanged)

- LawTest deployed the mobile auth backend: `POST /api/mobile/login` (phone + bcrypt → 30-day HS256 token), `requestUserId`/`requestAccessScope` bearer auth, CORS through `src/proxy.ts`, and bearer support on questions/profile/attempts/mistakes/saved-exams/study-todos/announcements/payment-requests.
- Verified against `https://lawtest-rho.vercel.app` with a disposable Neon user: 35/35 E2E (login success/wrong/unknown, bearer reads + writes, guest 1,848 vs paid 4,588, invalid/forged/password-revoked tokens, CORS, web NextAuth cookie login). Test user deleted after.
- No mobile code change; `.env.local` from `v2026.10.30.1` already targets production. Product maturity stays **0.9.0**: the deployed-backend criterion is now met, but production payment-flow verification and real-device/store release QA remain.
- This doc entry is uncommitted; the server code is pushed in LawTest `a5ad9fe`.

### v2026.10.30.1 — Dev API points at the deployed Vercel API — UNCOMMITTED

**Date:** 2026-10-30 · **Product version after:** 0.9.0 (unchanged)

- Added gitignored `.env.local` with `EXPO_PUBLIC_API_URL=https://lawtest-rho.vercel.app`. `src/lib/api.ts` already prioritizes this override over the `__DEV__` Metro-host:3000 fallback, so Expo dev builds call production without a local LawTest server.
- Verified `@expo/env` loads `.env.local`; a `--dev` web export logs `env: load .env.local` / `env: export EXPO_PUBLIC_API_URL` and the bundle embeds the production URL; `npx tsc --noEmit` clean.
- Known gap: production has no mobile backend (`/api/mobile/login` 404, no bearer acceptance, no CORS headers), so the app is guest-only against prod with 1,848 free questions. Deploying the mobile backend is required for login/sync and the full 4,588-question bank.
- No product-version change.

### v2026.10.23.11 — Product version bump policy — PUSHED `d5ac2eb`

**Date:** 2026-10-23 · **Product version after:** 0.9.0 (unchanged)

- Documented the bump policy in `RULES.md`: a big implementation increases the product version by 0.1; fixes and small additions increase it by 0.01 (one patch step). The AI agent judges scope and prefers the smaller bump when unsure.
- Current product maturity remains **0.9.0** until the next product-changing batch.
- Documentation only; no typecheck/export changes. Pushed in `d5ac2eb`.

### v2026.10.23.10 — Retrospective product-version judgment — PUSHED `d5ac2eb`

**Date:** 2026-10-23 · **Product version after:** 0.9.0 (unchanged)

- Added the retrospective product-version table above, mapping every earlier implementation batch to an effective product version from 0.1.0 through the current release candidate 0.9.0.
- The date-based implementation IDs remain the source of truth; the product versions are judgments of maturity, not historical release tags.
- No code, typecheck or export changes; documentation only. Pushed in `d5ac2eb`.

### v2026.10.23.9 — Versioning documentation — PUSHED `d5ac2eb`

**Date:** 2026-10-23

- Added `VERSION.md` covering the full mobile implementation history.
- Added `RULES.md` with the versioning rule, client/backend boundary, verification commands, UTF-8 guidance and commit policy.
- Verification: documentation only; no typecheck/export needed. Pushed in `d5ac2eb`.

### v2026.10.23.8 — Category pickers start minimized — PUSHED `ffe9c7a`

**Date:** 2026-10-23

- `custom.tsx`: Custom's category accordion no longer auto-opens the first group (`open[group.main] ?? false`).
- `SubjectPickerSheet.tsx` (Plan add, Exam Setup main/sub pickers): clears search/expanded state when the sheet closes, defaults all groups closed, and toggles against the computed open state.
- Verification: `npx tsc --noEmit` clean; web export green; Playwright at 1024x768 with a mocked two-category bank confirmed initial collapsed, open, stay closed, and reset-on-reopen in Custom, Plan, Exam Setup and the subcategory-exam picker.

### v2026.10.23.7 — Drill categories start minimized — PUSHED `ffe9c7a`

**Date:** 2026-10-23

- Removed the `setExpanded(visible[0].name)` effect in `drill.tsx` that auto-opened the first category and reopened it immediately after a collapse.
- All main categories load collapsed; each toggles independently; search still expands matching groups.
- Verification: `npx tsc --noEmit` clean; web export green; Playwright at 1024x768 confirmed initial collapsed state, open, stay closed, and independent toggles.

### v2026.10.23.6 — Shared question-grid navigator — PUSHED `ffe9c7a`

**Date:** 2026-10-23

- New `src/components/QuestionGridModal.tsx`: FlatList grid (5 columns phone / 6 tablet), computed cell widths, current-question auto-scroll, answered/current/remaining legend and height cap.
- Browse: the `N / total` counter is now a pressable grid button; selecting a number jumps to that question.
- Quiz: the inline nav grid was replaced by the same component, with answered-index tracking.
- Fixed the collapsed «narrow pill» cells caused by `PressableScale` shrinking inside a centered parent; cells now use explicit widths and full-width content.
- Verification: `npx tsc --noEmit` clean; web/Android exports green; Playwright at 1024x768 and 390x844 confirmed 80x40 / 57x36 cells, Browse jump, Quiz jump, and 300-question auto-scroll.

### v2026.10.23.5 — Question-count slider and jump — PUSHED `ffe9c7a`

**Date:** 2026-10-23

- `QuizSetupSheet` (Drill and Plan) removed the 5/10/20/30/50 preset buttons.
- Added the custom 0-to-all `CountSlider` (PanResponder, accessible adjustable, live `N / total`); 0 disables the start button; default count is 10.
- Raised the quiz count cap from 300 to the full question-bank size.
- Browse originally gained a numeric jump field; it was superseded by the grid picker above.
- Verification: `npx tsc --noEmit` clean; web/Android exports green; Playwright with a mocked 48-question subcategory confirmed slider 0/11/48, disabled start at 0, start of 48 → `1 / 48`, and Browse jump to 40.

### v2026.10.23.4 — Tablet and large-tablet responsive layout — PUSHED `ffe9c7a`

**Date:** 2026-10-23

- New `src/lib/responsive.ts` (`useResponsive`): tablet when shortest side ≥600, large tablet at ≥834 or width ≥1180; gutters 20/28/40; content max 940/1180; 3/4 subject columns.
- `app.json` orientation changed to `default` for tablet rotation.
- `Screen` centers scroll/non-scroll content; `TabBar` caps at 640/720 with larger icons/labels.
- Home subject strip becomes a 3/4-column grid and recent history is two columns; Subjects is a centered three-card row; Practice is 2x2; Profile stats sit in one row and achievements switch to 6/4 across.
- `QuizSetupSheet`/`SubjectPickerSheet` get centered max widths; login card caps at 620; Browse and Quiz center reading columns/controls; Quiz nav grows to six columns and modals widen.
- Verification: `npx tsc --noEmit` clean; Android/web exports green; Playwright at 1024x768 and 1366x1024 confirmed grids, centered sheets/reader/runner, no page errors. `expo lint` auto-setup was reverted.

### v2026.10.23.3 — Upgrade and payment page — PUSHED `df5a214`

**Date:** 2026-10-23 (pre-split)

- Added `/upgrade` (profile CTA): 39,900₮ lifetime price, free/paid comparison, Golomt bank details, terms checkbox, and payment-request GET/POST with polling.
- Practice subpages return to `/practice` via `backTo`; `/api/payment-requests` accepts mobile bearer via `requestUserId(req)`.
- Verification: mobile `npx tsc --noEmit` clean; Android export green (1,681 modules); LawTest build 51/51. Backend changes remain local-only in LawTest.

### v2026.10.23.2 — UI cleanup, notifications and bank recovery — PUSHED `df5a214`

**Date:** 2026-10-23 (pre-split)

- Removed page-title blocks and simplified `PageHeader` to a back button.
- New `NotificationBell`: signed-in only, 60s poll, unread dot, read-all; `/api/announcements` and `/api/announcements/read` accept mobile bearer.
- `bank.tsx` adds `lastError`, tries local then production (token then guest), never downgrades a larger full cache with guest data.
- Verification: `npx tsc --noEmit` clean; Android export green (1,680 modules); LawTest build 51/51.

### v2026.10.23.1 — Practice hub and full quiz runner — PUSHED `df5a214`

**Date:** 2026-10-23 (pre-split)

- Practice became a four-card hub routing to exam setup, saved, mistakes and custom exams.
- Added `exam-setup.tsx` (main/sub/case/theory/count/mode/duration/sub-stats/200-question blueprint), `saved.tsx`, `mistakes.tsx`, `custom.tsx`.
- Added `quizLaunch.ts`, `savedExams.ts`, `mainExam.ts` and `qtype.ts`.
- Quiz runner: launch/saved/legacy params, shuffle, timer, pause, navigation grid, prev/next, save & exit, feedback, arbitrary counts; result page: pass/fail, category breakdown, review filters, add-to-mistakes.
- Verification: `npx tsc --noEmit` clean; Android export green (1,679 modules); LawTest build 51/51.

### v2026.10.22.4 — Initial Expo app and bearer auth — PUSHED `df5a214`

**Date:** 2026-10-22 (pre-split)

- Created `lexlab-mobile` on Expo SDK 58.0.17 / RN 0.88 / React 19.3 / expo-router 58 with the branded dark UI: loading, floating glass tabs, Home, Subjects, Practice, Quiz, Result and Profile.
- LawTest mobile backend: `mobileAuth.ts` (jose HS256 30d), `POST /api/mobile/login`, bearer support on questions/profile/attempts/mistakes, profile `id`, and CORS.
- Mobile auth via SecureStore/AsyncStorage, `apiFetch`, login screen, bank cache (`lexlab.bank.v2`), full 4,588 questions authenticated / 1,848 guest, server progress sync, profile name/plan/logout, hand-drawn SVG icons.
- Local API auto-targets the Metro host on port 3000; production uses `https://lawtest-rho.vercel.app`.
- Verification: `npx tsc --noEmit` clean; Android export green (1,678 modules); LawTest build 51/51. Backend changes remain local-only in LawTest.

### v2026.10.22.3 — Subjects mode tabs — PUSHED `df5a214` (superseded)

**Date:** 2026-10-22 (pre-split)

- Added Subjects tabs: Унших (reader), Дасгал (accordion + setup sheet) and Төлөвлөгөө (date-based to-do plan).
- Added `plan.ts`, `SubjectPickerSheet.tsx`, `QuizSetupSheet.tsx`, `PlanBoard.tsx` and `browse.tsx`; `/api/study/todos` accepts mobile bearer.
- Verification: `npx tsc --noEmit` clean; Android export green (1,668 modules); LawTest build 51/51; Playwright confirmed tabs, reader reveal/next, drill setup, plan add/start.
- Superseded by the revised full-height card grid below.

### v2026.10.22.2 — Revised Subjects card grid — PUSHED `df5a214`

**Date:** 2026-10-22 (pre-split)

- Replaced the Subjects tabs with a full-height three-card grid; cards open `/browse`, `/drill` and `/plan`.
- Added `PageHeader`, `drill.tsx`, `plan.tsx`; Browse became the web card-view reader with scoped subject picker and bookmark.
- Verification: `npx tsc --noEmit` clean; Android export green (1,671 modules); Playwright at 390x844 confirmed cards, routes, scoped Browse and zero page errors.

### v2026.10.22.1 — Graphite/silver visual system — PUSHED `df5a214`

**Date:** 2026-10-22 (pre-split)

- Replaced purple/pink accents with graphite/silver: quiet dot-grid `Aurora`, `colors.lilac` accents, steel CTAs, glass tabs/chips/options and monochrome icons.
- Neutralized Home, Subjects, Drill, Plan, Practice, Profile, Quiz, Result, Login, Loading and LogoMark; semantic green/rose/danger retained.
- Verification: `npx tsc --noEmit` clean; Android export green (1,671 modules); Playwright at 390x844 confirmed the dot grid, glass tab and zero page errors.

## Current app version

`1.0.0` in `package.json` remains the Expo app version; implementation versions above are documentation IDs, not app-store releases.
