# Playbook Index Screen — Design

## Context

`my-app` is being turned into a personal "playbook" — a reference app of small, interactive Expo/React Native examples the user can look up and read working code for. The first 10 topics have been scoped (in conversation, not yet written to a separate doc) across four categories:

- **Layout & Styling** — layout primitives, flexbox, styling system
- **Navigation** — routing basics, layouts & navigators, groups/modals
- **State** — `useState` driving controlled inputs, `useState` pitfalls
- **Animation** — Reanimated fundamentals, Gesture Handler

Each topic will eventually be its own route under `src/app/playbook/`, with interactive elements wherever it makes sense (toggle buttons, draggable examples, etc.). This spec covers **only the index/landing screen** for that section — the topic routes themselves are a separate, later piece of work.

The project is currently a near-empty Expo Router SDK 57 app (`src/app/index.tsx` is a placeholder "Hello, World", `src/app/_layout.tsx` is a bare `<Stack />`). No styling library (NativeWind/Tailwind) is installed — styling is plain `StyleSheet`.

## Visual direction

A "Gradient Playground" mockup was reviewed and approved via the brainstorming visual companion: a dark canvas with vibrant, softly-glowing cards per topic, grouped under section headers.

**Constraint:** `expo-linear-gradient` will **not** be added as a dependency (explicit user decision). True CSS-style gradients aren't available on plain RN `View`s, so the visual direction is approximated with solid tinted card colors grouped by hue family, plus a colored shadow per card to preserve some of the "glow" quality, rather than a flat, dependency-free look.

## Goals

- Build the index screen for `src/app/playbook/`, listing all 10 topics grouped under their 4 categories.
- Match the approved visual direction (dark background, vibrant tinted cards, glowing shadows, grouped-with-headers layout).
- Keep the screen itself simple/static — all interactivity (toggles, gestures, color pickers, press animations) is reserved for the individual topic routes, not the index.

## Non-goals / out of scope

- The 10 topic routes themselves (separate future work; this spec is index-only).
- Light/dark mode toggle, accent-color picker, or any theme system — explicitly deferred; may become their own topic route later, not a global control.
- Press/tap animation on the index cards — index stays static; `Pressable`'s default opacity feedback is enough. Animated feedback (scale/tilt) is reserved as content for the animation topic routes themselves.
- Navigation wiring on card tap — the topic routes don't exist yet, so cards render but don't navigate. `router.push()` gets wired in when the corresponding route is built.
- `FlatList`/`SectionList` virtualization — the list is a fixed 10 items; virtualizing it would add API surface without benefit and isn't what this reference app is trying to teach on this screen.
- A shared cross-app theme/design-token system — colors and spacing are local constants in this screen for now; revisit only if/when more screens need to share them.

## Data & structure

A small data file holds the topic list as plain data (no classes/abstractions). It lives outside the route tree at:

```
src/data/playbook.ts
```

(See the correction note under Component composition below — this was originally placed under `src/app/playbook/` on an incorrect assumption about Expo Router's routing rules.)

Shape:

```ts
type PlaybookTopic = {
  slug: string;      // reserved for future route, e.g. "layout-primitives"
  label: string;      // "Layout Primitives"
  subtitle: string;   // "View · Text · Pressable"
  color: string;      // solid tint for the card background
};

type PlaybookSection = {
  title: string;       // "Layout & Styling"
  topics: PlaybookTopic[];
};
```

Exported as `PLAYBOOK_SECTIONS: PlaybookSection[]`, four entries, matching the categories above (three topics each for Layout & Styling and Navigation, two each for State and Animation — 10 total).

The index screen itself lives at:

```
src/app/index.tsx
```

(Correction: originally this lived at `src/app/playbook/index.tsx`, reachable only at `/playbook`. Moved to the app's actual landing route so the playbook is visible without navigating anywhere first — the home screen's earlier placeholder "Hello, World" content is gone.)

It renders a `ScrollView` that maps over `PLAYBOOK_SECTIONS`: a section header (`Text`) followed by a `map()` over that section's `topics`, each rendered as a card. Plain `map()`, not `FlatList`/`SectionList` (see non-goals).

## Visual design tokens

- **Screen background:** solid dark plum, `#15101f`.
- **Section header text:** small, uppercase, letter-spaced, muted lavender `#a89bc9`, e.g. "LAYOUT & STYLING".
- **Cards:** solid tinted background color per topic. Colors are grouped by hue family per category (drawing from the approved mockup's gradient stops), e.g. purples/pinks for one category, teals for another, ambers for another — exact hex values chosen during implementation to stay visually distinct within and across groups.
- **Card glow:** a single cross-platform `boxShadow` string colored to match the card (e.g. `` `0px 4px 12px ${topic.color}59` ``) to keep a "glowing" quality without a real gradient. (Correction: an earlier draft split this across `shadowColor` plus separate `shadowOpacity`/`shadowRadius`/`shadowOffset` — that renders fine on native but silently produces zero blur/offset on React Native Web, since RNW resolves a static-vs-inline shadow split independently instead of merging it.)
- **Icon chip:** small translucent white circle (`rgba(255,255,255,0.22)`) containing a simple glyph, left-aligned in the card.
- **Card text:** label in bold white (~15px), subtitle in ~80%-opacity white (~11px) beneath it.
- **Spacing:** 16px horizontal screen padding, ~10px vertical gap between cards within a section, ~20px gap between section groups.

## Component composition

- `src/app/index.tsx` — the screen component (the app's landing route). Imports `PLAYBOOK_SECTIONS` from `@/data/playbook`, renders the `ScrollView` + section/card structure, defines its own `StyleSheet.create` styles.
- `src/data/playbook.ts` — the topic/section data described above. (Correction: an earlier draft placed this at `src/app/playbook/_data.ts` on the theory that a leading underscore excludes a file from Expo Router. That's incorrect — Expo Router only special-cases the exact filename `_layout` and `+`-prefixed files; anything else under `src/app/` becomes a real route. Verified via `npx expo export -p web`, which produced a live, blank `/playbook/_data` route. The data file lives outside `src/app/` entirely to avoid this.)
- `src/app/_layout.tsx` — the root layout overrides `headerShown: false` for the `index` screen specifically, since the default Stack header (light background) doesn't match the dark full-bleed screen design and wasn't part of the original mockup. (Correction: this was originally a separate `src/app/playbook/_layout.tsx` scoping the override to the `/playbook` segment; once the screen moved to `index`, that nested layout and its route folder no longer exist — the override now lives directly in the root layout, targeting `name="index"`.)
- Color and spacing constants live as local `const`s at the top of `index.tsx` (not a shared theme file) — there's no second consumer yet, so a shared theme module would be premature.
- Cards are `Pressable` with no `onPress` behavior for now (or a no-op) — wiring to `router.push(topic.slug)` happens when the first topic route is built.

## Testing / verification

This is a visual screen with no business logic, so verification is manual: run the app (`expo start`) and visually confirm against the approved mockup on the landing screen — grouped sections render in order, all 10 topics appear with correct labels/subtitles, cards are visually distinct and legible in the dark theme, and layout holds up on both a small and large device size (e.g. iPhone SE vs. iPhone Pro Max simulator, or resizing the web preview).

## Open items for later specs

- The 10 individual topic routes (content, interactivity, code examples).
- Whether/how `src/data/playbook.ts`'s topic list gets consumed by the topic routes themselves (e.g. for a "next topic" link) — not decided yet, deliberately deferred.
- Any future theme/dark-light-mode system, if it gets picked up as its own topic.
