import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Screen } from "@/components/Screen";
import { Icon, IconName } from "@/components/Icon";
import { PressableScale, Reveal } from "@/components/ui";
import { useResponsive } from "@/lib/responsive";
import { fonts, radii, typeScale, useColors, useThemedStyles, type Palette } from "@/lib/theme";

const MODES: {
  key: string;
  route: "/browse" | "/drill" | "/plan";
  icon: IconName;
  title: string;
  desc: string;
}[] = [
  {
    key: "read",
    route: "/browse",
    icon: "eye",
    title: "Унших",
    desc: "Асуултыг нэг нэгээр нь тайлбартай уншина",
  },
  {
    key: "drill",
    route: "/drill",
    icon: "play",
    title: "Дасгал",
    desc: "Сэдэв сонгоод тестээр өөрийгөө шалгана",
  },
  {
    key: "plan",
    route: "/plan",
    icon: "calendar",
    title: "Төлөвлөгөө",
    desc: "Өдрийн зорилтоо товлож, дарааллаар гүйцэтгэнэ",
  },
];

export default function Subjects() {
  const colors = useColors();
  const styles = useThemedStyles(makeStyles);
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { gutter } = useResponsive();
  const [read, drill, plan] = MODES;

  const tile = (mode: (typeof MODES)[number], primary: boolean, delay: number, style: object) => (
    <Reveal key={mode.key} delay={delay} style={style}>
      <PressableScale
        onPress={() => router.push(mode.route)}
        scaleTo={0.97}
        accessibilityLabel={mode.title}
        style={styles.fill}
        contentStyle={styles.fill}
      >
        <View style={[styles.tile, primary && styles.tilePrimary]}>
          <View style={styles.tileTop}>
            <View style={[styles.iconWrap, primary && styles.iconWrapPrimary]}>
              <Icon name={mode.icon} size={22} color={primary ? colors.indigoDeep : colors.text} strokeWidth={2.2} />
            </View>
            <Icon name="arrowRight" size={20} color={primary ? colors.white : colors.dim} strokeWidth={2.2} />
          </View>
          <View>
            <Text
              numberOfLines={1}
              adjustsFontSizeToFit
              style={[styles.tileTitle, primary ? styles.tileTitleBig : null, primary && styles.onBrand]}
            >
              {mode.title}
            </Text>
            <Text numberOfLines={2} style={[styles.tileDesc, primary && styles.onBrandSoft]}>
              {mode.desc}
            </Text>
          </View>
        </View>
      </PressableScale>
    </Reveal>
  );

  return (
    <Screen scroll={false}>
      <View style={[styles.content, { paddingHorizontal: gutter, paddingBottom: insets.bottom + 104 }]}>
        <Reveal>
          <Text style={styles.title}>Сэдэв</Text>
          <Text style={styles.subtitle}>Уншиж ойлгоод, дасгалаар бататгаад, төлөвлөгөөгөөр давтана.</Text>
        </Reveal>
        <View style={styles.grid}>
          {tile(drill, true, 60, styles.big)}
          <View style={styles.row}>
            {tile(read, false, 120, styles.fill)}
            {tile(plan, false, 170, styles.fill)}
          </View>
        </View>
      </View>
    </Screen>
  );
}

const makeStyles = (colors: Palette) =>
  StyleSheet.create({
    content: { flex: 1 },
    fill: { flex: 1 },
    title: { fontFamily: fonts.display, ...typeScale.largeTitle, color: colors.text, letterSpacing: -1, marginTop: 14 },
    subtitle: { fontFamily: fonts.body, ...typeScale.subhead, color: colors.muted, marginTop: 4 },
    grid: { flex: 1, gap: 12, marginTop: 20 },
    big: { flex: 1.15 },
    row: { flex: 1, flexDirection: "row", gap: 12 },
    tile: {
      flex: 1,
      justifyContent: "space-between",
      borderRadius: radii.xl,
      backgroundColor: colors.card,
      padding: 18,
    },
    tilePrimary: { backgroundColor: colors.indigoDeep },
    tileTop: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
    iconWrap: {
      width: 48,
      height: 48,
      borderRadius: 24,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.cardStrong,
    },
    iconWrapPrimary: { backgroundColor: colors.white },
    tileTitle: { fontFamily: fonts.display, ...typeScale.title3, color: colors.text, letterSpacing: -0.4 },
    tileTitleBig: { ...typeScale.largeTitle, letterSpacing: -1 },
    tileDesc: { fontFamily: fonts.body, ...typeScale.footnote, color: colors.muted, marginTop: 4 },
    onBrand: { color: colors.white },
    onBrandSoft: { color: colors.onBrand(0.8) },
  });
