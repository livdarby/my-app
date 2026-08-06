# Layout Primitives Topic Route Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the first playbook topic route, "Layout Primitives" (`src/app/layout-primitives.tsx`), and the shared shell the other 9 topics will reuse: a dark-themed default header (root `_layout.tsx`) and generic index-card navigation wiring (`src/app/index.tsx`).

**Architecture:** Three independently-testable changes, in dependency order: (1) the new screen file itself, (2) the root layout's header shell — which only becomes safe to add once the route file it references exists, and (3) wiring the index's `TopicCard` to navigate there. This order avoids ever declaring a `Stack.Screen` for a route with no matching file.

**Tech Stack:** Expo SDK 57, Expo Router (`useRouter`, `Stack.Screen`), React Native (plain `StyleSheet`), `react-native-safe-area-context`. No test framework is installed — verification is TypeScript compilation plus manual visual/interaction checks, per the spec.

## Global Constraints

- Accent color for this screen comes from `PLAYBOOK_SECTIONS` (looked up by slug `"layout-primitives"`), not re-hardcoded as a literal — use a safe `?.color ?? "#7C5CFF"` fallback rather than a non-null assertion.
- Do NOT add `Stack.Screen` entries in the root layout for any topic other than `layout-primitives` — the other 9 don't have route files yet.
- Do NOT extract `Section`/`ToggleButton` into a shared/exported module — they stay local to `layout-primitives.tsx` for this single consumer.
- No in-app source code viewer, no theme system, no light/dark toggle — header/screen colors are hardcoded to match the existing dark aesthetic.
- `index` screen's `headerShown: false` override must be preserved — only `layout-primitives` gets a new `Stack.Screen` entry alongside it.

Spec: `docs/superpowers/specs/2026-08-06-layout-primitives-design.md`

---

### Task 1: Layout Primitives screen

**Files:**
- Create: `src/app/layout-primitives.tsx`

**Interfaces:**
- Consumes: `PLAYBOOK_SECTIONS` from `@/data/playbook` (existing).
- Produces: default-exported `LayoutPrimitives` screen component (Expo Router picks it up automatically as the `/layout-primitives` route by filename — no registration needed).

- [x] **Step 1: Write the screen**

```tsx
// src/app/layout-primitives.tsx
import { useState, type ReactNode } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { PLAYBOOK_SECTIONS } from "@/data/playbook";

const ACCENT =
  PLAYBOOK_SECTIONS.flatMap((section) => section.topics).find(
    (topic) => topic.slug === "layout-primitives"
  )?.color ?? "#7C5CFF";

export default function LayoutPrimitives() {
  return (
    <SafeAreaView style={styles.safeArea} edges={["bottom"]}>
      <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
        <ViewSection />
        <TextSection />
        <PressableSection />
        <ScrollViewSection />
      </ScrollView>
    </SafeAreaView>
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
        horizontal={horizontal}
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
  scrollContentHorizontal: { gap: 8, flexDirection: "row" },
  scrollItem: {
    minHeight: 48,
    minWidth: 48,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  scrollItemText: { color: "#ffffff", fontWeight: "700" },
});
```

- [x] **Step 2: Verify it type-checks**

Run: `npx tsc --noEmit 2>&1 | grep -E '^src/app/layout-primitives'`
Expected: no output.

- [x] **Step 3: Commit**

```bash
git add src/app/layout-primitives.tsx
git commit -m "Add Layout Primitives topic route"
```

---

### Task 2: Root layout header shell

**Files:**
- Modify: `src/app/_layout.tsx` (full replacement below — current content is just the `index` override from prior work)

**Interfaces:**
- Consumes: nothing new.
- Produces: default dark header styling on the `Stack`, applied to every route except `index`; a `title` for the `layout-primitives` route specifically.

- [x] **Step 1: Replace the root layout**

```tsx
// src/app/_layout.tsx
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
```

- [x] **Step 2: Verify it type-checks**

Run: `npx tsc --noEmit 2>&1 | grep -E '^src/app/_layout'`
Expected: no output.

- [x] **Step 3: Manually verify the header**

