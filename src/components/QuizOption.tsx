import React, { useEffect } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, { Easing, useAnimatedStyle, useSharedValue, withSpring, withTiming } from "react-native-reanimated";
import { Icon } from "@/components/Icon";
import { colors, fonts, radii } from "@/lib/theme";
import { tap } from "@/lib/haptics";

export type OptionState = "idle" | "selected" | "correct" | "wrong" | "dimmed";

const TONES: Record<OptionState, { border: string; bg: string; text: string; badgeBg: string; badgeText: string }> = {
  idle: {
    border: colors.border,
    bg: colors.surface,
    text: colors.text,
    badgeBg: colors.surfaceHigh,
    badgeText: colors.muted,
  },
  selected: {
    border: colors.accent,
    bg: "rgba(109,124,255,0.14)",
    text: colors.white,
    badgeBg: colors.accent,
    badgeText: colors.onAccent,
  },
  correct: {
    border: "rgba(48,209,88,0.8)",
    bg: "rgba(48,209,88,0.13)",
    text: colors.white,
    badgeBg: "rgba(48,209,88,0.28)",
    badgeText: colors.emerald,
  },
  wrong: {
    border: "rgba(255,66,69,0.8)",
    bg: "rgba(255,66,69,0.13)",
    text: colors.white,
    badgeBg: "rgba(255,66,69,0.28)",
    badgeText: colors.rose,
  },
  dimmed: {
    border: colors.borderSoft,
    bg: colors.surface,
    text: colors.disabled,
    badgeBg: colors.surface,
    badgeText: colors.disabled,
  },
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
  const tone = TONES[state];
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

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 15,
    paddingHorizontal: 15,
    borderRadius: radii.md,
    borderWidth: 1.2,
    minHeight: 60,
  },
  badge: { width: 28, height: 28, borderRadius: 9, alignItems: "center", justifyContent: "center" },
  letter: { fontFamily: fonts.bodyBold, fontSize: 12.5 },
  text: { flex: 1, fontFamily: fonts.bodyMedium, fontSize: 14, lineHeight: 21 },
  dot: { width: 4, height: 4, borderRadius: 2, backgroundColor: colors.surfaceHighest, marginRight: 4 },
  checkWrap: { width: 22, alignItems: "flex-end" },
});
