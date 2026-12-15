export type ProjectStage = "SHIPPED" | "ACTIVE" | "BUILDING" | "EXPERIMENT";

export interface CaseStudySection {
  overview: string;
  contextAndProblem: string;
  roleAndResponsibilities: string[];
  constraintsAndChallenges: string[];
  productAndDesignDecisions: string[];
  engineeringAndArchitecture: {
    summary: string;
    components: { name: string; responsibility: string }[];
  };
  execution: string[];
  outcomes: {
    shipped: string[];
    inProgress: string[];
    placeholders?: string[];
  };
  lessonsLearned: string[];
}

export interface ProjectItem {
  slug: string;
  name: string;
  tagline: string;
  summary: string;
  stage: ProjectStage;
  statusLabel?: string;
  milestone?: string;
  category: string;
  year: string;
  role: string;
  featured: boolean;
  url?: string;
  github?: string;
  stack: string[];
  capabilities: string[];
  screenshots?: {
    desktop: string;
    dashboard?: string;
    section?: string;
    full?: string;
    mobile?: string;
  };
  architectureKind: "andebet" | "smoooth" | "icodis" | "govsync" | "agentsight" | "loading";
  caseStudy: CaseStudySection;
}

export const PROJECTS: ProjectItem[] = [
  {
    slug: "andebet",
    name: "Andebet AI",
    tagline: "AI Audio Intelligence for Ethiopian Languages.",
    summary:
      "Live speech intelligence platform turning Amharic, Afaan Oromo, Tigrinya, and code-switched English audio into searchable, structured, usable work.",
    stage: "ACTIVE",
    statusLabel: "Live Product",
    milestone: "1,000+ Users · Paying Customers",
    category: "AI / Speech Intelligence",
    year: "2025 — Present",
    role: "Co-Founder, Product & Engineering",
    featured: true,
    url: "https://andebetai.com",
    screenshots: {
      desktop: "/screenshots/andebet-desktop.webp",
      dashboard: "/screenshots/andebet-dashboard.webp",
      section: "/screenshots/andebet-section.webp",
      full: "/screenshots/andebet-full.webp",
      mobile: "/screenshots/andebet-mobile.webp",
    },
    stack: [
      "Next.js",
      "TypeScript",
      "Node.js",
      "Python",
      "Speech & Diarization Pipelines",
      "PostgreSQL",
    ],
    capabilities: [
      "Amharic, Afaan Oromo, Tigrinya & English transcription",
      "Geʾez fidel orthography normalization",
      "Speaker diarization & noisy-environment handling",
      "Ask Andebet: timestamped Q&A and structured extraction",
      "Developer REST API for audio workflows",
    ],
    architectureKind: "andebet",
    caseStudy: {
      overview:
        "Andebet AI is an audio intelligence platform built specifically for Ethiopian languages and real-world acoustic environments. Rather than treating transcription as a raw text dump, Andebet turns phone calls, interviews, meetings, and voice notes into searchable, speaker-attributed knowledge.",
      contextAndProblem:
        "Global speech-to-text models routinely fail on Ethiopian languages—especially when speakers switch mid-sentence between Amharic, Afaan Oromo, Tigrinya, and English, or when recordings come from compressed phone lines and noisy rooms. Even when text is produced, inconsistent Geʾez fidel orthography makes search and downstream automation unreliable.",
      roleAndResponsibilities: [
        "Co-founded the product and shaped its positioning around practical audio intelligence rather than generic transcription.",
        "Designed the product interface, transcript inspection workflows, and clickable timestamped Q&A experience.",
        "Architected the full-stack web application, async audio processing pipelines, and developer-facing API.",
        "Led user discovery with journalists, researchers, and teams working with multilingual Ethiopian audio.",
      ],
      constraintsAndChallenges: [
        "Code-switching within a single utterance across Geʾez and Latin scripts.",
        "Real-world audio degradation: GSM call compression, background street noise, and handheld smartphone voice notes.",
        "Inconsistent Fidel character variants for identical phonetic words, breaking naive keyword search.",
        "Long-running audio jobs requiring resilient queue states, progress visibility, and low-latency playback sync.",
      ],
      productAndDesignDecisions: [
        "Built 'Ask Andebet' directly beside the transcript so every AI-generated answer links back to clickable, verifiable audio timestamps.",
        "Normalized Geʾez fidel spelling variations at the indexing layer so users find matches regardless of orthographic variant.",
        "Designed speaker-turn blocks for rapid scanning and inline correction rather than dense, unformatted walls of text.",
        "Exposed a clean developer API alongside the web workspace so teams can embed Ethiopian speech intelligence into their own systems.",
      ],
      engineeringAndArchitecture: {
        summary:
          "An event-driven ingestion and inference pipeline separating upload/chunking, acoustic preprocessing, multilingual ASR + diarization, fidel normalization, and semantic indexing.",
        components: [
          {
            name: "Ingestion & Media Pipeline",
            responsibility: "Chunked uploads, format normalization, and noise-resilient audio conditioning.",
          },
          {
            name: "Multilingual ASR & Diarization",
            responsibility: "Speech recognition across Amharic, Afaan Oromo, Tigrinya, and English with speaker turn attribution.",
          },
          {
            name: "Fidel Normalization Engine",
            responsibility: "Canonicalizes Geʾez script variants for reliable full-text and semantic search.",
          },
          {
            name: "Ask Andebet Retrieval Layer",
            responsibility: "Grounds natural-language queries in timestamped transcript segments.",
          },
        ],
      },
      execution: [
        "Shipped the web workspace at andebetai.com with upload, transcription, speaker diarization, and interactive playback.",
        "Implemented 'Ask Andebet' natural-language querying with direct timestamp citations.",
        "Published API access for programmatic audio transcription and structured extraction.",
      ],
      outcomes: {
        shipped: [
          "Live production platform at andebetai.com with 1,000+ users and paying customers.",
          "Multilingual transcription & diarization across Amharic, Afaan Oromo, Tigrinya, and English.",
          "Timestamped 'Ask Andebet' Q&A workspace and developer API.",
        ],
        inProgress: [
          "Expanding domain-specific acoustic adaptation and structured workflow exports.",
          "Deepening enterprise and media-team collaboration features.",
        ],
        placeholders: [
          "[PLACEHOLDER: Add additional verified revenue or minutes-processed figures when ready for public disclosure]",
        ],
      },
      lessonsLearned: [
        "Accuracy without verifiability isn't enough—clickable timestamps are what make users trust AI summaries of spoken language.",
        "Local-language tooling succeeds when it respects real-world constraints (noisy phones, code-switching) instead of assuming studio microphones.",
      ],
    },
  },
  {
    slug: "smoooth",
    name: "Smoooth",
    tagline: "Agent-native backend and collaboration infrastructure.",
    summary:
      "Work in progress exploring how backend infrastructure, identity, and team workflows should work when AI agents participate alongside engineers.",
    stage: "BUILDING",
    statusLabel: "Work in Progress",
    milestone: "Active R&D · Architecture & Prototypes",
    category: "Developer Infrastructure / Agents",
    year: "2025 — Present",
    role: "Founder & Systems Architect",
    featured: true,
    url: "https://smoooth.dev",
    github: "https://github.com/itsraeyyy/Smoooth",
    screenshots: {
      desktop: "/screenshots/smoooth-desktop.webp",
      section: "/screenshots/smoooth-section.webp",
      full: "/screenshots/smoooth-full.webp",
      mobile: "/screenshots/smoooth-mobile.webp",
    },
    stack: ["TypeScript", "Go", "Node.js", "PostgreSQL", "Redis", "Realtime Protocols"],
    capabilities: [
      "Agent-native runtime & session primitives",
      "Real-time collaboration between humans and AI agents",
      "Structured event streams & auditability",
      "Developer-first SDK and API ergonomics",
    ],
    architectureKind: "smoooth",
    caseStudy: {
      overview:
        "Smoooth is an infrastructure and collaboration platform designed for a world where AI agents don't just autocomplete lines of code—they join rooms, coordinate work, invoke tools, and operate backend state alongside human teams.",
      contextAndProblem:
        "Most backend and collaboration primitives assume every actor is either a human clicking a UI or a stateless cron job. When autonomous or semi-autonomous agents participate in live engineering and product workflows, teams lack clean abstractions for identity, state synchronization, permissions, and observable execution.",
      roleAndResponsibilities: [
        "Initiated the product vision, protocol design, and system architecture.",
        "Designing the developer experience, SDK ergonomics, and agent participation model.",
        "Building the core realtime backend, state primitives, and web surface at smoooth.dev.",
      ],
      constraintsAndChallenges: [
        "Balancing low-latency realtime state sync with deterministic, auditable event logs.",
        "Designing permission boundaries so agents can act usefully without silent, irreversible side effects.",
        "Keeping the developer surface minimal and composable rather than inventing a heavy proprietary framework.",
      ],
      productAndDesignDecisions: [
        "Treated agents as first-class participants with explicit capabilities, scoped credentials, and visible presence.",
        "Prioritized inspectable event timelines over opaque 'magic' background execution.",
        "Built around standard HTTP/WebSocket primitives so existing developer agents can connect with minimal glue code.",
      ],
      engineeringAndArchitecture: {
        summary:
          "A low-latency control plane combining Go/Node services, Redis-backed realtime pub/sub, and PostgreSQL for durable state and audit trails.",
        components: [
          {
            name: "Agent Gateway",
            responsibility: "Authenticates agent sessions, enforces scoped tool permissions, and manages heartbeats.",
          },
          {
            name: "State & Event Bus",
            responsibility: "Streams structured state transitions between human participants and active agents.",
          },
          {
            name: "Durable Ledger",
            responsibility: "Persists every action, tool call, and handoff in PostgreSQL for replay and debugging.",
          },
        ],
      },
      execution: [
        "Launched the product surface and early architecture at smoooth.dev.",
        "Iterating on core agent-participation primitives and developer SDKs.",
      ],
      outcomes: {
        shipped: [
          "Public product presence at smoooth.dev and foundational runtime prototypes.",
        ],
        inProgress: [
          "Core SDK release, multi-agent coordination primitives, and early developer onboarding.",
        ],
        placeholders: [
          "[PLACEHOLDER: Add early design-partner feedback or benchmark latency figures once finalized]",
        ],
      },
      lessonsLearned: [
        "Agent infrastructure succeeds or fails on observability—developers need to see why an agent acted, not just the final output.",
      ],
    },
  },
  {
    slug: "icodis",
    name: "ICODIS",
    tagline: "Digital inspection infrastructure.",
    summary:
      "Structured field-inspection workflows replacing paper checklists and fragmented reporting with verifiable digital records.",
    stage: "SHIPPED",
    category: "Civic & Operational Infrastructure",
    year: "2024 — 2025",
    role: "Founder / Lead Builder",
    featured: false,
    stack: ["TypeScript", "Next.js", "PostgreSQL", "Mobile-First Web"],
    capabilities: [
      "Structured inspection schemas & checklists",
      "Offline-resilient field data capture",
      "Timestamped photo & compliance audit trails",
    ],
    architectureKind: "icodis",
    caseStudy: {
      overview:
        "ICODIS is digital inspection infrastructure built to bring structure, traceability, and speed to physical-world compliance and field inspections.",
      contextAndProblem:
        "Physical inspections in local institutions and commercial operations often rely on paper forms, ad-hoc messaging apps, and manual spreadsheet re-entry—leading to lost records, delayed follow-ups, and zero auditability.",
      roleAndResponsibilities: [
        "Product architecture, UX design, and full-stack engineering.",
        "Designed mobile-friendly inspection flows tailored for field conditions.",
      ],
      constraintsAndChallenges: [
        "Field operators working on variable mobile connections.",
        "Need for zero-training clarity so inspectors can complete checks rapidly on site.",
      ],
      productAndDesignDecisions: [
        "Designed step-by-step, high-contrast mobile forms optimized for one-handed field use.",
        "Enforced structured evidence capture (status, notes, timestamps) at the point of inspection.",
      ],
      engineeringAndArchitecture: {
        summary:
          "Schema-driven inspection engine backed by PostgreSQL with role-based access and immutable inspection logs.",
        components: [
          {
            name: "Schema Engine",
            responsibility: "Renders dynamic inspection templates and validation rules.",
          },
          {
            name: "Audit Store",
            responsibility: "Persists timestamped findings, media attachments, and sign-offs.",
          },
        ],
      },
      execution: [
        "Built and validated core inspection workflows and reporting views.",
      ],
      outcomes: {
        shipped: [
          "End-to-end digital inspection capture and review workflow.",
        ],
        inProgress: [],
        placeholders: [
          "[PLACEHOLDER: Add deployment organization or inspection volume metrics if applicable]",
        ],
      },
      lessonsLearned: [
        "In field software, reducing tap count and cognitive load matters more than dashboard charts.",
      ],
    },
  },
  {
    slug: "govsync",
    name: "GovSync",
    tagline: "Meeting accountability infrastructure.",
    summary:
      "Turning institutional meetings into tracked decisions, assigned owners, and verifiable follow-through.",
    stage: "BUILDING",
    category: "Institutional Software",
    year: "2025",
    role: "Founder / Builder",
    featured: false,
    stack: ["TypeScript", "Next.js", "Node.js", "PostgreSQL"],
    capabilities: [
      "Decision & action-item extraction",
      "Departmental ownership & deadline tracking",
      "Institutional memory across recurring sessions",
    ],
    architectureKind: "govsync",
    caseStudy: {
      overview:
        "GovSync addresses a universal institutional bottleneck: critical decisions made in meetings evaporate as soon as the room empties.",
      contextAndProblem:
        "Public-sector and large-organization committees spend hours in recurring meetings, yet minutes are buried in static documents and action items lack clear owners, deadlines, or cross-meeting continuity.",
      roleAndResponsibilities: [
        "Defined the product model around decisions and accountability rather than passive note-taking.",
        "Designed and built the web application and tracking workflows.",
      ],
      constraintsAndChallenges: [
        "Fitting into existing bureaucratic meeting rituals without adding administrative overhead.",
      ],
      productAndDesignDecisions: [
        "Structured every meeting around carried-over items first, new decisions second, and explicit owner sign-off.",
      ],
      engineeringAndArchitecture: {
        summary:
          "Relational tracking of sessions, resolutions, owners, and status transitions over time.",
        components: [
          {
            name: "Resolution Graph",
            responsibility: "Links action items across recurring meetings until closed.",
          },
          {
            name: "Briefing Generator",
            responsibility: "Compiles pre-meeting status digests for leadership.",
          },
        ],
      },
      execution: [
        "Prototyped and iterated on meeting-to-action workflows.",
      ],
      outcomes: {
        shipped: ["Core meeting accountability prototype and workflow model."],
        inProgress: ["Refining automated transcript-to-resolution ingestion."],
      },
      lessonsLearned: [
        "Accountability software only works when the pre-meeting brief is immediately useful to the person running the room.",
      ],
    },
  },
  {
    slug: "agentsight",
    name: "Agentsight",
    tagline: "Lightweight telemetry and observability for agentic clients.",
    summary:
      "An open TypeScript client and inspection layer for tracking agent sessions, tool invocations, and runtime behavior.",
    stage: "ACTIVE",
    category: "Developer Tooling",
    year: "2025 — 2026",
    role: "Creator & Maintainer",
    featured: false,
    github: "https://github.com/itsraeyyy/Agentsight",
    stack: ["TypeScript", "Node.js", "npm Package"],
    capabilities: [
      "Zero-bloat client instrumentation (`@itsraeyy/agentsight-client`)",
      "Structured event capture for tool calls & latency",
      "Built for local & production agent debugging",
    ],
    architectureKind: "agentsight",
    caseStudy: {
      overview:
        "Agentsight started from a practical need while building Smoooth and internal AI tools: seeing what an agent actually did, in what order, and where latency or errors occurred.",
      contextAndProblem:
        "Heavy enterprise observability suites are overkill when you are iterating on a fast TypeScript agent loop and just want crisp, structured visibility.",
      roleAndResponsibilities: [
        "Designed, built, and published `@itsraeyy/agentsight-client` on npm.",
      ],
      constraintsAndChallenges: [
        "Keeping instrumentation overhead negligible so it never slows down agent loops.",
      ],
      productAndDesignDecisions: [
        "Published as a focused, typed npm package with minimal dependencies.",
      ],
      engineeringAndArchitecture: {
        summary: "Async, non-blocking event emitter and TypeScript client SDK.",
        components: [
          {
            name: "@itsraeyy/agentsight-client",
            responsibility: "Typed client SDK for capturing agent traces and metadata.",
          },
        ],
      },
      execution: ["Published package to npm and integrated into portfolio/app tooling."],
      outcomes: {
        shipped: ["Published `@itsraeyy/agentsight-client` (`v1.0.10`)."],
        inProgress: [],
      },
      lessonsLearned: [
        "Small, sharp internal tools often become the most reusable parts of your stack.",
      ],
    },
  },
  {
    slug: "loading",
    name: "Loading",
    tagline: "A playground for loading states and interface feedback.",
    summary:
      "An interactive craft study exploring how micro-feedback, skeletons, and dot-matrix indicators shape perceived speed.",
    stage: "EXPERIMENT",
    category: "Interaction Design",
    year: "2026",
    role: "Design & Engineering",
    featured: false,
    stack: ["React", "CSS Motion", "SVG"],
    capabilities: [
      "Reduced-motion aware state indicators",
      "Perceived-latency micro-interactions",
      "Tactile progress & transition studies",
    ],
    architectureKind: "loading",
    caseStudy: {
      overview:
        "Loading is an ongoing design-engineering experiment examining how interfaces communicate waiting, progress, and completion without feeling noisy or theatrical.",
      contextAndProblem:
        "Most web apps treat loading as an afterthought—a generic spinner that flashes or shifts layout. Thoughtful feedback makes software feel calm and responsive.",
      roleAndResponsibilities: ["Concept, motion choreography, and implementation."],
      constraintsAndChallenges: [
        "Every indicator must remain legible at small sizes and respect `prefers-reduced-motion`.",
      ],
      productAndDesignDecisions: [
        "Used geometric SVG primitives and CSS transitions instead of heavy animation libraries.",
      ],
      engineeringAndArchitecture: {
        summary: "Pure React + CSS component studies.",
        components: [
          {
            name: "State Primitives",
            responsibility: "Composable loading, indeterminate, and completion indicators.",
          },
        ],
      },
      execution: ["Built interactive state studies."],
      outcomes: {
        shipped: ["Interactive experiment series."],
        inProgress: [],
      },
      lessonsLearned: [
        "The best loading state is the one that prevents layout shift and tells you what the system is doing.",
      ],
    },
  },
];

export function getProjectBySlug(slug: string): ProjectItem | undefined {
  return PROJECTS.find((p) => p.slug === slug);
}
