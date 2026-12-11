import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { Screen } from "@/components/Screen";
import { Icon, IconName } from "@/components/Icon";
import { ListCard, ListRow, PillButton, PressableScale, Reveal, ScreenTitle } from "@/components/ui";
import { useBank } from "@/lib/bank";
import { useProgress } from "@/lib/progress";
import { fonts, typeScale, useColors, useThemedStyles, type Palette } from "@/lib/theme";

type Mode = {
  key: string;
  route: "/saved" | "/mistakes" | "/custom";
  icon: IconName;
  title: string;
  desc: string;
};

const MODES: Mode[] = [
  { key: "saved", route: "/saved", icon: "bookmark", title: "Хадгалсан", desc: "Зогсоосон шалгалтаа үргэлжлүүлэх" },
  { key: "mistakes", route: "/mistakes", icon: "refresh", title: "Их алддаг", desc: "Алдсан асуултаа давтах" },
  { key: "custom", route: "/custom", icon: "layers", title: "Угсрах", desc: "Сэдэв бүрээс тоогоо сонгох" },
];

// The practice modes as one list, with the exam as the single main action on top.
export default function Practice() {
  const colors = useColors();
  const styles = useThemedStyles(makeStyles);
  const router = useRouter();
  const bank = useBank();
  const progress = useProgress();
  const wrongCount = Object.keys(progress.wrong).length;
  const state = bank.maintenance ? "Шинэчлэлт" : bank.lastError ? "Сан алдаатай" : bank.live ? "Онлайн" : "Локал";
  const stateTint = bank.lastError ? colors.rose : bank.live ? colors.emerald : colors.amber;

  return (
    <Screen>
      <View style={styles.titleRow}>
        <ScreenTitle title="Дасгал" />
        <PressableScale onPress={() => void bank.refresh()} scaleTo={0.94} accessibilityLabel="Асуултын санг шинэчлэх">
          <View style={styles.sync}>
            <View style={[styles.syncDot, { backgroundColor: stateTint }]} />
            <Text style={styles.syncText}>{state}</Text>
            <Icon name="refresh" size={12} color={colors.dim} />
          </View>
        </PressableScale>
      </View>

      <Reveal delay={60}>
        <Text style={styles.count}>{bank.total.toLocaleString()}</Text>
        <Text style={styles.countLabel}>асуулт</Text>
        <PillButton
          variant="glass"
          icon="play"
          label="Шалгалт эхлүүлэх"
          onPress={() => router.push("/exam-setup")}
          style={styles.start}
        />
      </Reveal>

      <Reveal delay={120} style={styles.list}>
        <ListCard>
          {MODES.map((mode) => (
            <ListRow
              key={mode.key}
              icon={mode.icon}
              title={mode.title}
              subtitle={mode.desc}
              value={mode.key === "mistakes" && wrongCount > 0 ? String(wrongCount) : undefined}
              valueTint={colors.muted}
              onPress={() => router.push(mode.route)}
            />
          ))}
        </ListCard>
      </Reveal>
    </Screen>
  );
}

const makeStyles = (colors: Palette) =>
  StyleSheet.create({
    titleRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
    sync: { flexDirection: "row", alignItems: "center", gap: 6 },
    syncDot: { width: 6, height: 6, borderRadius: 3 },
    syncText: { fontFamily: fonts.bodyMedium, ...typeScale.footnote, color: colors.muted },
    count: {
      fontFamily: fonts.bodyMedium,
      fontSize: 36,
      lineHeight: 42,
      letterSpacing: -1,
      color: colors.accent,
      textAlign: "center",
      marginTop: 36,
    },
    countLabel: {
      fontFamily: fonts.bodyMedium,
      ...typeScale.caption2,
      color: colors.dim,
      letterSpacing: 0.8,
      textTransform: "uppercase",
      textAlign: "center",
      marginTop: 2,
    },
    start: { marginTop: 20, width: "100%", maxWidth: 300, alignSelf: "center" },
    list: { marginTop: 32 },
  });
