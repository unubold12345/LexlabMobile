import React, { useEffect, useRef, useState } from "react";
import { Pressable, StyleProp, StyleSheet, Text, TextStyle, View, ViewStyle } from "react-native";
import Animated, {
  FadeInDown,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
  Easing,
  FadeIn,
} from "react-native-reanimated";
import { LinearGradient } from "expo-linear-gradient";
import { fonts, radii, typeScale, useColors, useThemedStyles, type Palette } from "@/lib/theme";
import { tap } from "@/lib/haptics";
import { Icon, IconName } from "@/components/Icon";
import { LogoMark } from "@/components/LogoMark";

export function PressableScale({
  children,
  onPress,
  style,
  contentStyle,
  disabled,
  haptic = true,
  scaleTo = 0.965,
  accessibilityLabel,
}: {
  children: React.ReactNode;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
  disabled?: boolean;
  haptic?: boolean;
  scaleTo?: number;
  accessibilityLabel?: string;
}) {
  const scale = useSharedValue(1);
  const animated = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return (
    <Pressable
      disabled={disabled}
      accessibilityLabel={accessibilityLabel}
      accessibilityRole={accessibilityLabel ? "button" : undefined}
      onPressIn={() => {
        scale.value = withSpring(scaleTo, { damping: 18, stiffness: 320 });
      }}
      onPressOut={() => {
        scale.value = withSpring(1, { damping: 16, stiffness: 260 });
      }}
      onPress={() => {
        if (disabled) return;
        if (haptic) tap();
        onPress?.();
      }}
      style={style}
    >
      <Animated.View style={[animated, contentStyle]}>{children}</Animated.View>
    </Pressable>
  );
}

export function GlassCard({
  children,
  style,
  padded = false,
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  padded?: boolean;
}) {
  const styles = useThemedStyles(makeStyles);
  return (
    <View style={[styles.glass, padded && { padding: 18 }, style]}>
      <View pointerEvents="none" style={styles.sheen} />
      {children}
    </View>
  );
}

export function Reveal({
  children,
  delay = 0,
  style,
}: {
  children: React.ReactNode;
  delay?: number;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <Animated.View entering={FadeInDown.delay(delay).duration(560)} style={style}>
      {children}
    </Animated.View>
  );
}

export function SectionHeader({
  title,
  caption,
  action,
  onAction,
}: {
  title: string;
  caption?: string;
  action?: string;
  onAction?: () => void;
}) {
  const colors = useColors();
  const styles = useThemedStyles(makeStyles);
  return (
    <View style={styles.sectionRow}>
      <View style={{ flex: 1 }}>
        <Text style={styles.sectionTitle}>{title}</Text>
        {caption ? <Text style={styles.sectionCaption}>{caption}</Text> : null}
      </View>
      {action ? (
        <PressableScale onPress={onAction} scaleTo={0.94}>
          <View style={styles.sectionAction}>
            <Text style={styles.sectionActionText}>{action}</Text>
            <Icon name="chevronRight" size={13} color={colors.dim} />
          </View>
        </PressableScale>
      ) : null}
    </View>
  );
}

export function Chip({
  label,
  active,
  onPress,
  icon,
}: {
  label: string;
  active?: boolean;
  onPress?: () => void;
  icon?: IconName;
}) {
  const colors = useColors();
  const styles = useThemedStyles(makeStyles);
  return (
    <PressableScale onPress={onPress} scaleTo={0.95}>
      {active ? (
        <View style={[styles.chip, styles.chipActive]}>
          {icon ? <Icon name={icon} size={13} color={colors.onCta} /> : null}
          <Text style={styles.chipTextActive}>{label}</Text>
        </View>
      ) : (
        <View style={styles.chip}>
          {icon ? <Icon name={icon} size={13} color={colors.muted} /> : null}
          <Text style={styles.chipText}>{label}</Text>
        </View>
      )}
    </PressableScale>
  );
}

