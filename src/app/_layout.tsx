import { Stack } from "expo-router";

export default function RootLayout() {
  return (
    <Stack>
      <Stack.Screen name="playbook" options={{ headerShown: false }} />
    </Stack>
  );
}
