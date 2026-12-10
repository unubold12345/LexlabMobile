import React, { useMemo } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { Screen } from "@/components/Screen";
import { Icon, IconName } from "@/components/Icon";
import { LogoMark } from "@/components/LogoMark";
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
import { colors, fonts, radii } from "@/lib/theme";

const GAP = 10;

function shortName(name: string): string {
  return name.replace(/^\d+\.\s+/, "");
}

// One cell of the Home bento grid: a solid elevated surface on the black base.
function Tile({
  children,
  onPress,
  style,
  delay = 0,
  accessibilityLabel,
  fill = false,
}: {
  children: React.ReactNode;
  onPress?: () => void;
  style?: object;
  delay?: number;
  accessibilityLabel?: string;
  // Stretch to the row or stack it sits in.
  fill?: boolean;
}) {
  const grow = fill ? { flex: 1 } : undefined;
  const card = <GlassCard style={[styles.tile, grow, style]}>{children}</GlassCard>;
  return (
    <Reveal delay={delay} style={grow}>
      {onPress ? (
        <PressableScale onPress={onPress} scaleTo={0.97} accessibilityLabel={accessibilityLabel} style={grow} contentStyle={grow}>
          {card}
        </PressableScale>
      ) : (
        card
      )}
    </Reveal>
  );
}

function TileHead({ icon, label, tint = colors.dim }: { icon: IconName; label: string; tint?: string }) {
  return (
    <View style={styles.tileHead}>
      <Icon name={icon} size={15} color={tint} strokeWidth={2} />
      <Text style={styles.tileLabel}>{label}</Text>
    </View>
  );
}

