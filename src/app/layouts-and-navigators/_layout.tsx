import { Stack, Tabs } from "expo-router";
import { getTopicBySlug } from "@/data/playbook";

const topic = getTopicBySlug("layouts-and-navigators");
const ACCENT = topic.color;

export default function LayoutsAndNavigatorsLayout() {
  return (
    <>
      <Stack.Screen options={{ title: topic.label }} />
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarStyle: { backgroundColor: "#15101f", borderTopColor: "rgba(255,255,255,0.1)" },
          tabBarActiveTintColor: ACCENT,
          tabBarInactiveTintColor: "rgba(255,255,255,0.5)",
        }}
      >
        <Tabs.Screen name="index" options={{ title: "Overview" }} />
        <Tabs.Screen name="second-tab" options={{ title: "Second Tab" }} />
      </Tabs>
    </>
  );
}
