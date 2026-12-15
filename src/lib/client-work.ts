export interface ClientEngagement {
  slug: string;
  title: string;
  client: string;
  industry: string;
  engagementType: "Public Digital Platform" | "Corporate Engineering Website" | "Internal Enterprise Web Application";
  year: string;
  url: string;
  urlLabel: string;
  confidentiality: "Public Live Site" | "Public Portal + Authenticated Internal App";
  presentationStyle: "overlapping" | "editorial-split" | "application";
  summary: string;
  clientNeed: string;
  problemSolved: string;
  designWork: string[];
  engineeringWork: string[];
  deliverables: string[];
  stack: string[];
  outcomes: string[];
  screenshots: {
    desktop: string;
    section?: string;
    full: string;
    mobile: string;
  };
  architectureNotes?: {
    differenceFromMarketingSite: string;
    workflows: { name: string; detail: string }[];
    authNote: string;
  };
}

export const CLIENT_ENGAGEMENTS: ClientEngagement[] = [
  {
    slug: "begositota",
    title: "Bego Sitota — Digital Presence & Impact Storytelling",
    client: "Bego Sitota",
    industry: "Non-Profit & Community Development",
    engagementType: "Public Digital Platform",
    year: "2025",
    url: "https://begositota.com/",
    urlLabel: "begositota.com",
    confidentiality: "Public Live Site",
    presentationStyle: "overlapping",
    summary:
      "Public-facing web platform for an Ethiopian charitable organization uplifting underserved communities through education, healthcare art therapy, and relief initiatives.",
    clientNeed:
      "Bego Sitota needed an approachable, credible digital home to communicate their mission, showcase active community programs across Ethiopia, and give donors and partners a clear path to engage.",
    problemSolved:
      "Structured multi-program storytelling—spanning school support, digital libraries, university partnerships, cardiac art therapy, and emergency relief—into a fast, navigable web experience.",
    designWork: [
      "Visual hierarchy and warm, human-centered editorial layout suited for a community-first NGO.",
      "Clear navigation across Home, About Us, Projects, Art Gallery, Donate, and Contact Us.",
      "Responsive mobile-first layout tuned for donors and community members on mobile devices.",
    ],
    engineeringWork: [
      "Built and deployed the responsive web application at begositota.com.",
      "Structured project and story sections for straightforward content updates.",
      "Optimized image delivery and page structure for reliable loading on variable connections.",
    ],
    deliverables: [
      "Live production website at begositota.com",
      "Multi-page navigation (Projects, Art Gallery, Donate, Contact)",
      "Responsive desktop (1440px) and mobile (390px) experience",
    ],
    stack: ["Web Platform", "Responsive UI", "Performance Optimization"],
    outcomes: [
      "Shipped public website at begositota.com.",
      "[PLACEHOLDER: Add verified donor engagement or program reach metrics if approved by Bego Sitota]",
    ],
    screenshots: {
      desktop: "/screenshots/begositota-desktop.webp",
      section: "/screenshots/begositota-section.webp",
      full: "/screenshots/begositota-full.webp",
      mobile: "/screenshots/begositota-mobile.webp",
    },
  },
  {
    slug: "modify-plc",
    title: "Modify PLC — Electromechanical & Solar Solutions Platform",
    client: "Modify Electromechanical Systems & Solutions PLC",
    industry: "Renewable Energy & Electrical Engineering",
    engagementType: "Corporate Engineering Website",
    year: "2025",
    url: "https://modifyplc.com/",
    urlLabel: "modifyplc.com",
    confidentiality: "Public Live Site",
    presentationStyle: "editorial-split",
    summary:
      "Corporate business website for an Addis Ababa electromechanical and solar engineering firm delivering on-grid and off-grid energy solutions since 2011.",
    clientNeed:
      "Modify PLC needed a professional business website that reflects over a decade of electrical engineering and renewable energy work across high-rise buildings, institutions, and off-grid communities.",
    problemSolved:
      "Organized technical services, solar product offerings, and completed project credentials into a clear commercial showcase for institutional and enterprise buyers.",
    designWork: [
      "Bold industrial visual language pairing diagonal structural geometry with real field installation photography.",
      "Clear separation of Service, Projects, Products, About Us, and Contact flows.",
    ],
    engineeringWork: [
      "Implemented and shipped the production business website at modifyplc.com.",
      "Structured service, product catalog, and project pages for commercial discoverability.",
      "Ensured cross-device responsiveness from 1440px desktop displays to 390px mobile screens.",
    ],
    deliverables: [
      "Production corporate website at modifyplc.com",
      "Service, Products, Projects, and Contact pages",
      "Mobile-responsive engineering showcase",
    ],
    stack: ["Web Engineering", "Responsive Layout", "Catalog Structure"],
    outcomes: [
      "Shipped production corporate platform at modifyplc.com.",
      "[PLACEHOLDER: Add verified tender or inbound B2B inquiry outcomes if approved by Modify PLC]",
    ],
    screenshots: {
      desktop: "/screenshots/modifyplc-desktop.webp",
      section: "/screenshots/modifyplc-section.webp",
      full: "/screenshots/modifyplc-full.webp",
      mobile: "/screenshots/modifyplc-mobile.webp",
    },
  },
  {
    slug: "icodis",
    title: "ICODiS — Integrated Commission Operations Digital System",
    client: "Prosperity Party — Inspection & Ethics Commission",
    industry: "Organizational & Institutional Operations",
    engagementType: "Internal Enterprise Web Application",
    year: "2024 — 2025",
    url: "https://icods.prosperity.org.et/",
    urlLabel: "icods.prosperity.org.et",
    confidentiality: "Public Portal + Authenticated Internal App",
    presentationStyle: "application",
    summary:
      "An internal work-management and commission operations web application—paired with a public Amharic portal—supporting inspection, ethics workflows, petitions, and organizational reporting across 14 regional/city structures.",
    clientNeed:
      "The Inspection and Ethics Commission required an integrated digital system to coordinate inspection operations, track institutional metrics, handle petitions and tips, and replace fragmented manual reporting across regional offices.",
    problemSolved:
      "Built ICODiS as a structured, role-aware software system that bridges public-facing submission entry points (petitions and tips) with internal operational work management.",
    designWork: [
      "Designed an Amharic-first (Geʾez script) interface tailored for institutional clarity and high-trust public transparency.",
      "Structured dense commission statistics, navigation across 8 core operational sections, and clear entry points for petitions (አቤቱታ) and tips (ጥቆማ).",
      "[PLACEHOLDER: Specify exact internal dashboard/form UI design contributions]",
    ],
    engineeringWork: [
      "Built web application architecture supporting both the public portal and authenticated internal workflows.",
      "Implemented data-driven reporting views surfacing live organizational counts (members, union committees, regional/city administrations).",
      "Enforced strict authentication boundaries separating public informational/submission routes from internal work-management operations.",
      "[PLACEHOLDER: Add specific backend stack, database schema, or role-permission engineering details]",
    ],
    deliverables: [
      "Public Amharic portal & operational statistics surface at icods.prosperity.org.et",
      "Internal work-management web application (authenticated)",
      "Petition & tip intake and regional coordination workflows",
    ],
    stack: ["Full-Stack Web Application", "Role-Based Auth", "Amharic / Geʾez UI", "Operational Workflows"],
    outcomes: [
      "Deployed live system at icods.prosperity.org.et surfacing organizational scope across 14 regions/city administrations.",
      "[PLACEHOLDER: Add verified internal adoption or workflow turnaround metrics once cleared for disclosure]",
    ],
    screenshots: {
      desktop: "/screenshots/icodis-desktop.webp",
      section: "/screenshots/icodis-section.webp",
      full: "/screenshots/icodis-full.webp",
      mobile: "/screenshots/icodis-mobile.webp",
    },
    architectureNotes: {
      differenceFromMarketingSite:
        "Unlike a public marketing website whose job is persuasion and brand storytelling, ICODiS is operational software: it models institutional hierarchy, tracks multi-region inspection workflows, enforces role-based access control, and handles sensitive petitions and internal work items.",
      workflows: [
        {
          name: "Public Portal & Transparency Metrics",
          detail: "Surfaces commission structure, mission, news, and verified aggregate figures across 14 regions/city administrations.",
        },
        {
          name: "Petition & Tip Intake (አቤቱታ / ጥቆማ)",
          detail: "Structured submission entry points routing citizen and member reports into the commission's internal review queue.",
        },
        {
          name: "Internal Work Management (Authenticated)",
          detail: "Role-gated dashboards, case tracking, and regional inspection coordination for commission staff.",
        },
      ],
      authNote:
        "Only the public-facing portal at icods.prosperity.org.et is shown here. Internal authenticated dashboards, tables, and case-management views are excluded to protect confidential institutional data. [PLACEHOLDER: Add redacted or demo-environment screenshots if authorized.]",
    },
  },
];

export function getClientEngagementBySlug(slug: string): ClientEngagement | undefined {
  return CLIENT_ENGAGEMENTS.find((item) => item.slug === slug);
}
