export const CAPABILITIES = [
  {
    code: "01",
    title: "Product Development",
    description:
      "Taking ambiguous problems from a blank page to scoped, shippable software—defining what to build, what to cut, and how it reaches real users.",
  },
  {
    code: "02",
    title: "Full-Stack Engineering",
    description:
      "End-to-end web and mobile systems in TypeScript, React, Next.js, and Node.js, built for maintainability, speed, and real-world reliability.",
  },
  {
    code: "03",
    title: "UI/UX & Interface Design",
    description:
      "Editorial typography, restrained visual systems, responsive layouts, and interaction details that make complex tools feel calm and obvious.",
  },
  {
    code: "04",
    title: "AI Integration & Speech Systems",
    description:
      "Practical AI workflows—multilingual speech recognition, retrieval-grounded Q&A, structured extraction, and agent-native tooling.",
  },
  {
    code: "05",
    title: "Backend & Infrastructure",
    description:
      "APIs, job queues, relational data modeling, realtime event streams, and deployment pipelines designed to stay predictable under load.",
  },
  {
    code: "06",
    title: "Technical Problem Solving",
    description:
      "Stepping into messy operational, civic, or commercial constraints and shipping working systems rather than theoretical slide decks.",
  },
] as const;

export const TECH_STACK: { category: string; items: string[] }[] = [
  {
    category: "Languages",
    items: ["TypeScript", "JavaScript", "Python", "SQL", "HTML / CSS"],
  },
  {
    category: "Frontend",
    items: ["React", "Next.js", "Tailwind CSS", "Motion", "React Native / Expo"],
  },
  {
    category: "Backend",
    items: ["Node.js", "REST & Realtime APIs", "Async Queues", "Go (Exploring)"],
  },
  {
    category: "Databases",
    items: ["PostgreSQL", "Redis", "Full-Text & Vector Search"],
  },
  {
    category: "Infrastructure",
    items: ["Vercel", "Docker", "Linux", "CI/CD Pipelines"],
  },
  {
    category: "AI / ML",
    items: [
      "Speech-to-Text & Diarization",
      "LLM Tool-Use & Agents",
      "RAG & Timestamped Retrieval",
      "Geʾez Fidel Normalization",
    ],
  },
  {
    category: "Developer Tools",
    items: ["Git & GitHub", "ESLint / TypeScript", "Figma", "npm Packaging"],
  },
];

export const CURRENT_FOCUS = {
  updated: "December 2026",
  items: [
    {
      label: "Building",
      entries: [
        "Andebet AI — expanding Ethiopian-language audio intelligence",
        "Smoooth — agent-native backend & collaboration primitives",
      ],
    },
    {
      label: "Learning",
      entries: [
        "Applied machine learning for low-resource speech & acoustics",
        "Distributed systems & realtime state synchronization",
      ],
    },
    {
      label: "Exploring",
      entries: [
        "Software built for underserved East African markets",
        "Calm, high-craft interfaces for agentic workflows",
      ],
    },
  ],
} as const;
