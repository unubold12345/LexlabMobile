import React, { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Svg, { Circle, Defs, LinearGradient, Stop } from "react-native-svg";
import Animated, { Easing, useAnimatedProps, useSharedValue, withTiming } from "react-native-reanimated";
import { useColors } from "@/lib/theme";

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

export function ProgressRing({
  size = 120,
  stroke = 9,
  progress,
  from,
  to,
  track,
  children,
}: {
  size?: number;
  stroke?: number;
  progress: number;
  from?: string;
  to?: string;
  track?: string;
  children?: React.ReactNode;
}) {
  const colors = useColors();
  const ringFrom = from ?? colors.gradAccent[0];
  const ringTo = to ?? colors.gradAccent[1];
  const ringTrack = track ?? colors.veil(0.08);
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const p = useSharedValue(0);
  useEffect(() => {
    p.value = withTiming(Math.max(0, Math.min(1, progress)), {
      duration: 1000,
      easing: Easing.out(Easing.cubic),
    });
  }, [progress, p]);
  const animatedProps = useAnimatedProps(() => ({
    strokeDashoffset: c * (1 - p.value),
  }));
  return (
    <View style={{ width: size, height: size, alignItems: "center", justifyContent: "center" }}>
      <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
        <Defs>
          <LinearGradient id="lexlab-ring" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor={ringFrom} />
            <Stop offset="1" stopColor={ringTo} />
          </LinearGradient>
        </Defs>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={ringTrack} strokeWidth={stroke} fill="none" />
        <AnimatedCircle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke="url(#lexlab-ring)"
          strokeWidth={stroke}
          strokeLinecap="round"
          fill="none"
          strokeDasharray={`${c} ${c}`}
          animatedProps={animatedProps}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </Svg>
      {children}
    </View>
  );
}
