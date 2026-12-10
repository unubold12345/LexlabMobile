import React, { useCallback, useEffect, useRef, useState } from "react";
import { AppState, Image, Linking, Pressable, StyleSheet, Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { PageHeader } from "@/components/PageHeader";
import { Icon } from "@/components/Icon";
import { Screen } from "@/components/Screen";
import { TermsSheet } from "@/components/TermsSheet";
import { GlassCard, PressableScale, Reveal, Tag } from "@/components/ui";
import { useAuth } from "@/lib/auth";
import { useBank } from "@/lib/bank";
import { EDITION, PLAN, formatPrice } from "@/lib/catalog";
import { rememberPrice, usePlanStatus } from "@/lib/planStatus";
import { isMaintenance, MAINTENANCE_MESSAGE } from "@/lib/api";
import { success as hapticSuccess } from "@/lib/haptics";
import { useResponsive } from "@/lib/responsive";
import { fonts, radii, useColors, useThemedStyles, type Palette } from "@/lib/theme";

// QPay bank/wallet deeplinks are used exactly as QPay returns them, never built or edited here.
type Deeplink = { name: string; description: string; logo: string; link: string };
type Invoice = { qrImage: string; qrText: string; shortUrl: string | null; urls: Deeplink[] };

// Polling reads our database, which QPay's callback settles; only the "Шалгах" button asks QPay.
const POLL_MS = 5000;

const FEATURES = [
  `${EDITION.year} оны бүх ангиллын асуулт`,
  "Сэдэвчилсэн сорилго, жишиг шалгалт",
  "Зөв хариултаа хадгалах",
  "Шалгалтаа түр зогсоож, дараа үргэлжлүүлэх",
];

const STEPS = ["Нэхэмжлэх", "Төлөх", "Эрх нээгдэнэ"];

export default function Upgrade() {
  const colors = useColors();
  const styles = useThemedStyles(makeStyles);
  const auth = useAuth();
  const bank = useBank();
  const status = usePlanStatus();
  const { isTablet } = useResponsive();
  const mounted = useRef(true);
  const doneRef = useRef(false);
  const reload = useRef({ refreshUser: auth.refreshUser });
  reload.current = { refreshUser: auth.refreshUser };
  // Purchase, not access: like the web, admins without a purchase still see the checkout
  // (to test payments).
  const [paid, setPaid] = useState(!!auth.user?.paidAt || (auth.user?.role !== "ADMIN" && !!auth.user?.hasPaid));
  const [justPaid, setJustPaid] = useState(false);
  const [accepted, setAccepted] = useState(false);
  const [termsOpen, setTermsOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [requestId, setRequestId] = useState<string | null>(null);
  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [invoiceAmount, setInvoiceAmount] = useState<number | null>(null);

  const freeCount = bank.mains
    .filter((main) => EDITION.freeCategories.includes(main.name))
    .reduce((sum, main) => sum + main.total, 0);
  const amount = invoiceAmount ?? status.price;
  const manualPending = status.request?.status === "PENDING" && status.request.provider !== "QPAY";

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  // The server is the authority: it also reports a purchase made on the website. Then the
  // account is re-read, which also reloads the full question bank (see BankProvider).
  const userPaid = !!auth.user?.paidAt || !!auth.user?.hasPaid;
  useEffect(() => {
    if (!status.hasPaid) return;
    setPaid(true);
    if (!userPaid) void reload.current.refreshUser();
  }, [status.hasPaid, userPaid]);


  const finish = useCallback(() => {
    if (doneRef.current) return;
    doneRef.current = true;
    hapticSuccess();
    setJustPaid(true);
    setPaid(true);
    // Access opened: re-read the account; BankProvider then reloads the full question bank.
    void reload.current.refreshUser();
  }, []);

  const check = useCallback(
    async (manual: boolean) => {
      if (!requestId || doneRef.current) return;
      if (manual) {
        setChecking(true);
        setError(null);
      }
      try {
        const res = manual
          ? await auth.apiFetch("/api/payments/qpay/check", { method: "POST", body: JSON.stringify({ requestId }) })
          : await auth.apiFetch(`/api/payments/qpay/check?requestId=${encodeURIComponent(requestId)}`);
        const data = (await res.json().catch(() => ({}))) as { paid?: boolean; error?: string };
        if (!mounted.current) return;
        if (data.paid) finish();
        else if (manual) setError((await isMaintenance(res)) ? MAINTENANCE_MESSAGE : data.error || "Төлбөр хараахан орж ирээгүй байна.");
      } catch {
        if (manual && mounted.current) setError("Сүлжээний алдаа. Дахин оролдоно уу.");
      } finally {
        if (manual && mounted.current) setChecking(false);
      }
    },
    [auth.apiFetch, finish, requestId]
  );

  // While the invoice is open: poll in the foreground and check as soon as the user comes back
  // from the bank app.
  useEffect(() => {
    if (!requestId || paid) return;
    const timer = setInterval(() => {
      if (AppState.currentState === "active") void check(false);
    }, POLL_MS);
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") void check(false);
    });
    return () => {
      clearInterval(timer);
      subscription.remove();
    };
  }, [requestId, paid, check]);

  async function start() {
    if (!accepted || busy) return;
    setBusy(true);
    setError(null);
    try {
      const res = await auth.apiFetch("/api/payments/qpay", { method: "POST", body: JSON.stringify({ planId: PLAN.id }) });
      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        paid?: boolean;
        requestId?: string;
        amount?: number;
        invoice?: Invoice;
      };
      if (!mounted.current) return;
      if (!res.ok) {
        setError((await isMaintenance(res)) ? MAINTENANCE_MESSAGE : data.error || "QPay нэхэмжлэх үүсгэж чадсангүй.");
        return;
      }
      if (data.paid) {
        finish();
        return;
      }
      if (!data.requestId || !data.invoice) {
        setError("QPay нэхэмжлэх үүсгэж чадсангүй.");
        return;
      }
      setRequestId(data.requestId);
      setInvoice({ ...data.invoice, urls: Array.isArray(data.invoice.urls) ? data.invoice.urls : [] });
      if (typeof data.amount === "number") {
        setInvoiceAmount(data.amount);
        rememberPrice(data.amount);
      }
    } catch {
      if (mounted.current) setError("Сүлжээний алдаа. Дахин оролдоно уу.");
    } finally {
      if (mounted.current) setBusy(false);
    }
  }

  async function openBankApp(link: Deeplink) {
    setError(null);
    try {
      await Linking.openURL(link.link);
    } catch {
      setError(`${link.description || link.name} апп нээгдсэнгүй. Апп суусан эсэхийг шалгах эсвэл QR кодыг уншуулна уу.`);
    }
  }

  if (paid) {
    return (
      <Screen>
        <PageHeader backTo="/profile" />
        <Reveal>
          <GlassCard style={styles.successCard}>
            <View style={styles.successIcon}>
              <Icon name="shield" size={26} color={colors.emerald} strokeWidth={1.8} />
            </View>
            <Text style={styles.successTitle}>{justPaid ? "Эрх нээгдлээ" : "Эрх нээгдсэн"}</Text>
            <Text style={styles.successDesc}>
              {justPaid ? "Төлбөр орлоо. " : ""}
              {EDITION.title} хувилбарын бүх ангилал, шалгалт танд нээлттэй.
            </Text>
            <PressableScale onPress={() => router.push("/subjects")} scaleTo={0.98} style={styles.fullWidth}>
              <LinearGradient colors={colors.gradAction} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.primaryButton}>
                <Text style={styles.primaryText}>Бүх сорилго</Text>
                <Icon name="arrowRight" size={16} color={colors.white} strokeWidth={2} />
              </LinearGradient>
            </PressableScale>
            <PressableScale onPress={() => router.push("/exam-setup")} scaleTo={0.98} style={styles.fullWidth}>
              <View style={styles.ghostButton}>
                <Text style={styles.ghostText}>Шалгалт өгөх</Text>
              </View>
            </PressableScale>
          </GlassCard>
        </Reveal>
      </Screen>
    );
  }

  return (
    <Screen>
      <PageHeader backTo="/profile" />

      <Reveal delay={40}>
        <GlassCard style={styles.hero}>
          <View style={styles.heroTop}>
            <Text style={styles.heroEyebrow} numberOfLines={1}>
              {EDITION.examTitle}
            </Text>
            <Tag text="PRO" tint={colors.amber} />
          </View>
          <Text style={styles.heroTitle}>{PLAN.title}</Text>
          <Text style={styles.heroPrice}>{formatPrice(amount)}</Text>
          <Text style={styles.heroMeta}>Нэг удаа төлнө. Хугацаагүй.</Text>

          {/* Once the invoice is open the bank apps matter most: keep the plan card short. */}
          {invoice ? null : (
            <>
              <View style={styles.features}>
                {FEATURES.map((feature) => (
                  <View key={feature} style={styles.featureRow}>
                    <View style={styles.featureCheck}>
                      <Icon name="check" size={12} color={colors.emerald} strokeWidth={2.6} />
                    </View>
                    <Text style={styles.featureText}>{feature}</Text>
                  </View>
                ))}
              </View>

              <Text style={styles.freeNote}>
                Одоо үнэгүй: {EDITION.freeCategories.join(", ")}
                {freeCount > 0 ? ` (${freeCount.toLocaleString("en-US")} сорилго)` : ""}.
              </Text>
            </>
          )}
        </GlassCard>
      </Reveal>

      <Reveal delay={90}>
        <GlassCard style={styles.payCard}>
          <Text style={styles.payTitle}>QPay-ээр төлөх</Text>
          <Text style={styles.payDesc}>Хаан банк, Голомт, ХасБанк зэрэг банкны апп болон хэтэвчээр төлнө.</Text>

          <Steps stage={invoice ? 2 : 1} />

          {manualPending && !invoice ? (
            <View style={styles.noticeBox}>
              <View style={styles.pendingDot} />
              <Text style={styles.noticeText}>
                Өмнө илгээсэн төлбөрийн хүсэлтийг админ шалгаж байна. Шилжүүлэг хийсэн бол дахин төлөх шаардлагагүй.
              </Text>
            </View>
          ) : null}

          {invoice ? (
            <>
              <View style={styles.pendingBox} accessibilityLiveRegion="polite">
                <View style={styles.pendingDot} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.pendingTitle}>Төлбөр хүлээж байна</Text>
                  <Text style={styles.pendingDesc}>Төлсний дараа эрх автоматаар нээгдэнэ.</Text>
                </View>
                <PressableScale onPress={() => void check(true)} scaleTo={0.95} disabled={checking} accessibilityLabel="Төлбөр шалгах">
                  <View style={styles.checkButton}>
                    <Text style={styles.checkText}>{checking ? "Шалгаж байна..." : "Шалгах"}</Text>
                  </View>
                </PressableScale>
              </View>
              {error ? <Text style={styles.errorText}>{error}</Text> : null}

              {invoice.urls.length > 0 ? (
                <View style={styles.appsBlock}>
                  <Text style={styles.blockTitle}>Банкаа сонгоно уу</Text>
                  <View style={styles.appsGrid}>
                    {invoice.urls.map((link) => (
                      <Pressable
                        key={link.name + link.link}
                        onPress={() => void openBankApp(link)}
                        style={({ pressed }) => [styles.appCell, { width: isTablet ? "16.66%" : "25%" }, pressed && styles.appCellPressed]}
                        accessibilityRole="link"
                        accessibilityLabel={link.description || link.name}
                      >
                        {link.logo ? (
                          <Image source={{ uri: link.logo }} style={styles.appLogo} resizeMode="cover" />
                        ) : (
                          <View style={[styles.appLogo, styles.appLogoFallback]}>
                            <Text style={styles.appLogoLetter}>{(link.description || link.name).slice(0, 1)}</Text>
                          </View>
                        )}
                        <Text style={styles.appName} numberOfLines={2}>
                          {link.description || link.name}
                        </Text>
                      </Pressable>
                    ))}
                  </View>
                </View>
              ) : null}

              <View style={[styles.qrBlock, isTablet && styles.qrBlockTablet]}>
                {invoice.qrImage ? (
                  <View style={styles.qrFrame}>
                    <Image
                      source={{ uri: `data:image/png;base64,${invoice.qrImage}` }}
                      style={styles.qrImage}
                      resizeMode="contain"
                      accessibilityLabel="QPay QR код"
                    />
                  </View>
                ) : (
                  <Text style={styles.qrText} selectable>
                    {invoice.qrText}
                  </Text>
                )}
                <View style={[styles.qrInfo, isTablet && styles.qrInfoTablet]}>
                  <Text style={styles.blockTitle}>QR уншуулна уу</Text>
                  <Text style={[styles.qrDesc, isTablet && styles.left]}>Өөр утасны банкны апп-аар уншуулж төлж болно.</Text>
                  <Text style={styles.amountLabel}>Төлөх дүн</Text>
                  <Text style={styles.amountValue}>{formatPrice(amount)}</Text>
                </View>
              </View>
            </>
          ) : (
            <>
              <View style={styles.termsRow}>
                <Pressable
                  onPress={() => setAccepted((value) => !value)}
                  hitSlop={10}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: accepted }}
                  accessibilityLabel="Үйлчилгээний нөхцөлийг уншиж, зөвшөөрч байна"
                >
                  <View style={[styles.checkbox, accepted && styles.checkboxOn]}>
                    {accepted ? <Icon name="check" size={12} color={colors.bg} strokeWidth={3} /> : null}
                  </View>
                </Pressable>
                <Text style={styles.termsText}>
                  <Text style={styles.termsLink} onPress={() => setTermsOpen(true)} accessibilityRole="link">
                    Үйлчилгээний нөхцөл
                  </Text>
                  <Text onPress={() => setAccepted((value) => !value)}>-ийг уншиж, зөвшөөрч байна.</Text>
                </Text>
              </View>
              <PressableScale onPress={() => void start()} scaleTo={0.98} disabled={!accepted || busy}>
                <LinearGradient
                  colors={accepted ? colors.gradAction : [colors.veil(0.10), colors.veil(0.06)]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.primaryButton}
                >
                  <Text style={[styles.primaryText, !accepted && { color: colors.dim }]}>
                    {busy ? "Нэхэмжлэх үүсгэж байна..." : `QPay-ээр ${formatPrice(amount)} төлөх`}
                  </Text>
                  <Icon name="arrowRight" size={16} color={accepted ? colors.white : colors.dim} strokeWidth={2} />
                </LinearGradient>
              </PressableScale>
              {error ? <Text style={[styles.errorText, styles.center]}>{error}</Text> : null}
              {status.error && !error ? <Text style={[styles.errorText, styles.center]}>{status.error}</Text> : null}
            </>
          )}
        </GlassCard>
      </Reveal>

      <TermsSheet visible={termsOpen} onClose={() => setTermsOpen(false)} />
    </Screen>
  );
}

