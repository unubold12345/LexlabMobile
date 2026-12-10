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

const darkColors: Palette = {
  mode: "dark",
  isDark: true,
  bg: "#0A0918",
  bgSoft: "#0F0E22",
  sceneTop: "#151233",
  sceneGlow: "rgba(99,102,241,0.22)",
  dotsFill: "#C7D2FE",
  vignette: "rgba(3,2,12,0.32)",
  card: "rgba(165,180,252,0.065)",
  cardStrong: "rgba(165,180,252,0.115)",
  border: "rgba(165,180,252,0.16)",
  borderSoft: "rgba(165,180,252,0.09)",
  text: "#F1F2FF",
  muted: "#A5A9CB",
  dim: "#74779C",
  white: "#FFFFFF",
  indigo: "#6366F1",
  indigoDeep: "#4F46E5",
  violet: "#818CF8",
  lilac: "#C7D2FE",
  pink: "#A5B4FC",
  emerald: "#34D399",
  emeraldDeep: "#10B981",
  rose: "#FB7185",
  roseDeep: "#E11D48",
  amber: "#E9C46A",
  amberDeep: "#D4A33F",
  shadow: "#05030F",
  sheet: "#12112B",
  scrim: "rgba(3,3,8,0.76)",
  barTint: "rgba(12,11,32,0.86)",
  blurTint: "dark",
  statusBarStyle: "light",
  veil: veilFor("165,180,252"),
  onBrand: veilFor("255,255,255"),
  gradBrand: ["#4F46E5", "#4338CA", "#312E81"],
  gradAction: ["#6366F1", "#4338CA"],
  gradAvatar: ["#6366F1", "#3730A3"],
  gradAccent: ["#818CF8", "#C7D2FE"],
  gradCard: ["rgba(165,180,252,0.08)", "rgba(165,180,252,0.025)"],
  gradGold: ["#E9C46A", "#C99B3F"],
  gradSuccess: ["#10B981", "#34D399"],
  gradDanger: ["#E11D48", "#FB7185"],
};

const lightColors: Palette = {
  mode: "light",
  isDark: false,
  bg: "#F3F4FD",
  bgSoft: "#FFFFFF",
  sceneTop: "#E8EAFE",
  sceneGlow: "rgba(99,102,241,0.14)",
  dotsFill: "#312E81",
  vignette: "rgba(49,46,129,0.06)",
  card: "rgba(255,255,255,0.88)",
  cardStrong: "#FFFFFF",
  border: "rgba(49,46,129,0.14)",
  borderSoft: "rgba(49,46,129,0.085)",
  text: "#15153A",
  muted: "#54547A",
  dim: "#6E7191",
  white: "#FFFFFF",
  indigo: "#4F46E5",
  indigoDeep: "#4338CA",
  violet: "#4F46E5",
  lilac: "#4F46E5",
  pink: "#6366F1",
  emerald: "#059669",
  emeraldDeep: "#047857",
  rose: "#E11D48",
  roseDeep: "#BE123C",
  amber: "#A16207",
  amberDeep: "#854D0E",
  shadow: "#1E1B4B",
  sheet: "#FFFFFF",
  scrim: "rgba(23,23,58,0.38)",
  barTint: "rgba(255,255,255,0.86)",
  blurTint: "light",
  statusBarStyle: "dark",
  veil: veilFor("49,46,129"),
  onBrand: veilFor("255,255,255"),
  gradBrand: ["#4F46E5", "#4338CA", "#312E81"],
  gradAction: ["#4F46E5", "#4338CA"],
  gradAvatar: ["#6366F1", "#4338CA"],
  gradAccent: ["#6366F1", "#A5B4FC"],
  gradCard: ["rgba(255,255,255,0.98)", "rgba(238,239,255,0.92)"],
  gradGold: ["#D4A33F", "#B45309"],
  gradSuccess: ["#059669", "#34D399"],
  gradDanger: ["#E11D48", "#FB7185"],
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