export function ProgressBar({
  progress,
  height = 4,
  from,
  to,
  track,
}: {
  progress: number;
  height?: number;
  from?: string;
  to?: string;
  track?: string;
}) {
  const colors = useColors();
  const styles = useThemedStyles(makeStyles);
  const fillFrom = from ?? colors.gradAccent[0];
  const fillTo = to ?? colors.gradAccent[1];
  const trackColor = track ?? colors.track;
  const p = useSharedValue(0);
  useEffect(() => {
    p.value = withTiming(Math.max(0, Math.min(1, progress)), {
      duration: 700,
      easing: Easing.out(Easing.cubic),
    });
  }, [progress, p]);
  const fill = useAnimatedStyle(() => ({ width: `${p.value * 100}%` }));
  return (
    <View style={[styles.track, { height, borderRadius: height }]}>
      <View style={[StyleSheet.absoluteFill, { backgroundColor: trackColor, borderRadius: height }]} />
      <Animated.View style={[{ height, borderRadius: height, overflow: "hidden" }, fill]}>
        <LinearGradient
          colors={[fillFrom, fillTo]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={StyleSheet.absoluteFill}
        />
      </Animated.View>
    </View>
  );
}

export function CountUp({
  value,
  suffix = "",
  style,
  duration = 800,
}: {
  value: number;
  suffix?: string;
  style?: StyleProp<TextStyle>;
  duration?: number;
}) {
  const [display, setDisplay] = useState(value);
  const fromRef = useRef(value);
  const raf = useRef<number | null>(null);
  useEffect(() => {
    const from = fromRef.current;
    const to = value;
    fromRef.current = value;
    if (from === to) {
      setDisplay(to);
      return;
    }
    const start = Date.now();
    const tick = () => {
      const t = Math.min(1, (Date.now() - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay(Math.round(from + (to - from) * eased));
      if (t < 1) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => {
      if (raf.current) cancelAnimationFrame(raf.current);
    };
  }, [value, duration]);
  return (
    <Text style={style}>
      {display}
      {suffix}
    </Text>
  );
}

export function StatTile({
  icon,
  value,
  label,
  tint,
  delay = 0,
}: {
  icon: IconName;
  value: string;
  label: string;
  tint?: string;
  delay?: number;
}) {
  const colors = useColors();
  const styles = useThemedStyles(makeStyles);
  const tone = tint ?? colors.lilac;
  return (
    <Reveal delay={delay} style={{ flex: 1 }}>
      <GlassCard style={styles.statCard}>
        <View style={[styles.statIcon, { backgroundColor: `${tone}24` }]}>
          <Icon name={icon} size={14} color={tone} />
        </View>
        <Text style={styles.statValue}>{value}</Text>
        <Text style={styles.statLabel}>{label}</Text>
      </GlassCard>
    </Reveal>
  );
}

export function Tag({ text, tint }: { text: string; tint?: string }) {
  const colors = useColors();
  const styles = useThemedStyles(makeStyles);
  const tone = tint ?? colors.lilac;
  return (
    <View style={[styles.tag, { backgroundColor: `${tone}24` }]}>
      <Text style={[styles.tagText, { color: tone }]}>{text}</Text>
    </View>
  );
}

export function ScreenTitle({ title, subtitle }: { title: string; subtitle?: string }) {
  const styles = useThemedStyles(makeStyles);
  return (
    <Reveal>
      <Text style={styles.screenTitle}>{title}</Text>
      {subtitle ? <Text style={styles.screenSubtitle}>{subtitle}</Text> : null}
    </Reveal>
  );
}

export function EmptyNote({ text }: { text: string }) {
  const colors = useColors();
  const styles = useThemedStyles(makeStyles);
  return (
    <Animated.View entering={FadeIn.duration(400)}>
      <GlassCard style={styles.empty}>
        <Icon name="sparkles" size={20} color={colors.dim} />
        <Text style={styles.emptyText}>{text}</Text>
      </GlassCard>
    </Animated.View>
  );
}

// The brand: the original Lexlab mark with the name in heavy type beside it, or under it
// when `stacked` (login, launch).
export function Wordmark({
  size = 19,
  mark = true,
  stacked = false,
  style,
}: {
  size?: number;
  mark?: boolean;
  stacked?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const styles = useThemedStyles(makeStyles);
  return (
    <View style={[stacked ? styles.brandStacked : styles.brandRow, style]} accessibilityRole="header">
      {mark ? <LogoMark size={Math.round(size * (stacked ? 2.3 : 1.35))} /> : null}
      <Text style={[styles.wordmark, { fontSize: size, lineHeight: Math.round(size * 1.2) }]}>Lexlab</Text>
    </View>
  );
}

// Opal's wide glass pill ("Start Timer"): the one main action of a screen.
export function PillButton({
  label,
  icon,
  onPress,
  disabled,
  variant = "primary",
  style,
}: {
  label: string;
  icon?: IconName;
  onPress?: () => void;
  disabled?: boolean;
  /** primary: solid pill. glass: Opal's frosted "Start Timer" pill with the ice light. quiet: a faint outline pill. */
  variant?: "primary" | "glass" | "quiet";
  style?: StyleProp<ViewStyle>;
}) {
  const colors = useColors();
  const styles = useThemedStyles(makeStyles);
  const kind = variant;
  const ink = kind === "primary" ? colors.onCta : colors.text;
  const glassEdgeStop = colors.isDark ? colors.veil(0.1) : colors.glass;
  return (
    <PressableScale onPress={onPress} disabled={disabled} scaleTo={0.97} accessibilityLabel={label} style={style}>
      <View
        style={[
          styles.pill,
          kind === "primary" ? styles.pillPrimary : kind === "glass" ? styles.pillGlass : styles.pillQuiet,
          disabled && styles.pillDisabled,
        ]}
      >
        {kind === "glass" ? (
          <LinearGradient
            colors={[glassEdgeStop, colors.glassSheen, glassEdgeStop]}
            locations={[0, 0.5, 1]}
            start={{ x: 0, y: 0.5 }}
            end={{ x: 1, y: 0.5 }}
            style={StyleSheet.absoluteFill}
          />
        ) : null}
        {icon ? <Icon name={icon} size={13} color={ink} /> : null}
        <Text style={[styles.pillText, { color: ink }]}>{label}</Text>
      </View>
    </PressableScale>
  );
}

// One frosted card holding plain rows with hairlines between them (Opal's "Insights" card),
// used instead of grids of boxes.
export function ListCard({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  const styles = useThemedStyles(makeStyles);
  const rows = React.Children.toArray(children).filter(Boolean);
  return (
    <GlassCard style={style}>
      {rows.map((row, i) => (
        <View key={i}>
          {i > 0 ? <View style={styles.rowLine} /> : null}
          {row}
        </View>
      ))}
    </GlassCard>
  );
}

export function ListRow({
  icon,
  iconTint,
  title,
  subtitle,
  value,
  valueTint,
  onPress,
  chevron = true,
  children,
}: {
  icon?: IconName;
  iconTint?: string;
  title: string;
  subtitle?: string;
  value?: string;
  valueTint?: string;
  onPress?: () => void;
  chevron?: boolean;
  children?: React.ReactNode;
}) {
  const colors = useColors();
  const styles = useThemedStyles(makeStyles);
  const body = (
    <View style={styles.listRow}>
      {icon ? <Icon name={icon} size={16} color={iconTint ?? colors.accent} /> : null}
      <View style={styles.listRowBody}>
        <Text numberOfLines={2} style={styles.listRowTitle}>
          {title}
        </Text>
        {subtitle ? (
          <Text numberOfLines={1} style={styles.listRowSub}>
            {subtitle}
          </Text>
        ) : null}
        {children}
      </View>
      {value ? <Text style={[styles.listRowValue, valueTint ? { color: valueTint } : null]}>{value}</Text> : null}
      {onPress && chevron ? <Icon name="chevronRight" size={14} color={colors.dim} /> : null}
    </View>
  );
  if (!onPress) return body;
  return (
    <PressableScale onPress={onPress} scaleTo={0.985} accessibilityLabel={title}>
      {body}
    </PressableScale>
  );
}

// Small uppercase label above a value (Opal's "SCORE", "SCREEN TIME").
export function Label({ children, style }: { children: React.ReactNode; style?: StyleProp<TextStyle> }) {
  const styles = useThemedStyles(makeStyles);
  return <Text style={[styles.label, style]}>{children}</Text>;
}

const makeStyles = (colors: Palette) =>
  StyleSheet.create({
    // Opal's frosted card: a slightly lifted dark fill with a hairline light edge.
    glass: {
      backgroundColor: colors.card,
      borderWidth: StyleSheet.hairlineWidth * 2,
      borderColor: colors.border,
      borderRadius: radii.lg,
      overflow: "hidden",
    },
    sheen: { display: "none" },
    sectionRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginTop: 26,
      marginBottom: 10,
    },
    sectionTitle: { fontFamily: fonts.bodyMedium, ...typeScale.subhead, color: colors.dim },
    sectionCaption: { fontFamily: fonts.body, ...typeScale.footnote, color: colors.dim, marginTop: 2 },
    sectionAction: { flexDirection: "row", alignItems: "center", gap: 2 },
    sectionActionText: { fontFamily: fonts.bodyMedium, ...typeScale.subhead, color: colors.muted },
    chip: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      paddingHorizontal: 13,
      paddingVertical: 8,
      borderRadius: radii.pill,
      backgroundColor: colors.glass,
      borderWidth: StyleSheet.hairlineWidth * 2,
      borderColor: colors.glassEdge,
    },
    chipActive: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      paddingHorizontal: 13,
      paddingVertical: 8,
      borderRadius: radii.pill,
      backgroundColor: colors.cta,
      borderWidth: StyleSheet.hairlineWidth * 2,
      borderColor: colors.cta,
    },
    chipText: { fontFamily: fonts.bodyMedium, ...typeScale.subhead, color: colors.muted },
    chipTextActive: { fontFamily: fonts.bodySemi, ...typeScale.subhead, color: colors.onCta },
    track: { width: "100%", overflow: "hidden" },
    statCard: { padding: 14, gap: 6 },
    statIcon: { width: 26, height: 26, borderRadius: 13, alignItems: "center", justifyContent: "center" },
    statValue: { fontFamily: fonts.display, ...typeScale.title1, color: colors.accent, letterSpacing: -0.4 },
    statLabel: {
      fontFamily: fonts.bodyMedium,
      ...typeScale.caption2,
      color: colors.muted,
      letterSpacing: 0.6,
      textTransform: "uppercase",
    },
    tag: { alignSelf: "flex-start", borderRadius: radii.pill, paddingHorizontal: 8, paddingVertical: 4 },
    tagText: { fontFamily: fonts.bodySemi, ...typeScale.caption2, letterSpacing: 0.5, textTransform: "uppercase" },
    screenKicker: { display: "none" },
    screenTitle: { fontFamily: fonts.display, ...typeScale.title1, color: colors.text, letterSpacing: -0.4 },
    screenSubtitle: { fontFamily: fonts.body, ...typeScale.subhead, color: colors.dim, marginTop: 4 },
    brandRow: { flexDirection: "row", alignItems: "center", gap: 8 },
    brandStacked: { alignItems: "center", gap: 14 },
    wordmark: { fontFamily: fonts.brand, color: colors.text, letterSpacing: -0.6 },
    pill: {
      height: 46,
      borderRadius: radii.pill,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
      paddingHorizontal: 22,
      borderWidth: StyleSheet.hairlineWidth * 2,
    },
    pillPrimary: { backgroundColor: colors.cta, borderColor: colors.cta },
    pillGlass: {
      backgroundColor: colors.isDark ? colors.veil(0.06) : colors.glass,
      borderColor: colors.isDark ? colors.veil(0.26) : colors.glassEdge,
      overflow: "hidden",
    },
    pillQuiet: { backgroundColor: colors.glass, borderColor: colors.glassEdge },
    pillDisabled: { opacity: 0.4 },
    pillText: { fontFamily: fonts.bodySemi, ...typeScale.callout },
    rowLine: { height: StyleSheet.hairlineWidth * 2, backgroundColor: colors.borderSoft, marginLeft: 16 },
    listRow: { flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 16, paddingVertical: 13 },
    listRowBody: { flex: 1, minWidth: 0 },
    listRowTitle: { fontFamily: fonts.bodyMedium, ...typeScale.callout, color: colors.text },
    listRowSub: { fontFamily: fonts.body, ...typeScale.footnote, color: colors.dim, marginTop: 2 },
    listRowValue: { fontFamily: fonts.bodyMedium, ...typeScale.subhead, color: colors.accent },
    label: {
      fontFamily: fonts.bodyMedium,
      ...typeScale.caption2,
      color: colors.dim,
      letterSpacing: 0.8,
      textTransform: "uppercase",
    },
    empty: { padding: 16, flexDirection: "row", alignItems: "center", gap: 10 },
    emptyText: { fontFamily: fonts.body, ...typeScale.subhead, color: colors.muted, flex: 1 },
  });
