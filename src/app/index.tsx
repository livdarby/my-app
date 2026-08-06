import { useRouter, type Href } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { PLAYBOOK_SECTIONS, type PlaybookTopic } from "@/data/playbook";

export default function PlaybookIndex() {
  return (
    <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
      <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
        {PLAYBOOK_SECTIONS.map((section) => (
          <View key={section.title} style={styles.section}>
            <Text style={styles.sectionTitle}>{section.title.toUpperCase()}</Text>
            {section.topics.map((topic) => (
              <TopicCard key={topic.slug} topic={topic} />
            ))}
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

function TopicCard({ topic }: { topic: PlaybookTopic }) {
  const router = useRouter();
  return (
    <Pressable
      onPress={() => router.push(`/${topic.slug}` as Href)}
      style={[
        styles.card,
        {
          backgroundColor: topic.color,
          boxShadow: `0px 4px 12px ${topic.color}59`,
        },
      ]}
    >
      <View style={styles.iconChip}>
        <Text style={styles.iconGlyph}>{topic.icon}</Text>
      </View>
      <View style={styles.cardText}>
        <Text style={styles.cardLabel}>{topic.label}</Text>
        <Text style={styles.cardSubtitle}>{topic.subtitle}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#15101f",
  },
  screen: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 16,
    paddingVertical: 20,
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    color: "#a89bc9",
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 1,
    marginBottom: 10,
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 14,
    padding: 12,
    marginBottom: 10,
    elevation: 4,
  },
  iconChip: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: "rgba(255,255,255,0.22)",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  iconGlyph: {
    fontSize: 15,
    color: "#ffffff",
  },
  cardText: {
    flex: 1,
  },
  cardLabel: {
    color: "#ffffff",
    fontSize: 15,
    fontWeight: "700",
  },
  cardSubtitle: {
    color: "rgba(255,255,255,0.8)",
    fontSize: 11,
    marginTop: 2,
  },
});
