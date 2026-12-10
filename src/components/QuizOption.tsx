import React, { useEffect } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, { Easing, useAnimatedStyle, useSharedValue, withSpring, withTiming } from "react-native-reanimated";
import { Icon } from "@/components/Icon";
import { fonts, radii, typeScale, useColors, useThemedStyles, type Palette } from "@/lib/theme";
import { tap } from "@/lib/haptics";

export type OptionState = "idle" | "selected" | "correct" | "wrong" | "dimmed";

type Tone = { border: string; bg: string; text: string; badgeBg: string; badgeText: string };

// Filled cards, no idle outline. State is carried by a solid badge plus a tinted fill and a
// coloured outline, so it never depends on colour alone (the check/cross icon also shows).
const optionTones = (colors: Palette): Record<OptionState, Tone> => {
  const onTone = colors.isDark ? colors.bg : colors.white;
  return {
    idle: {
      border: colors.card,
      bg: colors.card,
      text: colors.text,
      badgeBg: colors.cardStrong,
      badgeText: colors.muted,
    },
    selected: {
      border: colors.violet,
      bg: `${colors.violet}1f`,
      text: colors.text,
      badgeBg: colors.indigoDeep,
      badgeText: colors.white,
    },
    correct: {
      border: colors.emerald,
      bg: `${colors.emerald}24`,
      text: colors.text,
      badgeBg: colors.emerald,
      badgeText: onTone,
    },
    wrong: {
      border: colors.rose,
      bg: `${colors.rose}24`,
      text: colors.text,
      badgeBg: colors.rose,
      badgeText: onTone,
    },
    dimmed: {
      border: colors.card,
      bg: colors.card,
      text: colors.dim,
      badgeBg: colors.cardStrong,
      badgeText: colors.dim,
    },
  };
};

export function QuizOption({
  letter,
  text,
  state,
  disabled,
  showLetter = true,
  onPress,
}: {
  letter: string;
  text: string;
  state: OptionState;
  disabled?: boolean;
  showLetter?: boolean;
  onPress: () => void;
}) {
  const colors = useColors();
  const styles = useThemedStyles(makeStyles);
  const tone = optionTones(colors)[state];
  const border = useSharedValue(tone.border);
  const bg = useSharedValue(tone.bg);
  const scale = useSharedValue(1);

  useEffect(() => {
    border.value = withTiming(tone.border, { duration: 220, easing: Easing.out(Easing.quad) });
    bg.value = withTiming(tone.bg, { duration: 220, easing: Easing.out(Easing.quad) });
  }, [tone.border, tone.bg, border, bg]);

  const boxStyle = useAnimatedStyle(() => ({
    borderColor: border.value,
    backgroundColor: bg.value,
    transform: [{ scale: scale.value }],
  }));

  const showIcon = state === "correct" || state === "wrong";

  return (
    <Pressable
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={text}
      accessibilityState={{ disabled: !!disabled, selected: state === "selected" }}
      onPressIn={() => {
        scale.value = withSpring(0.985, { damping: 20, stiffness: 340 });
      }}
      onPressOut={() => {
        scale.value = withSpring(1, { damping: 16, stiffness: 260 });
      }}
      onPress={() => {
        tap();
        onPress();
      }}
    >
      <Animated.View style={[styles.row, boxStyle]}>
        {showLetter ? (
          <View style={[styles.badge, { backgroundColor: tone.badgeBg }]}>
            <Text style={[styles.letter, { color: tone.badgeText }]}>{letter}</Text>
          </View>
        ) : null}
        <Text style={[styles.text, { color: tone.text }]}>{text}</Text>
        {showIcon ? (
          <View style={styles.checkWrap}>
            <Icon name={state === "correct" ? "check" : "x"} size={17} color={state === "correct" ? colors.emerald : colors.rose} strokeWidth={2.4} />
          </View>
        ) : (
          <View style={styles.dot} />
        )}
      </Animated.View>
    </Pressable>
  );
}

const makeStyles = (colors: Palette) =>
  StyleSheet.create({
    row: {
      flexDirection: "row",
      alignItems: "center",
      gap: 14,
      paddingVertical: 16,
      paddingHorizontal: 16,
      borderRadius: radii.md,
      borderWidth: 1.5,
      minHeight: 64,
    },
    badge: { width: 32, height: 32, borderRadius: 16, alignItems: "center", justifyContent: "center" },
    letter: { fontFamily: fonts.bodyExtra, ...typeScale.footnote },
    text: { flex: 1, fontFamily: fonts.bodyMedium, fontSize: typeScale.callout.fontSize, lineHeight: 22 },
    dot: { width: 0, height: 0 },
    checkWrap: { width: 22, alignItems: "flex-end" },
  });
