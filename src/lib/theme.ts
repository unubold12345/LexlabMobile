// Dark design tokens. Every value traces to a reference, listed in RULES.md
// ("Dark design system"):
// - Apple HIG Dark Mode: a dimmer base behind brighter elevated surfaces;
//   contrast never below 4.5:1, aiming for 7:1 on small text.
// - Apple HIG Color, iOS dark gray scale: systemGray6/5/4 surfaces, systemGray
//   tertiary text. Apple dark system colours for the accent and the states.
// - Material dark theme: text at 87% / 60% / 38% white emphasis; depth comes
//   from lighter surfaces, not shadows.
// - Lexlab web: --color-accent #6366f1 (indigo), whose dark counterpart is
//   Apple's dark Indigo.
export const colors = {
  // Surfaces: base, then three elevated levels.
  bg: "#000000",
  bgSoft: "#1C1C1E",
  surface: "#1C1C1E", // systemGray6 (dark)
  surfaceHigh: "#2C2C2E", // systemGray5 (dark)
  surfaceHighest: "#3A3A3C", // systemGray4 (dark)
  card: "#1C1C1E",
  cardStrong: "#2C2C2E",
  border: "#3A3A3C",
  borderSoft: "#2C2C2E",

  // Text: Material emphasis levels, plus Apple systemGray for tertiary text.
  text: "#DEDEDE", // 87% white
  muted: "#999999", // 60% white
  dim: "#8E8E93", // systemGray (dark)
  disabled: "#616161", // 38% white, disabled only

  // One accent (Apple dark Indigo, the web's indigo) and the text drawn on it.
  accent: "#6D7CFF",
  onAccent: "#000000",

  // Older names, kept so every screen picks up the new palette.
  indigo: "#6D7CFF",
  indigoDeep: "#2C2C2E",
  violet: "#6D7CFF",
  lilac: "#6D7CFF",
  pink: "#6D7CFF",

  // States: Apple dark system colours.
  emerald: "#30D158", // systemGreen
  emeraldDeep: "#30D158",
  rose: "#FF4245", // systemRed
  roseDeep: "#FF4245",
  amber: "#FFD600", // systemYellow
  white: "#FFFFFF",
} as const;

export const fonts = {
  display: "Manrope_800ExtraBold",
  displayMedium: "Manrope_600SemiBold",
  body: "Manrope_400Regular",
  bodyMedium: "Manrope_500Medium",
  bodySemi: "Manrope_600SemiBold",
  bodyBold: "Manrope_700Bold",
  bodyExtra: "Manrope_800ExtraBold",
} as const;

// Apple HIG Typography: 11 pt minimum on iOS, 17 pt default body.
export const typeScale = {
  min: 11,
  body: 17,
} as const;

export const radii = {
  xs: 10,
  sm: 14,
  md: 18,
  lg: 24,
  xl: 30,
  pill: 999,
} as const;

export const spacing = {
  xs: 6,
  sm: 10,
  md: 16,
  lg: 22,
  xl: 30,
} as const;

// Flat fills. Depth comes from surface brightness, not gradients or shadows.
export const gradients = {
  brand: ["#6D7CFF", "#6D7CFF"] as const,
  brandSoft: ["#1C1C1E", "#1C1C1E"] as const,
  success: ["#30D158", "#30D158"] as const,
  danger: ["#FF4245", "#FF4245"] as const,
  gold: ["#FFD600", "#FFD600"] as const,
} as const;

export const actionGradient = ["#6D7CFF", "#6D7CFF"] as const;
