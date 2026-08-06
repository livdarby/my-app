# Playbook Index Screen Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the `/playbook` index screen in this Expo Router app — a dark, grouped-with-headers list of 10 upcoming topic cards, styled per the approved "Gradient Playground" mockup (approximated with solid tints + colored shadows, no new dependency).

**Architecture:** A colocated data file (`src/app/playbook/_data.ts`) exports the 4 sections × 10 topics as plain typed data. The route file (`src/app/playbook/index.tsx`) renders a `ScrollView` that maps over that data — section header, then a `Pressable` card per topic. No navigation is wired yet (topic routes don't exist); no list virtualization (fixed 10-item list); no shared theme file (no second consumer yet).

**Tech Stack:** Expo SDK 57, Expo Router, React Native (plain `StyleSheet`, no NativeWind/Tailwind), `react-native-safe-area-context` (already installed). No test framework is installed in this repo — verification is TypeScript compilation plus manual visual check, per the spec's own testing section.

## Global Constraints

- Do NOT add `expo-linear-gradient` or any new dependency — approximate gradients with solid tinted colors + colored shadows (explicit user decision).
- Index screen stays static: no press/scale animation on cards, no `onPress` navigation, no light/dark toggle, no color picker on this screen (all deferred to future topic routes).
- Use plain `.map()` over the data — no `FlatList`/`SectionList`.
- Colors/spacing are local constants inside `index.tsx` — no shared theme module.
- Background `#15101f`, section header text `#a89bc9` (uppercase, letter-spaced), card text white/white-80%, per the approved visual tokens in the spec.

Spec: `docs/superpowers/specs/2026-08-06-playbook-index-design.md`

---

### Task 1: Playbook topic data

**Files:**
- Create: `src/app/playbook/_data.ts`

**Interfaces:**
- Produces: `PlaybookTopic` type (`{ slug: string; label: string; subtitle: string; color: string; icon: string }`), `PlaybookSection` type (`{ title: string; topics: PlaybookTopic[] }`), and `PLAYBOOK_SECTIONS: PlaybookSection[]` — the 4-section, 10-topic array Task 2 renders.

- [x] **Step 1: Write the data file**

```ts
// src/app/playbook/_data.ts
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

export const PLAYBOOK_SECTIONS: PlaybookSection[] = [
  {
    title: "Layout & Styling",
    topics: [
      {
        slug: "layout-primitives",
        label: "Layout Primitives",
        subtitle: "View · Text · Pressable",
        color: "#7C5CFF",
        icon: "▦",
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
        icon: "◧",
      },
      {
        slug: "layouts-and-navigators",
        label: "Layouts & Navigators",
        subtitle: "_layout.tsx nesting",
        color: "#38C6D1",
        icon: "⧉",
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
        icon: "✋",
      },
    ],
  },
];
```

- [x] **Step 2: Verify it type-checks**

Run: `npx tsc --noEmit`
Expected: no errors referencing `src/app/playbook/_data.ts`.

- [x] **Step 3: Commit**

```bash
git add src/app/playbook/_data.ts
git commit -m "Add playbook topic data"
```

---

### Task 2: Playbook index screen

**Files:**
- Create: `src/app/playbook/index.tsx`

**Interfaces:**
- Consumes: `PLAYBOOK_SECTIONS` and `PlaybookTopic` from `./_data` (Task 1).

- [x] **Step 1: Write the screen**

```tsx
// src/app/playbook/index.tsx
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { PLAYBOOK_SECTIONS, PlaybookTopic } from "./_data";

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
  return (
    <Pressable style={[styles.card, { backgroundColor: topic.color, shadowColor: topic.color }]}>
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
    shadowOpacity: 0.35,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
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
```

- [x] **Step 2: Verify it type-checks**

Run: `npx tsc --noEmit`
Expected: no errors referencing `src/app/playbook/index.tsx`.

- [x] **Step 3: Run the app and visually verify**

Run: `npx expo start --web`, then open the printed `localhost` URL in a browser and navigate to `/playbook`.

Check against the spec (`docs/superpowers/specs/2026-08-06-playbook-index-design.md`):
- All 4 section headers appear in order: Layout & Styling, Navigation, State, Animation.
- All 10 topic cards appear under the correct section, each with icon, label, and subtitle matching Task 1's data.
- Cards are visually distinct (each section's cards share a hue family — purple, teal, pink, amber) and legible against the dark `#15101f` background.
- No card responds with navigation or animation on press (index stays static per spec) — a default `Pressable` opacity dim on press is fine.
- Resize the browser window narrow and wide (or check an iPhone SE-sized vs. Pro Max-sized simulator if available) to confirm the layout doesn't break at small or large widths.

- [x] **Step 4: Commit**

```bash
git add src/app/playbook/index.tsx
git commit -m "Add playbook index screen"
```

---

## Post-plan corrections

All tasks shipped, but the final code diverged from this plan's exact snippets in ways later discovered during implementation and final review — see `docs/superpowers/specs/2026-08-06-playbook-index-design.md` for the authoritative corrections. Summary:

- The data file moved from `src/app/playbook/_data.ts` to `src/data/playbook.ts` — a leading underscore does NOT exclude a file from Expo Router routing (only the exact filename `_layout` and `+`-prefixed files are special-cased); the original path leaked a phantom `/playbook/_data` route.
- The screen itself moved from `src/app/playbook/index.tsx` to `src/app/index.tsx` — it's now the app's landing route, not a sub-route of `/playbook`.
- The card shadow uses a single `boxShadow` string rather than the split `shadowColor`/`shadowOpacity`/`shadowRadius`/`shadowOffset` shown above — the split version renders as zero blur on React Native Web.
- A root `Stack.Screen` override hides the header for `index` (later renamed from a `playbook`-scoped override once the screen moved).
