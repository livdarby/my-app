# Routing Basics & Layouts and Navigators — Design

## Context

Two more playbook topics from the "Navigation" category. Unlike the three shipped so far (Layout Primitives, Flexbox, Styling System — each a single self-contained screen), these two are fundamentally about navigation structure itself, so their demos need real sub-routes and a real nested navigator, not just toggles on one screen. Both topics become folders rather than flat files — a natural, topic-specific evolution of the existing convention, not a shared-infra change. Root layout stays untouched for both; self-registration (established in `docs/superpowers/specs/2026-08-06-flexbox-styling-system-design.md`) continues to carry the whole weight.

## Goals

- Build `/routing-basics`, demonstrating file-based dynamic routes, `useRouter()`, and `useLocalSearchParams()` with a real round trip.
- Build `/layouts-and-navigators`, demonstrating a real nested `Tabs` navigator defined by its own `_layout.tsx` — the first navigator type in this app other than the root Stack.
- Apply the header lesson learned in an earlier plan (an outer Stack segment and an inner navigator both trying to show a header double up) proactively this time, rather than discovering it again.

## Non-goals

- The remaining 5 topics (Groups & Modals, both State topics, both Animation topics).
- A `Drawer` navigator or any navigator beyond `Tabs` — one new navigator type is enough to teach the concept.
- Any change to `src/app/_layout.tsx` or `src/app/index.tsx` — both new topics are reachable through the existing generic `router.push(\`/${topic.slug}\`)` wiring without modification, since Expo Router resolves a folder's `index.tsx` (or its `_layout.tsx`) as that folder name's route.

## Routing Basics content

Folder: `src/app/routing-basics/` (not a flat file — needed for the dynamic child route).

- **`index.tsx`** — self-registers title "Routing Basics" via `getTopicBySlug("routing-basics")`. Caption explains file-based dynamic routes. Renders three `NavButton`s labeled "Apple" / "Banana" / "Cherry" — pressing one calls `router.push(\`/routing-basics/${value}\` as Href)`. None are marked active (no current item on this screen).
- **`[item].tsx`** — the dynamic route. Reads the segment via `useLocalSearchParams<{ item: string }>()`, self-registers a title like `Item: ${item}` (dynamic, not hardcoded), and displays "You navigated to: {item}" prominently. Caption explains that this file *is* `[item].tsx`, and the value came straight from the URL segment. Renders the same three `NavButton`s so you can jump directly between items — the one matching the current `item` is visually marked active (same highlight treatment as the toggle buttons in other topics), making it easy to see which route you're currently on.
- **`NavButton`** — a small local component (pill shape, same visual language as `ToggleButton` elsewhere: translucent border by default, filled with the topic's `ACCENT` color when active) but semantically a navigation trigger, not a state toggle — `{ label, onPress, active? }`, `active` defaults to `false`.
- No layout changes needed — both screens are plain children of the existing root Stack, inheriting its dark `screenOptions` and self-registering their own titles exactly like every shipped topic.

## Layouts & Navigators content

Folder: `src/app/layouts-and-navigators/`.

- **`_layout.tsx`** — this file does double duty: it self-registers its OWN entry in the outer root Stack (`<Stack.Screen options={{ title: topic.label }} />`, same pattern as any other screen's self-registration) AND defines the `Tabs` navigator used by its children. Critically, the `Tabs`' own `screenOptions` sets `headerShown: false` — otherwise both the outer Stack's header (for the "layouts-and-navigators" segment) and the inner Tabs' default per-tab header would render, doubling up exactly like the bug fixed in an earlier plan. The tab bar itself is dark-themed: background `#15101f`, active tint = the topic's own `ACCENT` color, inactive tint translucent white.
- **`index.tsx`** (tab "Overview") — explains what a `_layout.tsx` does, explicitly referencing the app's own `app/_layout.tsx` as a live example the reader is already inside (this whole app's screens are wrapped by exactly the pattern being explained). No `SafeAreaView` needed here — the outer Stack header handles the top inset and the Tabs navigator's own bottom-tab bar handles the bottom inset; wrapping again would be redundant.
- **`second-tab.tsx`** (tab "Second Tab") — deliberately minimal. Its entire purpose is contrast: switching to it has no back button and doesn't push onto any history stack, unlike every dynamic/Stack-based navigation built so far in this app. Caption states this plainly.
- Root layout stays untouched — the self-registration happens inside `layouts-and-navigators/_layout.tsx` itself.

### Visual tokens

Reuse the existing dark theme exactly, no new global tokens. Each topic's own `color` from data drives its accent (`Routing Basics` `#2CB1BC`, `Layouts & Navigators` `#38C6D1`) — looked up via `getTopicBySlug`, never re-hardcoded. `NavButton` reuses `ToggleButton`'s exact style values (padding, radius, border) for visual consistency, differing only in semantics (navigation vs. local toggle state).

## Component composition

- `src/app/routing-basics/index.tsx` — new.
- `src/app/routing-basics/[item].tsx` — new.
- `src/app/layouts-and-navigators/_layout.tsx` — new.
- `src/app/layouts-and-navigators/index.tsx` — new.
- `src/app/layouts-and-navigators/second-tab.tsx` — new.
- No modifications to any existing file.

## Testing / verification

Same approach as prior topics: TypeScript compilation (scoped to touched files) plus manual visual/interaction checks — confirm both new cards on the index navigate correctly; for Routing Basics, confirm all three nav buttons work from both the index and the dynamic screen, and the active highlight tracks the current item; for Layouts & Navigators, confirm exactly one header renders (no doubling), the tab bar is dark-themed, and switching tabs behaves like tabs (no back button, no history stacking) in contrast to Stack navigation elsewhere in the app.

## Open items for later specs

- The remaining 5 topics.
- Whether `NavButton`/`ToggleButton` ever get unified or extracted, once enough topics exist to make the duplication genuinely painful (still not yet, per the standing YAGNI call from the previous spec).
