import { NextResponse } from "next/server";
import { getAllArticles } from "@/lib/writing";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Public writing API. Only published, public posts are listed; drafts and
 * private posts never appear in this response.
 */
export async function GET() {
  const articles = await getAllArticles();
  return NextResponse.json(
    {
      articles: articles.map((article) => ({
        slug: article.slug,
        title: article.title,
        description: article.description,
        date: article.date,
        category: article.category,
        tags: article.tags,
        coverImage: article.coverImage,
        readingTimeMinutes: article.readingTimeMinutes,
      })),
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
