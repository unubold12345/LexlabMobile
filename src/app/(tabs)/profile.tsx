import React, { useMemo, useState } from "react";
import { ActivityIndicator, Alert, StyleSheet, Text, TextInput, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { Screen } from "@/components/Screen";
import { Icon, IconName } from "@/components/Icon";
import {
  GlassCard,
  PressableScale,
  ProgressBar,
  Reveal,
  SectionHeader,
  StatTile,
  Tag,
} from "@/components/ui";
import { useProgress } from "@/lib/progress";
import { useAuth } from "@/lib/auth";
import { formatPrice } from "@/lib/catalog";
import { usePlanStatus } from "@/lib/planStatus";
import { useResponsive } from "@/lib/responsive";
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
  const { width, gutter, maxContentWidth, isTablet } = useResponsive();
  const contentWidth = Math.min(width, maxContentWidth) - gutter * 2;
  const achColumns = isTablet ? (contentWidth >= 660 ? 6 : 4) : 3;
  const achCellWidth = (contentWidth - 9 * (achColumns - 1)) / achColumns;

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

  return (
    <Screen>
      <Reveal>
        <Text style={styles.screenTitle}>Профайл</Text>
      </Reveal>
      <Reveal delay={40}>
        <GlassCard style={styles.accountCard}>
          <View style={styles.accountTop}>
            <View style={styles.accountIcon}>
              <Icon name="phone" size={17} color={colors.lilac} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.accountName} numberOfLines={1}>
                {auth.user?.name || "LEXLAB гишүүн"}
              </Text>
              <Text style={styles.accountPhone}>{formatPhone(auth.user?.phone)}</Text>
            </View>
            <Tag text={hasFull ? "PRO" : "ҮНЭГҮЙ"} tint={hasFull ? colors.amber : colors.muted} />
          </View>

          <View style={styles.accountStats}>
            <AccountStat label="Оролдлого" value={progress.server?.stats.attempts ?? 0} />
            <View style={styles.accountDivider} />
            <AccountStat label="Дундаж" value={progress.server?.stats.avgPct != null ? `${progress.server.stats.avgPct}%` : "—"} />
            <View style={styles.accountDivider} />
            <AccountStat label="Алдаа" value={progress.server?.stats.mistakes ?? 0} />
          </View>

          <View style={styles.accountFooter}>
            <View style={styles.syncRow}>
              <View style={[styles.syncDot, progress.serverSyncing && { backgroundColor: colors.amber }]} />
              <Text style={styles.syncText}>
                {progress.serverSyncing ? "Серверээс шинэчилж байна..." : "Neon мэдээлэлтэй синхрон"}
              </Text>
            </View>
            <PressableScale onPress={() => void progress.syncServer()} scaleTo={0.9} disabled={progress.serverSyncing}>
              <View style={styles.syncButton}>
                {progress.serverSyncing ? (
                  <ActivityIndicator size="small" color={colors.muted} />
                ) : (
                  <Icon name="refresh" size={15} color={colors.muted} />
                )}
              </View>
            </PressableScale>
          </View>
        </GlassCard>
      </Reveal>

      <Reveal delay={60}>
        <PressableScale onPress={() => router.push("/upgrade")} scaleTo={0.98}>
          <GlassCard style={styles.upgradeCard}>
            <View style={[styles.upgradeIcon, hasFull && styles.upgradeIconFull]}>
              <Icon name={hasFull ? "shield" : "lock"} size={18} color={hasFull ? colors.emerald : colors.lilac} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.upgradeTitle}>{hasFull ? "Бүтэн эрх нээгдсэн" : "Эрх авах"}</Text>
              <Text style={styles.upgradeDesc}>
                {hasFull ? "Бүх ангилал, шалгалт, хадгалах нээлттэй." : `Бүх сорилго, шалгалт, хадгалах — ${price}`}
              </Text>
            </View>
            <Tag text={hasFull ? "PRO" : price} tint={hasFull ? colors.emerald : colors.amber} />
            <Icon name="chevronRight" size={16} color={colors.dim} />
          </GlassCard>
        </PressableScale>
      </Reveal>

      <Reveal delay={80}>
        <GlassCard style={[styles.profileCard, isTablet && styles.profileCardTablet]}>
          <View style={styles.profileTop}>
            <LinearGradient
              colors={colors.gradAvatar}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={[styles.avatar, isTablet && styles.avatarTablet]}
            >
              <Text style={[styles.avatarText, isTablet && styles.avatarTextTablet]}>{initial}</Text>
            </LinearGradient>
            <View style={{ flex: 1 }}>
              <View style={styles.nameRow}>
                <TextInput
                  value={progress.name}
                  onChangeText={(v) => {
                    progress.setName(v);
                    setNameSaved(false);
                  }}
                  onBlur={() => void saveName()}
                  onSubmitEditing={() => void saveName()}
                  style={[styles.nameInput, isTablet && styles.nameInputTablet]}
                  selectionColor={colors.violet}
                  maxLength={24}
                  placeholder="Таны нэр"
                  placeholderTextColor={colors.dim}
                  returnKeyType="done"
                />
                {nameSaving ? (
                  <ActivityIndicator size="small" color={colors.lilac} />
                ) : nameSaved ? (
                  <Icon name="check" size={14} color={colors.emerald} strokeWidth={2.4} />
                ) : (
                  <Icon name="edit" size={14} color={colors.dim} />
                )}
              </View>
              <Text style={styles.memberSince}>
                Серверт хадгалагдсан · Түвшин {progress.level}
              </Text>
            </View>
            <Tag text={`Lv ${progress.level}`} tint={colors.lilac} />
          </View>

          <View style={styles.levelBar}>
            <View style={styles.levelMeta}>
              <Text style={styles.levelLabel}>Дараагийн түвшин</Text>
              <Text style={styles.levelValue}>
                {progress.levelInto} / {progress.levelSpan} XP
              </Text>
            </View>
            <ProgressBar progress={levelPct} height={6} />
            <Text style={styles.levelTotal}>{progress.xp.toLocaleString()} нийт XP</Text>
          </View>
        </GlassCard>
      </Reveal>

      <View style={[styles.statsGrid, isTablet && styles.statsGridTablet]}>
        <View style={[styles.statsRow, isTablet && styles.statsRowTablet]}>
          <StatTile icon="target" value={`${progress.accuracyPct}%`} label="Нарийвчлал" tint={colors.lilac} delay={70} />
          <StatTile icon="check" value={`${progress.correct}`} label="Зөв хариулт" tint={colors.lilac} delay={110} />
        </View>
        <View style={[styles.statsRow, isTablet && styles.statsRowTablet]}>
          <StatTile icon="layers" value={`${progress.sessions}`} label="Дасгал" tint={colors.lilac} delay={150} />
          <StatTile icon="clock" value={`${progress.minutes}`} label="Минут" tint={colors.lilac} delay={190} />
        </View>
      </View>

      <SectionHeader title="Амжилтууд" caption={`${achievements.filter((a) => a.unlocked).length} / ${achievements.length} нээгдсэн`} />
      <View style={styles.achGrid}>
        {achievements.map((a, i) => (
          <Reveal
            key={a.title}
            delay={50 + i * 45}
            style={[styles.achCell, isTablet && { width: achCellWidth }]}
          >
            <View style={[styles.ach, !a.unlocked && styles.achLocked]}>
              <View style={[styles.achIcon, { backgroundColor: `${a.tint}26` }]}>
                <Icon name={a.icon} size={18} color={a.unlocked ? a.tint : colors.dim} />
              </View>
              <Text style={styles.achTitle}>{a.title}</Text>
              <Text style={styles.achDesc}>{a.desc}</Text>
              {!a.unlocked ? (
                <View style={styles.lock}>
                  <Icon name="lock" size={9} color={colors.dim} />
                </View>
              ) : null}
            </View>
          </Reveal>
        ))}
      </View>

      <SectionHeader title="Өдрийн зорилго" caption="Өдөрт хэдэн минут суралцах вэ?" />
      <Reveal delay={80}>
        <GlassCard style={styles.goalCard}>
          <View style={styles.goalRow}>
            {[20, 40, 60, 90].map((min) => (
              <PressableScale key={min} onPress={() => progress.setDailyGoal(min)} scaleTo={0.95} style={{ flex: 1 }}>
                {progress.dailyGoal === min ? (
                  <LinearGradient
                    colors={colors.gradAction}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.goalChip}
                  >
                    <Text style={styles.goalValueActive}>{min}</Text>
                    <Text style={styles.goalUnitActive}>мин</Text>
                  </LinearGradient>
                ) : (
                  <View style={styles.goalChipIdle}>
                    <Text style={styles.goalValue}>{min}</Text>
                    <Text style={styles.goalUnit}>мин</Text>
                  </View>
                )}
              </PressableScale>
            ))}
          </View>
          <View style={styles.goalToday}>
            <Icon name="calendar" size={13} color={colors.dim} />
            <Text style={styles.goalTodayText}>
              Өнөөдөр {progress.todayMinutes} / {progress.dailyGoal} минут
            </Text>
          </View>
        </GlassCard>
      </Reveal>

      <SectionHeader title="Тохиргоо" />
      <Reveal delay={70}>
        <GlassCard>
          <ThemeSettingRow />
          <SettingRow icon="bell" label="Сануулга" switchValue={reminders} onSwitch={setReminders} />
          <SettingRow icon="book" label="Хэл" value="Монгол" />
          <SettingRow icon="shield" label="Хувийн мэдээлэл" value="Хамгаалагдсан" />
          <SettingRow icon="award" label="Хувилбар" value="v1.0.0" last />
        </GlassCard>
      </Reveal>

      <Reveal delay={90}>
        <PressableScale onPress={signOut} style={{ marginTop: 12 }}>
          <View style={styles.logout}>
            <Icon name="logout" size={16} color={colors.text} />
            <Text style={styles.logoutText}>Бүртгэлээс гарах</Text>
          </View>
        </PressableScale>
      </Reveal>

      <Reveal delay={100}>
        <PressableScale onPress={reset} style={{ marginTop: 10 }}>
          <View style={styles.danger}>
            <Icon name="refresh" size={15} color={colors.rose} />
            <Text style={styles.dangerText}>Локал явцыг устгах</Text>
          </View>
        </PressableScale>
      </Reveal>

      <View style={styles.footer}>
        <Text style={styles.footerBrand}>LEXLAB · LAW EXAM STUDIO</Text>
        <Text style={styles.footerText}>
          Энэхүү апп нь сургалтын зориулалттай. Албан ёсны шалгалтын төлөөлөгч биш.
        </Text>
      </View>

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

