import { ScrollView, StyleSheet, Text, View } from "react-native";

export default function SecondTab() {
  return (
    <View style={styles.container}>
      <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Second Tab</Text>
          <Text style={styles.sectionCaption}>
            You switched tabs, not screens — notice there's no back button,
            and nothing was pushed onto a history stack. That's the core
            difference between a Tabs navigator and the Stack navigator used
            everywhere else in this app: tabs are parallel, siblings you
            switch between; Stack screens are a sequence you push and pop.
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
