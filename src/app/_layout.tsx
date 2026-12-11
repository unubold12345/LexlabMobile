import React, { useEffect, useState } from "react";
import { View } from "react-native";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useFonts } from "expo-font";
import { Inter_400Regular } from "@expo-google-fonts/inter/400Regular";
import { Inter_500Medium } from "@expo-google-fonts/inter/500Medium";
import { Inter_600SemiBold } from "@expo-google-fonts/inter/600SemiBold";
import { Inter_700Bold } from "@expo-google-fonts/inter/700Bold";
import { Inter_800ExtraBold } from "@expo-google-fonts/inter/800ExtraBold";
import { AuthProvider, useAuth } from "@/lib/auth";
import { BankProvider } from "@/lib/bank";
import { ExamProvider } from "@/lib/exam";
import { ProgressProvider } from "@/lib/progress";
import { ThemeProvider, useColors } from "@/lib/theme";
import { LoadingScreen } from "@/components/LoadingScreen";

SplashScreen.preventAutoHideAsync().catch(() => {});
SplashScreen.setOptions({ duration: 350, fade: true });

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
    Inter_800ExtraBold,
  });

  useEffect(() => {
    if (fontsLoaded || fontError) SplashScreen.hide();
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) return null;

  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <AuthProvider>
          <ProgressProvider>
            <BankProvider>
              <ExamProvider>
                <ThemedApp />
              </ExamProvider>
            </BankProvider>
          </ProgressProvider>
        </AuthProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

function ThemedApp() {
  const colors = useColors();
  const [booted, setBooted] = useState(false);

  return (
    <>
      <StatusBar style={colors.statusBarStyle} />
      <AppStack />
      <BootOverlay booted={booted} onFinish={() => setBooted(true)} />
    </>
  );
}

function BootOverlay({ booted, onFinish }: { booted: boolean; onFinish: () => void }) {
  const auth = useAuth();
  if (booted) return null;
  return <LoadingScreen ready={auth.hydrated} onFinish={onFinish} />;
}

// The whole app needs an account (LawTest 1.4.5). Signed-out users only reach the login
// screen. Signed-in users start at the exam picker (`exams`); the tabs send them there
// until an exam is chosen.
function AppStack() {
  const auth = useAuth();
  const colors = useColors();
  if (!auth.hydrated) return <View style={{ flex: 1, backgroundColor: colors.bg }} />;
  const signedIn = !!auth.user;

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

      <Stack.Protected guard={!signedIn} redirectTo="/">
        <Stack.Screen name="login" options={{ animation: "fade" }} />
      </Stack.Protected>
    </Stack>
  );
}
