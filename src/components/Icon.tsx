import React from "react";
import { Ionicons } from "@react-native-vector-icons/ionicons";
import { useColors } from "@/lib/theme";

// Thin outline glyphs: see-through shapes drawn with a line, no filled blocks. The app keeps
// its own icon names; this file maps them onto the Ionicons font (loaded through expo-font,
// works in Expo Go).
const GLYPHS = {
  home: "home-outline",
  grid: "grid-outline",
  target: "disc-outline",
  user: "person-outline",
  search: "search-outline",
  flame: "flame-outline",
  bolt: "flash-outline",
  clock: "time-outline",
  check: "checkmark",
  x: "close",
  chevronRight: "chevron-forward",
  chevronLeft: "chevron-back",
  chevronDown: "chevron-down",
  close: "close",
  bookmark: "bookmark-outline",
  settings: "settings-outline",
  bell: "notifications-outline",
  shield: "shield-checkmark-outline",
  award: "ribbon-outline",
  trending: "trending-up-outline",
  sparkles: "sparkles-outline",
  refresh: "refresh-outline",
  play: "play-outline",
  arrowRight: "arrow-forward",
  arrowLeft: "arrow-back",
  book: "book-outline",
  scale: "scale-outline",
  filter: "options-outline",
  plus: "add",
  calendar: "calendar-outline",
  moon: "moon-outline",
  sun: "sunny-outline",
  trophy: "trophy-outline",
  lock: "lock-closed-outline",
  edit: "pencil-outline",
  eye: "eye-outline",
  layers: "layers-outline",
  phone: "call-outline",
  logout: "log-out-outline",
} as const;

export type IconName = keyof typeof GLYPHS;

type Props = {
  name: IconName;
  size?: number;
  color?: string;
  /** Kept so existing call sites compile; font glyphs have a fixed line weight. */
  strokeWidth?: number;
};

export function Icon({ name, size = 20, color }: Props) {
  const colors = useColors();
  return <Ionicons name={GLYPHS[name]} size={size} color={color ?? colors.text} />;
}

export default Icon;
