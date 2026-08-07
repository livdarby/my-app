import { ScrollView, StyleSheet, Text, View } from "react-native";

export default function Overview() {
  return (
    <View style={styles.container}>
      <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Overview</Text>
          <Text style={styles.sectionCaption}>
            A _layout.tsx file defines the navigator used by everything in
            its folder — Stack, Tabs, or Drawer. This folder's _layout.tsx
            defines the Tabs navigator you're using right now. The whole
            app works the same way: app/_layout.tsx defines the root Stack
            that wraps every screen you've visited so far, including this
            one.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#15101f" },
  screen: { flex: 1 },
  content: { paddingHorizontal: 16, paddingVertical: 20 },
  section: { marginBottom: 32 },
  sectionTitle: { color: "#ffffff", fontSize: 18, fontWeight: "700", marginBottom: 4 },
  sectionCaption: { color: "rgba(255,255,255,0.65)", fontSize: 13, marginBottom: 12 },
});