Run the app (`npx expo start --web` or reload an already-running dev server), navigate directly to `/layout-primitives`. Confirm: header background is dark (`#15101f`), title reads "Layout Primitives" in white, and the back button (white) returns to `/`. Also revisit `/` and confirm it still has no header (unchanged).

- [x] **Step 4: Commit**

```bash
git add src/app/_layout.tsx
git commit -m "Add dark header shell to root layout"
```

---

### Task 3: Wire index card navigation

**Files:**
- Modify: `src/app/index.tsx:1-3` (add `useRouter` import) and the `TopicCard` function (add `onPress`)

**Interfaces:**
- Consumes: `useRouter` from `expo-router`; `topic.slug` from the existing `PlaybookTopic` shape (unchanged).

- [x] **Step 1: Add the router import**

In `src/app/index.tsx`, change:

```tsx
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { PLAYBOOK_SECTIONS, type PlaybookTopic } from "@/data/playbook";
```

to:

```tsx
import { useRouter } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { PLAYBOOK_SECTIONS, type PlaybookTopic } from "@/data/playbook";
```

- [x] **Step 2: Wire `TopicCard`'s `onPress`**

Change:

```tsx
function TopicCard({ topic }: { topic: PlaybookTopic }) {
  return (
    <Pressable
      style={[
        styles.card,
        {
          backgroundColor: topic.color,
          boxShadow: `0px 4px 12px ${topic.color}59`,
        },
      ]}
    >
```

to:

```tsx
function TopicCard({ topic }: { topic: PlaybookTopic }) {
  const router = useRouter();
  return (
    <Pressable
      onPress={() => router.push(`/${topic.slug}`)}
      style={[
        styles.card,
        {
          backgroundColor: topic.color,
          boxShadow: `0px 4px 12px ${topic.color}59`,
        },
      ]}
    >
```

(Everything below the `<Pressable>` opening tag — the icon chip, label, subtitle — is unchanged.)

- [x] **Step 3: Verify it type-checks**

Run: `npx tsc --noEmit 2>&1 | grep -E '^src/app/index'`
Expected: no output.

- [x] **Step 4: Manually verify navigation**

Run the app, tap the "Layout Primitives" card on the index. Confirm it navigates to `/layout-primitives` with the dark header from Task 2, and the back button returns to `/`. Tap through every toggle in all four sections (View, Text, Pressable, ScrollView) and confirm each demo updates live.

- [x] **Step 5: Commit**

```bash
git add src/app/index.tsx
git commit -m "Wire playbook index cards to navigate to their topic route"
```

---

## Post-plan corrections

All tasks shipped as planned, then a final whole-branch review plus manual testing surfaced fixes beyond this plan's exact snippets. See `docs/superpowers/specs/2026-08-06-layout-primitives-design.md` for the authoritative corrections. Summary:

- **Typed routes:** `router.push(\`/${topic.slug}\`)` (Task 3) fails Expo Router's typed-routes check, since a dynamic template-literal string isn't assignable to the statically-known route union. Fixed with `router.push(\`/${topic.slug}\` as Href)`, importing `type Href` from `expo-router`.
- **ScrollView demo item count:** bumped from 6 to 12 sample items (shown above) — at 6, the horizontal layout fit on screen with nothing to actually scroll.
- **Android nested scroll:** the demo `ScrollView` needs `nestedScrollEnabled` — without it, Android's outer `ScrollView` consumes the gesture and the inner demo never scrolls vertically.
- **Status bar:** the root layout renders `<StatusBar style="light" />` (from `expo-status-bar`) so the status bar stays visible against the dark header on iOS light mode.
- **Minor cleanup:** the demo `ScrollView` gets a `key={horizontal ? "horizontal" : "vertical"}` to force a clean remount on axis toggle; `scrollContentHorizontal`'s redundant `flexDirection: "row"` was removed (the `horizontal` prop already handles it); `ToggleButton` gained `accessibilityRole="button"` and `accessibilityState={{ selected: active }}`; the root layout's redundant `headerTitleStyle` was removed (`headerTintColor` already covers it).
