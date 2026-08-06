# Flexbox & Styling System Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a `getTopicBySlug` data helper, retire the growing per-topic `Stack.Screen` list in root layout in favor of self-registering screens, retrofit Layout Primitives to the new pattern, and build two new topic routes: `/flexbox` and `/styling-system`.

**Architecture:** Four tasks in dependency order. Task 1 (data helper) is foundational. Task 2 must change both `src/app/_layout.tsx` and `src/app/layout-primitives.tsx` together — removing the root layout's `layout-primitives` entry without Layout Primitives self-registering its own title (or vice versa) would leave it with no title for a commit in between. Tasks 3 and 4 are new, independent screens; navigation to them is already wired generically from `src/app/index.tsx`'s existing `TopicCard`, so no index changes are needed this round.

**Tech Stack:** Expo SDK 57, Expo Router (`Stack.Screen` self-registration), React Native (plain `StyleSheet`), `react-native-safe-area-context`. No test framework is installed — verification is TypeScript compilation plus manual visual/interaction checks.

## Global Constraints

- No new dependencies.
- `PLAYBOOK_SECTIONS` loses its explicit `: PlaybookSection[]` annotation and gains `as const` — but the exported `PlaybookTopic`/`PlaybookSection` interfaces stay as they are (still used as explicit types elsewhere).
- `getTopicBySlug` throws on an unreachable slug — no non-null assertion, no silent fallback color (the old `?.color ?? fallback` pattern is retired now that `TopicSlug` makes the input compile-time-checked).
- `src/app/_layout.tsx` must never list a per-topic `Stack.Screen` entry again — only `index`'s `headerShown: false` override stays.
- No shared `Section`/`ToggleButton` module — Flexbox and Styling System each define their own copies locally, same as Layout Primitives.
- No automated test framework exists in this repo and none should be added.

Spec: `docs/superpowers/specs/2026-08-06-flexbox-styling-system-design.md`

---

### Task 1: `getTopicBySlug` data helper

**Files:**
- Modify: `src/data/playbook.ts` (full replacement below)

**Interfaces:**
- Produces: `TopicSlug` type, `getTopicBySlug(slug: TopicSlug): PlaybookTopic`. `PlaybookTopic`, `PlaybookSection`, `PLAYBOOK_SECTIONS` keep their existing names and shapes for existing consumers (`src/app/index.tsx`, `src/app/layout-primitives.tsx`).

- [x] **Step 1: Replace the data file**

```ts
// src/data/playbook.ts
export type PlaybookTopic = {
  slug: string;
  label: string;
  subtitle: string;
  color: string;
  icon: string;
};

export type PlaybookSection = {
  title: string;
  topics: PlaybookTopic[];
};

export const PLAYBOOK_SECTIONS = [
  {
    title: "Layout & Styling",
    topics: [
      {
        slug: "layout-primitives",
        label: "Layout Primitives",
        subtitle: "View · Text · Pressable",
        color: "#7C5CFF",
        icon: "▤",
      },
      {
        slug: "flexbox",
        label: "Flexbox",
        subtitle: "column-first layout",
        color: "#8A6BFF",
        icon: "↕",
      },
      {
        slug: "styling-system",
        label: "Styling System",
        subtitle: "StyleSheet vs. cascade",
        color: "#6A4CE0",
        icon: "✦",
      },
    ],
  },
  {
    title: "Navigation",
    topics: [
      {
        slug: "routing-basics",
        label: "Routing Basics",
        subtitle: "Expo Router",
        color: "#2CB1BC",
        icon: "◐",
      },
      {
        slug: "layouts-and-navigators",
        label: "Layouts & Navigators",
        subtitle: "_layout.tsx nesting",
        color: "#38C6D1",
        icon: "⧈",
      },
      {
        slug: "groups-and-modals",
        label: "Groups & Modals",
        subtitle: "route groups, modals",
        color: "#219AA4",
        icon: "⌘",
      },
    ],
  },
  {
    title: "State",
    topics: [
      {
        slug: "use-state-inputs",
        label: "useState Inputs",
        subtitle: "controlled TextInput",
        color: "#FF6FB5",
        icon: "✎",
      },
      {
        slug: "use-state-pitfalls",
        label: "useState Pitfalls",
        subtitle: "stale closures, re-renders",
        color: "#FF85C2",
        icon: "⚠",
      },
    ],
  },
  {
    title: "Animation",
    topics: [
      {
        slug: "reanimated-basics",
        label: "Reanimated Basics",
        subtitle: "shared values, worklets",
        color: "#FFC24D",
        icon: "◆",
      },
      {
        slug: "gesture-handler",
        label: "Gesture Handler",
        subtitle: "Pan, Tap, composed gestures",
        color: "#FFB020",
        icon: "☰",
      },
    ],
  },
] as const;

export type TopicSlug = (typeof PLAYBOOK_SECTIONS)[number]["topics"][number]["slug"];

export function getTopicBySlug(slug: TopicSlug): PlaybookTopic {
  const topic = PLAYBOOK_SECTIONS.flatMap((section) => section.topics).find(
    (candidate) => candidate.slug === slug
  );
  if (!topic) {
    throw new Error(`Unknown playbook topic slug: ${slug}`);
  }
  return topic;
}
```

