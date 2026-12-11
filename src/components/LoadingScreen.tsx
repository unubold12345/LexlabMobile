import React, { useEffect, useRef, useState } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  Easing,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { Aurora } from "@/components/Aurora";
import { Wordmark } from "@/components/ui";
import { useThemedStyles, type Palette } from "@/lib/theme";

// Launch screen: the name and a thin ice line, nothing else.
export function LoadingScreen({ ready = true, onFinish }: { ready?: boolean; onFinish: () => void }) {
  const styles = useThemedStyles(makeStyles);
  const [minElapsed, setMinElapsed] = useState(false);
  const progress = useSharedValue(0);
  const opacity = useSharedValue(1);
  const markOpacity = useSharedValue(0);
  const finished = useRef(false);

  useEffect(() => {
    const min = setTimeout(() => setMinElapsed(true), 1200);
    return () => clearTimeout(min);
  }, []);

  useEffect(() => {
    markOpacity.value = withTiming(1, { duration: 500 });
    progress.value = withTiming(0.86, { duration: 1100, easing: Easing.out(Easing.cubic) });
  }, [markOpacity, progress]);

  useEffect(() => {
    if (!minElapsed || !ready || finished.current) return;
    finished.current = true;
    progress.value = withTiming(1, { duration: 260, easing: Easing.out(Easing.cubic) });
    const t = setTimeout(() => {
      opacity.value = withTiming(0, { duration: 320, easing: Easing.in(Easing.cubic) }, (ok) => {
        if (ok) runOnJS(onFinish)();
      });
    }, 300);
    return () => clearTimeout(t);
  }, [minElapsed, ready, progress, opacity, onFinish]);

  const screenStyle = useAnimatedStyle(() => ({ opacity: opacity.value }));
  const markStyle = useAnimatedStyle(() => ({ opacity: markOpacity.value }));
  const barStyle = useAnimatedStyle(() => ({ width: `${progress.value * 100}%` }));

  return (
    <Animated.View style={[StyleSheet.absoluteFill, styles.root, screenStyle]}>
      <Aurora intense />
      <Animated.View style={markStyle}>
        <Wordmark size={30} stacked />
      </Animated.View>
      <View style={styles.track}>
        <Animated.View style={[styles.fill, barStyle]} />
      </View>
    </Animated.View>
  );
}

const makeStyles = (colors: Palette) =>
  StyleSheet.create({
    root: { backgroundColor: colors.bg, zIndex: 100, alignItems: "center", justifyContent: "center" },
    track: {
      width: 96,
      height: 2,
      borderRadius: 2,
      marginTop: 18,
      backgroundColor: colors.veil(0.1),
      overflow: "hidden",
    },
    fill: { height: 2, borderRadius: 2, backgroundColor: colors.accent },
  });
