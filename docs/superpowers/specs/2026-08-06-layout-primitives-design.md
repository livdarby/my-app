# Layout Primitives Topic Route (+ Shared Topic-Route Shell) — Design

## Context

The playbook's index screen (`src/app/index.tsx`) now lists 10 upcoming topics, grouped into 4 categories, but none of their routes exist yet — tapping a card does nothing. This spec covers building the **first** topic route, "Layout Primitives," and — since it's the first of ten — the **shared shell** every future topic route will reuse: routing convention, header styling, and navigation wiring from the index.

Reference: `docs/superpowers/specs/2026-08-06-playbook-index-design.md` (index screen spec, already corrected twice for real Expo Router behavior discovered during implementation).

## Goals

- Wire index cards to navigate to their topic route, generically, via `router.push`.
- Establish a header shell (dark-themed, matching the playbook's `#15101f` aesthetic) that every future topic route inherits automatically, with no per-screen boilerplate.
- Build "Layout Primitives": one interactive demo each for `View`, `Text`, `Pressable`, and `ScrollView`.

## Non-goals

- The other 9 topic routes — this spec covers the pattern + the first instance only.
- An in-app source code viewer. The point of this playbook is to read the real `.tsx` file in the editor; the screen demonstrates *behavior*, not source text.
- A theme/light-dark-mode system. The header and screen colors are hardcoded to match the current dark aesthetic, same as the index screen. When a light/dark-mode topic gets built later, these are the values that migrate into whatever mechanism that topic introduces — nothing here should make that harder, but building it now would be premature.
- Declaring `Stack.Screen` entries in the root layout for topics that don't have a route file yet (see Shared shell below) — added one at a time as each topic is actually built, to avoid depending on unverified Expo Router behavior for a screen name with no matching file.

## Shared shell (applies to every future topic route)

- **Routing convention:** flat top-level route matching the topic's `slug` exactly. This topic becomes `src/app/layout-primitives.tsx`. Every future topic follows the same pattern — no route grouping/nesting.
- **Header styling:** set once as the *default* `screenOptions` on the root `Stack` in `src/app/_layout.tsx` — dark header background (`#15101f`), light tint/title color (`#ffffff`) — so it applies to every route without per-screen setup. `index` keeps its existing `headerShown: false` override (it's the one screen with no back button and a custom full-bleed layout).
- **Per-route title:** each built topic gets one explicit `<Stack.Screen name="<slug>" options={{ title: "<Label>" }} />` entry in the root layout, added when that topic's route is built. For this spec, that's one entry: `name="layout-primitives"`, `title: "Layout Primitives"`.
- **Navigation from the index:** `TopicCard` (in `src/app/index.tsx`) gets an `onPress` that calls `router.push(`/${topic.slug}`)`, using `useRouter()` from `expo-router`. This is data-driven and generic — it activates navigation for any topic whose route exists. Topics without a route yet will hit Expo Router's default "unmatched route" screen if tapped, which is acceptable for a project being built incrementally by its only user.

## Layout Primitives content

One `Section` per primitive, each with a short caption, an interactive control, and a live demo box. All four live in `src/app/layout-primitives.tsx`.

1. **View** — two toggle buttons ("Column" / "Row") switch a `flexDirection` value applied to a demo `View` containing 3 colored square chips. Demonstrates that `column` is the default (unlike a web `<div>`), by letting you flip it and see the chips rearrange.
2. **Text** — three toggle buttons ("No limit" / "1 line" / "2 lines") set `numberOfLines` on a demo paragraph, showing live truncation with an ellipsis. Caption calls out that only `<Text>` can hold raw strings, unlike a web `<div>`.
3. **Pressable** — no toggle drives the core demo; press-and-hold directly shows the `style={({pressed}) => ...}` function form changing appearance (dimmed opacity while held). One additional toggle button flips a `disabled` state so both interaction states are visible on the same screen.
4. **ScrollView** — two toggle buttons ("Vertical" / "Horizontal") set the `horizontal` prop on a demo `ScrollView` containing 12 sample items, so the difference between the default vertical axis and an explicit horizontal one is directly visible. (Correction: originally specified as 6 items — at that count the horizontal layout fit entirely on screen with nothing to actually scroll, since the row's total width stayed under typical screen width even though the column's total height already exceeded the box's `maxHeight`. 12 items reliably overflows in both orientations.)

### Visual tokens

- Screen background: `#15101f`, matching the index (`SafeAreaView` wraps a `ScrollView`; `edges={["bottom"]}` only — the native header now handles the top inset, unlike the index screen which has no header).
- Accent color: this topic's own card color (`#7C5CFF`, looked up from `PLAYBOOK_SECTIONS` by slug rather than re-hardcoded) — used for active toggle buttons, demo chips, and the Pressable demo's fill, tying the screen visually back to its index card.
- Section heading: white, bold, ~18px. Caption: ~65%-opacity white, ~13px, one sentence.
- Toggle buttons: small pill shape, translucent white border by default, filled with the accent color + white text when active — a plain local component (not shared/exported yet — see Open items).
- Demo box: subtle translucent white background (`rgba(255,255,255,0.06)`) to visually separate the "live example" area from the caption text above it.

## Component composition

- `src/app/_layout.tsx` — modified: adds dark `screenOptions` as the Stack default, adds one `Stack.Screen` entry for `layout-primitives`.
- `src/app/index.tsx` — modified: `TopicCard` gains the `onPress` navigation wiring described above. No other change to the index screen.
- `src/app/layout-primitives.tsx` — new: the four-section screen described above. A small `Section` and `ToggleButton` helper component live in this same file (not extracted yet — see Open items).

## Testing / verification

Same approach as the index screen: no business logic worth unit testing, so verification is TypeScript compilation (scoped to the touched files, since the repo's `example/` directory has unrelated pre-existing errors) plus a manual visual/interaction check — run the app, confirm tapping the "Layout Primitives" card navigates there with a dark-themed header and working back button, and exercise every toggle in all four sections to confirm the demo updates.

## Open items for later specs

- The other 9 topic routes, each following this same shell pattern.
- Whether `Section` and `ToggleButton` get extracted into a shared file once 2-3 topics have been built and the duplication becomes real (YAGNI for now — one consumer doesn't justify a shared module yet).
- Whether unbuilt topics should show some "coming soon" state instead of hitting the unmatched-route screen — not addressed now; revisit if it becomes annoying during your own use.