export default function Home() {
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
  const wrongCount = Object.keys(progress.wrong).length;

  const startQuiz = (main: string, mode: "practice" | "exam", count = 10) => {
    router.push({ pathname: "/quiz", params: { main, count: String(count), mode } });
  };

  const subjectCards = bank.mains.map((main, i) => {
    const answered = bank.questions.reduce(
      (n, q) => n + (q.category === main.name && progress.answered[q.id] ? 1 : 0),
      0
    );
    const share = answered / Math.max(1, main.total);
    return (
      <Reveal
        key={main.name}
        delay={80 + i * 50}
        style={isTablet ? { width: subjectCardWidth } : undefined}
      >
        <PressableScale onPress={() => startQuiz(main.name, "practice", 10)}>
          <GlassCard style={[styles.subjectCard, isTablet && styles.subjectCardTablet]}>
            <View style={styles.subjectIcon}>
              <Text style={styles.subjectLetter}>{shortName(main.name).charAt(0)}</Text>
            </View>
            <Text numberOfLines={2} style={styles.subjectName}>
              {shortName(main.name)}
            </Text>
            <Text style={styles.subjectCount}>{main.total.toLocaleString()} асуулт</Text>
            <View style={styles.subjectProgress}>
              <View style={{ flex: 1 }}>
                <ProgressBar progress={share} height={4} />
              </View>
              <Text style={styles.subjectPct}>{Math.round(share * 100)}%</Text>
            </View>
          </GlassCard>
        </PressableScale>
      </Reveal>
    );
  });

  return (
    <Screen>
      <Reveal>
        <View style={styles.header}>
          <View style={styles.brandRow}>
            <LogoMark size={32} />
            <Text style={styles.brand}>LEXLAB</Text>
          </View>
          <View style={styles.headerRight}>
            <NotificationBell />
            <PressableScale onPress={() => router.push("/profile")} scaleTo={0.92} accessibilityLabel="Профайл нээх">
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>{initial}</Text>
              </View>
            </PressableScale>
          </View>
        </View>

        <Text style={styles.hello}>{greeting()},</Text>
        <Text style={[styles.helloName, isTablet && styles.helloNameTablet]} numberOfLines={1}>
          {progress.name}
        </Text>

        <View style={styles.metaRow}>
          {exam.edition ? (
            <PressableScale onPress={() => router.push("/exams")} scaleTo={0.97} accessibilityLabel="Шалгалт солих" style={styles.editionChipWrap}>
              <View style={styles.editionChip}>
                <Text style={styles.editionYear}>{exam.edition.year}</Text>
                <Text style={styles.editionTitle} numberOfLines={1}>
                  {exam.edition.examTitle}
                </Text>
                <Icon name="chevronRight" size={14} color={colors.dim} />
              </View>
            </PressableScale>
          ) : null}
        </View>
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

      {/* Bento grid: cells of different sizes, one accent action. */}
      <View style={styles.bento}>
        <Reveal delay={60}>
          <GlassCard style={[styles.hero, isTablet && styles.heroTablet]}>
            <View style={styles.heroBody}>
              <TileHead icon="sparkles" label="Өнөөдрийн фокус" tint={colors.accent} />
              <Text numberOfLines={2} style={[styles.heroTitle, isTablet && styles.heroTitleTablet]}>
                {shortName(heroMain?.name ?? "Нийтийн эрх зүй")}
              </Text>
              <Text style={styles.heroMeta}>
                {(heroMain?.total ?? 0).toLocaleString()} асуулт · {heroMain?.subs.length ?? 0} дэд сэдэв
              </Text>
              <PressableScale
                onPress={() => startQuiz(heroMain?.name ?? "all", "practice", 10)}
                scaleTo={0.95}
                style={styles.heroBtnWrap}
              >
                <View style={styles.heroBtn}>
                  <Icon name="play" size={13} color={colors.onAccent} strokeWidth={2.4} />
                  <Text style={styles.heroBtnText}>Эхлэх</Text>
                </View>
              </PressableScale>
            </View>
            <View style={styles.heroRing}>
              <ProgressRing size={isTablet ? 120 : 96} stroke={isTablet ? 9 : 8} progress={heroCoverage}>
                <Text style={styles.heroRingValue}>{Math.round(heroCoverage * 100)}%</Text>
                <Text style={styles.heroRingLabel}>{answeredInMain} үзсэн</Text>
              </ProgressRing>
            </View>
          </GlassCard>
        </Reveal>

        <View style={[styles.bentoRow, { height: isTablet ? 200 : 176 }]}>
          <Tile delay={100} fill>
            <TileHead icon="flame" label="Өдрийн цуваа" tint={colors.amber} />
            <View style={styles.bigStat}>
              <Text style={styles.bigValue}>{progress.streak}</Text>
              <Text style={styles.bigUnit}>өдөр</Text>
            </View>
            <View style={styles.weekDots}>
              {progress.week.map((d, i) => (
                <View
                  key={i}
                  style={[
                    styles.weekDot,
                    d.count > 0 && styles.weekDotOn,
                    d.today && styles.weekDotToday,
                  ]}
                />
              ))}
            </View>
          </Tile>
          <View style={styles.bentoStack}>
            <Tile delay={140} fill>
              <TileHead icon="bolt" label="XP оноо" />
              <Text style={styles.stackValue}>{progress.xp}</Text>
            </Tile>
            <Tile delay={180} fill>
              <TileHead icon="target" label="Нарийвчлал" />
              <Text style={styles.stackValue}>{progress.accuracyPct}%</Text>
            </Tile>
          </View>
        </View>

        <Tile delay={200} onPress={() => startQuiz("all", "exam", 10)} accessibilityLabel="10 асуултын сорил эхлүүлэх">
          <View style={styles.examRow}>
            <View style={styles.examIcon}>
              <Icon name="bolt" size={20} color={colors.text} strokeWidth={2.2} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.examTitle}>10 асуултын сорил</Text>
              <Text style={styles.examMeta}>Хугацаатай · үр дүнгийн шинжилгээтэй</Text>
            </View>
            <Icon name="arrowRight" size={18} color={colors.muted} />
          </View>
        </Tile>

        <Tile delay={240}>
          <View style={styles.chartHead}>
            <TileHead icon="calendar" label="7 хоногийн идэвх" />
            <Text style={styles.chartSummary}>
              <Text style={styles.chartSummaryValue}>{progress.todayMinutes}</Text> / {progress.dailyGoal} мин
            </Text>
          </View>
          <View style={styles.chart}>
            {progress.week.map((d, i) => (
              <View key={i} style={styles.chartCol}>
                <View style={styles.chartTrack}>
                  <View
                    style={[
                      styles.chartBar,
                      d.today && styles.chartBarToday,
                      {
                        height: `${Math.max(9, (d.count / maxWeek) * 100)}%`,
                        opacity: d.count === 0 ? 0.35 : 1,
                      },
                    ]}
                  />
                </View>
                <Text style={[styles.chartLabel, d.today && styles.chartLabelToday]}>{d.label}</Text>
              </View>
            ))}
          </View>
          <Text style={styles.chartFoot}>Өнөөдөр {progress.todaySessions} дасгал</Text>
        </Tile>

        <View style={styles.bentoRow}>
          <Tile
            fill
            delay={280}
            onPress={() =>
              router.push(
                wrongCount > 0
                  ? {
                      pathname: "/quiz",
                      params: {
                        main: "all",
                        count: String(Math.min(10, wrongCount)),
                        mode: "practice",
                        source: "wrong",
                      },
                    }
                  : "/practice"
              )
            }
          >
            <TileHead icon="refresh" label="Алдсан асуулт" tint={colors.rose} />
            <View style={{ minHeight: 18 }} />
            <Text style={styles.stackValue}>{wrongCount}</Text>
          </Tile>
          <Tile
            fill
            delay={320}
            onPress={() =>
              router.push(
                progress.bookmarks.length > 0
                  ? {
                      pathname: "/quiz",
                      params: {
                        main: "all",
                        count: String(Math.min(10, progress.bookmarks.length)),
                        mode: "practice",
                        source: "bookmarked",
                      },
                    }
                  : "/practice"
              )
            }
          >
            <TileHead icon="bookmark" label="Хадгалсан" />
            <View style={{ minHeight: 18 }} />
            <Text style={styles.stackValue}>{progress.bookmarks.length}</Text>
          </Tile>
        </View>
      </View>

      <SectionHeader title="Сэдвүүд" caption="Үргэлжлүүлэх эсвэл шинээр эхлэх" action="Бүгд" onAction={() => router.push("/subjects")} />
      {isTablet ? (
        <View style={styles.subjectGrid}>{subjectCards}</View>
      ) : (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.subjectScroll}
        >
          {subjectCards}
        </ScrollView>
      )}

      <SectionHeader title="Сүүлийн дасгал" caption="Таны сүүлийн үр дүнгүүд" action={latest.length ? "Бүгд" : undefined} onAction={() => router.push("/practice")} />
      {latest.length === 0 ? (
        <EmptyNote text="Эхний дасгалаа хийгээд явцаа эндээс хянаарай." />
      ) : (
        <View style={[styles.historyList, isTablet && styles.historyListTablet]}>
          {latest.map((item, i) => {
            const pct = Math.round((item.correct / Math.max(1, item.total)) * 100);
            const tint = pct >= 70 ? colors.emerald : pct >= 40 ? colors.amber : colors.rose;
            return (
              <Reveal
                key={item.id}
                delay={60 + i * 60}
                style={isTablet ? { width: (gridWidth - GAP) / 2 } : undefined}
              >
                <GlassCard style={styles.historyRow}>
                  <View style={styles.historyBadge}>
                    <Text style={[styles.historyPct, { color: tint }]}>{pct}%</Text>
                  </View>
                  <View style={{ flex: 1 }}>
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

const styles = StyleSheet.create({
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  brandRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  brand: { fontFamily: fonts.display, fontSize: 15, letterSpacing: 2.4, color: colors.white },
  headerRight: { flexDirection: "row", alignItems: "center", gap: 10 },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.surfaceHigh,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: { fontFamily: fonts.display, fontSize: 15, color: colors.white },

  hello: { fontFamily: fonts.bodyMedium, fontSize: 17, color: colors.muted, marginTop: 26 },
  helloName: { fontFamily: fonts.display, fontSize: 34, lineHeight: 40, color: colors.white, letterSpacing: -1 },
  helloNameTablet: { fontSize: 42, lineHeight: 50 },
  metaRow: { flexDirection: "row", marginTop: 14 },
  editionChipWrap: { alignSelf: "flex-start", maxWidth: "100%" },
  editionChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingLeft: 6,
    paddingRight: 10,
    paddingVertical: 6,
    borderRadius: radii.pill,
    backgroundColor: colors.surface,
  },
  editionYear: {
    fontFamily: fonts.bodyExtra,
    fontSize: 12,
    color: colors.accent,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radii.pill,
    backgroundColor: colors.bg,
    overflow: "hidden",
  },
  editionTitle: { flexShrink: 1, fontFamily: fonts.bodySemi, fontSize: 13, color: colors.text },
  libraryRow: { flexDirection: "row", alignItems: "center", gap: 7, marginTop: 12 },
  libraryDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.emerald },
  libraryText: { fontFamily: fonts.body, fontSize: 13, color: colors.dim },

  bento: { gap: GAP, marginTop: 22 },
  bentoRow: { flexDirection: "row", gap: GAP },
  bentoStack: { flex: 1, gap: GAP },
  tile: { padding: 16 },
  tileHead: { flexDirection: "row", alignItems: "center", gap: 7 },
  tileLabel: { fontFamily: fonts.bodySemi, fontSize: 13, color: colors.muted },

  hero: { padding: 20, minHeight: 200, flexDirection: "row" },
  heroTablet: { padding: 28, minHeight: 236 },
  heroBody: { flex: 1, paddingRight: 10 },
  heroTitle: { fontFamily: fonts.display, fontSize: 26, color: colors.white, letterSpacing: -0.7, lineHeight: 31, marginTop: 12 },
  heroTitleTablet: { fontSize: 32, lineHeight: 38 },
  heroMeta: { fontFamily: fonts.body, fontSize: 13, color: colors.dim, marginTop: 6 },
  heroBtnWrap: { alignSelf: "flex-start", marginTop: "auto", paddingTop: 16 },
  heroBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    paddingHorizontal: 20,
    height: 44,
    borderRadius: radii.pill,
    backgroundColor: colors.accent,
  },
  heroBtnText: { fontFamily: fonts.bodyBold, fontSize: 15, color: colors.onAccent },
  heroRing: { justifyContent: "center", alignItems: "flex-end" },
  heroRingValue: { fontFamily: fonts.display, fontSize: 22, color: colors.white },
  heroRingLabel: { fontFamily: fonts.body, fontSize: 11, color: colors.dim, marginTop: 1 },

  bigStat: { flexDirection: "row", alignItems: "baseline", gap: 6, marginTop: "auto" },
  bigValue: { fontFamily: fonts.display, fontSize: 56, lineHeight: 60, color: colors.white, letterSpacing: -2 },
  bigUnit: { fontFamily: fonts.bodySemi, fontSize: 15, color: colors.muted },
  weekDots: { flexDirection: "row", gap: 5, marginTop: 10 },
  weekDot: { flex: 1, height: 6, borderRadius: 3, backgroundColor: colors.surfaceHighest },
  weekDotOn: { backgroundColor: colors.amber },
  weekDotToday: { borderWidth: 1, borderColor: colors.white },
  stackValue: { fontFamily: fonts.display, fontSize: 28, color: colors.white, letterSpacing: -0.8, marginTop: "auto" },

  examRow: { flexDirection: "row", alignItems: "center", gap: 14 },
  examIcon: { width: 44, height: 44, borderRadius: 14, backgroundColor: colors.surfaceHigh, alignItems: "center", justifyContent: "center" },
  examTitle: { fontFamily: fonts.bodyBold, fontSize: 16, color: colors.white },
  examMeta: { fontFamily: fonts.body, fontSize: 13, color: colors.dim, marginTop: 3 },

  chartHead: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  chartSummary: { fontFamily: fonts.body, fontSize: 13, color: colors.dim },
  chartSummaryValue: { fontFamily: fonts.display, color: colors.white },
  chart: { flexDirection: "row", alignItems: "flex-end", gap: 8, height: 110, marginTop: 16 },
  chartCol: { flex: 1, alignItems: "center", gap: 8, height: "100%" },
  chartTrack: { flex: 1, width: "100%", justifyContent: "flex-end", backgroundColor: colors.surfaceHigh, borderRadius: 8, overflow: "hidden" },
  chartBar: { width: "100%", borderRadius: 8, backgroundColor: colors.surfaceHighest },
  chartBarToday: { backgroundColor: colors.accent },
  chartLabel: { fontFamily: fonts.bodySemi, fontSize: 11, color: colors.dim },
  chartLabelToday: { color: colors.white },
  chartFoot: { fontFamily: fonts.body, fontSize: 13, color: colors.dim, marginTop: 12 },

  subjectScroll: { gap: 12, paddingRight: 20 },
  subjectGrid: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  subjectCard: { width: 164, padding: 16, minHeight: 156 },
  subjectCardTablet: { width: "100%", minHeight: 164, padding: 18 },
  subjectIcon: { width: 36, height: 36, borderRadius: 12, backgroundColor: colors.surfaceHigh, alignItems: "center", justifyContent: "center" },
  subjectLetter: { fontFamily: fonts.display, fontSize: 16, color: colors.white },
  subjectName: { fontFamily: fonts.bodySemi, fontSize: 15, color: colors.white, lineHeight: 20, marginTop: 12, minHeight: 40 },
  subjectCount: { fontFamily: fonts.body, fontSize: 12, color: colors.dim, marginTop: 4 },
  subjectProgress: { flexDirection: "row", alignItems: "center", gap: 7, marginTop: 10 },
  subjectPct: { fontFamily: fonts.bodySemi, fontSize: 11, color: colors.muted, width: 30, textAlign: "right" },

  historyList: { gap: GAP },
  historyListTablet: { flexDirection: "row", flexWrap: "wrap" },
  historyRow: { flexDirection: "row", alignItems: "center", gap: 12, padding: 14 },
  historyBadge: { width: 46, height: 46, borderRadius: 14, backgroundColor: colors.surfaceHigh, alignItems: "center", justifyContent: "center" },
  historyPct: { fontFamily: fonts.display, fontSize: 13 },
  historyTitle: { fontFamily: fonts.bodySemi, fontSize: 15, color: colors.white },
  historyMeta: { fontFamily: fonts.body, fontSize: 12, color: colors.dim, marginTop: 3 },
});
