import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { Globe, MapPin, Users } from "lucide-react";

import { ArticleCard } from "@/components/arise/article-card";
import { Portrait } from "@/components/arise/portrait";
import { PublicShell } from "@/components/arise/public-shell";
import { getCompany } from "@/lib/arise.functions";
import type { ArticleCard as ArticleCardType, FounderCard } from "@/lib/arise-types";
import { PLACEHOLDER_COVER } from "@/lib/arise-utils";

export const Route = createFileRoute("/arise/companies/$slug")({
  loader: async ({ params }) => {
    const result = await getCompany({ data: { slug: params.slug } });
    if (!result.company) throw notFound();
    return result;
  },
  head: ({ loaderData }) => {
    if (!loaderData?.company) {
      return { meta: [{ title: "Company not found — ARISE" }, { name: "robots", content: "noindex" }] };
    }
    const c = loaderData.company as { name: string; tagline?: string | null };
    const description = c.tagline ?? `${c.name} on ARISE.`;
    return {
      meta: [
        { title: `${c.name} — ARISE Company Profile` },
        { name: "description", content: description },
        { property: "og:title", content: `${c.name} — ARISE` },
        { property: "og:description", content: description },
      ],
    };
  },
  notFoundComponent: () => (
    <PublicShell>
      <div className="mx-auto max-w-2xl px-4 py-24 text-center">
        <h1 className="font-display text-3xl font-bold">Company not found</h1>
        <Link to="/arise/companies" className="mt-6 inline-block font-semibold text-primary hover:underline">
          Back to companies
        </Link>
      </div>
    </PublicShell>
  ),
  errorComponent: () => (
    <PublicShell>
      <div className="mx-auto max-w-2xl px-4 py-24 text-center">
        <h1 className="font-display text-3xl font-bold">This profile didn't load</h1>
      </div>
    </PublicShell>
  ),
  component: CompanyProfile,
});

function CompanyProfile() {
  const { company, founders, articles } = Route.useLoaderData();
  const posts = articles as unknown as ArticleCardType[];
  const team = founders as unknown as FounderCard[];
  if (!company) return null;
  const org = company as unknown as {
    name: string;
    tagline?: string | null;
    description?: string | null;
    cover_url?: string | null;
    industry?: string | null;
    headquarters?: string | null;
    founded_year?: number | null;
    employee_range?: string | null;
    website_url?: string | null;
    funding_stage?: string | null;
    total_funding?: string | null;
  };

  return (
    <PublicShell>
      <div className="relative h-56 w-full overflow-hidden sm:h-72">
        <img src={org.cover_url ?? PLACEHOLDER_COVER} alt="" className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-black/20" />
        <div className="absolute inset-x-0 bottom-0 mx-auto max-w-7xl px-4 pb-6 sm:px-6 lg:px-8">
          <h1 className="font-display text-4xl font-bold text-white sm:text-5xl">{org.name}</h1>
          <p className="mt-2 max-w-2xl text-white/80">{org.tagline}</p>
        </div>
      </div>

      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[1fr_320px] lg:px-8">
        <div>
          <div className="prose-arise">
            {(org.description ?? org.tagline ?? "")
              .split(/\n{2,}/)
              .filter(Boolean)
              .map((block, index) => (
                <p key={index}>{block}</p>
              ))}
          </div>

          {team.length ? (
            <div className="mt-12">
              <h2 className="mb-6 font-display text-2xl font-semibold">Leadership</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                {team.map((person) => (
                  <Link
                    key={person.id}
                    to="/arise/founders/$slug"
                    params={{ slug: person.slug }}
                    className="flex items-center gap-4 rounded-xl border border-border bg-card p-4 transition-colors hover:border-primary"
                  >
                    <div className="size-14 overflow-hidden rounded-full">
                      <Portrait name={person.name} src={person.photo_url} />
                    </div>
                    <div>
                      <p className="font-semibold">{person.name}</p>
                      <p className="text-sm text-muted-foreground">{person.position}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          ) : null}

          {posts.length ? (
            <div className="mt-12">
              <h2 className="mb-6 font-display text-2xl font-semibold">Coverage</h2>
              <div className="grid gap-6 sm:grid-cols-2">
                {posts.map((article) => (
                  <ArticleCard key={article.id} article={article} />
                ))}
              </div>
            </div>
          ) : null}
        </div>

        <aside>
          <div className="rounded-xl border border-border bg-card p-5">
            <h2 className="font-display text-lg font-semibold">Company facts</h2>
            <dl className="mt-4 space-y-3 text-sm">
              <Fact label="Industry" value={org.industry} />
              <Fact label="Headquarters" value={org.headquarters} icon={<MapPin className="size-3.5" />} />
              <Fact label="Founded" value={org.founded_year ? String(org.founded_year) : null} />
              <Fact label="Team" value={org.employee_range} icon={<Users className="size-3.5" />} />
              <Fact label="Stage" value={org.funding_stage} />
              <Fact label="Total funding" value={org.total_funding} />
            </dl>
            {org.website_url ? (
              <a
                href={org.website_url}
                target="_blank"
                rel="noreferrer"
                className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
              >
                <Globe className="size-4" /> Visit website
              </a>
            ) : null}
          </div>
        </aside>
      </div>
    </PublicShell>
  );
}

function Fact({
  label,
  value,
  icon,
}: {
  label: string;
  value?: string | null | undefined;
  icon?: React.ReactNode | undefined;
}) {
  if (!value) return null;
  return (
    <div className="flex items-start justify-between gap-3">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="inline-flex items-center gap-1.5 text-right font-medium">
        {icon}
        {value}
      </dd>
    </div>
  );
}