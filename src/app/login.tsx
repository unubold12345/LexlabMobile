import React, { useRef, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Linking,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import type { TextInputInstance } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Screen } from "@/components/Screen";
import { TermsSheet } from "@/components/TermsSheet";
import { Icon } from "@/components/Icon";
import { LogoMark } from "@/components/LogoMark";
import { PressableScale, Reveal } from "@/components/ui";
import { useAuth } from "@/lib/auth";
import { API_BASE } from "@/lib/api";
import { useResponsive } from "@/lib/responsive";
import { fonts, radii, useColors, useThemedStyles, type Palette } from "@/lib/theme";

export default function Login() {
  const colors = useColors();
  const styles = useThemedStyles(makeStyles);
  const auth = useAuth();
  const { isTablet } = useResponsive();
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [focused, setFocused] = useState<"phone" | "password" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [termsOpen, setTermsOpen] = useState(false);
  const phoneRef = useRef<TextInputInstance>(null);
  const passwordRef = useRef<TextInputInstance>(null);

  const focusPhone = () => phoneRef.current?.focus();
  const focusPassword = () => passwordRef.current?.focus();

  const submit = async () => {
    if (auth.signingIn) return;
    const cleanPhone = phone.replace(/[^\d+]/g, "");
    if (cleanPhone.length < 8) {
      setError("Утасны дугаараа бүрэн оруулна уу.");
      focusPhone();
      return;
    }
    if (password.length < 6) {
      setError("Нууц үг дор хаяж 6 тэмдэгт байна.");
      focusPassword();
      return;
    }
    setError(null);
    try {
      // The root stack opens the app once the session is stored.
      await auth.signIn(cleanPhone, password);
    } catch (e) {
      const message = e instanceof Error ? e.message : "";
      if (/fetch|network|abort/i.test(message)) {
        setError("Серверт холбогдож чадсангүй. Интернэт холболтоо шалгана уу.");
      } else {
        setError(message || "Нэвтрэх боломжгүй. Дахин оролдоно уу.");
      }
    }
  };

  const openWeb = async (path: string) => {
    try {
      await Linking.openURL(`${API_BASE}${path}`);
    } catch {
      setError("Хөтөч нээх боломжгүй байна.");
    }
  };

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <Screen contentStyle={styles.content}>
        <View style={[styles.formColumn, isTablet && styles.formColumnTablet]}>
          <Reveal delay={40}>
            <View style={styles.hero}>
              <LogoMark size={54} />
              <Text style={styles.title}>Нэвтрэх</Text>
              <Text style={styles.subtitle}>
                2026 оны бэлтгэлд нэвтэрч орно. Асуулт, явц, алдааны түүх таны бүх төхөөрөмж дээр хадгалагдана.
              </Text>
            </View>
          </Reveal>

          <Reveal delay={110}>
            <View style={[styles.formCard, isTablet && styles.formCardTablet]}>
              <Pressable
                onPress={focusPhone}
                style={styles.labelPress}
                accessibilityRole="button"
                accessibilityLabel="Утасны дугаар оруулах"
              >
                <Text style={styles.label}>УТАСНЫ ДУГААР</Text>
              </Pressable>
              <Pressable
                onPress={focusPhone}
                style={[styles.field, focused === "phone" && styles.fieldFocused]}
              >
                <Icon name="phone" size={17} color={focused === "phone" ? colors.lilac : colors.dim} />
                <TextInput
                  ref={phoneRef}
                  value={phone}
                  onChangeText={(v) => {
                    setPhone(v);
                    if (error) setError(null);
                  }}
                  onFocus={() => setFocused("phone")}
                  onBlur={() => setFocused(null)}
                  placeholder="8800 1234"
                  placeholderTextColor={colors.dim}
                  keyboardType="phone-pad"
                  textContentType="telephoneNumber"
                  autoComplete="tel"
                  autoCapitalize="none"
                  autoCorrect={false}
                  returnKeyType="next"
                  onSubmitEditing={focusPassword}
                  style={styles.input}
                  selectionColor={colors.violet}
                  maxLength={20}
                />
              </Pressable>

              <Pressable
                onPress={focusPassword}
                style={[styles.labelPress, { marginTop: 18 }]}
                accessibilityRole="button"
                accessibilityLabel="Нууц үг оруулах"
              >
                <Text style={styles.label}>НУУЦ ҮГ</Text>
              </Pressable>
              <Pressable
                onPress={focusPassword}
                style={[styles.field, focused === "password" && styles.fieldFocused]}
              >
                <Icon name="lock" size={17} color={focused === "password" ? colors.lilac : colors.dim} />
                <TextInput
                  ref={passwordRef}
                  value={password}
                  onChangeText={(v) => {
                    setPassword(v);
                    if (error) setError(null);
                  }}
                  onFocus={() => setFocused("password")}
                  onBlur={() => setFocused(null)}
                  placeholder="••••••••"
                  placeholderTextColor={colors.dim}
                  secureTextEntry={!showPassword}
                  textContentType="password"
                  autoComplete="password"
                  autoCapitalize="none"
                  autoCorrect={false}
                  returnKeyType="go"
                  onSubmitEditing={submit}
                  style={styles.input}
                  selectionColor={colors.violet}
                  maxLength={200}
                />
                <Pressable onPress={() => setShowPassword((v) => !v)} hitSlop={12} style={styles.eye}>
                  <Icon name="eye" size={17} color={showPassword ? colors.lilac : colors.dim} />
                </Pressable>
              </Pressable>

              {error ? (
                <View style={styles.errorRow}>
                  <Icon name="x" size={13} color={colors.rose} />
                  <Text style={styles.errorText}>{error}</Text>
                </View>
              ) : null}

              <PressableScale onPress={submit} disabled={auth.signingIn} scaleTo={0.975} style={{ marginTop: 22 }}>
                <LinearGradient
                  colors={colors.gradAction}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.submit}
                >
                  {auth.signingIn ? (
                    <ActivityIndicator size="small" color={colors.white} />
                  ) : (
                    <>
                      <Text style={styles.submitText}>Нэвтрэх</Text>
                      <Icon name="arrowRight" size={18} color={colors.white} strokeWidth={2} />
                    </>
                  )}
                </LinearGradient>
              </PressableScale>
            </View>
          </Reveal>

          <Reveal delay={170}>
            <View style={styles.links}>
              <Pressable onPress={() => openWeb("/login")} hitSlop={10}>
                <Text style={styles.linkText}>Нууц үг мартсан?</Text>
              </Pressable>
              <View style={styles.linkDivider} />
              <Pressable onPress={() => openWeb("/login")} hitSlop={10}>
                <Text style={styles.linkText}>Бүртгүүлэх</Text>
              </Pressable>
            </View>
          </Reveal>

          <Text style={styles.footer}>
            Нэвтэрснээр та Lexlab-ийн{" "}
            <Text style={styles.footerLink} onPress={() => setTermsOpen(true)} accessibilityRole="link">
              үйлчилгээний нөхцөл
            </Text>
            -ийг хүлээн зөвшөөрнө.
          </Text>
        </View>
      </Screen>
      <TermsSheet visible={termsOpen} onClose={() => setTermsOpen(false)} />
    </KeyboardAvoidingView>
  );
}

