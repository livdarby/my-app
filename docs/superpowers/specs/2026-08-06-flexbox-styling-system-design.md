# Flexbox & Styling System Topic Routes (+ Shared-Shell Refactor) — Design

## Context

Two more playbook topics from the "Layout & Styling" category, following the shell established by `docs/superpowers/specs/2026-08-06-layout-primitives-design.md`. Building two topics at once also justifies a shared-infra refactor: with three screens now doing the same `PLAYBOOK_SECTIONS` lookup and the root layout gaining a third `Stack.Screen` title entry, both patterns cross from "fine to inline" into "worth factoring out."

## Goals

- Build `/flexbox` and `/styling-system`, each with the interactive content described below.
- Refactor `src/data/playbook.ts` to add a `getTopicBySlug` helper, typed against the actual slug values.
- Move per-topic header titles out of the root layout and into each screen (self-registering), so `src/app/_layout.tsx` never needs editing again as topics are added. Retrofit Layout Primitives to the same pattern for consistency.

## Non-goals

- The remaining 7 topics — this spec covers two, plus the infra retrofit.
- Any change to the root layout's dark theme, `StatusBar`, or the `index` screen's `headerShown: false` override — those stay exactly as they are, just with the per-topic `Stack.Screen` entries removed.
- A shared `Section`/`ToggleButton` module — still only worth extracting once genuinely shared; these two screens each define their own copies for now, same as Layout Primitives. (If a fourth topic makes this feel painful, that's the trigger to revisit — not yet.)

## Shared-infra refactor

- `src/data/playbook.ts`: remove `PLAYBOOK_SECTIONS`'s explicit `: PlaybookSection[]` type annotation and add `as const` to its literal, so TypeScript narrows every `slug` to its exact literal value instead of widening to `string`. Add:
  - `export type TopicSlug = ` — derived from the data (every valid slug, as a union).
  - `export function getTopicBySlug(slug: TopicSlug): PlaybookTopic` — since `TopicSlug` is now a compile-time-checked union, a lookup miss is an unreachable invariant violation, not an expected case — it throws rather than silently falling back to a wrong default color. (Correction: `PLAYBOOK_SECTIONS.flatMap((section) => section.topics).find(...)` was the original plan, but `.flatMap()` genuinely fails to type-check against an `as const` tuple of heterogeneous section shapes — a real TypeScript inference limitation, not a style choice. The implementation uses nested `for...of` loops instead.)
- `src/app/_layout.tsx`: remove every per-topic `Stack.Screen` entry (currently just `layout-primitives`). The `Stack`'s `screenOptions` (dark header) and the `index` screen's `headerShown: false` override are unchanged and are the only things left in this file going forward.
- Every topic screen (Layout Primitives, Flexbox, Styling System) renders its own `<Stack.Screen options={{ title: topic.label }} />` as a sibling of its screen content (via a `<>...</>` fragment), with `topic` coming from `getTopicBySlug(<own slug>)`. This is a standard, documented Expo Router pattern — a screen can configure its own navigation options by rendering `Stack.Screen` itself.
  - **Known limitation, discovered during final verification:** this self-registered title does not bake into `npx expo export -p web`'s static HTML — the exported markup shows the raw route filename (e.g. "flexbox") instead of the real label until the page hydrates. Titles declared in the root layout (the old pattern) did export correctly. Confirmed via a live app check that the actual running app (dev server, and by extension native) shows the correct title once React mounts — this is a pre-hydration artifact only, not a live bug, and was accepted as-is rather than reverting the self-registration pattern for a cosmetic static-export gap that doesn't affect real usage of a personal, non-deployed learning app.
- Layout Primitives gets retrofitted: its standalone `ACCENT` constant becomes `const topic = getTopicBySlug("layout-primitives"); const ACCENT = topic.color;` (keeping `ACCENT` as a local alias so the rest of the file's `{ backgroundColor: ACCENT }` references don't need touching), plus the new `<Stack.Screen>` self-registration.

## Flexbox content

One `Section` titled "Flexbox", with three stacked toggle rows (each with a small uppercase sub-label: "Direction", "Justify", "Align") controlling one live demo box:

- **Direction:** "Row" / "Column" → `flexDirection: "row" | "column"`. Default **Row** (Layout Primitives already demonstrated column-is-default; defaulting to row here makes the justify/align options immediately intuitive).
- **Justify:** "Start" / "Center" / "End" / "Between" / "Around" / "Evenly" → `justifyContent: "flex-start" | "center" | "flex-end" | "space-between" | "space-around" | "space-evenly"`. Default **Start**.
- **Align:** "Start" / "Center" / "End" / "Stretch" → `alignItems: "flex-start" | "center" | "flex-end" | "stretch"`. Default **Stretch** (React Native's actual default value).

The demo box contains 4 numbered chips sized by their own padding — deliberately no fixed `width`/`height` — so `alignItems: "stretch"` visibly expands them to fill whichever axis is currently the cross axis, and the effect holds correctly regardless of the current `Direction` toggle. Caption: "flexDirection sets the main axis. justifyContent distributes space along it. alignItems positions items across the cross axis — try combining all three."

## Styling System content

Two sections.

1. **StyleSheet vs. Inline** — no toggle (same rationale as the Pressable demo in Layout Primitives: the demonstration doesn't need one). Two boxes rendered side by side, styled with identical values — one via a `StyleSheet.create` entry, one via an inline object literal — so they render visually identical, proving the two approaches produce the same result. Caption notes that inline is a reasonable choice for dynamic, per-instance values (like this very file's `topic.color`), while `StyleSheet.create` suits static, reusable styles.
2. **Cascade gotcha** — one toggle row ("Red" / "Green" / "Blue", plain named colors, not tied to any topic's accent) drives two side-by-side mini demos simultaneously:
   - A `View` whose `backgroundColor` is the selected color, containing a plain `<Text>` child with no explicit color — the child's color does **not** change.
   - A parent `<Text>` whose `color` is the selected color, containing a nested `<Text>` child with no explicit color — the nested text's color **does** change.

   Caption: "Views never pass style to their children. Text is the exception — color (and a few other text styles) cascades from a parent `<Text>` down to nested `<Text>` children."

### Visual tokens (both screens)

Reuse the existing dark theme exactly (`#15101f` background, white/white-65% text, translucent-white demo boxes, each topic's own `color` from data as its accent) — no new colors except the cascade demo's three named swatches (`#EF4444` red, `#10B981` green, `#3B82F6` blue), which are plain comparison colors, not thematic. New layout pattern: a horizontal "side by side" row (`flexDirection: "row"`, `gap: 12`, each child `flex: 1`) for the two comparison-style demos in Styling System, and small uppercase sub-labels above each toggle row in Flexbox (`rgba(255,255,255,0.5)`, ~11px, letter-spaced) to distinguish the three toggle groups.

## Component composition

- `src/data/playbook.ts` — modified: `as const`, `TopicSlug`, `getTopicBySlug`.
- `src/app/_layout.tsx` — modified: per-topic `Stack.Screen` entries removed.
- `src/app/layout-primitives.tsx` — modified: retrofitted to `getTopicBySlug` + self-registered `Stack.Screen`. No change to its four demo sections.
- `src/app/flexbox.tsx` — new: the Flexbox screen described above.
- `src/app/styling-system.tsx` — new: the Styling System screen described above.

## Testing / verification

Same approach as prior topics: TypeScript compilation (scoped to touched files, since `example/` has unrelated pre-existing errors) plus manual visual/interaction checks — confirm both new cards on the index navigate correctly, headers show the right titles with no root-layout edits required, Layout Primitives still works identically after its retrofit, and every toggle in both new screens updates its demo live.

## Open items for later specs

- The remaining 7 topics, each following this same shell.
- Whether `Section`/`ToggleButton` get extracted once a future topic makes the per-file duplication genuinely painful.
