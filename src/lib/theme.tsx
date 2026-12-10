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

// "Midnight" design (branch design/dark-2026). Every value comes from a published reference;
// see RULES.md "Midnight design system". Colours: Apple HIG Color tables (iOS system colours
// and system grays, dark and light columns). Dark mode: black base, brighter elevated
// surfaces (HIG Dark Mode). Glass only on the floating tab bar (HIG Materials, Tab bars).
const darkColors: Palette = {
  mode: "dark",
  isDark: true,
  sceneEffects: false,
  bg: "#000000", // base: dimmer than every surface (HIG Dark Mode)
  bgSoft: "#1C1C1E", // systemGray6 (dark)
  sceneTop: "#000000",
  sceneGlow: "rgba(0,0,0,0)",
  dotsFill: "#000000",
  vignette: "rgba(0,0,0,0)",
  card: "#1C1C1E", // systemGray6: first elevated level
  cardStrong: "#2C2C2E", // systemGray5: inner tiles, pressed, selected
  border: "#2C2C2E", // systemGray5: quiet outlines; containment comes from the fill
  borderSoft: "#1C1C1E", // systemGray6: disappears on cards, a faint line on the base
  text: "#FFFFFF", // 17.0:1 on card
  muted: "rgba(235,235,245,0.6)", // Apple secondary label: 5.9:1 on card
  dim: "#8E8E93", // systemGray: 5.2:1 on card (keep it off cardStrong)
  white: "#FFFFFF",
  indigo: "#6D7CFF", // systemIndigo (dark)
  indigoDeep: "#6155F5", // systemIndigo (light): fills under white labels, 5.1:1
  violet: "#6D7CFF", // systemIndigo (dark): selection, progress, focus
  lilac: "#A7AAFF", // systemIndigo increased contrast (dark): accent text, 8.0:1 on card
  pink: "#A7AAFF",
  emerald: "#30D158", // systemGreen (dark)
  emeraldDeep: "#30D158",
  rose: "#FF4245", // systemRed (dark)
  roseDeep: "#FF4245",
  amber: "#FFD600", // systemYellow (dark)
  amberDeep: "#FF9230", // systemOrange (dark)
  shadow: "#000000",
  sheet: "#1C1C1E", // modals on the elevated level
  scrim: "rgba(0,0,0,0.6)",
  barTint: "rgba(28,28,30,0.72)", // systemGray6 under the tab bar blur
  blurTint: "dark",
  statusBarStyle: "light",
  veil: veilFor("235,235,245"), // Apple label base colour
  onBrand: veilFor("255,255,255"),
  // Expressive colour containment for the one key element per screen (Google expressive
  // design research), as solid fills.
  gradBrand: ["#6155F5", "#6155F5"],
  gradAction: ["#6155F5", "#6155F5"],
  gradAvatar: ["#6155F5", "#6155F5"],
  gradAccent: ["#6D7CFF", "#6D7CFF"],
  gradCard: ["#1C1C1E", "#1C1C1E"],
  gradGold: ["#FFD600", "#FF9230"],
  gradSuccess: ["#30D158", "#30D158"],
  gradDanger: ["#FF4245", "#FF4245"],
};

const lightColors: Palette = {
  mode: "light",
  isDark: false,
  sceneEffects: false,
  bg: "#F2F2F7", // systemGray6 (light): grouped page
  bgSoft: "#FFFFFF",
  sceneTop: "#F2F2F7",
  sceneGlow: "rgba(242,242,247,0)",
  dotsFill: "#F2F2F7",
  vignette: "rgba(0,0,0,0)",
  card: "#FFFFFF",
  cardStrong: "#E5E5EA", // systemGray5 (light)
  border: "#D1D1D6", // systemGray4 (light)
  borderSoft: "#E5E5EA",
  text: "#000000",
  muted: "#3C3C43", // Apple label base colour, opaque for 4.5:1+
  dim: "#636366", // systemGray2 (dark column), legible on light grey
  white: "#FFFFFF",
  indigo: "#6155F5", // systemIndigo (light)
  indigoDeep: "#6155F5",
  violet: "#6155F5",
  lilac: "#6155F5", // 5.1:1 on white
  pink: "#6155F5",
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
  veil: veilFor("60,60,67"),
  onBrand: veilFor("255,255,255"),
  gradBrand: ["#6155F5", "#6155F5"],
  gradAction: ["#6155F5", "#6155F5"],
  gradAvatar: ["#6155F5", "#6155F5"],
  gradAccent: ["#6155F5", "#6155F5"],
  gradCard: ["#FFFFFF", "#FFFFFF"],
  gradGold: ["#FFCC00", "#FF8D28"],
  gradSuccess: ["#34C759", "#34C759"],
  gradDanger: ["#FF383C", "#FF383C"],
};

export const palettes: Record<ThemeMode, Palette> = { dark: darkColors, light: lightColors };

export const fonts = {
  display: "Manrope_800ExtraBold",
  displayMedium: "Manrope_600SemiBold",
  body: "Manrope_400Regular",
  bodyMedium: "Manrope_500Medium",
  bodySemi: "Manrope_600SemiBold",
  bodyBold: "Manrope_700Bold",
  bodyExtra: "Manrope_800ExtraBold",
} as const;

// Larger, rounder shapes (Google expressive design research: shape and size).
export const radii = {
  xs: 12,
  sm: 16,
  md: 20,
  lg: 28,
  xl: 34,
  pill: 999,
} as const;

// Apple HIG Typography, iOS Dynamic Type "Large" (default) sizes and leading, in points.
// Nothing smaller than 11 pt (HIG minimum). Weights: Regular/Semibold/Bold, never light.
export const typeScale = {
  largeTitle: { fontSize: 34, lineHeight: 41 },
  title1: { fontSize: 28, lineHeight: 34 },
  title2: { fontSize: 22, lineHeight: 28 },
  title3: { fontSize: 20, lineHeight: 25 },
  headline: { fontSize: 17, lineHeight: 22 },
  body: { fontSize: 17, lineHeight: 22 },
  callout: { fontSize: 16, lineHeight: 21 },
  subhead: { fontSize: 15, lineHeight: 20 },
  footnote: { fontSize: 13, lineHeight: 18 },
  caption1: { fontSize: 12, lineHeight: 16 },
  caption2: { fontSize: 11, lineHeight: 13 },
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
