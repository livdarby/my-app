import { useState } from "react";
import { Stack } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { getTopicBySlug } from "@/data/playbook";

const topic = getTopicBySlug("flexbox");
const ACCENT = topic.color;

type Direction = "row" | "column";
type Justify = "flex-start" | "center" | "flex-end" | "space-between" | "space-around" | "space-evenly";
type Align = "flex-start" | "center" | "flex-end" | "stretch";

export default function Flexbox() {
  const [direction, setDirection] = useState<Direction>("row");
  const [justify, setJustify] = useState<Justify>("flex-start");
  const [align, setAlign] = useState<Align>("stretch");

  return (
    <>
      <Stack.Screen options={{ title: topic.label }} />
      <SafeAreaView style={styles.safeArea} edges={["bottom"]}>
        <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Flexbox</Text>
            <Text style={styles.sectionCaption}>
              flexDirection sets the main axis. justifyContent distributes space
              along it. alignItems positions items across the cross axis — try
              combining all three.
            </Text>

            <Text style={styles.toggleGroupLabel}>Direction</Text>
            <View style={styles.toggleRow}>
              <ToggleButton label="Row" active={direction === "row"} onPress={() => setDirection("row")} />
              <ToggleButton label="Column" active={direction === "column"} onPress={() => setDirection("column")} />
            </View>

            <Text style={styles.toggleGroupLabel}>Justify</Text>
            <View style={styles.toggleRow}>
              <ToggleButton label="Start" active={justify === "flex-start"} onPress={() => setJustify("flex-start")} />
              <ToggleButton label="Center" active={justify === "center"} onPress={() => setJustify("center")} />
              <ToggleButton label="End" active={justify === "flex-end"} onPress={() => setJustify("flex-end")} />
              <ToggleButton label="Between" active={justify === "space-between"} onPress={() => setJustify("space-between")} />
              <ToggleButton label="Around" active={justify === "space-around"} onPress={() => setJustify("space-around")} />
              <ToggleButton label="Evenly" active={justify === "space-evenly"} onPress={() => setJustify("space-evenly")} />
            </View>

            <Text style={styles.toggleGroupLabel}>Align</Text>
            <View style={styles.toggleRow}>
              <ToggleButton label="Start" active={align === "flex-start"} onPress={() => setAlign("flex-start")} />
              <ToggleButton label="Center" active={align === "center"} onPress={() => setAlign("center")} />
              <ToggleButton label="End" active={align === "flex-end"} onPress={() => setAlign("flex-end")} />
              <ToggleButton label="Stretch" active={align === "stretch"} onPress={() => setAlign("stretch")} />
            </View>

            <View
              style={[
                styles.demoBox,
                {
                  flexDirection: direction,
                  justifyContent: justify,
                  alignItems: align,
                },
              ]}
            >
              {["1", "2", "3", "4"].map((n) => (
                <View key={n} style={styles.chip}>
                  <Text style={styles.chipText}>{n}</Text>
                </View>
              ))}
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
  sectionCaption: { color: "rgba(255,255,255,0.65)", fontSize: 13, marginBottom: 12 },
  toggleGroupLabel: {
    color: "rgba(255,255,255,0.5)",
    fontSize: 11,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  toggleRow: { flexDirection: "row", gap: 8, marginBottom: 12, flexWrap: "wrap" },
  toggleButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.3)",
  },
  toggleButtonText: { color: "rgba(255,255,255,0.8)", fontSize: 13, fontWeight: "600" },
  toggleButtonTextActive: { color: "#ffffff" },
  demoBox: {
    backgroundColor: "rgba(255,255,255,0.06)",
    borderRadius: 12,
    padding: 12,
    minHeight: 200,
    gap: 8,
  },
  chip: {
    backgroundColor: ACCENT,
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  chipText: { color: "#ffffff", fontWeight: "700" },
});
