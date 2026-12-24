import "server-only";

import type { StoredPost } from "@/lib/server/cms-types";

/**
 * First-run seed for the Cloudflare-backed CMS. This mirrors the original
 * local seed (the single draft from src/content/writing) without needing
 * filesystem access in the Worker. Keep it as a draft until the owner
 * publishes it in the Studio.
 */
export const SEED_POSTS: StoredPost[] = [
  {
    id: "04f5732a-5187-45d3-bfbc-fc3224c41f22",
    slug: "building-in-the-age-of-abundant-intelligence",
    title: "Building in the age of abundant intelligence",
    description:
      "Notes on product judgment, taste, and why engineering fundamentals matter more—not less—when code generation becomes cheap.",
    content:
      "## Why this exists\n\nThis is a draft template inside `src/content/writing/`. Set `draft: false` in the frontmatter when you are ready to publish your first article, or add new `.md` files in this directory.\n\n## What changes when code becomes abundant\n\nWhen generating implementation becomes fast, the bottleneck shifts to:\n\n- Choosing the right problem to solve.\n- Designing interfaces people trust and enjoy using.\n- Holding a coherent architecture together over time.\n\n```ts\n// Example code block with syntax styling\nexport function focusOnWhatMatters(problem: string) {\n  return { problem, shipped: true };\n}\n```",
    category: "Product & Engineering",
    tags: ["AI", "Product Design", "Software"],
    date: "2026-12-01",
    coverImage: "",
    visibility: "draft",
    passwordHash: null,
    passwordSalt: null,
    createdAt: "2026-12-01T00:00:00.000Z",
    updatedAt: "2026-12-01T00:00:00.000Z",
  },
];
