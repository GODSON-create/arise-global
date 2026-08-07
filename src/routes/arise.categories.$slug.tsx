import { createFileRoute, Link, notFound } from "@tanstack/react-router";

import { ArticleCard } from "@/components/arise/article-card";
import { PublicShell } from "@/components/arise/public-shell";
import { getCategory } from "@/lib/community.functions";
import type { ArticleCard as ArticleCardType } from "@/lib/arise-types";

export const Route = createFileRoute("/arise/categories/$slug")({
  loader: async ({ params }) => {
    const result = await getCategory({ data: { slug: params.slug } });
    if (!result.category) throw notFound();
    return result;
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return { meta: [{ title: "Section not found — ARISE" }, { name: "robots", content: "noindex" }] };
    }
    const title = `${loaderData.category?.name} — ARISE`;
    const description =
      loaderData.category?.description ?? `ARISE coverage in ${loaderData.category?.name}.`;
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  notFoundComponent: SectionNotFound,
  component: CategoryPage,
});

function SectionNotFound() {
  return (
    <PublicShell>
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <h1 className="font-display text-3xl font-bold">Section not found</h1>
        <p className="mt-3 text-muted-foreground">That section isn't available.</p>
        <Link to="/arise/categories" className="mt-6 inline-block text-primary underline">
          Browse all sections
        </Link>
      </div>
    </PublicShell>
  );
}

function CategoryPage() {
  const { category, articles } = Route.useLoaderData() as unknown as {
    category: { name: string; description: string | null };
    articles: ArticleCardType[];
  };

  return (
    <PublicShell>
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">Section</p>
        <h1 className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-5xl">
          {category.name}
        </h1>
        {category.description ? (
          <p className="mt-3 max-w-2xl text-muted-foreground">{category.description}</p>
        ) : null}

        {articles.length === 0 ? (
          <p className="mt-10 rounded-lg border border-dashed border-border p-8 text-center text-muted-foreground">
            No stories published in this section yet.
          </p>
        ) : (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {articles.map((article) => (
              <ArticleCard key={article.id} article={article} />
            ))}
          </div>
        )}
      </div>
    </PublicShell>
  );
}