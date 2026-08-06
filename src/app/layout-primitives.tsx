import { useState, type ReactNode } from "react";
import { Stack } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { getTopicBySlug } from "@/data/playbook";

const topic = getTopicBySlug("layout-primitives");
const ACCENT = topic.color;

export default function LayoutPrimitives() {
  return (
    <>
      <Stack.Screen options={{ title: topic.label }} />
      <SafeAreaView style={styles.safeArea} edges={["bottom"]}>
        <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
          <ViewSection />
          <TextSection />
          <PressableSection />
          <ScrollViewSection />
        </ScrollView>
      </SafeAreaView>
    </>
  );
}

function ViewSection() {
  const [direction, setDirection] = useState<"column" | "row">("column");
  return (
    <Section
      title="View"
      caption="The default flexDirection is column, not row — the opposite of a web <div>."
    >
      <View style={styles.toggleRow}>
        <ToggleButton label="Column" active={direction === "column"} onPress={() => setDirection("column")} />
        <ToggleButton label="Row" active={direction === "row"} onPress={() => setDirection("row")} />
      </View>
      <View style={[styles.demoBox, { flexDirection: direction }]}>
        <View style={[styles.chip, { backgroundColor: ACCENT }]} />
        <View style={[styles.chip, { backgroundColor: ACCENT }]} />
        <View style={[styles.chip, { backgroundColor: ACCENT }]} />
      </View>
    </Section>
  );
}

function TextSection() {
  const [lines, setLines] = useState<number | undefined>(undefined);
  return (
    <Section
      title="Text"
      caption="Only <Text> can hold raw strings — numberOfLines truncates with an ellipsis."
    >
      <View style={styles.toggleRow}>
        <ToggleButton label="No limit" active={lines === undefined} onPress={() => setLines(undefined)} />
        <ToggleButton label="1 line" active={lines === 1} onPress={() => setLines(1)} />
        <ToggleButton label="2 lines" active={lines === 2} onPress={() => setLines(2)} />
      </View>
      <View style={styles.demoBox}>
        <Text numberOfLines={lines} style={styles.demoParagraph}>
          React Native text must always be wrapped in a Text component — you
          cannot drop a raw string directly inside a View the way you can with
          a plain HTML div. This paragraph is long enough to wrap onto several
          lines so the numberOfLines prop above has something to truncate.
        </Text>
      </View>
    </Section>
  );
}

function PressableSection() {
  const [disabled, setDisabled] = useState(false);
  return (
    <Section
      title="Pressable"
      caption="Press and hold to see the state change live. Toggle disabled to compare both states."
    >
      <View style={styles.toggleRow}>
        <ToggleButton label="Enabled" active={!disabled} onPress={() => setDisabled(false)} />
        <ToggleButton label="Disabled" active={disabled} onPress={() => setDisabled(true)} />
      </View>
      <Pressable
        disabled={disabled}
        style={({ pressed }) => [
          styles.pressableDemo,
          { backgroundColor: ACCENT },
          pressed && styles.pressableDemoPressed,
          disabled && styles.pressableDemoDisabled,
        ]}
      >
        <Text style={styles.pressableDemoText}>{disabled ? "Disabled" : "Press me"}</Text>
      </Pressable>
    </Section>
  );
}

function ScrollViewSection() {
  const [horizontal, setHorizontal] = useState(false);
  const items = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12"];
  return (
    <Section
      title="ScrollView"
      caption="Toggle the axis — horizontal needs an explicit prop, vertical is the default."
    >
      <View style={styles.toggleRow}>
        <ToggleButton label="Vertical" active={!horizontal} onPress={() => setHorizontal(false)} />
        <ToggleButton label="Horizontal" active={horizontal} onPress={() => setHorizontal(true)} />
      </View>
      <ScrollView
        key={horizontal ? "horizontal" : "vertical"}
        horizontal={horizontal}
        nestedScrollEnabled
        style={[styles.demoBox, horizontal ? styles.scrollDemoHorizontal : styles.scrollDemoVertical]}
        contentContainerStyle={horizontal ? styles.scrollContentHorizontal : styles.scrollContentVertical}
      >
        {items.map((item) => (
          <View key={item} style={[styles.scrollItem, { backgroundColor: ACCENT }]}>
            <Text style={styles.scrollItemText}>{item}</Text>
          </View>
        ))}
      </ScrollView>
    </Section>
  );
}

function Section({
  title,
  caption,
  children,
}: {
  title: string;
  caption: string;
  children: ReactNode;
}) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <Text style={styles.sectionCaption}>{caption}</Text>
      {children}
    </View>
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
    minHeight: 80,
    gap: 8,
  },
  chip: { width: 48, height: 48, borderRadius: 8 },
  demoParagraph: { color: "#ffffff", fontSize: 14, lineHeight: 20 },
  pressableDemo: {
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: "center",
  },
  pressableDemoPressed: { opacity: 0.7 },
  pressableDemoDisabled: { opacity: 0.35 },
  pressableDemoText: { color: "#ffffff", fontSize: 15, fontWeight: "700" },
  scrollDemoVertical: { maxHeight: 160 },
  scrollDemoHorizontal: { maxHeight: 100 },
  scrollContentVertical: { gap: 8 },
  scrollContentHorizontal: { gap: 8 },
  scrollItem: {
    minHeight: 48,
    minWidth: 48,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  scrollItemText: { color: "#ffffff", fontWeight: "700" },
});
