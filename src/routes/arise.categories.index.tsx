import { createFileRoute, Link } from "@tanstack/react-router";

import { PublicShell } from "@/components/arise/public-shell";
import { listCategories } from "@/lib/community.functions";

export const Route = createFileRoute("/arise/categories/")({
  loader: () => listCategories(),
  head: () => ({
    meta: [
      { title: "Sections — ARISE" },
      {
        name: "description",
        content: "Browse ARISE coverage by section: AI, technology, economy, campus innovation and more.",
      },
      { property: "og:title", content: "Sections — ARISE" },
      { property: "og:description", content: "Browse ARISE coverage by section." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CategoriesIndex,
});

type CategoryRow = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  accent: string;
};

function CategoriesIndex() {
  const categories = Route.useLoaderData() as unknown as CategoryRow[];

  return (
    <PublicShell>
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">Coverage</p>
        <h1 className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-5xl">Sections</h1>
        <p className="mt-3 max-w-2xl text-muted-foreground">
          Every ARISE story lives in a section. Follow the beats shaping Africa's builder economy.
        </p>

        {categories.length === 0 ? (
          <p className="mt-10 rounded-lg border border-dashed border-border p-8 text-center text-muted-foreground">
            No sections published yet.
          </p>
        ) : (
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((category) => (
              <Link
                key={category.id}
                to="/arise/categories/$slug"
                params={{ slug: category.slug }}
                className="group rounded-xl border border-border bg-card p-5 transition-colors hover:border-primary"
              >
                <h2 className="font-display text-xl font-semibold group-hover:text-primary">
                  {category.name}
                </h2>
                <p className="mt-2 line-clamp-3 text-sm text-muted-foreground">
                  {category.description ?? "ARISE coverage and analysis."}
                </p>
              </Link>
            ))}
          </div>
        )}
      </div>
    </PublicShell>
  );
}