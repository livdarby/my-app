import { Stack, useLocalSearchParams, useRouter, type Href } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { getTopicBySlug } from "@/data/playbook";

const topic = getTopicBySlug("routing-basics");
const ACCENT = topic.color;

const ITEMS = ["Apple", "Banana", "Cherry"];

export default function RoutingBasicsItem() {
  const router = useRouter();
  const { item } = useLocalSearchParams<{ item: string }>();

  return (
    <>
      <Stack.Screen options={{ title: `Item: ${item}` }} />
      <SafeAreaView style={styles.safeArea} edges={["bottom"]}>
        <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>You navigated to: {item}</Text>
            <Text style={styles.sectionCaption}>
              This screen is app/routing-basics/[item].tsx. The value above
              came straight from the URL segment via useLocalSearchParams() —
              no props, no context, just the route itself.
            </Text>
            <View style={styles.navRow}>
              {ITEMS.map((value) => (
                <NavButton
                  key={value}
                  label={value}
                  active={value === item}
                  onPress={() => router.push(`/routing-basics/${value}` as Href)}
                />
              ))}
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    </>
  );
}

function NavButton({
  label,
  onPress,
  active = false,
}: {
  label: string;
  onPress: () => void;
  active?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      style={[styles.navButton, active && { backgroundColor: ACCENT, borderColor: ACCENT }]}
    >
      <Text style={[styles.navButtonText, active && styles.navButtonTextActive]}>{label}</Text>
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
  navRow: { flexDirection: "row", gap: 8, flexWrap: "wrap" },
  navButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.3)",
  },
  navButtonText: { color: "rgba(255,255,255,0.8)", fontSize: 13, fontWeight: "600" },
  navButtonTextActive: { color: "#ffffff" },
});