const makeStyles = (colors: Palette) =>
  StyleSheet.create({
    flex: { flex: 1 },
    content: { flexGrow: 1, justifyContent: "center", paddingBottom: 32 },
    formColumn: { width: "100%", maxWidth: 520, alignSelf: "center" },
    formColumnTablet: { maxWidth: 620 },
    hero: { alignItems: "center" },
    title: {
      fontFamily: fonts.display,
      fontSize: 28,
      lineHeight: 36,
      letterSpacing: -0.8,
      color: colors.text,
      textAlign: "center",
      marginTop: 16,
    },
    subtitle: {
      fontFamily: fonts.body,
      fontSize: 12.5,
      lineHeight: 19,
      color: colors.muted,
      textAlign: "center",
      maxWidth: 320,
      marginTop: 8,
    },
    formCard: {
      marginTop: 26,
      padding: 20,
      borderRadius: radii.lg,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.card,
      overflow: "hidden",
    },
    formCardTablet: { padding: 26, marginTop: 32 },
    labelPress: { alignSelf: "flex-start", paddingVertical: 2, marginBottom: 8 },
    label: { fontFamily: fonts.bodyBold, fontSize: 9.5, letterSpacing: 1.6, color: colors.dim },
    field: {
      height: 54,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: colors.borderSoft,
      backgroundColor: colors.veil(0.035),
      flexDirection: "row",
      alignItems: "center",
      paddingHorizontal: 15,
      gap: 11,
    },
    fieldFocused: { borderColor: colors.veil(0.3), backgroundColor: colors.veil(0.045) },
    input: { flex: 1, fontFamily: fonts.bodyMedium, fontSize: 14.5, color: colors.text, padding: 0 },
    eye: { padding: 3 },
    errorRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 7,
      marginTop: 14,
      paddingHorizontal: 11,
      paddingVertical: 9,
      borderRadius: 11,
      backgroundColor: "rgba(225,29,72,0.08)",
      borderWidth: 1,
      borderColor: "rgba(251,113,133,0.2)",
    },
    errorText: { flex: 1, fontFamily: fonts.bodyMedium, fontSize: 11.5, color: colors.rose, lineHeight: 16 },
    submit: {
      height: 56,
      borderRadius: 17,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 9,
      shadowColor: colors.shadow,
      shadowOpacity: 0.42,
      shadowRadius: 18,
      shadowOffset: { width: 0, height: 8 },
      elevation: 8,
    },
    submitText: { fontFamily: fonts.bodyBold, fontSize: 14.5, color: colors.white, letterSpacing: 0.2 },
    links: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 12, marginTop: 18 },
    linkText: { fontFamily: fonts.bodySemi, fontSize: 12, color: colors.muted },
    linkDivider: { width: 1, height: 12, backgroundColor: colors.border },
    footer: {
      fontFamily: fonts.body,
      fontSize: 10,
      lineHeight: 15,
      color: colors.dim,
      textAlign: "center",
      maxWidth: 300,
      alignSelf: "center",
      marginTop: 24,
    },
    footerLink: { textDecorationLine: "underline", color: colors.muted },
  });
