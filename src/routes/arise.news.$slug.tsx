import { createFileRoute, Link, notFound } from "@tanstack/react-router";

import { ArticleCard } from "@/components/arise/article-card";
import { Newsletter } from "@/components/arise/newsletter";
import { PublicShell } from "@/components/arise/public-shell";
import { getArticle } from "@/lib/arise.functions";
import { firstCategory, type ArticleCard as ArticleCardType } from "@/lib/arise-types";
import { formatDate, PLACEHOLDER_COVER, readTime } from "@/lib/arise-utils";

export const Route = createFileRoute("/arise/news/$slug")({
  loader: async ({ params }) => {
    const result = await getArticle({ data: { slug: params.slug } });
    if (!result.article) throw notFound();
    return result;
  },
  head: ({ loaderData }) => {
    if (!loaderData?.article) {
      return { meta: [{ title: "Story not found — ARISE" }, { name: "robots", content: "noindex" }] };
    }
    const { article } = loaderData;
    const description = article.excerpt ?? article.subtitle ?? "A story from ARISE.";
    return {
      meta: [
        { title: `${article.title} — ARISE` },
        { name: "description", content: description },
        { property: "og:title", content: article.title },
        { property: "og:description", content: description },
        { property: "og:type", content: "article" },
      ],
    };
  },
  notFoundComponent: () => (
    <PublicShell>
      <div className="mx-auto max-w-2xl px-4 py-24 text-center">
        <h1 className="font-display text-3xl font-bold">Story not found</h1>
        <p className="mt-3 text-muted-foreground">This article may have been moved or unpublished.</p>
        <Link to="/arise/news" className="mt-6 inline-block font-semibold text-primary hover:underline">
          Back to the newsroom
        </Link>
      </div>
    </PublicShell>
  ),
  errorComponent: () => (
    <PublicShell>
      <div className="mx-auto max-w-2xl px-4 py-24 text-center">
        <h1 className="font-display text-3xl font-bold">This story didn't load</h1>
        <Link to="/arise/news" className="mt-6 inline-block font-semibold text-primary hover:underline">
          Back to the newsroom
        </Link>
      </div>
    </PublicShell>
  ),
  component: ArticlePage,
});

function ArticlePage() {
  const { article, related } = Route.useLoaderData();
  const relatedArticles = related as unknown as ArticleCardType[];
  if (!article) return null;
  const category = firstCategory((article.category ?? null) as never);

  return (
    <PublicShell>
      <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        {category ? (
          <Link
            to="/arise/news"
            search={{ page: 1, category: category.slug }}
            className="text-xs font-semibold uppercase tracking-[0.18em] text-gold hover:underline"
          >
            {category.name}
          </Link>
        ) : null}
        <h1 className="mt-3 font-display text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
          {article.title}
        </h1>
        {article.subtitle ? (
          <p className="mt-4 text-lg text-muted-foreground">{article.subtitle}</p>
        ) : null}
        <div className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-1 border-y border-border py-4 text-sm text-muted-foreground">
          <span className="font-semibold text-foreground">{article.author_name}</span>
          {article.author_role ? <span>{article.author_role}</span> : null}
          <span>·</span>
          <span>{formatDate(article.published_at)}</span>
          <span>·</span>
          <span>{readTime(article.read_minutes)}</span>
        </div>

        <img
          src={article.cover_url ?? PLACEHOLDER_COVER}
          alt=""
          width={1600}
          height={900}
          className="mt-8 aspect-[16/9] w-full rounded-xl object-cover"
        />

        <div className="prose-arise mt-10">
          {(article.content ?? "")
            .split(/\n{2,}/)
            .filter(Boolean)
            .map((block: string, index: number) =>
              block.startsWith("## ") ? (
                <h2 key={index}>{block.replace(/^##\s+/, "")}</h2>
              ) : (
                <p key={index}>{block}</p>
              ),
            )}
        </div>

        {article.tags?.length ? (
          <div className="mt-10 flex flex-wrap gap-2">
            {article.tags.map((tag: string) => (
              <span key={tag} className="rounded-full bg-secondary px-3 py-1 text-xs font-medium">
                #{tag}
              </span>
            ))}
          </div>
        ) : null}
      </article>

      <div className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <h2 className="mb-6 font-display text-2xl font-semibold">More from ARISE</h2>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {relatedArticles.map((item) => (
            <ArticleCard key={item.id} article={item} />
          ))}
        </div>
        <div className="mt-16">
          <Newsletter />
        </div>
      </div>
    </PublicShell>
  );
}