export interface GitHubUser {
  login: string;
  name: string;
  bio: string | null;
  public_repos: number;
  followers: number;
  html_url: string;
}

export interface GitHubRepo {
  name: string;
  description: string | null;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  html_url: string;
  homepage: string | null;
  updated_at: string;
  fork: boolean;
}

export interface ContributionDay {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

export interface GitHubActivityData {
  user: GitHubUser;
  repos: GitHubRepo[];
  contributions: ContributionDay[];
  totalContributions: number | null;
  source: "live" | "fallback";
}

const GITHUB_USERNAME = "itsraeyyy";

const FALLBACK_USER: GitHubUser = {
  login: GITHUB_USERNAME,
  name: "Raey Tesfaye",
  bio: null,
  public_repos: 14,
  followers: 0,
  html_url: `https://github.com/${GITHUB_USERNAME}`,
};

const FALLBACK_REPOS: GitHubRepo[] = [
  {
    name: "Smoooth",
    description: "Agent-native backend and collaboration infrastructure.",
    language: "TypeScript",
    stargazers_count: 0,
    forks_count: 0,
    html_url: `https://github.com/${GITHUB_USERNAME}/Smoooth`,
    homepage: "https://smoooth.dev",
    updated_at: "2026-01-01T00:00:00Z",
    fork: false,
  },
  {
    name: "Agentsight",
    description: "Lightweight telemetry and client observability for agentic workflows.",
    language: "TypeScript",
    stargazers_count: 0,
    forks_count: 0,
    html_url: `https://github.com/${GITHUB_USERNAME}/Agentsight`,
    homepage: null,
    updated_at: "2026-01-01T00:00:00Z",
    fork: false,
  },
  {
    name: "Raeywork",
    description: "Personal portfolio and digital publication at raey.work.",
    language: "TypeScript",
    stargazers_count: 0,
    forks_count: 0,
    html_url: `https://github.com/${GITHUB_USERNAME}/Raeywork`,
    homepage: "https://raey.work",
    updated_at: "2026-01-01T00:00:00Z",
    fork: false,
  },
  {
    name: "Designchecklist",
    description: "Structured design and product quality verification checklist.",
    language: "JavaScript",
    stargazers_count: 0,
    forks_count: 0,
    html_url: `https://github.com/${GITHUB_USERNAME}/Designchecklist`,
    homepage: null,
    updated_at: "2026-01-01T00:00:00Z",
    fork: false,
  },
  {
    name: "betelhemfiresafety",
    description: "Digital service platform for Betelhem Fire Safety.",
    language: "TypeScript",
    stargazers_count: 0,
    forks_count: 0,
    html_url: `https://github.com/${GITHUB_USERNAME}/betelhemfiresafety`,
    homepage: null,
    updated_at: "2026-01-01T00:00:00Z",
    fork: false,
  },
  {
    name: "city-admin",
    description: "Administrative management portal for municipal operations.",
    language: "TypeScript",
    stargazers_count: 0,
    forks_count: 0,
    html_url: `https://github.com/${GITHUB_USERNAME}/city-admin`,
    homepage: null,
    updated_at: "2026-01-01T00:00:00Z",
    fork: false,
  },
];

async function fetchContributionCalendar(): Promise<{
  days: ContributionDay[];
  total: number | null;
}> {
  try {
    const res = await fetch(
      `https://github.com/users/${GITHUB_USERNAME}/contributions`,
      {
        headers: {
          "User-Agent": "raey.work-portfolio",
          Accept: "text/html",
        },
        next: { revalidate: 3600 },
      }
    );
    if (!res.ok) return { days: [], total: null };
    const html = await res.text();

    const days: ContributionDay[] = [];
    const cellRegex = /data-date="(\d{4}-\d{2}-\d{2})"[^>]*data-level="([0-4])"/g;
    let match: RegExpExecArray | null;
    while ((match = cellRegex.exec(html)) !== null) {
      const date = match[1];
      const level = Number(match[2]) as 0 | 1 | 2 | 3 | 4;
      days.push({ date, count: level, level });
    }

    days.sort((a, b) => (a.date < b.date ? -1 : 1));

    const totalMatch = html.match(/([\d,]+)\s+contributions?\s+in\s+the\s+last\s+year/i);
    const total = totalMatch ? Number(totalMatch[1].replace(/,/g, "")) : null;

    return { days: days.slice(-182), total };
  } catch {
    return { days: [], total: null };
  }
}

export async function getGitHubActivity(): Promise<GitHubActivityData> {
  try {
    const [userRes, reposRes, calendar] = await Promise.all([
      fetch(`https://api.github.com/users/${GITHUB_USERNAME}`, {
        headers: { Accept: "application/vnd.github+json" },
        next: { revalidate: 3600 },
      }),
      fetch(
        `https://api.github.com/users/${GITHUB_USERNAME}/repos?sort=updated&per_page=12`,
        {
          headers: { Accept: "application/vnd.github+json" },
          next: { revalidate: 3600 },
        }
      ),
      fetchContributionCalendar(),
    ]);

    if (!userRes.ok || !reposRes.ok) {
      return {
        user: FALLBACK_USER,
        repos: FALLBACK_REPOS,
        contributions: calendar.days,
        totalContributions: calendar.total,
        source: "fallback",
      };
    }

    const user = (await userRes.json()) as GitHubUser;
    const allRepos = (await reposRes.json()) as GitHubRepo[];
    const repos = allRepos
      .filter((r) => !r.fork && r.name.toLowerCase() !== GITHUB_USERNAME.toLowerCase())
      .slice(0, 6);

    return {
      user,
      repos: repos.length > 0 ? repos : FALLBACK_REPOS,
      contributions: calendar.days,
      totalContributions: calendar.total,
      source: "live",
    };
  } catch {
    return {
      user: FALLBACK_USER,
      repos: FALLBACK_REPOS,
      contributions: [],
      totalContributions: null,
      source: "fallback",
    };
  }
}
