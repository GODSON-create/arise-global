import { createFileRoute, Link } from "@tanstack/react-router";
import { z } from "zod";

import { ArticleCard } from "@/components/arise/article-card";
import { CompanyCard } from "@/components/arise/company-card";
import { FounderCard } from "@/components/arise/founder-card";
import { PublicShell } from "@/components/arise/public-shell";
import { globalSearch } from "@/lib/arise.functions";
import type {
  ArticleCard as ArticleCardType,
  CompanyCard as CompanyCardType,
  FounderCard as FounderCardType,
} from "@/lib/arise-types";

export const Route = createFileRoute("/arise/search")({
  validateSearch: z.object({ q: z.string().catch("") }),
  loaderDeps: ({ search }) => ({ q: search.q }),
  loader: ({ deps }) => globalSearch({ data: { q: deps.q } }),
  head: () => ({
    meta: [
      { title: "Search — ARISE" },
      { name: "description", content: "Search ARISE stories, founders and companies." },
      { property: "og:title", content: "Search — ARISE" },
      { property: "og:description", content: "Search ARISE stories, founders and companies." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: SearchPage,
});

function SearchPage() {
  const data = Route.useLoaderData();
  const { q } = Route.useSearch();
  const articles = data.articles as unknown as ArticleCardType[];
  const founders = data.founders as unknown as FounderCardType[];
  const companies = data.companies as unknown as CompanyCardType[];
  const empty = !articles.length && !founders.length && !companies.length;

  return (
    <PublicShell>
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <h1 className="font-display text-3xl font-bold sm:text-4xl">
          {q ? `Results for "${q}"` : "Search ARISE"}
        </h1>

        {empty ? (
          <p className="mt-8 rounded-xl border border-dashed border-border p-12 text-center text-muted-foreground">
            {q ? "Nothing matched that search." : "Use the search box in the header to get started."}
          </p>
        ) : null}

        {articles.length ? (
          <section className="mt-10">
            <h2 className="mb-5 font-display text-2xl font-semibold">Stories</h2>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {articles.map((article) => (
                <ArticleCard key={article.id} article={article} />
              ))}
            </div>
          </section>
        ) : null}

        {founders.length ? (
          <section className="mt-12">
            <h2 className="mb-5 font-display text-2xl font-semibold">Founders</h2>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {founders.map((founder) => (
                <FounderCard key={founder.id} founder={founder} />
              ))}
            </div>
          </section>
        ) : null}

        {companies.length ? (
          <section className="mt-12">
            <h2 className="mb-5 font-display text-2xl font-semibold">Companies</h2>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {companies.map((company) => (
                <CompanyCard key={company.id} company={company} />
              ))}
            </div>
          </section>
        ) : null}

        <Link to="/arise" className="mt-14 inline-block font-semibold text-primary hover:underline">
          Back to ARISE home
        </Link>
      </div>
    </PublicShell>
  );
}