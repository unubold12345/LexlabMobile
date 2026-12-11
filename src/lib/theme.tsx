import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { Appearance } from "react-native";

export type ThemeMode = "dark" | "light";

export type GradientStops = readonly [string, string, ...string[]];

export type Palette = {
  mode: ThemeMode;
  isDark: boolean;
  /** Page background. */
  bg: string;
  /** Slightly lifted page background (sheets, pressed rows). */
  bgSoft: string;
  /**
   * Whether the page background draws the aurora glow, dot grid and vignette.
   * Off in dark: minimal, depth from lighter surfaces only (Apple HIG Dark Mode).
   */
  sceneEffects: boolean;
  /** Aurora gradient start (top of the screen). */
  sceneTop: string;
  /** Aurora radial glow tint. */
  sceneGlow: string;
  /** Colour of the ledger dot pattern. */
  dotsFill: string;
  /** Bottom vignette of the aurora background. */
  vignette: string;
  /** Glass card fill. */
  card: string;
  /** Stronger glass fill for active states. */
  cardStrong: string;
  border: string;
  borderSoft: string;
  text: string;
  muted: string;
  dim: string;
  white: string;
  indigo: string;
  indigoDeep: string;
  violet: string;
  lilac: string;
  pink: string;
  emerald: string;
  emeraldDeep: string;
  /** Ice accent: key numbers, progress, selection. */
  accent: string;
  /** Text and icons on an accent fill. */
  onAccent: string;
  /** Ice light in the middle of the frosted "glass" pill. */
  glassSheen: string;
  /** Primary button fill (white pill in dark, ink pill in light). */
  cta: string;
  /** Label on the primary button. */
  onCta: string;
  rose: string;
  roseDeep: string;
  amber: string;
  amberDeep: string;
  shadow: string;
  /** Modal / bottom sheet surface. */
  sheet: string;
  /** Modal backdrop. */
  scrim: string;
  /** Translucent tint behind the floating tab bar. */
  barTint: string;
  blurTint: "dark" | "light";
  statusBarStyle: "light" | "dark";
  /**
   * Neutral translucent wash for surfaces that sit on the page background.
   * White in dark mode, deep indigo ink in light mode.
   */
  veil: (alpha: number) => string;
  /** White wash used for content placed on top of brand (indigo) gradients. */
  onBrand: (alpha: number) => string;
  gradBrand: GradientStops;
  gradAction: GradientStops;
  gradAvatar: GradientStops;
  gradAccent: GradientStops;
  gradCard: GradientStops;
  gradGold: GradientStops;
  gradSuccess: GradientStops;
  gradDanger: GradientStops;
};

const veilFor = (rgb: string) => (alpha: number) => `rgba(${rgb},${alpha})`;

// "Opal" design (branch design/opal). Copied from the Opal app (App Store screens, opalapp.com):
// near-black page with a faint slate glow at the top, frosted dark cards, white text at three
// strengths, and one ice-blue accent. Colours were sampled from Opal's store screenshots
// (#ABEEFB numbers, #A0F9FF to #86C5D4 ring) and read from opalapp.com (#040404 page,
// #111111 cards, white at 80% and 50%). See RULES.md "Opal design system".
const darkColors: Palette = {
  mode: "dark",
  isDark: true,
  sceneEffects: true,
  bg: "#07080A",
  bgSoft: "#101214",
  sceneTop: "#161D23", // slate glow behind the top of each screen
  sceneGlow: "rgba(171,238,251,0.05)",
  dotsFill: "#07080A",
  vignette: "rgba(0,0,0,0)",
  card: "#111315", // frosted card, as sampled
  cardStrong: "#1B1E22",
  border: "#23272B", // about white 10% on the page
  borderSoft: "#16191C",
  text: "#FFFFFF",
  muted: "#C4C8CC", // about white 78%: 11.6:1 on card
  dim: "#8A8F94", // about white 54%: 5.7:1 on card
  white: "#FFFFFF",
  accent: "#ABEEFB",
  glassSheen: "rgba(171,238,251,0.34)",
  onAccent: "#07080A",
  cta: "#FFFFFF",
  onCta: "#07080A",
  indigo: "#ABEEFB",
  indigoDeep: "#1F4450", // ice-tinted dark glass: fills under white labels, 10.6:1
  violet: "#ABEEFB",
  lilac: "#ABEEFB",
  pink: "#B0D6E4",
  emerald: "#7CE2A8",
  emeraldDeep: "#7CE2A8",
  rose: "#FF8088",
  roseDeep: "#FF8088",
  amber: "#F3CD7E", // streak gold
  amberDeep: "#F0A95B",
  shadow: "#000000",
  sheet: "#121416",
  scrim: "rgba(0,0,0,0.66)",
  barTint: "rgba(18,20,22,0.72)",
  blurTint: "dark",
  statusBarStyle: "light",
  veil: veilFor("255,255,255"),
  onBrand: veilFor("255,255,255"),
  gradBrand: ["#1F4450", "#1F4450"],
  gradAction: ["#1F4450", "#1F4450"],
  gradAvatar: ["#1F4450", "#1F4450"],
  gradAccent: ["#86C5D4", "#A0F9FF"], // Opal's ring sweep
  gradCard: ["#111315", "#111315"],
  gradGold: ["#F3CD7E", "#F0A95B"],
  gradSuccess: ["#7CE2A8", "#7CE2A8"],
  gradDanger: ["#FF8088", "#FF8088"],
};

