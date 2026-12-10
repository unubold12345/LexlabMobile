import React from "react";
import { StyleSheet, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import Svg, { Circle, Defs, Pattern, Rect } from "react-native-svg";
import { useColors } from "@/lib/theme";

const GLOW_STOPS = ["rgba(99,102,241,0.05)", "rgba(99,102,241,0)"] as const;

export function Aurora({ intense = false }: { intense?: boolean }) {
  const colors = useColors();
  // Minimal palettes draw a plain page: no glow, dot grid or vignette.
  if (!colors.sceneEffects) {
    return <View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: colors.bg }]} />;
  }
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.root]}>
      <LinearGradient
        colors={[colors.sceneTop, colors.bg]}
        locations={[0, 0.7]}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={StyleSheet.absoluteFill}
      />

      <Svg width="100%" height="100%" style={StyleSheet.absoluteFill}>
        <Defs>
          <Pattern id="ledger-dots" width={26} height={26} patternUnits="userSpaceOnUse">
            <Circle cx={1} cy={1} r={0.9} fill={colors.dotsFill} opacity={0.055} />
          </Pattern>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#ledger-dots)" />
      </Svg>

      <View style={[styles.glow, intense && styles.glowIntense]}>
        <LinearGradient
          colors={[colors.sceneGlow, GLOW_STOPS[0], GLOW_STOPS[1]]}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
      </View>

      <LinearGradient
        colors={["rgba(0,0,0,0)", colors.vignette]}
        locations={[0.55, 1]}
        style={StyleSheet.absoluteFill}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    overflow: "hidden",
  },
  glow: {
    position: "absolute",
    top: -230,
    alignSelf: "center",
    width: 620,
    height: 430,
    borderRadius: 310,
    overflow: "hidden",
    opacity: 0.8,
  },
  glowIntense: {
    opacity: 1,
    top: -200,
    width: 700,
    height: 520,
    borderRadius: 350,
  },
});
