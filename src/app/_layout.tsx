import { Stack } from "expo-router";

export default function RootLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: "#15101f" },
        headerTintColor: "#ffffff",
        headerTitleStyle: { color: "#ffffff" },
      }}
    >
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="layout-primitives" options={{ title: "Layout Primitives" }} />
    </Stack>
  );
}
