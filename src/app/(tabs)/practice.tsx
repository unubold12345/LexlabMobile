import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { Screen } from "@/components/Screen";
import { IconName } from "@/components/Icon";
import { ListCard, ListRow, PillButton, Reveal } from "@/components/ui";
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

  return (
    <Screen>
      {/* No title and no sync state here; the space they took stays so the number sits where it did. */}
      <View style={styles.titleSpace} />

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
    titleSpace: { height: typeScale.title1.lineHeight },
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
