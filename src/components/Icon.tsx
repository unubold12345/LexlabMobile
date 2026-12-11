import React from "react";
import { Ionicons } from "@react-native-vector-icons/ionicons";
import { useColors } from "@/lib/theme";

// Filled glyphs, like the SF Symbols fills in the Opal reference. The app keeps its own icon
// names; this file maps them onto the Ionicons font (loaded through expo-font, works in Expo Go).
const GLYPHS = {
  home: "home",
  grid: "albums",
  target: "disc",
  user: "person",
  search: "search",
  flame: "flame",
  bolt: "flash",
  clock: "time",
  check: "checkmark",
  x: "close",
  chevronRight: "chevron-forward",
  chevronLeft: "chevron-back",
  close: "close",
  bookmark: "bookmark",
  settings: "settings-sharp",
  bell: "notifications",
  shield: "shield-checkmark",
  award: "ribbon",
  trending: "trending-up",
  sparkles: "sparkles",
  refresh: "refresh",
  play: "play",
  arrowRight: "arrow-forward",
  arrowLeft: "arrow-back",
  book: "book",
  scale: "scale",
  filter: "options",
  plus: "add",
  calendar: "calendar",
  moon: "moon",
  sun: "sunny",
  trophy: "trophy",
  lock: "lock-closed",
  edit: "pencil",
  eye: "eye",
  layers: "layers",
  phone: "call",
  logout: "log-out",
} as const;

export type IconName = keyof typeof GLYPHS;

type Props = {
  name: IconName;
  size?: number;
  color?: string;
  /** Kept so existing call sites compile; filled glyphs have no stroke. */
  strokeWidth?: number;
};

export function Icon({ name, size = 20, color }: Props) {
  const colors = useColors();
  return <Ionicons name={GLYPHS[name]} size={size} color={color ?? colors.text} />;
}

export default Icon;
