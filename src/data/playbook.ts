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

const PLAYBOOK_SECTIONS_DATA = [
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

export const PLAYBOOK_SECTIONS = PLAYBOOK_SECTIONS_DATA as unknown as PlaybookSection[];

export type TopicSlug = (typeof PLAYBOOK_SECTIONS_DATA)[number]["topics"][number]["slug"];

export function getTopicBySlug(slug: TopicSlug): PlaybookTopic {
  const allTopics = (PLAYBOOK_SECTIONS_DATA as unknown as PlaybookSection[]).flatMap((section) => section.topics);
  const topic = allTopics.find((candidate) => candidate.slug === slug);
  if (!topic) {
    throw new Error(`Unknown playbook topic slug: ${slug}`);
  }
  return topic;
}
