import React, { useEffect, useState } from "react";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useFonts } from "expo-font";
import {
  Manrope_400Regular,
  Manrope_500Medium,
  Manrope_600SemiBold,
  Manrope_700Bold,
  Manrope_800ExtraBold,
} from "@expo-google-fonts/manrope";
import { AuthProvider, useAuth } from "@/lib/auth";
import { BankProvider } from "@/lib/bank";
import { ExamProvider } from "@/lib/exam";
import { ProgressProvider } from "@/lib/progress";
import { LoadingScreen } from "@/components/LoadingScreen";
import { colors } from "@/lib/theme";

SplashScreen.preventAutoHideAsync().catch(() => {});
SplashScreen.setOptions({ duration: 350, fade: true });

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Manrope_400Regular,
    Manrope_500Medium,
    Manrope_600SemiBold,
    Manrope_700Bold,
    Manrope_800ExtraBold,
  });
  const [booted, setBooted] = useState(false);

  useEffect(() => {
    if (fontsLoaded || fontError) SplashScreen.hide();
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) return null;

  return (
    <SafeAreaProvider>
      <AuthProvider>
        <ProgressProvider>
          <BankProvider>
            <ExamProvider>
              <StatusBar style="light" />
              <AppStack />
              {!booted ? <LoadingScreen onFinish={() => setBooted(true)} /> : null}
            </ExamProvider>
          </BankProvider>
        </ProgressProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}

// The whole app needs an account, like the 2026 preparation on the web (LawTest 1.4.5).
// Signed-out users only reach the login screen; signing in or out moves them across.
// Signed-in users start at the exam picker (`exams`); the tabs send them there until an
// exam is chosen.
function AppStack() {
  const auth = useAuth();
  // Wait for the stored session before choosing a side, so a signed-in user never sees login.
  if (!auth.hydrated) return null;
  const signedIn = !!auth.token;
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: "fade",
        contentStyle: { backgroundColor: colors.bg },
      }}
    >
      <Stack.Protected guard={signedIn} redirectTo="/login">
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="exams" options={{ animation: "fade" }} />
        <Stack.Screen name="quiz" options={{ animation: "slide_from_bottom" }} />
        <Stack.Screen name="exam-setup" options={{ animation: "slide_from_right" }} />
        <Stack.Screen name="saved" options={{ animation: "slide_from_right" }} />
        <Stack.Screen name="mistakes" options={{ animation: "slide_from_right" }} />
        <Stack.Screen name="custom" options={{ animation: "slide_from_right" }} />
        <Stack.Screen name="browse" options={{ animation: "slide_from_right" }} />
        <Stack.Screen name="drill" options={{ animation: "slide_from_right" }} />
        <Stack.Screen name="plan" options={{ animation: "slide_from_right" }} />
        <Stack.Screen name="upgrade" options={{ animation: "slide_from_right" }} />
        <Stack.Screen name="result" options={{ animation: "fade" }} />
      </Stack.Protected>
      <Stack.Protected guard={!signedIn}>
        <Stack.Screen name="login" options={{ animation: "fade" }} />
      </Stack.Protected>
    </Stack>
  );
}
