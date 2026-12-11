import React, { useEffect, useState } from "react";
import { StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { router } from "expo-router";
import { Icon } from "@/components/Icon";
import { Screen } from "@/components/Screen";
import { ListCard, PillButton, PressableScale, Reveal, Wordmark } from "@/components/ui";
import { useAuth } from "@/lib/auth";
import { useBank } from "@/lib/bank";
import { EDITIONS, formatPrice, type ExamEdition } from "@/lib/catalog";
import { useExam } from "@/lib/exam";
import { usePlanStatus } from "@/lib/planStatus";
import { fonts, typeScale, useColors, useThemedStyles, type Palette } from "@/lib/theme";

// The exam picker: every session starts here. One title, one row per exam, one tap to go in.
export default function Exams() {
  const colors = useColors();
  const styles = useThemedStyles(makeStyles);
  const auth = useAuth();
  const exam = useExam();
  const hasFull = auth.user?.role === "ADMIN" || !!auth.user?.paidAt || !!auth.user?.hasPaid;
  const plan = usePlanStatus(!!auth.token && !hasFull);
  const total = useQuestionTotal();
  // Centre the choice on the screen; the scroll view has no height of its own to centre in.
  const { height } = useWindowDimensions();

  const open = (edition: ExamEdition) => {
    exam.choose(edition.id);
    // Opened from Home to switch exams: go back to it. At session start: replace the picker.
    if (router.canGoBack()) router.back();
    else router.replace("/");
  };

  return (
    <Screen contentStyle={styles.content}>
      <Reveal>
        <View style={styles.topBar}>
          <Wordmark size={20} />
        </View>
      </Reveal>

      <View style={[styles.middle, { minHeight: Math.max(320, height - 260) }]}>
        <Reveal delay={60}>
          <Text style={styles.title}>Шалгалтаа сонго</Text>
        </Reveal>

        <Reveal delay={110}>
          <ListCard>
            {EDITIONS.map((edition) => {
              const current = exam.edition?.id === edition.id;
              return (
                <PressableScale
                  key={edition.id}
                  onPress={() => open(edition)}
                  scaleTo={0.985}
                  accessibilityLabel={`${edition.examTitle} ${edition.year}`}
                >
                  <View style={styles.row}>
                    <Text style={styles.year}>{edition.year}</Text>
                    <View style={styles.rowBody}>
                      <Text numberOfLines={3} style={styles.rowTitle}>
                        {edition.examTitle}
                      </Text>
                      {total !== null ? (
                        <Text style={styles.rowMeta}>{total.toLocaleString("en-US")} асуулт</Text>
                      ) : null}
                    </View>
                    <Icon name={current ? "check" : "chevronRight"} size={15} color={current ? colors.accent : colors.dim} />
                  </View>
                </PressableScale>
              );
            })}
          </ListCard>
        </Reveal>

        {hasFull ? null : (
          <Reveal delay={160}>
            <PillButton
              variant="quiet"
              icon="lock"
              label={`Бүтэн эрх · ${formatPrice(plan.price)}`}
              onPress={() => router.push("/upgrade")}
              style={styles.plan}
            />
          </Reveal>
        )}
      </View>
    </Screen>
  );
}

// Size of the whole bank, like the web catalog: public metadata, so it is the same for free
// and paid accounts. Falls back to the loaded bank when the request fails and access is full.
function useQuestionTotal(): number | null {
  const auth = useAuth();
  const bank = useBank();
  const [total, setTotal] = useState<number | null>(null);
  const hasFull = auth.user?.role === "ADMIN" || !!auth.user?.paidAt || !!auth.user?.hasPaid;

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const res = await auth.apiFetch("/api/questions?meta=1");
        if (!res.ok) return;
        const data = (await res.json()) as { total?: unknown };
        if (alive && typeof data.total === "number" && data.total > 0) setTotal(data.total);
      } catch {}
    })();
    return () => {
      alive = false;
    };
  }, [auth.apiFetch]);

  if (total !== null) return total;
  return hasFull && bank.live ? bank.total : null;
}

const makeStyles = (colors: Palette) =>
  StyleSheet.create({
    content: { flexGrow: 1, paddingBottom: 40 },
    topBar: { height: 40, justifyContent: "center" },
    middle: { justifyContent: "center" },
    title: {
      fontFamily: fonts.display,
      ...typeScale.title1,
      color: colors.text,
      letterSpacing: -0.4,
      textAlign: "center",
      marginBottom: 20,
    },
    row: { flexDirection: "row", alignItems: "center", gap: 14, paddingHorizontal: 16, paddingVertical: 16 },
    year: { fontFamily: fonts.display, ...typeScale.title2, color: colors.accent, letterSpacing: -0.3 },
    rowBody: { flex: 1, minWidth: 0 },
    rowTitle: { fontFamily: fonts.bodyMedium, ...typeScale.callout, color: colors.text },
    rowMeta: { fontFamily: fonts.body, ...typeScale.footnote, color: colors.dim, marginTop: 2 },
    plan: { alignSelf: "center", marginTop: 16 },
  });