- [x] **Step 2: Verify it type-checks**

Run: `npx tsc --noEmit 2>&1 | grep -E '^src/data/playbook|^src/app/index|^src/app/layout-primitives'`
Expected: no output. (This also re-checks the two existing consumers still compile against the new export shape.)

- [x] **Step 3: Commit**

```bash
git add src/data/playbook.ts
git commit -m "Add getTopicBySlug helper to playbook data"
```

---

### Task 2: Self-registering screen titles

**Files:**
- Modify: `src/app/_layout.tsx` (full replacement below)
- Modify: `src/app/layout-primitives.tsx` (two regions changed — before/after below; everything else in the file is unchanged)

**Interfaces:**
- Consumes: `getTopicBySlug` from `@/data/playbook` (Task 1).

- [x] **Step 1: Replace the root layout**

```tsx
// src/app/_layout.tsx
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";

export default function RootLayout() {
  return (
    <>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: "#15101f" },
          headerTintColor: "#ffffff",
        }}
      >
        <Stack.Screen name="index" options={{ headerShown: false }} />
      </Stack>
    </>
  );
}
```

- [x] **Step 2: Retrofit Layout Primitives to self-register its title**

In `src/app/layout-primitives.tsx`, change:

```tsx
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
```

to:

```tsx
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
```

Everything below this point in the file (`ViewSection`, `TextSection`, `PressableSection`, `ScrollViewSection`, `Section`, `ToggleButton`, and the `styles` object) is unchanged — `ACCENT` is still referenced the same way throughout, it's just now derived from `topic.color` instead of an inline lookup.

- [x] **Step 3: Verify it type-checks**

Run: `npx tsc --noEmit 2>&1 | grep -E '^src/app/_layout|^src/app/layout-primitives'`
Expected: no output.

- [x] **Step 4: Manually verify the header**

Run the app, navigate to `/layout-primitives`. Confirm the header still shows "Layout Primitives" with the dark theme, exactly as before — this proves the self-registration works without the root layout's help.

- [x] **Step 5: Commit**

```bash
git add src/app/_layout.tsx src/app/layout-primitives.tsx
git commit -m "Move topic screen titles to self-registration"
```

---

### Task 3: Flexbox screen

**Files:**
- Create: `src/app/flexbox.tsx`

**Interfaces:**
- Consumes: `getTopicBySlug` from `@/data/playbook` (Task 1).

- [x] **Step 1: Write the screen**

```tsx
// src/app/flexbox.tsx
import { useState } from "react";
import { Stack } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { getTopicBySlug } from "@/data/playbook";

const topic = getTopicBySlug("flexbox");
const ACCENT = topic.color;

type Direction = "row" | "column";
type Justify = "flex-start" | "center" | "flex-end" | "space-between" | "space-around" | "space-evenly";
type Align = "flex-start" | "center" | "flex-end" | "stretch";

export default function Flexbox() {
  const [direction, setDirection] = useState<Direction>("row");
  const [justify, setJustify] = useState<Justify>("flex-start");
  const [align, setAlign] = useState<Align>("stretch");

  return (
    <>
      <Stack.Screen options={{ title: topic.label }} />
      <SafeAreaView style={styles.safeArea} edges={["bottom"]}>
        <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Flexbox</Text>
            <Text style={styles.sectionCaption}>
              flexDirection sets the main axis. justifyContent distributes space
              along it. alignItems positions items across the cross axis — try
              combining all three.
            </Text>

            <Text style={styles.toggleGroupLabel}>Direction</Text>
            <View style={styles.toggleRow}>
              <ToggleButton label="Row" active={direction === "row"} onPress={() => setDirection("row")} />
              <ToggleButton label="Column" active={direction === "column"} onPress={() => setDirection("column")} />
            </View>

            <Text style={styles.toggleGroupLabel}>Justify</Text>
            <View style={styles.toggleRow}>
              <ToggleButton label="Start" active={justify === "flex-start"} onPress={() => setJustify("flex-start")} />
              <ToggleButton label="Center" active={justify === "center"} onPress={() => setJustify("center")} />
              <ToggleButton label="End" active={justify === "flex-end"} onPress={() => setJustify("flex-end")} />
              <ToggleButton label="Between" active={justify === "space-between"} onPress={() => setJustify("space-between")} />
              <ToggleButton label="Around" active={justify === "space-around"} onPress={() => setJustify("space-around")} />
              <ToggleButton label="Evenly" active={justify === "space-evenly"} onPress={() => setJustify("space-evenly")} />
            </View>

            <Text style={styles.toggleGroupLabel}>Align</Text>
            <View style={styles.toggleRow}>
              <ToggleButton label="Start" active={align === "flex-start"} onPress={() => setAlign("flex-start")} />
              <ToggleButton label="Center" active={align === "center"} onPress={() => setAlign("center")} />
              <ToggleButton label="End" active={align === "flex-end"} onPress={() => setAlign("flex-end")} />
              <ToggleButton label="Stretch" active={align === "stretch"} onPress={() => setAlign("stretch")} />
            </View>

            <View
              style={[
                styles.demoBox,
                {
                  flexDirection: direction,
                  justifyContent: justify,
                  alignItems: align,
                },
              ]}
            >
              {["1", "2", "3", "4"].map((n) => (
                <View key={n} style={styles.chip}>
                  <Text style={styles.chipText}>{n}</Text>
                </View>
              ))}
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    </>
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
  sectionCaption: { color: "rgba(255,255,255,0.65)", fontSize: 13, marginBottom: 16 },
  toggleGroupLabel: {
    color: "rgba(255,255,255,0.5)",
    fontSize: 11,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  toggleRow: { flexDirection: "row", gap: 8, marginBottom: 16, flexWrap: "wrap" },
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
    minHeight: 200,
  },
  chip: {
    backgroundColor: ACCENT,
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  chipText: { color: "#ffffff", fontWeight: "700" },
});
```

