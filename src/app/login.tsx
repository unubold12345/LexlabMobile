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
import { Screen } from "@/components/Screen";
import { TermsSheet } from "@/components/TermsSheet";
import { Icon } from "@/components/Icon";
import { PressableScale, Reveal, Wordmark } from "@/components/ui";
import { useAuth } from "@/lib/auth";
import { API_BASE } from "@/lib/api";
import { useResponsive } from "@/lib/responsive";
import { fonts, radii, typeScale, useColors, useThemedStyles, type Palette } from "@/lib/theme";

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
            <Wordmark size={26} style={styles.brand} />
          </Reveal>

          <Reveal delay={100}>
            <Pressable onPress={focusPhone} style={[styles.field, focused === "phone" && styles.fieldFocused]}>
              <Icon name="phone" size={15} color={focused === "phone" ? colors.accent : colors.dim} />
              <TextInput
                ref={phoneRef}
                value={phone}
                onChangeText={(v) => {
                  setPhone(v);
                  if (error) setError(null);
                }}
                onFocus={() => setFocused("phone")}
                onBlur={() => setFocused(null)}
                placeholder="Утасны дугаар"
                accessibilityLabel="Утасны дугаар"
                placeholderTextColor={colors.dim}
                keyboardType="phone-pad"
                textContentType="telephoneNumber"
                autoComplete="tel"
                autoCapitalize="none"
                autoCorrect={false}
                returnKeyType="next"
                onSubmitEditing={focusPassword}
                style={styles.input}
                selectionColor={colors.accent}
                maxLength={20}
              />
            </Pressable>

            <Pressable
              onPress={focusPassword}
              style={[styles.field, styles.fieldGap, focused === "password" && styles.fieldFocused]}
            >
              <Icon name="lock" size={15} color={focused === "password" ? colors.accent : colors.dim} />
              <TextInput
                ref={passwordRef}
                value={password}
                onChangeText={(v) => {
                  setPassword(v);
                  if (error) setError(null);
                }}
                onFocus={() => setFocused("password")}
                onBlur={() => setFocused(null)}
                placeholder="Нууц үг"
                accessibilityLabel="Нууц үг"
                placeholderTextColor={colors.dim}
                secureTextEntry={!showPassword}
                textContentType="password"
                autoComplete="password"
                autoCapitalize="none"
                autoCorrect={false}
                returnKeyType="go"
                onSubmitEditing={submit}
                style={styles.input}
                selectionColor={colors.accent}
                maxLength={200}
              />
              <Pressable
                onPress={() => setShowPassword((v) => !v)}
                hitSlop={12}
                accessibilityRole="button"
                accessibilityLabel={showPassword ? "Нууц үг нуух" : "Нууц үг харах"}
              >
                <Icon name="eye" size={16} color={showPassword ? colors.accent : colors.dim} />
              </Pressable>
            </Pressable>

            {error ? <Text style={styles.errorText}>{error}</Text> : null}

            <PressableScale onPress={submit} disabled={auth.signingIn} scaleTo={0.975} style={styles.submitWrap}>
              <View style={styles.submit}>
                {auth.signingIn ? (
                  <ActivityIndicator size="small" color={colors.onCta} />
                ) : (
                  <Text style={styles.submitText}>Нэвтрэх</Text>
                )}
              </View>
            </PressableScale>
          </Reveal>

          <Reveal delay={160}>
            <View style={styles.links}>
              <Pressable onPress={() => openWeb("/login")} hitSlop={10}>
                <Text style={styles.linkText}>Нууц үг мартсан?</Text>
              </Pressable>
              <Pressable onPress={() => openWeb("/login")} hitSlop={10}>
                <Text style={styles.linkText}>Бүртгүүлэх</Text>
              </Pressable>
            </View>
          </Reveal>
        </View>

        <Pressable onPress={() => setTermsOpen(true)} hitSlop={10} accessibilityRole="link" style={styles.terms}>
          <Text style={styles.termsText}>Үйлчилгээний нөхцөл</Text>
        </Pressable>
      </Screen>
      <TermsSheet visible={termsOpen} onClose={() => setTermsOpen(false)} />
    </KeyboardAvoidingView>
  );
}

const makeStyles = (colors: Palette) =>
  StyleSheet.create({
    flex: { flex: 1 },
    content: { flexGrow: 1, justifyContent: "center", paddingBottom: 28 },
    formColumn: { width: "100%", maxWidth: 360, alignSelf: "center" },
    formColumnTablet: { maxWidth: 400 },
    brand: { alignSelf: "center", marginBottom: 34 },
    // Opal's glass pill fields: a faint fill, a hairline edge, and an ice edge on focus.
    field: {
      height: 48,
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
      paddingHorizontal: 18,
      borderRadius: radii.pill,
      backgroundColor: colors.veil(0.06),
      borderWidth: StyleSheet.hairlineWidth * 2,
      borderColor: colors.border,
    },
    fieldGap: { marginTop: 10 },
    fieldFocused: { borderColor: colors.accent, backgroundColor: colors.veil(0.09) },
    // The field edge above already shows focus, so drop the browser's second focus ring on web.
    input: {
      flex: 1,
      minWidth: 0,
      fontFamily: fonts.bodyMedium,
      ...typeScale.body,
      color: colors.text,
      padding: 0,
      ...(Platform.OS === "web" ? ({ outlineStyle: "none" } as object) : null),
    },
    errorText: { fontFamily: fonts.bodyMedium, ...typeScale.footnote, color: colors.rose, marginTop: 10, marginLeft: 18 },
    submitWrap: { marginTop: 14 },
    submit: {
      height: 48,
      borderRadius: radii.pill,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.cta,
    },
    submitText: { fontFamily: fonts.bodySemi, ...typeScale.body, color: colors.onCta },
    links: { flexDirection: "row", justifyContent: "space-between", marginTop: 18, paddingHorizontal: 18 },
    linkText: { fontFamily: fonts.bodyMedium, ...typeScale.subhead, color: colors.muted },
    terms: { alignSelf: "center", marginTop: 40 },
    termsText: { fontFamily: fonts.body, ...typeScale.footnote, color: colors.dim },
  });
