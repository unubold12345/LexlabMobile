import React from "react";
import Svg, { Circle, Defs, LinearGradient, Path, Rect, Stop } from "react-native-svg";
import { useColors } from "@/lib/theme";

// The original Lexlab mark, as in the app icon (assets/icon.png): a rounded square outline,
// the "L", its slash and its dot, all in the brand gradient. It keeps its own colours in
// both themes.
export function LogoMark({ size = 44 }: { size?: number }) {
  const colors = useColors();
  const [from, mid, to] = colors.brandMark;
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64" accessibilityLabel="Lexlab">
      <Defs>
        <LinearGradient id="lexlab-mark" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor={from} />
          <Stop offset="0.5" stopColor={mid} />
          <Stop offset="1" stopColor={to} />
        </LinearGradient>
      </Defs>
      <Rect x="2" y="2" width="60" height="60" rx="19" fill={colors.brandMarkFill} stroke="url(#lexlab-mark)" strokeWidth="2" />
      <Path d="M23 17.5v27h19" fill="none" stroke="url(#lexlab-mark)" strokeWidth="4.4" strokeLinecap="round" strokeLinejoin="round" />
      <Path d="m31 17.5 7.4 7.4" fill="none" stroke="url(#lexlab-mark)" strokeWidth="3" strokeLinecap="round" />
      <Circle cx="46" cy="45.5" r="2.6" fill="url(#lexlab-mark)" />
    </Svg>
  );
}