- [x] **Step 2: Verify it type-checks**

Run: `npx tsc --noEmit 2>&1 | grep -E '^src/app/flexbox'`
Expected: no output.

- [x] **Step 3: Commit**

```bash
git add src/app/flexbox.tsx
git commit -m "Add Flexbox topic route"
```

---

### Task 4: Styling System screen

**Files:**
- Create: `src/app/styling-system.tsx`

**Interfaces:**
- Consumes: `getTopicBySlug` from `@/data/playbook` (Task 1).

- [x] **Step 1: Write the screen**

```tsx
// src/app/styling-system.tsx
import { useState } from "react";
import { Stack } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { getTopicBySlug } from "@/data/playbook";

const topic = getTopicBySlug("styling-system");
const ACCENT = topic.color;

const RED = "#EF4444";
const GREEN = "#10B981";
const BLUE = "#3B82F6";

export default function StylingSystem() {
  const [color, setColor] = useState(RED);

  return (
    <>
      <Stack.Screen options={{ title: topic.label }} />
      <SafeAreaView style={styles.safeArea} edges={["bottom"]}>
        <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>StyleSheet vs. Inline</Text>
            <Text style={styles.sectionCaption}>
              Same result, two ways to define it — StyleSheet.create suits static,
              reusable styles; an inline object is fine for dynamic, per-instance
              values (like this screen's own accent color, which comes from data).
            </Text>
            <View style={styles.sideBySideRow}>
              <View style={styles.comparisonBox}>
                <View style={styles.stylesheetExampleBox}>
                  <Text style={styles.comparisonBoxText}>Styled</Text>
                </View>
                <Text style={styles.comparisonLabel}>StyleSheet.create</Text>
              </View>
              <View style={styles.comparisonBox}>
                <View
                  style={{
                    backgroundColor: ACCENT,
                    borderRadius: 12,
                    padding: 16,
                    alignItems: "center",
                  }}
                >
                  <Text style={styles.comparisonBoxText}>Styled</Text>
                </View>
                <Text style={styles.comparisonLabel}>Inline object</Text>
              </View>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Cascade gotcha</Text>
            <Text style={styles.sectionCaption}>
              Views never pass style to their children. Text is the exception —
              color (and a few other text styles) cascades from a parent{" "}
              {"<Text>"} down to nested {"<Text>"} children.
            </Text>
            <View style={styles.toggleRow}>
              <ToggleButton label="Red" active={color === RED} onPress={() => setColor(RED)} />
              <ToggleButton label="Green" active={color === GREEN} onPress={() => setColor(GREEN)} />
              <ToggleButton label="Blue" active={color === BLUE} onPress={() => setColor(BLUE)} />
            </View>
            <View style={styles.sideBySideRow}>
              <View style={styles.comparisonBox}>
                <View style={[styles.cascadeDemoBox, { backgroundColor: color }]}>
                  <Text style={styles.cascadeDemoText}>Child text</Text>
                </View>
                <Text style={styles.comparisonLabel}>View → Text (no cascade)</Text>
              </View>
              <View style={styles.comparisonBox}>
                <View style={styles.cascadeDemoBox}>
                  <Text style={[styles.cascadeDemoText, { color }]}>
                    Parent text <Text>nested text</Text>
                  </Text>
                </View>
                <Text style={styles.comparisonLabel}>Text → Text (cascades)</Text>
              </View>
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    </>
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
  sectionCaption: { color: "rgba(255,255,255,0.65)", fontSize: 13, marginBottom: 16 },
  toggleRow: { flexDirection: "row", gap: 8, marginBottom: 16, flexWrap: "wrap" },
  toggleButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.3)",
  },
  toggleButtonText: { color: "rgba(255,255,255,0.8)", fontSize: 13, fontWeight: "600" },
  toggleButtonTextActive: { color: "#ffffff" },
  sideBySideRow: { flexDirection: "row", gap: 12 },
  comparisonBox: { flex: 1, alignItems: "center", gap: 8 },
  comparisonLabel: {
    color: "rgba(255,255,255,0.65)",
    fontSize: 11,
    textAlign: "center",
  },
  stylesheetExampleBox: {
    backgroundColor: ACCENT,
    borderRadius: 12,
    padding: 16,
    alignItems: "center",
  },
  comparisonBoxText: { color: "#ffffff", fontWeight: "700" },
  cascadeDemoBox: {
    backgroundColor: "rgba(255,255,255,0.06)",
    borderRadius: 12,
    padding: 16,
    alignItems: "center",
  },
  cascadeDemoText: { color: "#ffffff", fontSize: 14 },
});
```

