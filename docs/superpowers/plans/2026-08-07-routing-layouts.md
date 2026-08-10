# Routing Basics & Layouts and Navigators Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build `/routing-basics` (a dynamic route round trip) and `/layouts-and-navigators` (a real nested `Tabs` navigator), both reachable through the existing generic index-card navigation with zero changes to `src/app/_layout.tsx` or `src/app/index.tsx`.

**Architecture:** Two tasks, each a complete, independently-testable feature. Task 1's two files (`index.tsx` + `[item].tsx`) are built together since the whole point is verifying the round trip between them. Task 2's three files (`_layout.tsx` + two tab screens) are built together since `_layout.tsx` references the other two by filename — a Tabs navigator referencing a nonexistent screen isn't meaningfully testable on its own.

**Tech Stack:** Expo SDK 57, Expo Router (`useLocalSearchParams`, dynamic routes, nested `Tabs` navigator), React Native (plain `StyleSheet`), `react-native-safe-area-context`. No test framework is installed — verification is TypeScript compilation plus manual visual/interaction checks.

## Global Constraints

- No new dependencies.
- `NavButton` (Routing Basics) is duplicated locally in both `index.tsx` and `[item].tsx` — no shared module, matching the standing "no shared component module yet" call from the prior plan. Do NOT create any file under `src/app/routing-basics/` or `src/app/layouts-and-navigators/` other than the ones named below — any file there becomes a real route unless it's exactly named `_layout` (the only special-cased filename; a leading underscore alone does not exclude a file from routing, as discovered in an earlier plan).
- `layouts-and-navigators/_layout.tsx`'s `Tabs` must set `headerShown: false` in its `screenOptions` — otherwise the outer Stack's self-registered header AND the Tabs' own per-tab header would both render, doubling up (the same bug class fixed in an earlier plan, now avoided proactively).
- The two tab screens (`index.tsx`, `second-tab.tsx` under `layouts-and-navigators/`) do NOT use `SafeAreaView` — the outer Stack header already handles the top inset and the Tabs navigator's own tab bar handles the bottom inset; wrapping again would be redundant.
- `src/app/_layout.tsx` and `src/app/index.tsx` are NOT modified by this plan.
- No automated test framework exists in this repo and none should be added.

Spec: `docs/superpowers/specs/2026-08-07-routing-layouts-design.md`

---

### Task 1: Routing Basics

**Files:**
- Create: `src/app/routing-basics/index.tsx`
- Create: `src/app/routing-basics/[item].tsx`

**Interfaces:**
- Consumes: `getTopicBySlug` from `@/data/playbook`.
- Both files independently define a local `NavButton` component (not shared).

- [ ] **Step 1: Write the index screen**

```tsx
// src/app/routing-basics/index.tsx
import { Stack, useRouter, type Href } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { getTopicBySlug } from "@/data/playbook";

const topic = getTopicBySlug("routing-basics");
const ACCENT = topic.color;

const ITEMS = ["Apple", "Banana", "Cherry"];

export default function RoutingBasics() {
  const router = useRouter();

  return (
    <>
      <Stack.Screen options={{ title: topic.label }} />
      <SafeAreaView style={styles.safeArea} edges={["bottom"]}>
        <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Routing Basics</Text>
            <Text style={styles.sectionCaption}>
              Files under app/ become routes automatically. A filename in
              square brackets — like [item].tsx — creates a dynamic route
              that matches any value in that URL segment. Tap a fruit to
              navigate to a real dynamic route and see it read the value back.
            </Text>
            <View style={styles.navRow}>
              {ITEMS.map((item) => (
                <NavButton
                  key={item}
                  label={item}
                  onPress={() => router.push(`/routing-basics/${item}` as Href)}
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
```

- [ ] **Step 2: Write the dynamic route**

```tsx
// src/app/routing-basics/[item].tsx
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
```

- [ ] **Step 3: Verify it type-checks**

Run: `npx tsc --noEmit 2>&1 | grep -E '^src/app/routing-basics'`
Expected: no output.

- [ ] **Step 4: Commit**

```bash
git add src/app/routing-basics
git commit -m "Add Routing Basics topic route"
```

---

### Task 2: Layouts & Navigators

**Files:**
- Create: `src/app/layouts-and-navigators/_layout.tsx`
- Create: `src/app/layouts-and-navigators/index.tsx`
- Create: `src/app/layouts-and-navigators/second-tab.tsx`

**Interfaces:**
- Consumes: `getTopicBySlug` from `@/data/playbook` (used only in `_layout.tsx`).

- [ ] **Step 1: Write the nested layout**

```tsx
// src/app/layouts-and-navigators/_layout.tsx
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
```

- [ ] **Step 2: Write the first tab**

```tsx
// src/app/layouts-and-navigators/index.tsx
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
```

- [ ] **Step 3: Write the second tab**

```tsx
// src/app/layouts-and-navigators/second-tab.tsx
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
```

- [ ] **Step 4: Verify it type-checks**

Run: `npx tsc --noEmit 2>&1 | grep -E '^src/app/layouts-and-navigators'`
Expected: no output.

- [ ] **Step 5: Manually verify exactly one header and correct tab behavior**

Run the app, navigate to `/layouts-and-navigators`. Confirm: exactly one header shows (title "Layouts & Navigators", dark theme, back button) — not two. The tab bar at the bottom is dark-themed. Switching between "Overview" and "Second Tab" changes content instantly with no back button appearing and no header change.

- [ ] **Step 6: Commit**

```bash
git add src/app/layouts-and-navigators
git commit -m "Add Layouts and Navigators topic route"
```
