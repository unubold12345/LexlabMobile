import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { Screen } from "@/components/Screen";
import { IconName } from "@/components/Icon";
import { ListCard, ListRow, Reveal } from "@/components/ui";
import { useBank } from "@/lib/bank";
import { fonts, typeScale, useColors, useThemedStyles, type Palette } from "@/lib/theme";

const MODES: {
  key: string;
  route: "/browse" | "/drill" | "/plan";
  icon: IconName;
  title: string;
  desc: string;
}[] = [
  { key: "drill", route: "/drill", icon: "play", title: "Дасгал", desc: "Сэдвээр тест" },
  { key: "read", route: "/browse", icon: "eye", title: "Унших", desc: "Тайлбартай асуулт" },
  { key: "plan", route: "/plan", icon: "calendar", title: "Төлөвлөгөө", desc: "Өдрийн зорилт" },
];

// Three ways into the subjects, then the subjects themselves: plain rows (Opal's card of
// rows) instead of a grid of tiles.
export default function Subjects() {
  const router = useRouter();
  const colors = useColors();
  const styles = useThemedStyles(makeStyles);
  const bank = useBank();
  return (
    <Screen>
      {/* No title; its space stays so the list sits where it did. */}
      <View style={styles.titleSpace} />
      <Reveal delay={60} style={styles.first}>
        <ListCard>
          {MODES.map((mode) => (
            <ListRow
              key={mode.key}
              icon={mode.icon}
              title={mode.title}
              subtitle={mode.desc}
              onPress={() => router.push(mode.route)}
            />
          ))}
        </ListCard>
      </Reveal>

      {bank.mains.length > 0 ? (
        <Reveal delay={120}>
          <Text style={styles.heading}>Бүх сэдэв</Text>
          <ListCard>
            {bank.mains.map((main) => (
              <ListRow
                key={main.name}
                title={main.name.replace(/^\d+\.\s+/, "")}
                value={main.total.toLocaleString()}
                valueTint={colors.muted}
                onPress={() => router.push({ pathname: "/quiz", params: { main: main.name, count: "10", mode: "practice" } })}
              />
            ))}
          </ListCard>
        </Reveal>
      ) : null}
    </Screen>
  );
}

const makeStyles = (colors: Palette) =>
  StyleSheet.create({
    titleSpace: { height: typeScale.title1.lineHeight },
    first: { marginTop: 18 },
    heading: { fontFamily: fonts.bodyMedium, ...typeScale.subhead, color: colors.dim, marginTop: 26, marginBottom: 10, paddingLeft: 4 },
  });
