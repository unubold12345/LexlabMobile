import React from "react";
import { StyleSheet, View } from "react-native";
import { colors } from "@/lib/theme";

// The content layer's background is the plain dark base. Apple HIG Materials
// keeps translucent glass out of the content layer, and depth comes from
// brighter elevated surfaces (HIG Dark Mode), so nothing decorative is drawn
// behind the content. The `intense` prop is kept so callers need not change.
export function Aurora(_props: { intense?: boolean }) {
  return <View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.root]} />;
}

const styles = StyleSheet.create({
  root: { backgroundColor: colors.bg },
});
