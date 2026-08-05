import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Trophy } from "lucide-react";

import { PublicShell } from "@/components/arise/public-shell";
import { listRankings } from "@/lib/arise.functions";

export const Route = createFileRoute("/arise/rankings/")({
  loader: () => listRankings(),
  head: () => ({
    meta: [
      { title: "Rankings — ARISE" },
      {
        name: "description",
        content: "ARISE rankings of Africa's most influential founders, companies and rising stars.",
      },
      { property: "og:title", content: "Rankings — ARISE" },
      { property: "og:description", content: "Africa's most influential builders, ranked." },
    ],
  }),
  component: RankingsIndex,
});

function RankingsIndex() {
  const rankings = Route.useLoaderData() as unknown as Array<{
    id: string;
    title: string;
    slug: string;
    description: string | null;
    period_label: string | null;
  }>;

  return (
    <PublicShell>
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <header className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">Benchmarks</p>
          <h1 className="mt-3 font-display text-4xl font-bold tracking-tight sm:text-5xl">Rankings</h1>
          <p className="mt-3 text-muted-foreground">
            Recurring lists measuring influence, momentum and impact across the continent.
          </p>
        </header>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {rankings.map((ranking) => (
            <Link
              key={ranking.id}
              to="/arise/rankings/$slug"
              params={{ slug: ranking.slug }}
              className="group flex flex-col rounded-xl border border-border bg-card p-6 transition-all hover:-translate-y-1 hover:shadow-xl"
            >
              <Trophy className="size-6 text-gold" />
              <p className="mt-4 text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                {ranking.period_label}
              </p>
              <h2 className="mt-1 font-display text-xl font-semibold group-hover:text-primary">
                {ranking.title}
              </h2>
              <p className="mt-2 line-clamp-3 text-sm text-muted-foreground">{ranking.description}</p>
              <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-primary">
                See the list
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
              </span>
            </Link>
          ))}
        </div>
      </div>
    </PublicShell>
  );
}