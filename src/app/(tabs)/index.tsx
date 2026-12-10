import React, { useMemo } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { Screen } from "@/components/Screen";
import { Icon } from "@/components/Icon";
import { NotificationBell } from "@/components/NotificationBell";
import { ProgressRing } from "@/components/ProgressRing";
import {
  EmptyNote,
  GlassCard,
  PressableScale,
  ProgressBar,
  Reveal,
  SectionHeader,
  Tag,
} from "@/components/ui";
import { useBank } from "@/lib/bank";
import { useExam } from "@/lib/exam";
import { useProgress } from "@/lib/progress";
import { useResponsive } from "@/lib/responsive";
import { greeting, relativeDay } from "@/lib/format";
import { fonts, radii, typeScale, useColors, useThemedStyles, type Palette } from "@/lib/theme";

const subjectTints = (colors: Palette) => [colors.lilac];

function shortName(name: string): string {
  return name.replace(/^\d+\.\s+/, "");
}

export default function Home() {
  const colors = useColors();
  const styles = useThemedStyles(makeStyles);
  const bank = useBank();
  const exam = useExam();
  const progress = useProgress();
  const router = useRouter();
  const { width, gutter, maxContentWidth, isTablet, columns } = useResponsive();
  const gridWidth = Math.min(width, maxContentWidth) - gutter * 2;
  const subjectCardWidth = Math.floor((gridWidth - 12 * (columns - 1)) / columns);

  const heroMain = bank.mains[0];
  const answeredInMain = useMemo(() => {
    if (!heroMain) return 0;
    return bank.questions.reduce(
      (n, q) => n + (q.category === heroMain.name && progress.answered[q.id] ? 1 : 0),
      0
    );
  }, [bank.questions, heroMain, progress.answered]);
  const heroCoverage = answeredInMain / Math.max(1, heroMain?.total ?? 0);
  const maxWeek = Math.max(1, ...progress.week.map((d) => d.count));
  const latest = progress.history.slice(0, 2);
  const initial = progress.name.trim().charAt(0).toUpperCase() || "L";

  const startQuiz = (main: string, mode: "practice" | "exam", count = 10) => {
    router.push({ pathname: "/quiz", params: { main, count: String(count), mode } });
  };

  const tints = subjectTints(colors);
  const subjectCards = bank.mains.map((main, i) => {
    const answered = bank.questions.reduce(
      (n, q) => n + (q.category === main.name && progress.answered[q.id] ? 1 : 0),
      0
    );
    const tint = tints[i % tints.length];
    return (
      <Reveal
        key={main.name}
        delay={80 + i * 50}
        style={isTablet ? { width: subjectCardWidth } : undefined}
      >
        <PressableScale onPress={() => startQuiz(main.name, "practice", 10)}>
          <GlassCard style={[styles.subjectCard, isTablet && styles.subjectCardTablet]}>
            <View style={[styles.subjectIcon, { backgroundColor: `${tint}26` }]}>
              <Text style={[styles.subjectLetter, { color: tint }]}>{shortName(main.name).charAt(0)}</Text>
            </View>
            <Text numberOfLines={2} style={styles.subjectName}>
              {shortName(main.name)}
            </Text>
            <Text style={styles.subjectCount}>{main.total.toLocaleString()} асуулт</Text>
            <View style={styles.subjectProgress}>
              <View style={{ flex: 1 }}>
                <ProgressBar progress={answered / Math.max(1, main.total)} height={4} from={tint} to={tint} />
              </View>
              <Text style={styles.subjectPct}>{Math.round((answered / Math.max(1, main.total)) * 100)}%</Text>
            </View>
          </GlassCard>
        </PressableScale>
      </Reveal>
    );
  });

  const wrongCount = Object.keys(progress.wrong).length;
  const openWrong = () =>
    router.push(
      wrongCount > 0
        ? { pathname: "/quiz", params: { main: "all", count: String(Math.min(10, wrongCount)), mode: "practice", source: "wrong" } }
        : "/practice"
    );
  const openSaved = () =>
    router.push(
      progress.bookmarks.length > 0
        ? {
            pathname: "/quiz",
            params: { main: "all", count: String(Math.min(10, progress.bookmarks.length)), mode: "practice", source: "bookmarked" },
          }
        : "/practice"
    );

  return (
    <Screen>
      <Reveal>
        <View style={styles.topBar}>
          {exam.edition ? (
            <PressableScale onPress={() => router.push("/exams")} scaleTo={0.96} accessibilityLabel="Шалгалт солих" style={styles.editionWrap}>
              <View style={styles.editionChip}>
                <Text style={styles.editionYear} numberOfLines={1}>
                  {exam.edition.year}
                </Text>
                <Text style={styles.editionTitle} numberOfLines={1}>
                  {exam.edition.examTitle}
                </Text>
                <Icon name="chevronRight" size={14} color={colors.dim} />
              </View>
            </PressableScale>
          ) : (
            <View style={styles.editionWrap} />
          )}
          <View style={styles.topActions}>
            <NotificationBell />
            <PressableScale onPress={() => router.push("/profile")} scaleTo={0.92} accessibilityLabel="Профайл">
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>{initial}</Text>
              </View>
            </PressableScale>
          </View>
        </View>

        <Text style={styles.hello}>{greeting()},</Text>
        <Text style={styles.name} numberOfLines={1}>
          {progress.name}
        </Text>
        <PressableScale onPress={() => void bank.refresh()} scaleTo={0.98}>
          <View style={styles.libraryRow}>
            <View style={[styles.libraryDot, bank.lastError && { backgroundColor: colors.rose }]} />
            <Text style={[styles.libraryText, bank.lastError && { color: colors.rose }]}>
              {bank.maintenance
                ? "Lexlab шинэчлэгдэж байна · Дахин оролдох"
                : bank.lastError
                ? "Асуултын сан татагдсангүй · Дахин оролдох"
                : `${bank.total.toLocaleString()} асуулт · ${bank.mains.length} сэдэв`}
            </Text>
            {bank.live ? <Tag text="Шинэ" tint={colors.emerald} /> : null}
          </View>
        </PressableScale>
      </Reveal>

      {/* Bento grid: one saturated focus tile, then smaller tiles of different sizes. */}
      <Reveal delay={60}>
        <PressableScale onPress={() => startQuiz(heroMain?.name ?? "all", "practice", 10)} scaleTo={0.985}>
          <View style={[styles.focus, isTablet && styles.focusTablet]}>
            <View style={styles.focusBody}>
              <Text style={styles.focusEyebrow}>Өнөөдрийн фокус</Text>
              <Text numberOfLines={2} style={[styles.focusTitle, isTablet && styles.focusTitleTablet]}>
                {shortName(heroMain?.name ?? "Нийтийн эрх зүй")}
              </Text>
              <Text style={styles.focusMeta}>
                {(heroMain?.total ?? 0).toLocaleString()} асуулт · {heroMain?.subs.length ?? 0} дэд сэдэв
              </Text>
              <View style={styles.focusButton}>
                <Icon name="play" size={13} color={colors.indigoDeep} strokeWidth={2.6} />
                <Text style={styles.focusButtonText}>Эхлэх</Text>
              </View>
            </View>
            <ProgressRing
              size={isTablet ? 124 : 100}
              stroke={isTablet ? 10 : 9}
              progress={heroCoverage}
              from={colors.white}
              to={colors.white}
              track={colors.onBrand(0.22)}
            >
              <Text style={styles.focusRingValue}>{Math.round(heroCoverage * 100)}%</Text>
              <Text style={styles.focusRingLabel}>{answeredInMain} үзсэн</Text>
            </ProgressRing>
          </View>
        </PressableScale>
      </Reveal>

      <View style={styles.row}>
        <Reveal delay={100} style={styles.flex}>
          <View style={[styles.tile, styles.tileTall]}>
            <View style={[styles.tileIcon, { backgroundColor: `${colors.amberDeep}26` }]}>
              <Icon name="flame" size={18} color={colors.amberDeep} strokeWidth={2.2} />
            </View>
            <View>
              <Text style={styles.tileBig}>{progress.streak}</Text>
              <Text style={styles.tileLabel}>өдрийн цуваа</Text>
            </View>
          </View>
        </Reveal>
        <View style={[styles.flex, styles.stack]}>
          <Reveal delay={140}>
            <View style={styles.tile}>
              <View style={styles.tileHead}>
                <Text style={styles.tileLabel}>XP оноо</Text>
                <Icon name="bolt" size={16} color={colors.lilac} strokeWidth={2.2} />
              </View>
              <Text style={styles.tileValue}>{progress.xp}</Text>
            </View>
          </Reveal>
          <Reveal delay={180}>
            <View style={styles.tile}>
              <View style={styles.tileHead}>
                <Text style={styles.tileLabel}>Нарийвчлал</Text>
                <Icon name="target" size={16} color={colors.emerald} strokeWidth={2.2} />
              </View>
              <Text style={styles.tileValue}>{progress.accuracyPct}%</Text>
            </View>
          </Reveal>
        </View>
      </View>

      <Reveal delay={200}>
        <PressableScale onPress={() => startQuiz("all", "exam", 10)} scaleTo={0.985}>
          <View style={[styles.tile, styles.examTile]}>
            <View style={styles.examIcon}>
              <Icon name="bolt" size={22} color={colors.bg} strokeWidth={2.4} />
            </View>
            <View style={styles.flex}>
              <Text style={styles.examTitle}>10 асуултын сорил</Text>
              <Text style={styles.examMeta}>Холимог · хугацаатай · үр дүнгийн шинжилгээ</Text>
            </View>
            <Icon name="arrowRight" size={20} color={colors.text} strokeWidth={2.2} />
          </View>
        </PressableScale>
      </Reveal>

      <Reveal delay={220}>
        <View style={[styles.tile, styles.chartTile]}>
          <View style={styles.tileHead}>
            <Text style={styles.chartTitle}>7 хоногийн идэвх</Text>
            <Text style={styles.chartToday}>
              Өнөөдөр {progress.todaySessions} дасгал · {progress.todayMinutes}/{progress.dailyGoal} мин
            </Text>
          </View>
          <View style={styles.chart}>
            {progress.week.map((d, i) => (
              <View key={i} style={styles.chartCol}>
                <View style={styles.chartTrack}>
                  <View
                    style={[
                      styles.chartBar,
                      {
                        height: `${Math.max(8, (d.count / maxWeek) * 100)}%`,
                        backgroundColor: d.today ? colors.violet : colors.cardStrong,
                        opacity: d.count === 0 && !d.today ? 0.6 : 1,
                      },
                    ]}
                  />
                </View>
                <Text style={[styles.chartLabel, d.today && styles.chartLabelToday]}>{d.label}</Text>
              </View>
            ))}
          </View>
        </View>
      </Reveal>

      <View style={styles.row}>
        <Reveal delay={240} style={styles.flex}>
          <PressableScale onPress={openWrong} scaleTo={0.97}>
            <View style={styles.tile}>
              <View style={[styles.tileIcon, { backgroundColor: `${colors.rose}26` }]}>
                <Icon name="refresh" size={17} color={colors.rose} strokeWidth={2.2} />
              </View>
              <Text style={styles.tileValue}>{wrongCount}</Text>
              <Text style={styles.tileLabel}>Алдсан асуулт</Text>
            </View>
          </PressableScale>
        </Reveal>
        <Reveal delay={260} style={styles.flex}>
          <PressableScale onPress={openSaved} scaleTo={0.97}>
            <View style={styles.tile}>
              <View style={[styles.tileIcon, { backgroundColor: `${colors.violet}26` }]}>
                <Icon name="bookmark" size={17} color={colors.lilac} strokeWidth={2.2} />
              </View>
              <Text style={styles.tileValue}>{progress.bookmarks.length}</Text>
              <Text style={styles.tileLabel}>Хадгалсан</Text>
            </View>
          </PressableScale>
        </Reveal>
      </View>

      <SectionHeader title="Сэдвүүд" action="Бүгд" onAction={() => router.push("/subjects")} />
      {isTablet ? (
        <View style={styles.subjectGrid}>{subjectCards}</View>
      ) : (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.subjectScroll}>
          {subjectCards}
        </ScrollView>
      )}

      <SectionHeader title="Сүүлийн дасгал" action={latest.length ? "Бүгд" : undefined} onAction={() => router.push("/practice")} />
      {latest.length === 0 ? (
        <EmptyNote text="Эхний дасгалаа хийгээд явцаа эндээс хянаарай." />
      ) : (
        <View style={[styles.historyList, isTablet && styles.historyListTablet]}>
          {latest.map((item, i) => {
            const pct = Math.round((item.correct / Math.max(1, item.total)) * 100);
            const tint = pct >= 70 ? colors.emerald : pct >= 40 ? colors.amber : colors.rose;
            return (
              <Reveal key={item.id} delay={60 + i * 60} style={isTablet ? { width: (gridWidth - 12) / 2 } : undefined}>
                <GlassCard style={styles.historyRow}>
                  <View style={[styles.historyBadge, { backgroundColor: `${tint}26` }]}>
                    <Text style={[styles.historyPct, { color: tint }]}>{pct}%</Text>
                  </View>
                  <View style={styles.flex}>
                    <Text numberOfLines={1} style={styles.historyTitle}>
                      {shortName(item.main) || "Холимог"}
                    </Text>
                    <Text style={styles.historyMeta}>
                      {item.correct}/{item.total} зөв · {relativeDay(item.at)}
                    </Text>
                  </View>
                  <Icon name="chevronRight" size={16} color={colors.dim} />
                </GlassCard>
              </Reveal>
            );
          })}
        </View>
      )}
    </Screen>
  );
}

