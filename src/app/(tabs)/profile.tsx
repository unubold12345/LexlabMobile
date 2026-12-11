import React, { useMemo, useState } from "react";
import { ActivityIndicator, Alert, Platform, StyleSheet, Text, TextInput, View } from "react-native";
import { router } from "expo-router";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { Screen } from "@/components/Screen";
import { Icon, IconName } from "@/components/Icon";
import { Chip, GlassCard, Label, ListCard, ListRow, PillButton, PressableScale, ProgressBar, Reveal } from "@/components/ui";
import { useProgress } from "@/lib/progress";
import { useAuth } from "@/lib/auth";
import { formatPrice } from "@/lib/catalog";
import { usePlanStatus } from "@/lib/planStatus";
import { fonts, radii, typeScale, useColors, useTheme, useThemedStyles, type Palette, type ThemeMode } from "@/lib/theme";

export default function Profile() {
  const progress = useProgress();
  const auth = useAuth();
  const colors = useColors();
  const styles = useThemedStyles(makeStyles);
  const [reminders, setReminders] = useState(false);
  const [nameSaving, setNameSaving] = useState(false);
  const [nameSaved, setNameSaved] = useState(false);
  const [confirmAction, setConfirmAction] = useState<"signout" | "reset" | null>(null);
  const initial = progress.name.trim().charAt(0).toUpperCase() || "L";
  const levelPct = progress.levelInto / Math.max(1, progress.levelSpan);
  const hasFull = auth.user?.role === "ADMIN" || !!auth.user?.paidAt || !!auth.user?.hasPaid;
  // Current (admin-set) price for the upgrade card; only asked while access is closed.
  const plan = usePlanStatus(!!auth.token && !hasFull);
  const price = formatPrice(plan.price);

  const saveName = async () => {
    if (!auth.user || nameSaving) return;
    const name = progress.name.trim().replace(/\s+/g, " ");
    if (name === (auth.user?.name || "")) return;
    if (name.length < 2) {
      progress.setName(auth.user?.name || "Суралцагч");
      return;
    }
    setNameSaving(true);
    try {
      const res = await auth.apiFetch("/api/profile", {
        method: "PATCH",
        body: JSON.stringify({ name }),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        Alert.alert("Нэр хадгалах боломжгүй", data.error || "Дахин оролдоно уу.");
        progress.setName(auth.user?.name || "Суралцагч");
        return;
      }
      progress.setName(name);
      auth.setUser({ ...auth.user!, name });
      setNameSaved(true);
      setTimeout(() => setNameSaved(false), 2200);
      void progress.syncServer();
    } catch {
      Alert.alert("Сүлжээний алдаа", "Нэрийг серверт хадгалж чадсангүй.");
    } finally {
      setNameSaving(false);
    }
  };

  const signOut = () => {
    setConfirmAction("signout");
  };

  const achievements = useMemo(
    () => [
      { icon: "sparkles" as IconName, title: "Анхны алхам", desc: "1 асуулт", unlocked: progress.solved >= 1, tint: colors.lilac },
      { icon: "flame" as IconName, title: "7 өдрийн цуваа", desc: "7 хоног", unlocked: progress.streak >= 7, tint: colors.lilac },
      { icon: "target" as IconName, title: "50 зөв", desc: "50 хариулт", unlocked: progress.correct >= 50, tint: colors.lilac },
      { icon: "bolt" as IconName, title: "1000 XP", desc: "Туршлага", unlocked: progress.xp >= 1000, tint: colors.lilac },
      { icon: "trophy" as IconName, title: "Төгс оноо", desc: "100% үр дүн", unlocked: progress.history.some((h) => h.total > 0 && h.correct === h.total), tint: colors.lilac },
      { icon: "layers" as IconName, title: "10 дасгал", desc: "Идэвх", unlocked: progress.sessions >= 10, tint: colors.lilac },
    ],
    [progress.solved, progress.streak, progress.correct, progress.xp, progress.history, progress.sessions]
  );

  const reset = () => {
    setConfirmAction("reset");
  };

  const unlocked = achievements.filter((a) => a.unlocked).length;

  return (
    <Screen>
      <Reveal>
        <View style={styles.header}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{initial}</Text>
          </View>
          <View style={styles.nameRow}>
            <TextInput
              value={progress.name}
              onChangeText={(v) => {
                progress.setName(v);
                setNameSaved(false);
              }}
              onBlur={() => void saveName()}
              onSubmitEditing={() => void saveName()}
              style={styles.nameInput}
              selectionColor={colors.accent}
              maxLength={24}
              placeholder="Таны нэр"
              accessibilityLabel="Таны нэр"
              placeholderTextColor={colors.dim}
              returnKeyType="done"
            />
            {nameSaving ? (
              <ActivityIndicator size="small" color={colors.accent} />
            ) : (
              <Icon name={nameSaved ? "check" : "edit"} size={12} color={nameSaved ? colors.emerald : colors.dim} />
            )}
          </View>
          <Text style={styles.phone}>
            {formatPhone(auth.user?.phone)} · {hasFull ? "PRO" : "Үнэгүй"}
          </Text>
        </View>
      </Reveal>

      <Reveal delay={50}>
        <View style={styles.stats}>
          <View style={styles.stat}>
            <Label>Түвшин</Label>
            <Text style={styles.statValue}>{progress.level}</Text>
          </View>
          <View style={styles.stat}>
            <Label>Нарийвчлал</Label>
            <Text style={styles.statValue}>{progress.accuracyPct}%</Text>
          </View>
          <View style={styles.stat}>
            <Label>Цуваа</Label>
            <Text style={styles.statValue}>{progress.streak}</Text>
          </View>
        </View>
        <View style={styles.level}>
          <ProgressBar progress={levelPct} height={3} />
          <Text style={styles.levelText}>
            {progress.levelInto} / {progress.levelSpan} XP
          </Text>
        </View>
      </Reveal>

      <Reveal delay={90} style={styles.block}>
        <ListCard>
          <ListRow
            icon={hasFull ? "shield" : "lock"}
            iconTint={hasFull ? colors.emerald : colors.accent}
            title={hasFull ? "Бүтэн эрх" : "Эрх авах"}
            value={hasFull ? "Нээлттэй" : price}
            valueTint={hasFull ? colors.emerald : colors.accent}
            onPress={() => router.push("/upgrade")}
          />
          <ListRow
            icon="refresh"
            iconTint={colors.dim}
            title={progress.serverSyncing ? "Шинэчилж байна" : "Синхрон хийх"}
            onPress={progress.serverSyncing ? undefined : () => void progress.syncServer()}
            chevron={false}
          />
        </ListCard>
      </Reveal>

      <Text style={styles.heading}>Үзүүлэлт</Text>
      <Reveal delay={110}>
        <ListCard>
          <ListRow title="Оролдлого" value={String(progress.server?.stats.attempts ?? 0)} valueTint={colors.muted} />
          <ListRow
            title="Дундаж"
            value={progress.server?.stats.avgPct != null ? `${progress.server.stats.avgPct}%` : "—"}
            valueTint={colors.muted}
          />
          <ListRow title="Зөв хариулт" value={String(progress.correct)} valueTint={colors.muted} />
          <ListRow title="Дасгал" value={String(progress.sessions)} valueTint={colors.muted} />
          <ListRow title="Минут" value={String(progress.minutes)} valueTint={colors.muted} />
        </ListCard>
      </Reveal>

      <Text style={styles.heading}>
        Амжилт · {unlocked}/{achievements.length}
      </Text>
      <Reveal delay={130}>
        <ListCard>
          {achievements.map((a) => (
            <ListRow
              key={a.title}
              icon={a.unlocked ? a.icon : "lock"}
              iconTint={a.unlocked ? colors.accent : colors.dim}
              title={a.title}
              value={a.desc}
              valueTint={colors.dim}
            />
          ))}
        </ListCard>
      </Reveal>

      <Text style={styles.heading}>
        Өдрийн зорилго · {progress.todayMinutes}/{progress.dailyGoal} мин
      </Text>
      <Reveal delay={150}>
        <View style={styles.goals}>
          {[20, 40, 60, 90].map((min) => (
            <Chip key={min} label={`${min} мин`} active={progress.dailyGoal === min} onPress={() => progress.setDailyGoal(min)} />
          ))}
        </View>
      </Reveal>

      <Text style={styles.heading}>Тохиргоо</Text>
      <Reveal delay={170}>
        <GlassCard>
          <ThemeSettingRow />
          <SettingRow icon="bell" label="Сануулга" switchValue={reminders} onSwitch={setReminders} />
          <SettingRow icon="award" label="Хувилбар" value="v1.0.0" last />
        </GlassCard>
      </Reveal>

      <Reveal delay={190}>
        <PillButton variant="quiet" icon="logout" label="Гарах" onPress={signOut} style={styles.logout} />
        <PressableScale onPress={reset} scaleTo={0.97} style={styles.dangerWrap} accessibilityLabel="Локал явцыг устгах">
          <Text style={styles.dangerText}>Локал явцыг устгах</Text>
        </PressableScale>
        <Text style={styles.footerText}>Сургалтын зориулалттай. Албан ёсны шалгалтын төлөөлөгч биш.</Text>
      </Reveal>

      <ConfirmDialog
        visible={confirmAction !== null}
        title={confirmAction === "reset" ? "Явцыг устгах уу?" : "Бүртгэлээс гарах уу?"}
        message={
          confirmAction === "reset"
            ? "Бүх XP, дасгал, хадгалсан асуулт устах болно. Энэ үйлдлийг буцаах боломжгүй."
            : "Таны төхөөрөмж дээрх суралцах явц хэвээр үлдэнэ."
        }
        cancelText="Болих"
        confirmText={confirmAction === "reset" ? "Устгах" : "Гарах"}
        destructive
        onCancel={() => setConfirmAction(null)}
        onConfirm={() => {
          const action = confirmAction;
          setConfirmAction(null);
          if (action === "reset") progress.reset();
          if (action === "signout") void auth.signOut();
        }}
      />
    </Screen>
  );
}

function formatPhone(phone?: string | null): string {
  if (!phone) return "Утас бүртгэгдээгүй";
  const clean = phone.replace(/[^\d+]/g, "");
  if (clean.startsWith("+976") && clean.length >= 12) {
    return `+976 ${clean.slice(4, 8)} ${clean.slice(8)}`;
  }
  if (clean.length === 8) return `${clean.slice(0, 4)} ${clean.slice(4)}`;
  return clean;
}

function ThemeSettingRow() {
  const { mode, setMode } = useTheme();
  const colors = useColors();
  const styles = useThemedStyles(makeStyles);
  const options: { key: ThemeMode; label: string; icon: IconName }[] = [
    { key: "light", label: "Гэрэл", icon: "sun" },
    { key: "dark", label: "Харанхуй", icon: "moon" },
  ];
  return (
    <View style={[styles.settingRow, styles.settingBorder]}>
      <View style={styles.settingIcon}>
        <Icon name={mode === "dark" ? "moon" : "sun"} size={16} color={colors.muted} />
      </View>
      <Text style={styles.settingLabel}>Горим</Text>
      <View style={styles.themeSwitch}>
        {options.map((option) => {
          const active = mode === option.key;
          return (
            <PressableScale key={option.key} onPress={() => setMode(option.key)} scaleTo={0.94} accessibilityLabel={option.label}>
              <View style={[styles.themeChip, active && styles.themeChipActive]}>
                <Icon name={option.icon} size={12} color={active ? colors.bg : colors.muted} strokeWidth={2.2} />
                <Text style={[styles.themeChipText, active && styles.themeChipTextActive]}>{option.label}</Text>
              </View>
            </PressableScale>
          );
        })}
      </View>
    </View>
  );
}

function SettingRow({
  icon,
  label,
  value,
  green,
  last,
  switchValue,
  onSwitch,
}: {
  icon: IconName;
  label: string;
  value?: string;
  green?: boolean;
  last?: boolean;
  switchValue?: boolean;
  onSwitch?: (v: boolean) => void;
}) {
  const colors = useColors();
  const styles = useThemedStyles(makeStyles);
  return (
    <PressableScale
      onPress={onSwitch ? () => onSwitch(!switchValue) : undefined}
      haptic={!!onSwitch}
      scaleTo={0.99}
    >
      <View style={[styles.settingRow, !last && styles.settingBorder]}>
        <View style={styles.settingIcon}>
          <Icon name={icon} size={16} color={colors.muted} />
        </View>
        <Text style={styles.settingLabel}>{label}</Text>
        {onSwitch ? (
          <View style={[styles.switch, switchValue && styles.switchOn]}>
            <View style={[styles.knob, switchValue && styles.knobOn]} />
          </View>
        ) : (
          <Text style={[styles.settingValue, green && { color: colors.emerald }]}>{value}</Text>
        )}
      </View>
    </PressableScale>
  );
}

const makeStyles = (colors: Palette) =>
  StyleSheet.create({
    header: { alignItems: "center", marginTop: 18 },
    avatar: {
      width: 64,
      height: 64,
      borderRadius: 32,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.veil(0.08),
      borderWidth: StyleSheet.hairlineWidth * 2,
      borderColor: colors.veil(0.2),
    },
    avatarText: { fontFamily: fonts.display, ...typeScale.title1, color: colors.text },
    nameRow: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, marginTop: 12 },
    nameInput: {
      fontFamily: fonts.display,
      ...typeScale.title2,
      color: colors.text,
      textAlign: "center",
      padding: 0,
      minWidth: 80,
      maxWidth: 220,
      ...(Platform.OS === "web" ? ({ outlineStyle: "none" } as object) : null),
    },
    phone: { fontFamily: fonts.body, ...typeScale.footnote, color: colors.dim, marginTop: 4 },
    stats: { flexDirection: "row", justifyContent: "space-around", marginTop: 26 },
    stat: { alignItems: "center", gap: 4, minWidth: 84 },
    statValue: { fontFamily: fonts.bodyMedium, ...typeScale.title1, color: colors.accent, letterSpacing: -0.4 },
    level: { marginTop: 18, paddingHorizontal: 28, gap: 6 },
    levelText: { fontFamily: fonts.body, ...typeScale.caption1, color: colors.dim, textAlign: "center" },
    block: { marginTop: 24 },
    heading: { fontFamily: fonts.bodyMedium, ...typeScale.subhead, color: colors.dim, marginTop: 26, marginBottom: 10, paddingLeft: 4 },
    goals: { flexDirection: "row", gap: 8, flexWrap: "wrap" },
    logout: { marginTop: 26, alignSelf: "center", minWidth: 160 },
    dangerWrap: { alignSelf: "center", marginTop: 16 },
    dangerText: { fontFamily: fonts.bodyMedium, ...typeScale.footnote, color: colors.rose },
    footerText: { fontFamily: fonts.body, ...typeScale.caption1, color: colors.dim, textAlign: "center", marginTop: 22 },
    settingRow: { flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 16, paddingVertical: 14, minHeight: 60 },
    settingBorder: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.veil(0.18) },
    settingIcon: { width: 34, height: 34, borderRadius: 17, backgroundColor: colors.cardStrong, alignItems: "center", justifyContent: "center" },
    settingLabel: { flex: 1, fontFamily: fonts.bodySemi, ...typeScale.callout, color: colors.text },
    settingValue: { fontFamily: fonts.bodyMedium, ...typeScale.subhead, color: colors.muted },
    switch: { width: 51, height: 31, borderRadius: 16, backgroundColor: colors.veil(0.2), padding: 2, justifyContent: "center" },
    switchOn: { backgroundColor: colors.emerald },
    knob: { width: 27, height: 27, borderRadius: 14, backgroundColor: colors.white },
    knobOn: { alignSelf: "flex-end" },
    themeSwitch: {
      flexDirection: "row",
      gap: 2,
      padding: 3,
      borderRadius: radii.pill,
      backgroundColor: colors.cardStrong,
    },
    themeChip: { flexDirection: "row", alignItems: "center", gap: 5, paddingHorizontal: 11, paddingVertical: 7, borderRadius: radii.pill },
    themeChipActive: { backgroundColor: colors.text },
    themeChipText: { fontFamily: fonts.bodySemi, ...typeScale.caption1, color: colors.muted },
    themeChipTextActive: { color: colors.bg, fontFamily: fonts.bodyBold },
  });
