import { createFileRoute, Link } from "@tanstack/react-router";
import { z } from "zod";

import { ArticleCard } from "@/components/arise/article-card";
import { Newsletter } from "@/components/arise/newsletter";
import { PublicShell } from "@/components/arise/public-shell";
import { Button } from "@/components/ui/button";
import { listArticles } from "@/lib/arise.functions";
import type { ArticleCard as ArticleCardType } from "@/lib/arise-types";

const searchSchema = z.object({
  page: z.number().int().min(1).catch(1),
  category: z.string().optional().catch(undefined),
});

export const Route = createFileRoute("/arise/news/")({
  validateSearch: searchSchema,
  loaderDeps: ({ search }) => search,
  loader: ({ deps }) =>
    listArticles({
      data: { page: deps.page, ...(deps.category ? { category: deps.category } : {}) },
    }),
  head: () => ({
    meta: [
      { title: "News — ARISE" },
      {
        name: "description",
        content:
          "Africa's startup, capital and industry newsroom. Daily reporting from the ARISE editorial desk.",
      },
      { property: "og:title", content: "News — ARISE" },
      { property: "og:description", content: "Africa's startup, capital and industry newsroom." },
    ],
  }),
  component: NewsIndex,
});

function NewsIndex() {
  const data = Route.useLoaderData();
  const search = Route.useSearch();
  const articles = data.articles as unknown as ArticleCardType[];
  const featured = data.featured as unknown as ArticleCardType | null;
  const trending = data.trending as unknown as ArticleCardType[];
  const categories = data.categories as unknown as Array<{ id: string; name: string; slug: string }>;
  const totalPages = Math.max(1, Math.ceil(data.total / data.perPage));

  return (
    <PublicShell>
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <header className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">Newsroom</p>
          <h1 className="mt-3 font-display text-4xl font-bold tracking-tight sm:text-5xl">
            The ARISE news portal
          </h1>
          <p className="mt-3 text-muted-foreground">
            Funding rounds, policy shifts, product launches and the founders behind them.
          </p>
        </header>

        <div className="mt-8 flex flex-wrap gap-2">
          <Link
            to="/arise/news"
            search={{ page: 1 }}
            className={`rounded-full border px-4 py-1.5 text-sm font-medium transition-colors ${
              search.category
                ? "border-border hover:bg-accent"
                : "border-primary bg-primary text-primary-foreground"
            }`}
          >
            All
          </Link>
          {categories.map((category) => (
            <Link
              key={category.id}
              to="/arise/news"
              search={{ page: 1, category: category.slug }}
              className={`rounded-full border px-4 py-1.5 text-sm font-medium transition-colors ${
                search.category === category.slug
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border hover:bg-accent"
              }`}
            >
              {category.name}
            </Link>
          ))}
        </div>

        {featured && search.page === 1 && !search.category ? (
          <div className="mt-10">
            <ArticleCard article={featured} variant="wide" />
          </div>
        ) : null}

        <div className="mt-12 grid gap-10 lg:grid-cols-[1fr_320px]">
          <div>
            {articles.length ? (
              <div className="grid gap-6 sm:grid-cols-2">
                {articles.map((article) => (
                  <ArticleCard key={article.id} article={article} />
                ))}
              </div>
            ) : (
              <p className="rounded-xl border border-dashed border-border p-12 text-center text-muted-foreground">
                No stories here yet.
              </p>
            )}

            {totalPages > 1 ? (
              <div className="mt-10 flex items-center justify-center gap-3">
                <Button asChild variant="outline" size="sm" disabled={data.page <= 1}>
                  <Link
                    to="/arise/news"
                    search={{
                      page: Math.max(1, data.page - 1),
                      ...(search.category ? { category: search.category } : {}),
                    }}
                  >
                    Previous
                  </Link>
                </Button>
                <span className="text-sm text-muted-foreground">
                  Page {data.page} of {totalPages}
                </span>
                <Button asChild variant="outline" size="sm">
                  <Link
                    to="/arise/news"
                    search={{
                      page: Math.min(totalPages, data.page + 1),
                      ...(search.category ? { category: search.category } : {}),
                    }}
                  >
                    Next
                  </Link>
                </Button>
              </div>
            ) : null}
          </div>

          <aside>
            <div className="rounded-xl border border-border bg-card p-5">
              <h2 className="font-display text-lg font-semibold">Trending now</h2>
              <div className="mt-2">
                {trending.map((article) => (
                  <ArticleCard key={article.id} article={article} variant="compact" />
                ))}
              </div>
            </div>
          </aside>
        </div>

        <div className="mt-16">
          <Newsletter />
        </div>
      </div>
    </PublicShell>
  );
}