import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, { FadeIn, FadeOut } from "react-native-reanimated";
import { BlurView } from "expo-blur";
import type { BottomTabBarProps } from "expo-router/js-tabs";
import { Icon, IconName } from "@/components/Icon";
import { useResponsive } from "@/lib/responsive";
import { fonts, radii, useColors, useThemedStyles, type Palette } from "@/lib/theme";
import { tap } from "@/lib/haptics";

const TABS: { name: string; icon: IconName; label: string }[] = [
  { name: "index", icon: "home", label: "Нүүр" },
  { name: "subjects", icon: "book", label: "Сэдэв" },
  { name: "practice", icon: "bolt", label: "Дасгал" },
  { name: "profile", icon: "user", label: "Профайл" },
];

export function FloatingTabBar({ state, emitter, navigateToTab, insets }: BottomTabBarProps) {
  const activeName = state.routes[state.index]?.name;
  const { isTablet, isLargeTablet } = useResponsive();
  const colors = useColors();
  const styles = useThemedStyles(makeStyles);
  const barMaxWidth = isLargeTablet ? 720 : isTablet ? 640 : 9999;

  return (
    // Floats above the content as a glass capsule (Apple HIG Tab bars, Materials).
    <View pointerEvents="box-none" style={[styles.wrap, { bottom: Math.max(insets.bottom, 10) }]} testID="tab-bar">
      <View style={[styles.shadow, { width: "100%", maxWidth: barMaxWidth }]} testID="tab-bar-surface">
        <BlurView intensity={70} tint={colors.blurTint} style={styles.bar}>
          <View style={styles.barTint} />
          <View style={[styles.row, isTablet && styles.rowTablet]}>
            {TABS.map((tab) => {
              const route = state.routes.find((r) => r.name === tab.name);
              if (!route) return null;
              const isFocused = activeName === tab.name;
              return (
                <Pressable
                  key={tab.name}
                  onPress={() => {
                    tap();
                    const event = emitter.emit({
                      type: "tabPress",
                      target: route.key,
                      canPreventDefault: true,
                    });
                    if (!isFocused && !event.defaultPrevented) {
                      navigateToTab(route.key);
                    }
                  }}
                  onLongPress={() =>
                    emitter.emit({ type: "tabLongPress", target: route.key })
                  }
                  style={styles.tab}
                >
                  <View style={[styles.tabInner, isTablet && styles.tabInnerTablet]}>
                    {isFocused ? (
                      <Animated.View
                        entering={FadeIn.duration(160)}
                        exiting={FadeOut.duration(120)}
                        style={styles.activePill}
                      >
                        <View style={styles.activeSheen} />
                      </Animated.View>
                    ) : null}
                    <Icon
                      name={tab.icon}
                      size={isTablet ? 21 : 19}
                      color={isFocused ? colors.accent : colors.dim}
                      strokeWidth={isFocused ? 2.3 : 1.8}
                    />
                    <Text
                      style={[
                        styles.label,
                        isTablet && styles.labelTablet,
                        isFocused && styles.labelActive,
                      ]}
                    >
                      {tab.label}
                    </Text>
                  </View>
                </Pressable>
              );
            })}
          </View>
        </BlurView>
      </View>
    </View>
  );
}

const makeStyles = (colors: Palette) =>
  StyleSheet.create({
    wrap: { position: "absolute", left: 28, right: 28, alignItems: "center" },
    shadow: {
      shadowColor: colors.shadow,
      shadowOpacity: colors.isDark ? 0.5 : 0.12,
      shadowRadius: 18,
      shadowOffset: { width: 0, height: 8 },
      elevation: 16,
      borderRadius: radii.pill,
    },
    // A small frosted capsule, like Opal's glass pills.
    bar: {
      overflow: "hidden",
      borderRadius: radii.pill,
      borderWidth: StyleSheet.hairlineWidth * 2,
      borderColor: colors.veil(0.14),
    },
    barTint: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: colors.barTint },
    row: { width: "100%", flexDirection: "row", height: 56, alignItems: "center", paddingHorizontal: 5 },
    rowTablet: { height: 62, paddingHorizontal: 10 },
    tab: { flex: 1, height: 46, alignItems: "center", justifyContent: "center" },
    tabInner: { alignItems: "center", justifyContent: "center", gap: 2, paddingHorizontal: 12, paddingVertical: 5, borderRadius: radii.pill },
    tabInnerTablet: { gap: 3, paddingHorizontal: 20, paddingVertical: 7 },
    activePill: { display: "none" },
    activeSheen: { display: "none" },
    label: { fontFamily: fonts.bodyMedium, fontSize: 10, letterSpacing: 0.1, color: colors.dim },
    labelTablet: { fontSize: 11 },
    labelActive: { color: colors.text },
  });