function AccountStat({ label, value }: { label: string; value: string | number }) {
  const styles = useThemedStyles(makeStyles);
  return (
    <View style={styles.accountStat}>
      <Text style={styles.accountStatValue}>{value}</Text>
      <Text style={styles.accountStatLabel}>{label}</Text>
    </View>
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
    screenTitle: { fontFamily: fonts.display, ...typeScale.largeTitle, color: colors.text, letterSpacing: -1, marginTop: 14 },
    upgradeCard: {
      marginTop: 12,
      padding: 18,
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
    },
    upgradeIcon: {
      width: 44,
      height: 44,
      borderRadius: 22,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: `${colors.violet}26`,
    },
    upgradeIconFull: { backgroundColor: `${colors.emerald}26` },
    upgradeTitle: { fontFamily: fonts.bodyExtra, ...typeScale.headline, color: colors.text },
    upgradeDesc: { fontFamily: fonts.body, ...typeScale.footnote, color: colors.muted, marginTop: 2 },
    accountCard: { marginTop: 20, padding: 18 },
    accountTop: { flexDirection: "row", alignItems: "center", gap: 12 },
    accountIcon: {
      width: 44,
      height: 44,
      borderRadius: 22,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.cardStrong,
    },
    accountName: { fontFamily: fonts.bodyExtra, ...typeScale.headline, color: colors.text },
    accountPhone: { fontFamily: fonts.body, ...typeScale.footnote, color: colors.muted, marginTop: 2 },
    accountStats: {
      flexDirection: "row",
      alignItems: "center",
      marginTop: 16,
      paddingVertical: 14,
      borderRadius: radii.md,
      backgroundColor: colors.cardStrong,
    },
    accountStat: { flex: 1, alignItems: "center", gap: 2 },
    accountStatValue: { fontFamily: fonts.display, ...typeScale.title3, color: colors.text },
    accountStatLabel: { fontFamily: fonts.bodyMedium, ...typeScale.caption1, color: colors.muted },
    accountDivider: { width: 1, height: 24, backgroundColor: colors.veil(0.12) },
    accountFooter: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 12, paddingHorizontal: 2 },
    syncRow: { flexDirection: "row", alignItems: "center", gap: 7 },
    syncDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.emerald },
    syncText: { fontFamily: fonts.bodyMedium, ...typeScale.caption1, color: colors.muted },
    syncButton: { width: 34, height: 34, borderRadius: 17, alignItems: "center", justifyContent: "center", backgroundColor: colors.cardStrong },
    profileCard: { marginTop: 12, padding: 20 },
    profileCardTablet: { padding: 22 },
    profileTop: { flexDirection: "row", alignItems: "center", gap: 13 },
    avatar: { width: 64, height: 64, borderRadius: 32, alignItems: "center", justifyContent: "center" },
    avatarTablet: { width: 76, height: 76, borderRadius: 38 },
    avatarText: { fontFamily: fonts.display, ...typeScale.title2, color: colors.white },
    avatarTextTablet: { fontSize: 28 },
    nameRow: { flexDirection: "row", alignItems: "center", gap: 7 },
    nameInput: { fontFamily: fonts.display, ...typeScale.title2, color: colors.text, padding: 0, maxWidth: 170 },
    nameInputTablet: { fontSize: 22, maxWidth: 340 },
    memberSince: { fontFamily: fonts.body, ...typeScale.footnote, color: colors.muted, marginTop: 4 },
    levelBar: { marginTop: 20 },
    levelMeta: { flexDirection: "row", justifyContent: "space-between", marginBottom: 8 },
    levelLabel: { fontFamily: fonts.bodyMedium, ...typeScale.footnote, color: colors.muted },
    levelValue: { fontFamily: fonts.bodyBold, ...typeScale.footnote, color: colors.lilac },
    levelTotal: { fontFamily: fonts.body, ...typeScale.caption1, color: colors.dim, marginTop: 8, textAlign: "right" },
    statsGrid: { gap: 12, marginTop: 12 },
    statsGridTablet: { flexDirection: "row" },
    statsRow: { flexDirection: "row", gap: 12 },
    statsRowTablet: { flex: 1 },
    achGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
    achCell: { width: "31%" },
    ach: { borderRadius: radii.lg, backgroundColor: colors.card, padding: 14, gap: 6, minHeight: 128 },
    achLocked: { opacity: 0.45 },
    achIcon: { width: 38, height: 38, borderRadius: 19, borderWidth: 0, alignItems: "center", justifyContent: "center", marginBottom: 4 },
    achTitle: { fontFamily: fonts.bodyBold, ...typeScale.footnote, color: colors.text },
    achDesc: { fontFamily: fonts.body, ...typeScale.caption2, color: colors.muted },
    lock: { position: "absolute", top: 10, right: 10, width: 18, height: 18, borderRadius: 6, backgroundColor: colors.cardStrong, alignItems: "center", justifyContent: "center" },
    goalCard: { padding: 16 },
    goalRow: { flexDirection: "row", gap: 8 },
    goalChip: { height: 60, borderRadius: radii.md, alignItems: "center", justifyContent: "center" },
    goalChipIdle: { height: 60, borderRadius: radii.md, alignItems: "center", justifyContent: "center", backgroundColor: colors.cardStrong },
    goalValue: { fontFamily: fonts.display, ...typeScale.title3, color: colors.text },
    goalValueActive: { fontFamily: fonts.display, ...typeScale.title3, color: colors.white },
    goalUnit: { fontFamily: fonts.bodyMedium, ...typeScale.caption2, color: colors.muted },
    goalUnitActive: { fontFamily: fonts.bodyMedium, ...typeScale.caption2, color: colors.onBrand(0.8) },
    goalToday: { flexDirection: "row", alignItems: "center", gap: 7, marginTop: 14 },
    goalTodayText: { fontFamily: fonts.bodyMedium, ...typeScale.footnote, color: colors.muted },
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
    logout: { height: 54, borderRadius: radii.pill, backgroundColor: colors.card, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8 },
    logoutText: { fontFamily: fonts.bodyBold, ...typeScale.callout, color: colors.text },
    danger: { height: 54, borderRadius: radii.pill, backgroundColor: `${colors.rose}1f`, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8 },
    dangerText: { fontFamily: fonts.bodyBold, ...typeScale.callout, color: colors.rose },
    footer: { marginTop: 28, alignItems: "center", gap: 7 },
    footerBrand: { fontFamily: fonts.bodyBold, ...typeScale.caption2, letterSpacing: 0.6, color: colors.dim },
    footerText: { fontFamily: fonts.body, ...typeScale.caption2, color: colors.dim, textAlign: "center", maxWidth: 260 },
  });