const makeStyles = (colors: Palette) =>
  StyleSheet.create({
    flex: { flex: 1 },
    topBar: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12 },
    editionWrap: { flexShrink: 1 },
    editionChip: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
      paddingLeft: 6,
      paddingRight: 12,
      paddingVertical: 6,
      borderRadius: radii.pill,
      backgroundColor: colors.card,
    },
    editionYear: {
      flexShrink: 0,
      fontFamily: fonts.bodyExtra,
      ...typeScale.footnote,
      color: colors.bg,
      paddingHorizontal: 9,
      paddingVertical: 3,
      borderRadius: radii.pill,
      backgroundColor: colors.text,
      overflow: "hidden",
    },
    editionTitle: { flexShrink: 1, fontFamily: fonts.bodySemi, ...typeScale.footnote, color: colors.text },
    topActions: { flexDirection: "row", alignItems: "center", gap: 10 },
    avatar: { width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center", backgroundColor: colors.indigoDeep },
    avatarText: { fontFamily: fonts.display, ...typeScale.headline, color: colors.white },
    hello: { fontFamily: fonts.bodySemi, ...typeScale.title3, color: colors.muted, marginTop: 26 },
    name: { fontFamily: fonts.display, ...typeScale.largeTitle, color: colors.text, letterSpacing: -1 },
    libraryRow: { flexDirection: "row", alignItems: "center", gap: 7, marginTop: 8 },
    libraryDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.emerald },
    libraryText: { fontFamily: fonts.bodyMedium, ...typeScale.footnote, color: colors.dim },
    focus: {
      marginTop: 22,
      borderRadius: radii.xl,
      padding: 22,
      minHeight: 210,
      flexDirection: "row",
      alignItems: "center",
      gap: 14,
      backgroundColor: colors.indigoDeep,
    },
    focusTablet: { padding: 30, minHeight: 240 },
    focusBody: { flex: 1, gap: 6 },
    focusEyebrow: { fontFamily: fonts.bodyBold, ...typeScale.footnote, color: colors.onBrand(0.8) },
    focusTitle: { fontFamily: fonts.display, ...typeScale.title1, color: colors.white, letterSpacing: -0.8 },
    focusTitleTablet: { ...typeScale.largeTitle },
    focusMeta: { fontFamily: fonts.bodyMedium, ...typeScale.footnote, color: colors.onBrand(0.8) },
    focusButton: {
      alignSelf: "flex-start",
      flexDirection: "row",
      alignItems: "center",
      gap: 7,
      marginTop: 12,
      paddingHorizontal: 20,
      paddingVertical: 12,
      borderRadius: radii.pill,
      backgroundColor: colors.white,
    },
    focusButtonText: { fontFamily: fonts.bodyExtra, ...typeScale.subhead, color: colors.indigoDeep },
    focusRingValue: { fontFamily: fonts.display, ...typeScale.title2, color: colors.white },
    focusRingLabel: { fontFamily: fonts.bodySemi, ...typeScale.caption2, color: colors.onBrand(0.8) },
    row: { flexDirection: "row", gap: 12, marginTop: 12 },
    stack: { gap: 12 },
    tile: { borderRadius: radii.lg, padding: 16, backgroundColor: colors.card, gap: 6 },
    tileTall: { flex: 1, justifyContent: "space-between", minHeight: 176 },
    tileHead: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 },
    tileIcon: { width: 36, height: 36, borderRadius: 18, alignItems: "center", justifyContent: "center", marginBottom: 4 },
    tileBig: { fontFamily: fonts.display, fontSize: 56, lineHeight: 62, color: colors.text, letterSpacing: -2 },
    tileValue: { fontFamily: fonts.display, ...typeScale.title1, color: colors.text, letterSpacing: -0.6 },
    tileLabel: { fontFamily: fonts.bodySemi, ...typeScale.footnote, color: colors.muted },
    examTile: { flexDirection: "row", alignItems: "center", gap: 14, marginTop: 12, paddingVertical: 18 },
    examIcon: { width: 48, height: 48, borderRadius: 24, alignItems: "center", justifyContent: "center", backgroundColor: colors.text },
    examTitle: { fontFamily: fonts.bodyExtra, ...typeScale.headline, color: colors.text },
    examMeta: { fontFamily: fonts.body, ...typeScale.footnote, color: colors.muted, marginTop: 2 },
    chartTile: { marginTop: 12, gap: 14 },
    chartTitle: { fontFamily: fonts.bodyExtra, ...typeScale.headline, color: colors.text },
    chartToday: { flexShrink: 1, fontFamily: fonts.bodyMedium, ...typeScale.caption1, color: colors.muted, textAlign: "right" },
    chart: { flexDirection: "row", alignItems: "flex-end", gap: 8, height: 112 },
    chartCol: { flex: 1, alignItems: "center", gap: 8, height: "100%" },
    chartTrack: { flex: 1, width: "100%", justifyContent: "flex-end" },
    chartBar: { width: "100%", borderRadius: 10 },
    chartLabel: { fontFamily: fonts.bodySemi, ...typeScale.caption2, color: colors.dim },
    chartLabelToday: { color: colors.text, fontFamily: fonts.bodyExtra },
    subjectScroll: { gap: 12, paddingRight: 20 },
    subjectGrid: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
    subjectCard: { width: 168, padding: 16, minHeight: 168 },
    subjectCardTablet: { width: "100%", minHeight: 176, padding: 18 },
    subjectIcon: { width: 40, height: 40, borderRadius: 20, borderWidth: 0, alignItems: "center", justifyContent: "center" },
    subjectLetter: { fontFamily: fonts.display, ...typeScale.headline },
    subjectName: { fontFamily: fonts.bodyBold, ...typeScale.subhead, color: colors.text, marginTop: 14, minHeight: 40 },
    subjectCount: { fontFamily: fonts.body, ...typeScale.caption1, color: colors.muted, marginTop: 4 },
    subjectProgress: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 12 },
    subjectPct: { fontFamily: fonts.bodyBold, ...typeScale.caption1, color: colors.text, width: 34, textAlign: "right" },
    historyList: { gap: 10 },
    historyListTablet: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
    historyRow: { flexDirection: "row", alignItems: "center", gap: 12, padding: 14 },
    historyBadge: { width: 52, height: 52, borderRadius: 26, alignItems: "center", justifyContent: "center" },
    historyPct: { fontFamily: fonts.display, ...typeScale.footnote },
    historyTitle: { fontFamily: fonts.bodyBold, ...typeScale.subhead, color: colors.text },
    historyMeta: { fontFamily: fonts.body, ...typeScale.caption1, color: colors.muted, marginTop: 3 },
  });
