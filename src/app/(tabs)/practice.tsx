import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Screen } from "@/components/Screen";
import { Icon, IconName } from "@/components/Icon";
import { PressableScale, Reveal } from "@/components/ui";
import { useBank } from "@/lib/bank";
import { useProgress } from "@/lib/progress";
import { useResponsive } from "@/lib/responsive";
import { fonts, radii, typeScale, useColors, useThemedStyles, type Palette } from "@/lib/theme";

type Mode = {
  key: string;
  route: "/exam-setup" | "/saved" | "/mistakes" | "/custom";
  icon: IconName;
  title: string;
  desc: string;
};

const MODES: Mode[] = [
  {
    key: "exam",
    route: "/exam-setup",
    icon: "target",
    title: "Шалгалт",
    desc: "Ангилал, төрөл, тоогоо сонгоод шалгалт эсвэл сургалт эхлүүлнэ",
  },
  {
    key: "saved",
    route: "/saved",
    icon: "bookmark",
    title: "Хадгалсан",
    desc: "Түр зогсоосон шалгалтаа явсан газраасаа үргэлжлүүлнэ",
  },
  {
    key: "mistakes",
    route: "/mistakes",
    icon: "trending",
    title: "Их алддаг",
    desc: "Алдсан асуултаа цуглуулж, зөвхөн тэдгээрээр дахин давтана",
  },
  {
    key: "custom",
    route: "/custom",
    icon: "layers",
    title: "Угсрах",
    desc: "Сэдэв тус бүрээс тоогоо сонгож өөрийн шалгалтаа угсарна",
  },
];

export default function Practice() {
  const colors = useColors();
  const styles = useThemedStyles(makeStyles);
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const bank = useBank();
  const progress = useProgress();
  const wrongCount = Object.keys(progress.wrong).length;
  const { gutter } = useResponsive();
  const [exam, saved, mistakes, custom] = MODES;

  const tile = (mode: Mode, primary: boolean, delay: number, style: object, horizontal = false) => (
    <Reveal key={mode.key} delay={delay} style={style}>
      <PressableScale onPress={() => router.push(mode.route)} scaleTo={0.97} style={styles.fill} contentStyle={styles.fill} accessibilityLabel={mode.title}>
        <View style={[styles.tile, primary && styles.tilePrimary, horizontal && styles.tileRow]}>
          <View style={[styles.iconWrap, primary && styles.iconWrapPrimary]}>
            <Icon name={mode.icon} size={22} color={primary ? colors.indigoDeep : colors.text} strokeWidth={2.2} />
          </View>
          <View style={horizontal ? styles.fill : undefined}>
            <Text style={[styles.tileTitle, primary && styles.onBrand]}>{mode.title}</Text>
            <Text numberOfLines={2} style={[styles.tileDesc, primary && styles.onBrandSoft]}>
              {mode.desc}
            </Text>
          </View>
          {horizontal ? <Icon name="arrowRight" size={20} color={primary ? colors.white : colors.dim} strokeWidth={2.2} /> : null}
        </View>
      </PressableScale>
    </Reveal>
  );

  return (
    <Screen scroll={false}>
      <View style={[styles.content, { paddingHorizontal: gutter, paddingBottom: insets.bottom + 104 }]}>
        <Reveal>
          <View style={styles.titleRow}>
            <Text style={styles.title}>Дасгал</Text>
            <PressableScale onPress={() => void bank.refresh()} scaleTo={0.94} accessibilityLabel="Асуултын санг шинэчлэх">
              <View style={styles.sync}>
                <View style={[styles.syncDot, { backgroundColor: bank.lastError ? colors.rose : bank.live ? colors.emerald : colors.amber }]} />
                <Text style={styles.syncText}>
                  {bank.maintenance ? "Шинэчлэлт" : bank.lastError ? "Сан алдаатай" : bank.live ? "Онлайн сан" : "Локал сан"}
                </Text>
                <Icon name="refresh" size={13} color={colors.dim} />
              </View>
            </PressableScale>
          </View>
          <Text style={styles.subtitle}>
            {bank.total.toLocaleString()} асуулт · {wrongCount} алдсан
          </Text>
        </Reveal>

        <View style={styles.grid}>
          {tile(exam, true, 60, styles.fill, true)}
          <View style={styles.row}>
            {tile(saved, false, 110, styles.fill)}
            {tile(mistakes, false, 150, styles.fill)}
          </View>
          {tile(custom, false, 190, styles.fill, true)}
        </View>

        <Reveal delay={240}>
          <View style={styles.tip}>
            <Icon name="sparkles" size={14} color={colors.dim} />
            <Text style={styles.tipText}>Бүх горимд хариултын дарааллыг холино — шалгалт бүр өөр байна.</Text>
          </View>
        </Reveal>
      </View>
    </Screen>
  );
}

const makeStyles = (colors: Palette) =>
  StyleSheet.create({
    content: { flex: 1 },
    fill: { flex: 1 },
    titleRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 14 },
    title: { fontFamily: fonts.display, ...typeScale.largeTitle, color: colors.text, letterSpacing: -1 },
    subtitle: { fontFamily: fonts.body, ...typeScale.subhead, color: colors.muted, marginTop: 4 },
    sync: { flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 12, paddingVertical: 8, borderRadius: radii.pill, backgroundColor: colors.card },
    syncDot: { width: 7, height: 7, borderRadius: 4 },
    syncText: { fontFamily: fonts.bodySemi, ...typeScale.caption1, color: colors.muted },
    grid: { flex: 1, gap: 12, marginTop: 20 },
    row: { flex: 1.25, flexDirection: "row", gap: 12 },
    tile: { flex: 1, justifyContent: "space-between", borderRadius: radii.xl, backgroundColor: colors.card, padding: 18, gap: 10 },
    tileRow: { flexDirection: "row", alignItems: "center", justifyContent: "flex-start", gap: 14 },
    tilePrimary: { backgroundColor: colors.indigoDeep },
    iconWrap: { width: 48, height: 48, borderRadius: 24, alignItems: "center", justifyContent: "center", backgroundColor: colors.cardStrong },
    iconWrapPrimary: { backgroundColor: colors.white },
    tileTitle: { fontFamily: fonts.display, ...typeScale.title2, color: colors.text, letterSpacing: -0.4 },
    tileDesc: { fontFamily: fonts.body, ...typeScale.footnote, color: colors.muted, marginTop: 3 },
    onBrand: { color: colors.white },
    onBrandSoft: { color: colors.onBrand(0.8) },
    tip: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 14 },
    tipText: { flex: 1, fontFamily: fonts.body, ...typeScale.caption1, color: colors.dim },
  });
