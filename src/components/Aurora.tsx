import React from "react";
import { StyleSheet, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useColors } from "@/lib/theme";

// Page background. Opal's screens are near-black with a soft slate light falling from the top;
// `intense` makes that light a little taller for hero screens.
export function Aurora({ intense = false }: { intense?: boolean }) {
  const colors = useColors();
  if (!colors.sceneEffects) {
    return <View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: colors.bg }]} />;
  }
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: colors.bg }]}>
      <LinearGradient
        colors={[colors.sceneTop, colors.bg, colors.sceneBottom]}
        locations={[0, intense ? 0.62 : 0.42, 1]}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <LinearGradient
        colors={[colors.sceneGlow, "rgba(0,0,0,0)"]}
        locations={[0, intense ? 0.5 : 0.3]}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
    </View>
  );
}