- [x] **Step 2: Verify it type-checks**

Run: `npx tsc --noEmit 2>&1 | grep -E '^src/app/styling-system'`
Expected: no output.

- [x] **Step 3: Manually verify both new screens end-to-end**

Run the app. From the landing screen, tap "Flexbox" — confirm it navigates with the correct dark-themed header and title, and every toggle (Direction, Justify, Align) visibly changes the demo box, including `alignItems: "stretch"` visibly expanding the chips. Tap back, then tap "Styling System" — confirm the StyleSheet/inline boxes look identical, and the Red/Green/Blue toggle changes both cascade demos simultaneously, with only the right-hand ("Text → Text") demo's nested text actually changing color.

- [x] **Step 4: Commit**

```bash
git add src/app/styling-system.tsx
git commit -m "Add Styling System topic route"
```

---

## Post-plan corrections

All tasks shipped, but with a rockier path than usual on Task 1 and additional fixes from the final review. See `docs/superpowers/specs/2026-08-06-flexbox-styling-system-design.md` for the authoritative corrections. Summary:

- **`getTopicBySlug`'s implementation:** this plan's reference code used `PLAYBOOK_SECTIONS.flatMap((section) => section.topics).find(...)`. This turned out to be a genuine TypeScript inference limitation — `.flatMap()` fails to type-check against an `as const` tuple of heterogeneous section shapes. Two implementer attempts tried to work around it with casts that silently widened `TopicSlug` back to plain `string`, defeating the task's entire purpose; both were caught and reverted. The verified-correct fix is nested `for...of` loops. `src/app/layout-primitives.tsx`'s own pre-existing `ACCENT` lookup hit the identical bug once `PLAYBOOK_SECTIONS` became properly const-typed, and was patched to use `getTopicBySlug` directly as part of the same fix.
- **`flexbox.tsx`'s `demoBox`** needed `gap: 8` (shown above without it) — without it, the four chips render flush together and visually merge in the default state.
- **`styling-system.tsx`'s `cascadeDemoText`** originally hardcoded `color: "#ffffff"` (shown above), which made the "no cascade" demo circular — the child text stayed white because it was explicitly colored white, not because `View` doesn't cascade. Fixed by removing the hardcoded color, relying on React Native's actual default (black) text color.
- **Style drift:** `flexbox.tsx` and `styling-system.tsx` shipped with `marginBottom: 16` on `sectionCaption`/`toggleRow` (shown above) while `layout-primitives.tsx` uses `12` — an unintentional inconsistency caught by the final review, aligned to `12` across all three screens.
- **`PlaybookSection`** (the type, not shown in this plan's own code blocks but present in `src/data/playbook.ts` before Task 1) became dead and actually broken once `PLAYBOOK_SECTIONS` went readonly — deleted entirely.
- **Known limitation:** self-registered `<Stack.Screen>` titles don't bake into `npx expo export -p web`'s static HTML (shows the raw filename until hydration) — confirmed as a pre-hydration artifact only; the live app shows correct titles. Not fixed, since reverting to root-layout-declared titles would sacrifice this plan's main goal (never touching root layout again) for a cosmetic gap in an export path this personal app doesn't currently use.
