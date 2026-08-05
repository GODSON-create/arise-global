import { createFileRoute } from "@tanstack/react-router";

import { FounderCard } from "@/components/arise/founder-card";
import { PublicShell } from "@/components/arise/public-shell";
import { listFounders } from "@/lib/arise.functions";
import type { FounderCard as FounderCardType } from "@/lib/arise-types";

export const Route = createFileRoute("/arise/founders/")({
  loader: () => listFounders(),
  head: () => ({
    meta: [
      { title: "Founders — ARISE" },
      {
        name: "description",
        content: "Profiles of the founders and operators building Africa's most important companies.",
      },
      { property: "og:title", content: "Founders — ARISE" },
      { property: "og:description", content: "Profiles of Africa's most important founders." },
    ],
  }),
  component: FoundersIndex,
});

function FoundersIndex() {
  const founders = Route.useLoaderData() as unknown as FounderCardType[];

  return (
    <PublicShell>
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <header className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">The people</p>
          <h1 className="mt-3 font-display text-4xl font-bold tracking-tight sm:text-5xl">Founders</h1>
          <p className="mt-3 text-muted-foreground">
            The builders, operators and industrialists behind Africa's growth story.
          </p>
        </header>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {founders.map((founder) => (
            <FounderCard key={founder.id} founder={founder} />
          ))}
        </div>
      </div>
    </PublicShell>
  );
}