// Where the buyer is: invoice → pay in the bank app → access opens.
function Steps({ stage }: { stage: 1 | 2 | 3 }) {
  const colors = useColors();
  const styles = useThemedStyles(makeStyles);
  return (
    <View style={styles.steps} accessibilityLabel={`Төлбөрийн явц: ${stage}. ${STEPS[stage - 1]}`}>
      {STEPS.map((label, index) => {
        const n = index + 1;
        const reached = n <= stage;
        const current = n === stage;
        return (
          <View key={label} style={styles.step}>
            <View style={[styles.stepBar, reached && styles.stepBarOn]} />
            <Text style={[styles.stepLabel, reached && styles.stepLabelReached, current && styles.stepLabelCurrent]} numberOfLines={1}>
              {n}. {label}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

const makeStyles = (colors: Palette) =>
  StyleSheet.create({
  fullWidth: { alignSelf: "stretch" },
  center: { textAlign: "center" },
  left: { textAlign: "left" },
  hero: { marginTop: 10, padding: 18 },
  heroTop: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 },
  heroEyebrow: { flex: 1, fontFamily: fonts.bodySemi, fontSize: 11, color: colors.muted },
  heroTitle: { fontFamily: fonts.display, fontSize: 26, color: colors.text, letterSpacing: -0.6, marginTop: 14 },
  heroPrice: { fontFamily: fonts.display, fontSize: 38, color: colors.text, letterSpacing: -1.4, marginTop: 2 },
  heroMeta: { fontFamily: fonts.bodyMedium, fontSize: 11.5, color: colors.muted, marginTop: 4 },
  features: { marginTop: 16, gap: 10, borderRadius: radii.md, borderWidth: 1, borderColor: colors.borderSoft, backgroundColor: colors.veil(0.03), padding: 12 },
  featureRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  featureCheck: { width: 22, height: 22, borderRadius: 8, alignItems: "center", justifyContent: "center", backgroundColor: `${colors.emerald}14`, borderWidth: 1, borderColor: `${colors.emerald}30` },
  featureText: { flex: 1, fontFamily: fonts.bodyMedium, fontSize: 12.5, color: colors.text, lineHeight: 18 },
  freeNote: { fontFamily: fonts.body, fontSize: 10.5, lineHeight: 15, color: colors.dim, marginTop: 12 },
  payCard: { marginTop: 12, padding: 16 },
  payTitle: { fontFamily: fonts.bodyBold, fontSize: 15, color: colors.text },
  payDesc: { fontFamily: fonts.body, fontSize: 11.5, lineHeight: 17, color: colors.muted, marginTop: 4 },
  steps: { flexDirection: "row", gap: 8, marginTop: 16 },
  step: { flex: 1, gap: 7, minWidth: 0 },
  stepBar: { height: 4, borderRadius: 2, backgroundColor: colors.veil(0.08) },
  stepBarOn: { backgroundColor: colors.lilac },
  stepLabel: { fontFamily: fonts.body, fontSize: 10.5, color: colors.dim },
  stepLabelReached: { color: colors.muted },
  stepLabelCurrent: { fontFamily: fonts.bodySemi, color: colors.text },
  noticeBox: { flexDirection: "row", gap: 10, padding: 12, borderRadius: radii.md, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.veil(0.04), marginTop: 14 },
  noticeText: { flex: 1, fontFamily: fonts.body, fontSize: 10.5, lineHeight: 15, color: colors.muted },
  termsRow: { flexDirection: "row", alignItems: "center", gap: 12, minHeight: 52, marginTop: 14, paddingHorizontal: 12, borderRadius: radii.md, borderWidth: 1, borderColor: colors.borderSoft },
  checkbox: { width: 22, height: 22, borderRadius: 7, borderWidth: 1.5, borderColor: colors.veil(0.22), alignItems: "center", justifyContent: "center" },
  checkboxOn: { backgroundColor: colors.lilac, borderColor: colors.lilac },
  termsText: { flex: 1, fontFamily: fonts.body, fontSize: 11.5, lineHeight: 17, color: colors.muted, paddingVertical: 10 },
  termsLink: { fontFamily: fonts.bodyBold, color: colors.text, textDecorationLine: "underline" },
  errorText: { fontFamily: fonts.body, fontSize: 11, lineHeight: 16, color: colors.rose, marginTop: 8 },
  primaryButton: { height: 50, borderRadius: 15, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, marginTop: 12, paddingHorizontal: 16 },
  primaryText: { fontFamily: fonts.bodyBold, fontSize: 12.5, color: colors.white },
  ghostButton: { height: 48, borderRadius: 15, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, marginTop: 10, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.veil(0.035) },
  ghostText: { fontFamily: fonts.bodySemi, fontSize: 12.5, color: colors.muted },
  pendingBox: { flexDirection: "row", alignItems: "center", gap: 10, padding: 12, borderRadius: radii.md, borderWidth: 1, borderColor: `${colors.amber}35`, backgroundColor: `${colors.amber}10`, marginTop: 14 },
  pendingDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.amber, marginTop: 4, alignSelf: "flex-start" },
  pendingTitle: { fontFamily: fonts.bodySemi, fontSize: 12.5, color: colors.text },
  pendingDesc: { fontFamily: fonts.body, fontSize: 10.5, lineHeight: 15, color: colors.muted, marginTop: 2 },
  checkButton: { minHeight: 40, paddingHorizontal: 14, borderRadius: radii.pill, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: colors.border, backgroundColor: colors.veil(0.06) },
  checkText: { fontFamily: fonts.bodySemi, fontSize: 11.5, color: colors.text },
  appsBlock: { marginTop: 18 },
  blockTitle: { fontFamily: fonts.bodyBold, fontSize: 13.5, color: colors.text },
  appsGrid: { flexDirection: "row", flexWrap: "wrap", marginTop: 10, marginHorizontal: -2 },
  appCell: { alignItems: "center", gap: 6, paddingVertical: 8, paddingHorizontal: 2, borderRadius: radii.sm },
  appCellPressed: { backgroundColor: colors.veil(0.06) },
  appLogo: { width: 52, height: 52, borderRadius: 14, backgroundColor: colors.white },
  appLogoFallback: { alignItems: "center", justifyContent: "center", backgroundColor: colors.veil(0.08) },
  appLogoLetter: { fontFamily: fonts.bodyBold, fontSize: 18, color: colors.muted },
  appName: { fontFamily: fonts.body, fontSize: 10, lineHeight: 13, color: colors.muted, textAlign: "center" },
  qrBlock: { marginTop: 18, padding: 16, borderRadius: radii.md, borderWidth: 1, borderColor: colors.borderSoft, alignItems: "center", gap: 14 },
  qrBlockTablet: { flexDirection: "row", gap: 22 },
  qrFrame: { padding: 8, borderRadius: 14, backgroundColor: colors.white },
  qrImage: { width: 184, height: 184 },
  qrText: { fontFamily: fonts.body, fontSize: 10, color: colors.dim },
  qrInfo: { alignItems: "center" },
  qrInfoTablet: { alignItems: "flex-start", flex: 1 },
  qrDesc: { fontFamily: fonts.body, fontSize: 11, lineHeight: 16, color: colors.muted, marginTop: 4, textAlign: "center" },
  amountLabel: { fontFamily: fonts.body, fontSize: 11, color: colors.dim, marginTop: 12 },
  amountValue: { fontFamily: fonts.display, fontSize: 26, color: colors.text, letterSpacing: -0.6 },
  successCard: { marginTop: 10, padding: 20, alignItems: "center" },
  successIcon: { width: 58, height: 58, borderRadius: 20, alignItems: "center", justifyContent: "center", backgroundColor: `${colors.emerald}12`, borderWidth: 1, borderColor: `${colors.emerald}30` },
  successTitle: { fontFamily: fonts.display, fontSize: 24, color: colors.text, marginTop: 16 },
  successDesc: { fontFamily: fonts.body, fontSize: 12, lineHeight: 18, color: colors.muted, textAlign: "center", marginTop: 6, marginBottom: 12 },
});
