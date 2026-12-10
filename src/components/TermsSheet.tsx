import React from "react";
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Icon } from "@/components/Icon";
import { PressableScale } from "@/components/ui";
import { TERMS_INTRO, TERMS_SECTIONS, TERMS_TITLE } from "@/lib/terms";
import { fonts, radii, useColors, useThemedStyles, type Palette } from "@/lib/theme";

// The full Lexlab terms of service, the same text the web checkout shows.
export function TermsSheet({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const insets = useSafeAreaInsets();
  const colors = useColors();
  const styles = useThemedStyles(makeStyles);
  return (
    <Modal visible={visible} transparent animationType="fade" statusBarTranslucent onRequestClose={onClose}>
      <View style={[styles.overlay, { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 16 }]}>
        <Pressable style={styles.backdrop} onPress={onClose} accessibilityLabel="Хаах" />
        <View style={styles.card} accessibilityViewIsModal>
          <View style={styles.head}>
            <Text style={styles.headTitle}>Үйлчилгээний нөхцөл</Text>
            <PressableScale onPress={onClose} scaleTo={0.9} accessibilityLabel="Хаах">
              <View style={styles.close}>
                <Icon name="close" size={16} color={colors.muted} />
              </View>
            </PressableScale>
          </View>
          <ScrollView style={styles.body} contentContainerStyle={styles.bodyContent} showsVerticalScrollIndicator>
            <Text style={styles.title}>{TERMS_TITLE}</Text>
            <Text style={styles.paragraph}>{TERMS_INTRO}</Text>
            {TERMS_SECTIONS.map((section) => (
              <View key={section.title} style={styles.section}>
                <Text style={styles.sectionTitle}>{section.title}</Text>
                {section.items.map((item) => (
                  <Text key={item.n} style={[styles.paragraph, item.n.split(".").length > 2 && styles.nested]}>
                    <Text style={styles.number}>{item.n}.</Text> {item.t}
                  </Text>
                ))}
              </View>
            ))}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const makeStyles = (colors: Palette) =>
  StyleSheet.create({
  overlay: { flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: 14 },
  backdrop: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: colors.scrim },
  card: {
    width: "100%",
    maxWidth: 680,
    flexShrink: 1,
    maxHeight: "100%",
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.sheet,
    overflow: "hidden",
  },
  head: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderSoft,
  },
  headTitle: { fontFamily: fonts.bodyBold, fontSize: 14, color: colors.text },
  close: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.borderSoft,
  },
  body: { flexGrow: 0 },
  bodyContent: { padding: 16, paddingBottom: 24, gap: 12 },
  title: { fontFamily: fonts.bodyExtra, fontSize: 12.5, letterSpacing: 0.4, color: colors.text, textAlign: "center" },
  section: { gap: 6 },
  sectionTitle: { fontFamily: fonts.bodyBold, fontSize: 12.5, color: colors.text, marginTop: 2 },
  paragraph: { fontFamily: fonts.body, fontSize: 11.5, lineHeight: 18, color: colors.muted },
  nested: { paddingLeft: 14 },
  number: { fontFamily: fonts.bodySemi, color: colors.lilac },
});