const lightColors: Palette = {
  mode: "light",
  isDark: false,
  sceneEffects: false,
  bg: "#F3F5F7",
  bgSoft: "#FFFFFF",
  sceneTop: "#F3F5F7",
  sceneGlow: "rgba(243,245,247,0)",
  dotsFill: "#F3F5F7",
  vignette: "rgba(0,0,0,0)",
  card: "#FFFFFF",
  cardStrong: "#E6EAEE",
  border: "#D5DADF",
  borderSoft: "#E6EAEE",
  text: "#0A0C0E",
  muted: "#3D4349",
  dim: "#5F666D",
  white: "#FFFFFF",
  accent: "#0B6F86", // the ice accent darkened for 5.8:1 on white
  glassSheen: "rgba(11,111,134,0.2)",
  onAccent: "#FFFFFF",
  cta: "#0A0C0E",
  onCta: "#FFFFFF",
  indigo: "#0B6F86",
  indigoDeep: "#0B6F86",
  violet: "#0B6F86",
  lilac: "#0B6F86",
  pink: "#0B6F86",
  emerald: "#059669",
  emeraldDeep: "#047857",
  rose: "#E11D48",
  roseDeep: "#BE123C",
  amber: "#A16207",
  amberDeep: "#854D0E",
  shadow: "#000000",
  sheet: "#FFFFFF",
  scrim: "rgba(0,0,0,0.32)",
  barTint: "rgba(255,255,255,0.72)",
  blurTint: "light",
  statusBarStyle: "dark",
  veil: veilFor("10,12,14"),
  onBrand: veilFor("255,255,255"),
  gradBrand: ["#0B6F86", "#0B6F86"],
  gradAction: ["#0B6F86", "#0B6F86"],
  gradAvatar: ["#0B6F86", "#0B6F86"],
  gradAccent: ["#0B6F86", "#3FA9C2"],
  gradCard: ["#FFFFFF", "#FFFFFF"],
  gradGold: ["#FFCC00", "#FF8D28"],
  gradSuccess: ["#34C759", "#34C759"],
  gradDanger: ["#FF383C", "#FF383C"],
};

export const palettes: Record<ThemeMode, Palette> = { dark: darkColors, light: lightColors };

// Opal sets everything in the system font (SF Pro on iPhone). Inter is its closest open
// match, has Mongolian Cyrillic, and looks the same on Android, iOS and web. Weights stay at
// Regular to Semibold like the reference; nothing is extra-bold.
export const fonts = {
  display: "Inter_600SemiBold",
  displayMedium: "Inter_500Medium",
  body: "Inter_400Regular",
  bodyMedium: "Inter_500Medium",
  bodySemi: "Inter_600SemiBold",
  bodyBold: "Inter_600SemiBold",
  bodyExtra: "Inter_700Bold",
} as const;

export const radii = {
  xs: 10,
  sm: 14,
  md: 18,
  lg: 24,
  xl: 30,
  pill: 999,
} as const;

// Phone-sized type, measured off Opal's screens: 15 pt body, 13 pt secondary, 10 to 11 pt
// uppercase labels, and one large number per screen.
export const typeScale = {
  largeTitle: { fontSize: 26, lineHeight: 32 },
  title1: { fontSize: 22, lineHeight: 28 },
  title2: { fontSize: 18, lineHeight: 24 },
  title3: { fontSize: 16, lineHeight: 22 },
  headline: { fontSize: 15, lineHeight: 20 },
  body: { fontSize: 15, lineHeight: 21 },
  callout: { fontSize: 14, lineHeight: 20 },
  subhead: { fontSize: 13, lineHeight: 18 },
  footnote: { fontSize: 12, lineHeight: 16 },
  caption1: { fontSize: 11, lineHeight: 14 },
  caption2: { fontSize: 10, lineHeight: 13 },
} as const;

export const spacing = {
  xs: 6,
  sm: 10,
  md: 16,
  lg: 22,
  xl: 30,
} as const;

const THEME_KEY = "lexlab.theme.v1";

type ThemeContextValue = {
  mode: ThemeMode;
  colors: Palette;
  setMode: (mode: ThemeMode) => void;
  toggle: () => void;
};

const ThemeContext = createContext<ThemeContextValue>({
  mode: "dark",
  colors: darkColors,
  setMode: () => {},
  toggle: () => {},
});

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [mode, setModeState] = useState<ThemeMode>("dark");

  useEffect(() => {
    let cancelled = false;
    AsyncStorage.getItem(THEME_KEY)
      .then((raw) => {
        if (cancelled) return;
        if (raw === "light" || raw === "dark") setModeState(raw);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  // Keep native chrome (alerts, keyboards, pickers) in sync with the app theme.
  useEffect(() => {
    try {
      Appearance.setColorScheme(mode);
    } catch {
      // Not supported on every platform target — safe to ignore.
    }
  }, [mode]);

  const setMode = useCallback((next: ThemeMode) => {
    setModeState(next);
    AsyncStorage.setItem(THEME_KEY, next).catch(() => {});
  }, []);

  const toggle = useCallback(() => {
    setModeState((prev) => {
      const next: ThemeMode = prev === "dark" ? "light" : "dark";
      AsyncStorage.setItem(THEME_KEY, next).catch(() => {});
      return next;
    });
  }, []);

  const value = useMemo<ThemeContextValue>(
    () => ({ mode, colors: palettes[mode], setMode, toggle }),
    [mode, setMode, toggle]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  return useContext(ThemeContext);
}

export function useColors(): Palette {
  return useContext(ThemeContext).colors;
}

export function useThemeMode(): ThemeMode {
  return useContext(ThemeContext).mode;
}

/**
 * Builds a memoized StyleSheet for the active palette.
 * `factory` must be a stable (module level) function so styles are only rebuilt on theme change.
 */
export function useThemedStyles<T>(factory: (colors: Palette) => T): T {
  const palette = useContext(ThemeContext).colors;
  return useMemo(() => factory(palette), [factory, palette]);
}
