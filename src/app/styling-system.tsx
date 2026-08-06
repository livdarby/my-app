import { useState } from "react";
import { Stack } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { getTopicBySlug } from "@/data/playbook";

const topic = getTopicBySlug("styling-system");
const ACCENT = topic.color;

const RED = "#EF4444";
const GREEN = "#10B981";
const BLUE = "#3B82F6";

export default function StylingSystem() {
  const [color, setColor] = useState(RED);

  return (
    <>
      <Stack.Screen options={{ title: topic.label }} />
      <SafeAreaView style={styles.safeArea} edges={["bottom"]}>
        <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>StyleSheet vs. Inline</Text>
            <Text style={styles.sectionCaption}>
              Same result, two ways to define it — StyleSheet.create suits static,
              reusable styles; an inline object is fine for dynamic, per-instance
              values (like this screen's own accent color, which comes from data).
            </Text>
            <View style={styles.sideBySideRow}>
              <View style={styles.comparisonBox}>
                <View style={styles.stylesheetExampleBox}>
                  <Text style={styles.comparisonBoxText}>Styled</Text>
                </View>
                <Text style={styles.comparisonLabel}>StyleSheet.create</Text>
              </View>
              <View style={styles.comparisonBox}>
                <View
                  style={{
                    backgroundColor: ACCENT,
                    borderRadius: 12,
                    padding: 16,
                    alignItems: "center",
                  }}
                >
                  <Text style={styles.comparisonBoxText}>Styled</Text>
                </View>
                <Text style={styles.comparisonLabel}>Inline object</Text>
              </View>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Cascade gotcha</Text>
            <Text style={styles.sectionCaption}>
              Views never pass style to their children. Text is the exception —
              color (and a few other text styles) cascades from a parent{" "}
              {"<Text>"} down to nested {"<Text>"} children.
            </Text>
            <View style={styles.toggleRow}>
              <ToggleButton label="Red" active={color === RED} onPress={() => setColor(RED)} />
              <ToggleButton label="Green" active={color === GREEN} onPress={() => setColor(GREEN)} />
              <ToggleButton label="Blue" active={color === BLUE} onPress={() => setColor(BLUE)} />
            </View>
            <View style={styles.sideBySideRow}>
              <View style={styles.comparisonBox}>
                <View style={[styles.cascadeDemoBox, { backgroundColor: color }]}>
                  <Text style={styles.cascadeDemoText}>Child text</Text>
                </View>
                <Text style={styles.comparisonLabel}>View → Text (no cascade)</Text>
              </View>
              <View style={styles.comparisonBox}>
                <View style={styles.cascadeDemoBox}>
                  <Text style={[styles.cascadeDemoText, { color }]}>
                    Parent text <Text>nested text</Text>
                  </Text>
                </View>
                <Text style={styles.comparisonLabel}>Text → Text (cascades)</Text>
              </View>
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    </>
  );
}

function ToggleButton({
  label,
  active,
  onPress,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      style={[styles.toggleButton, active && { backgroundColor: ACCENT, borderColor: ACCENT }]}
    >
      <Text style={[styles.toggleButtonText, active && styles.toggleButtonTextActive]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#15101f" },
  screen: { flex: 1 },
  content: { paddingHorizontal: 16, paddingVertical: 20 },
  section: { marginBottom: 32 },
  sectionTitle: { color: "#ffffff", fontSize: 18, fontWeight: "700", marginBottom: 4 },
  sectionCaption: { color: "rgba(255,255,255,0.65)", fontSize: 13, marginBottom: 16 },
  toggleRow: { flexDirection: "row", gap: 8, marginBottom: 16, flexWrap: "wrap" },
  toggleButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.3)",
  },
  toggleButtonText: { color: "rgba(255,255,255,0.8)", fontSize: 13, fontWeight: "600" },
  toggleButtonTextActive: { color: "#ffffff" },
  sideBySideRow: { flexDirection: "row", gap: 12 },
  comparisonBox: { flex: 1, alignItems: "center", gap: 8 },
  comparisonLabel: {
    color: "rgba(255,255,255,0.65)",
    fontSize: 11,
    textAlign: "center",
  },
  stylesheetExampleBox: {
    backgroundColor: ACCENT,
    borderRadius: 12,
    padding: 16,
    alignItems: "center",
  },
  comparisonBoxText: { color: "#ffffff", fontWeight: "700" },
  cascadeDemoBox: {
    backgroundColor: "rgba(255,255,255,0.06)",
    borderRadius: 12,
    padding: 16,
    alignItems: "center",
  },
  cascadeDemoText: { color: "#ffffff", fontSize: 14 },
});
