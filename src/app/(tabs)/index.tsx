import React, { useMemo, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import Svg, { Line } from "react-native-svg";
import { Screen } from "@/components/Screen";
import { Icon } from "@/components/Icon";
import { NotificationBell } from "@/components/NotificationBell";
import { ProgressRing } from "@/components/ProgressRing";
import { Label, ListCard, ListRow, PillButton, PressableScale, ProgressBar, Reveal } from "@/components/ui";
import { useBank } from "@/lib/bank";
import { useExam } from "@/lib/exam";
import { useProgress } from "@/lib/progress";
import { tap } from "@/lib/haptics";
import { fonts, radii, typeScale, useColors, useThemedStyles, type Palette } from "@/lib/theme";

const COUNTS = [5, 10, 20, 30, 50] as const;
const RING = 176;
const DIAL = 228;
const TICKS = 12;

function shortName(name: string): string {
  return name.replace(/^\d+\.\s+/, "");
}

// Home, built like Opal's home and timer screens: one ring with one number, one way to start,
// then plain rows. It is not the website's dashboard.
export default function Home() {
  const colors = useColors();
  const styles = useThemedStyles(makeStyles);
  const bank = useBank();
  const exam = useExam();
  const progress = useProgress();
  const router = useRouter();
  const [countIndex, setCountIndex] = useState(1);
  const [timed, setTimed] = useState(false);
  const count = COUNTS[countIndex];

  const subjects = useMemo(() => {
    const seen: Record<string, number> = {};
    for (const q of bank.questions) {
      if (progress.answered[q.id]) seen[q.category] = (seen[q.category] ?? 0) + 1;
    }
    return bank.mains.map((main) => ({
      name: main.name,
      total: main.total,
      done: Math.min(1, (seen[main.name] ?? 0) / Math.max(1, main.total)),
    }));
  }, [bank.mains, bank.questions, progress.answered]);

  const answeredTotal = useMemo(
    () => bank.questions.reduce((n, q) => n + (progress.answered[q.id] ? 1 : 0), 0),
    [bank.questions, progress.answered]
  );
  const coverage = answeredTotal / Math.max(1, bank.total);
  const wrongCount = Object.keys(progress.wrong).length;
  const savedCount = progress.bookmarks.length;
  const last = progress.history[0];
  const initial = progress.name.trim().charAt(0).toUpperCase() || "L";
  const problem = bank.maintenance
    ? "Lexlab шинэчлэгдэж байна"
    : bank.lastError
    ? "Асуултын сан татагдсангүй"
    : null;

  const step = (by: number) => {
    tap();
    setCountIndex((i) => Math.max(0, Math.min(COUNTS.length - 1, i + by)));
  };
  const start = (main = "all") =>
    router.push({ pathname: "/quiz", params: { main, count: String(count), mode: timed ? "exam" : "practice" } });
  const review = (source: "wrong" | "bookmarked", available: number) =>
    router.push(
      available > 0
        ? { pathname: "/quiz", params: { main: "all", count: String(Math.min(10, available)), mode: "practice", source } }
        : "/practice"
    );

  return (
    <Screen>
      <Reveal>
        <View style={styles.topBar}>
          <Text style={styles.wordmark}>Lexlab</Text>
          <View style={styles.topActions}>
            <View style={styles.streak} accessibilityLabel={`${progress.streak} өдрийн цуваа`}>
              <Icon name="flame" size={14} color={colors.amber} />
              <Text style={styles.streakText}>{progress.streak}</Text>
            </View>
            <NotificationBell />
            <PressableScale onPress={() => router.push("/profile")} scaleTo={0.92} accessibilityLabel="Профайл">
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>{initial}</Text>
              </View>
            </PressableScale>
          </View>
        </View>
      </Reveal>

      <Reveal delay={50}>
        <PressableScale
          onPress={() => router.push("/exams")}
          scaleTo={0.97}
          accessibilityLabel="Шалгалт солих"
          style={styles.editionWrap}
        >
          <View style={styles.edition}>
            <Text numberOfLines={1} style={styles.editionText}>
              {exam.edition ? `${exam.edition.examTitle} · ${exam.edition.year}` : "Шалгалт сонгох"}
            </Text>
            <Icon name="chevronRight" size={12} color={colors.dim} />
          </View>
        </PressableScale>

        <View style={styles.dial}>
          <Svg width={DIAL} height={DIAL} style={StyleSheet.absoluteFill}>
            {Array.from({ length: TICKS }, (_, i) => {
              const angle = (i / TICKS) * Math.PI * 2;
              const inner = RING / 2 + 12;
              const outer = RING / 2 + (i % 3 === 0 ? 24 : 19);
              const c = DIAL / 2;
              return (
                <Line
                  key={i}
                  x1={c + Math.cos(angle) * inner}
                  y1={c + Math.sin(angle) * inner}
                  x2={c + Math.cos(angle) * outer}
                  y2={c + Math.sin(angle) * outer}
                  stroke={colors.veil(0.16)}
                  strokeWidth={1.5}
                  strokeLinecap="round"
                />
              );
            })}
          </Svg>
          <ProgressRing size={RING} stroke={13} progress={coverage} track={colors.veil(0.07)}>
            <Text style={styles.dialValue}>{Math.round(coverage * 100)}%</Text>
            <Label>Үзсэн</Label>
          </ProgressRing>
        </View>
      </Reveal>

      {problem ? (
        <PressableScale onPress={() => void bank.refresh()} scaleTo={0.97} style={styles.problemWrap}>
          <Text style={styles.problem}>{problem} · Дахин оролдох</Text>
        </PressableScale>
      ) : null}

      <Reveal delay={110}>
        <View style={styles.stepper}>
          <PressableScale onPress={() => step(-1)} disabled={countIndex === 0} scaleTo={0.9} accessibilityLabel="Асуулт цөөлөх">
            <View style={[styles.stepButton, countIndex === 0 && styles.stepButtonOff]}>
              <Text style={styles.stepSign}>−</Text>
            </View>
          </PressableScale>
          <View style={styles.stepValue}>
            <Text style={styles.stepValueText}>{count} асуулт</Text>
          </View>
          <PressableScale
            onPress={() => step(1)}
            disabled={countIndex === COUNTS.length - 1}
            scaleTo={0.9}
            accessibilityLabel="Асуулт нэмэх"
          >
            <View style={[styles.stepButton, countIndex === COUNTS.length - 1 && styles.stepButtonOff]}>
              <Text style={styles.stepSign}>+</Text>
            </View>
          </PressableScale>
        </View>

        <PillButton variant="glass" icon="play" label="Эхлэх" onPress={() => start()} style={styles.start} />

        <PressableScale
          onPress={() => setTimed((v) => !v)}
          scaleTo={0.95}
          accessibilityLabel={`Хугацаатай: ${timed ? "тийм" : "үгүй"}`}
          style={styles.modeWrap}
        >
          <View style={styles.mode}>
            <Icon name="clock" size={13} color={timed ? colors.accent : colors.dim} />
            <Text style={styles.modeText}>Хугацаатай</Text>
            <Text style={[styles.modeValue, timed && { color: colors.accent }]}>{timed ? "Тийм" : "Үгүй"}</Text>
          </View>
        </PressableScale>
      </Reveal>

      {subjects.length > 0 ? (
        <Reveal delay={170}>
          <PressableScale onPress={() => router.push("/subjects")} scaleTo={0.97} style={styles.headWrap}>
            <View style={styles.head}>
              <Text style={styles.headText}>Сэдэв</Text>
              <Icon name="chevronRight" size={12} color={colors.dim} />
            </View>
          </PressableScale>
          <ListCard>
            {subjects.map((subject) => (
              <ListRow
                key={subject.name}
                title={shortName(subject.name)}
                value={`${Math.round(subject.done * 100)}%`}
                onPress={() => start(subject.name)}
                chevron={false}
              >
                <View style={styles.subjectBar}>
                  <ProgressBar progress={subject.done} height={3} />
                </View>
              </ListRow>
            ))}
          </ListCard>
        </Reveal>
      ) : null}

      <Reveal delay={220}>
        <View style={styles.head}>
          <Text style={styles.headText}>Давтах</Text>
        </View>
        <ListCard>
          <ListRow
            icon="refresh"
            iconTint={colors.rose}
            title="Алдсан"
            value={String(wrongCount)}
            valueTint={colors.muted}
            onPress={() => review("wrong", wrongCount)}
          />
          <ListRow
            icon="bookmark"
            title="Хадгалсан"
            value={String(savedCount)}
            valueTint={colors.muted}
            onPress={() => review("bookmarked", savedCount)}
          />
          {last ? (
            <ListRow
              icon="trending"
              iconTint={colors.emerald}
              title="Сүүлийн дасгал"
              value={`${last.correct}/${last.total}`}
              valueTint={colors.muted}
              onPress={() => router.push("/practice")}
            />
          ) : null}
        </ListCard>
      </Reveal>
    </Screen>
  );
}

const makeStyles = (colors: Palette) =>
  StyleSheet.create({
    topBar: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", height: 40 },
    wordmark: { fontFamily: fonts.display, fontSize: 20, lineHeight: 24, letterSpacing: -0.5, color: colors.text },
    topActions: { flexDirection: "row", alignItems: "center", gap: 12 },
    streak: { flexDirection: "row", alignItems: "center", gap: 3 },
    streakText: { fontFamily: fonts.bodySemi, ...typeScale.subhead, color: colors.amber },
    avatar: {
      width: 30,
      height: 30,
      borderRadius: 15,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.veil(0.1),
      borderWidth: StyleSheet.hairlineWidth * 2,
      borderColor: colors.veil(0.18),
    },
    avatarText: { fontFamily: fonts.bodySemi, ...typeScale.footnote, color: colors.text },

    editionWrap: { alignSelf: "center", marginTop: 18 },
    edition: { flexDirection: "row", alignItems: "center", gap: 3, maxWidth: 300 },
    editionText: { fontFamily: fonts.bodyMedium, ...typeScale.subhead, color: colors.muted, flexShrink: 1 },

    dial: { width: DIAL, height: DIAL, alignSelf: "center", alignItems: "center", justifyContent: "center", marginTop: 6 },
    dialValue: { fontFamily: fonts.bodyMedium, fontSize: 36, lineHeight: 42, letterSpacing: -1, color: colors.text },

    problemWrap: { alignSelf: "center", marginBottom: 10 },
    problem: { fontFamily: fonts.bodyMedium, ...typeScale.footnote, color: colors.rose },

    stepper: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, marginTop: 4 },
    stepButton: {
      width: 34,
      height: 34,
      borderRadius: 17,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.veil(0.07),
      borderWidth: StyleSheet.hairlineWidth * 2,
      borderColor: colors.veil(0.16),
    },
    stepButtonOff: { opacity: 0.35 },
    stepSign: { fontFamily: fonts.body, fontSize: 18, lineHeight: 22, color: colors.text },
    stepValue: {
      minWidth: 128,
      height: 42,
      borderRadius: radii.pill,
      alignItems: "center",
      justifyContent: "center",
      paddingHorizontal: 20,
      backgroundColor: colors.veil(0.05),
      borderWidth: StyleSheet.hairlineWidth * 2,
      borderColor: colors.veil(0.14),
    },
    stepValueText: { fontFamily: fonts.bodyMedium, ...typeScale.title3, color: colors.text },
    start: { marginTop: 12, width: "100%", maxWidth: 300, alignSelf: "center" },
    modeWrap: { alignSelf: "center", marginTop: 12 },
    mode: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      height: 32,
      paddingHorizontal: 13,
      borderRadius: radii.pill,
      backgroundColor: colors.veil(0.05),
      borderWidth: StyleSheet.hairlineWidth * 2,
      borderColor: colors.veil(0.14),
    },
    modeText: { fontFamily: fonts.bodyMedium, ...typeScale.footnote, color: colors.text },
    modeValue: { fontFamily: fonts.bodyMedium, ...typeScale.footnote, color: colors.dim },

    headWrap: { alignSelf: "flex-start" },
    head: { flexDirection: "row", alignItems: "center", gap: 3, marginTop: 28, marginBottom: 10, paddingLeft: 4 },
    headText: { fontFamily: fonts.bodyMedium, ...typeScale.subhead, color: colors.dim },
    subjectBar: { marginTop: 8 },
  });
