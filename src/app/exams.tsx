import React, { useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { Icon } from "@/components/Icon";
import { LogoMark } from "@/components/LogoMark";
import { Screen } from "@/components/Screen";
import { GlassCard, PressableScale, Reveal, Tag } from "@/components/ui";
import { useAuth } from "@/lib/auth";
import { useBank } from "@/lib/bank";
import { EDITIONS, formatPrice, type ExamEdition } from "@/lib/catalog";
import { useExam } from "@/lib/exam";
import { usePlanStatus } from "@/lib/planStatus";
import { useResponsive } from "@/lib/responsive";
import { fonts, radii, useColors, useThemedStyles, type Palette } from "@/lib/theme";

const STEPS = [
  ["01", "Төрлөө сонго", "Өгөх шалгалт болон оны хувилбараа сонгоно."],
  ["02", "Үнэгүй турш", "Нээлттэй ангиллын асуултаар эхлээд туршаарай."],
  ["03", "Бэлтгэлээ үргэлжлүүл", "Сонгосон хувилбарын эрхээ авч, ахицаа хянаарай."],
] as const;

// The exam picker, like the web's /exams page: every session starts here.
export default function Exams() {
  const colors = useColors();
  const styles = useThemedStyles(makeStyles);
  const auth = useAuth();
  const exam = useExam();
  const { isTablet } = useResponsive();
  const hasFull = auth.user?.role === "ADMIN" || !!auth.user?.paidAt || !!auth.user?.hasPaid;
  const plan = usePlanStatus(!!auth.token && !hasFull);
  const total = useQuestionTotal();

  const openLabel = (edition: ExamEdition) =>
    exam.edition?.id === edition.id ? "Үргэлжлүүлэх" : `${edition.year} бэлтгэл рүү`;

  const open = (edition: ExamEdition) => {
    exam.choose(edition.id);
    // Opened from Home to switch exams: go back to it. At session start: replace the picker.
    if (router.canGoBack()) router.back();
    else router.replace("/");
  };

  return (
    <Screen contentStyle={styles.content}>
      <Reveal>
        <View style={styles.brandRow}>
          <LogoMark size={34} glow={false} />
          <View>
            <Text style={styles.brand}>LEXLAB</Text>
            <Text style={styles.brandSub}>ШАЛГАЛТЫН БЭЛТГЭЛ</Text>
          </View>
        </View>
        <Text style={[styles.title, isTablet && styles.titleTablet]}>Шалгалтаа сонго.{"\n"}Бэлтгэлээ эхлүүл.</Text>
        <Text style={styles.subtitle}>
          Шалгалтын төрөл, оны хувилбараар бэлтгэлээ сонгоорой. Асуултын сан, сорилго, жишиг шалгалт — нэг дор.
        </Text>
      </Reveal>

      <Reveal delay={60}>
        <View style={styles.sectionHead}>
          <View>
            <Text style={styles.eyebrow}>ШАЛГАЛТЫН САН</Text>
            <Text style={styles.sectionTitle}>Өөрийн шалгалтаа сонгоорой</Text>
          </View>
          <Text style={styles.sectionMeta}>{EDITIONS.length} хувилбар нээлттэй</Text>
        </View>
      </Reveal>

      <View style={[styles.grid, isTablet && styles.gridTablet]}>
        {EDITIONS.map((edition, index) => (
          <Reveal key={edition.id} delay={100 + index * 50} style={isTablet ? styles.cellTablet : undefined}>
            <GlassCard style={styles.card}>
              <View style={styles.cardTop}>
                <View style={styles.yearBadge}>
                  <Text style={styles.yearText}>{edition.year}</Text>
                </View>
                <View style={styles.readyRow}>
                  <View style={styles.readyDot} />
                  <Text style={styles.readyText}>Бэлтгэх боломжтой</Text>
                </View>
              </View>
              <Text style={styles.cardTitle}>{edition.examTitle}</Text>
              <Text style={styles.cardDesc}>{edition.description}</Text>
              <Text style={styles.cardMeta}>
                {total !== null ? `${total.toLocaleString("en-US")} асуулт` : "Асуултын сан"}
                {edition.freeCategories.length > 0 && !hasFull ? "  ·  Үнэгүй турших боломжтой" : ""}
              </Text>

              <View style={styles.cardFoot}>
                <PressableScale onPress={() => open(edition)} scaleTo={0.97} accessibilityLabel={openLabel(edition)}>
                  <LinearGradient colors={colors.gradAction} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.openButton}>
                    <Text style={styles.openText}>{openLabel(edition)}</Text>
                    <Icon name="arrowRight" size={15} color={colors.white} strokeWidth={2} />
                  </LinearGradient>
                </PressableScale>
                {hasFull ? (
                  <Tag text="Бүтэн эрх нээгдсэн" tint={colors.emerald} />
                ) : (
                  <PressableScale onPress={() => router.push("/upgrade")} scaleTo={0.95} accessibilityLabel="Бүтэн эрх авах">
                    <Text style={styles.planLink}>{formatPrice(plan.price)} · Бүтэн эрх</Text>
                  </PressableScale>
                )}
              </View>
            </GlassCard>
          </Reveal>
        ))}

        <Reveal delay={100 + EDITIONS.length * 50} style={isTablet ? styles.cellTablet : undefined}>
          <View style={styles.comingCard}>
            <Icon name="plus" size={22} color={colors.dim} />
            <Text style={styles.comingTitle}>Шинэ шалгалтууд нэмэгдэнэ</Text>
            <Text style={styles.comingText}>
              Шинэ төрлийн шалгалт болон дараагийн оны хувилбарууд тусдаа асуултын сан, тусдаа үнэтэй байна. Нээлттэй болмогц эндээс сонгох боломжтой.
            </Text>
          </View>
        </Reveal>
      </View>

      <Reveal delay={240}>
        <View style={[styles.steps, isTablet && styles.stepsTablet]}>
          {STEPS.map(([n, title, text]) => (
            <View key={n} style={isTablet ? styles.stepTablet : styles.step}>
              <Text style={styles.stepNum}>{n}</Text>
              <Text style={styles.stepTitle}>{title}</Text>
              <Text style={styles.stepText}>{text}</Text>
            </View>
          ))}
        </View>
      </Reveal>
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
  content: { paddingBottom: 60 },
  brandRow: { flexDirection: "row", alignItems: "center", gap: 10, marginTop: 6 },
  brand: { fontFamily: fonts.display, fontSize: 14.5, letterSpacing: 2.4, color: colors.text },
  brandSub: { fontFamily: fonts.bodyBold, fontSize: 7.5, letterSpacing: 2, color: colors.dim, marginTop: 2 },
  title: { fontFamily: fonts.display, fontSize: 30, lineHeight: 37, letterSpacing: -0.9, color: colors.text, marginTop: 30 },
  titleTablet: { fontSize: 38, lineHeight: 46 },
  subtitle: { fontFamily: fonts.body, fontSize: 12.8, lineHeight: 19, color: colors.muted, marginTop: 12, maxWidth: 520 },
  sectionHead: { flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between", gap: 10, marginTop: 30, flexWrap: "wrap" },
  eyebrow: { fontFamily: fonts.bodyBold, fontSize: 9, letterSpacing: 1.8, color: colors.dim },
  sectionTitle: { fontFamily: fonts.bodyBold, fontSize: 17, color: colors.text, marginTop: 6 },
  sectionMeta: { fontFamily: fonts.body, fontSize: 11, color: colors.dim },
  grid: { marginTop: 14, gap: 12 },
  gridTablet: { flexDirection: "row", alignItems: "stretch" },
  cellTablet: { flex: 1 },
  card: { padding: 18, flex: 1 },
  cardTop: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  yearBadge: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 12, backgroundColor: colors.veil(0.07), borderWidth: 1, borderColor: colors.borderSoft },
  yearText: { fontFamily: fonts.display, fontSize: 18, color: colors.lilac },
  readyRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  readyDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.emerald },
  readyText: { fontFamily: fonts.bodySemi, fontSize: 10.5, color: colors.emerald },
  cardTitle: { fontFamily: fonts.bodyExtra, fontSize: 18, color: colors.text, marginTop: 18 },
  cardDesc: { fontFamily: fonts.body, fontSize: 12, lineHeight: 18, color: colors.muted, marginTop: 6 },
  cardMeta: { fontFamily: fonts.bodySemi, fontSize: 11.5, color: colors.text, marginTop: 14 },
  cardFoot: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: 12,
    marginTop: 18,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: colors.borderSoft,
  },
  openButton: { height: 46, borderRadius: radii.pill, flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 18 },
  openText: { fontFamily: fonts.bodyBold, fontSize: 12.5, color: colors.white },
  planLink: { fontFamily: fonts.bodyBold, fontSize: 12, color: colors.lilac, paddingVertical: 10 },
  comingCard: {
    flex: 1,
    padding: 18,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: colors.veil(0.14),
    justifyContent: "center",
    gap: 8,
  },
  comingTitle: { fontFamily: fonts.bodyBold, fontSize: 14, color: colors.text, marginTop: 4 },
  comingText: { fontFamily: fonts.body, fontSize: 11.5, lineHeight: 18, color: colors.dim },
  steps: { marginTop: 18, gap: 14, padding: 18, borderRadius: radii.lg, backgroundColor: colors.veil(0.03) },
  stepsTablet: { flexDirection: "row", gap: 20 },
  step: {},
  stepTablet: { flex: 1 },
  stepNum: { fontFamily: fonts.bodyBold, fontSize: 10, color: colors.lilac },
  stepTitle: { fontFamily: fonts.bodySemi, fontSize: 13, color: colors.text, marginTop: 4 },
  stepText: { fontFamily: fonts.body, fontSize: 11, lineHeight: 16, color: colors.dim, marginTop: 3 },
});
