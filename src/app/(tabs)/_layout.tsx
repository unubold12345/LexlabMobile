import React from "react";
import { Redirect } from "expo-router";
import { Tabs } from "expo-router/js-tabs";
import { FloatingTabBar } from "@/components/TabBar";
import { useExam } from "@/lib/exam";
import { useColors } from "@/lib/theme";

export default function TabsLayout() {
  const colors = useColors();
  const exam = useExam();
  // Every session starts at the exam picker, like the web's /exams page.
  if (!exam.edition) return <Redirect href="/exams" />;
  return (
    <Tabs
      tabBar={(props) => <FloatingTabBar {...props} />}
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: colors.bg },
      }}
    >
      <Tabs.Screen name="index" options={{ title: "Нүүр" }} />
      <Tabs.Screen name="subjects" options={{ title: "Сэдэв" }} />
      <Tabs.Screen name="practice" options={{ title: "Дасгал" }} />
      <Tabs.Screen name="profile" options={{ title: "Профайл" }} />
    </Tabs>
  );
}
