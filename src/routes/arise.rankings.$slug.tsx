import { createFileRoute, Link, notFound } from "@tanstack/react-router";

import { Portrait } from "@/components/arise/portrait";
import { PublicShell } from "@/components/arise/public-shell";
import { getRanking } from "@/lib/arise.functions";

type Entry = {
  id: string;
  position: number;
  headline: string | null;
  blurb: string | null;
  image_url: string | null;
  founder: { name: string; slug: string; photo_url: string | null; position: string | null; company_name: string | null; short_bio: string | null } | null;
  company: { name: string; slug: string; logo_url: string | null; tagline: string | null } | null;
};

export const Route = createFileRoute("/arise/rankings/$slug")({
  loader: async ({ params }) => {
    const result = await getRanking({ data: { slug: params.slug } });
    if (!result.ranking) throw notFound();
    return result;
  },
  head: ({ loaderData }) => {
    if (!loaderData?.ranking) {
      return { meta: [{ title: "Ranking not found — ARISE" }, { name: "robots", content: "noindex" }] };
    }
    const r = loaderData.ranking as { title: string; description?: string | null };
    const description = r.description ?? `${r.title} — an ARISE ranking.`;
    return {
      meta: [
        { title: `${r.title} — ARISE` },
        { name: "description", content: description },
        { property: "og:title", content: `${r.title} — ARISE` },
        { property: "og:description", content: description },
      ],
    };
  },
  notFoundComponent: () => (
    <PublicShell>
      <div className="mx-auto max-w-2xl px-4 py-24 text-center">
        <h1 className="font-display text-3xl font-bold">Ranking not found</h1>
        <Link to="/arise/rankings" className="mt-6 inline-block font-semibold text-primary hover:underline">
          Back to rankings
        </Link>
      </div>
    </PublicShell>
  ),
  errorComponent: () => (
    <PublicShell>
      <div className="mx-auto max-w-2xl px-4 py-24 text-center">
        <h1 className="font-display text-3xl font-bold">This list didn't load</h1>
      </div>
    </PublicShell>
  ),
  component: RankingPage,
});

function RankingPage() {
  const { ranking, entries } = Route.useLoaderData();
  if (!ranking) return null;
  const list = entries as unknown as Entry[];
  const meta = ranking as unknown as { title: string; description: string | null; period_label: string | null };

  return (
    <PublicShell>
      <section className="hero-gradient">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">
            {meta.period_label ?? "ARISE ranking"}
          </p>
          <h1 className="mt-3 max-w-3xl font-display text-4xl font-bold text-white sm:text-5xl">
            {meta.title}
          </h1>
          <p className="mt-3 max-w-2xl text-white/70">{meta.description}</p>
        </div>
      </section>

      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <ol className="space-y-4">
          {list.map((entry) => {
            const name = entry.founder?.name ?? entry.company?.name ?? entry.headline ?? "Unnamed";
            const subtitle =
              entry.headline ??
              entry.founder?.position ??
              entry.company?.tagline ??
              entry.founder?.company_name ??
              "";
            const body = entry.blurb ?? entry.founder?.short_bio ?? entry.company?.tagline ?? "";

            const inner = (
              <div className="flex gap-5 rounded-xl border border-border bg-card p-5 transition-all hover:-translate-y-0.5 hover:shadow-lg">
                <div className="w-12 shrink-0 font-display text-3xl font-bold text-gold">
                  {String(entry.position).padStart(2, "0")}
                </div>
                <div className="size-16 shrink-0 overflow-hidden rounded-full">
                  <Portrait name={name} src={entry.image_url ?? entry.founder?.photo_url ?? entry.company?.logo_url} />
                </div>
                <div className="min-w-0">
                  <h2 className="font-display text-xl font-semibold">{name}</h2>
                  {subtitle ? <p className="text-sm font-medium text-primary">{subtitle}</p> : null}
                  {body ? <p className="mt-2 text-sm text-muted-foreground">{body}</p> : null}
                </div>
              </div>
            );

            if (entry.founder) {
              return (
                <li key={entry.id}>
                  <Link to="/arise/founders/$slug" params={{ slug: entry.founder.slug }} className="block">
                    {inner}
                  </Link>
                </li>
              );
            }
            if (entry.company) {
              return (
                <li key={entry.id}>
                  <Link to="/arise/companies/$slug" params={{ slug: entry.company.slug }} className="block">
                    {inner}
                  </Link>
                </li>
              );
            }
            return <li key={entry.id}>{inner}</li>;
          })}
        </ol>
      </div>
    </PublicShell>
  );
}