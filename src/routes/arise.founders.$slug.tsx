import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { Globe, Linkedin, MapPin, Twitter } from "lucide-react";

import { ArticleCard } from "@/components/arise/article-card";
import { Portrait } from "@/components/arise/portrait";
import { PublicShell } from "@/components/arise/public-shell";
import { getFounder } from "@/lib/arise.functions";
import type { ArticleCard as ArticleCardType } from "@/lib/arise-types";

export const Route = createFileRoute("/arise/founders/$slug")({
  loader: async ({ params }) => {
    const result = await getFounder({ data: { slug: params.slug } });
    if (!result.founder) throw notFound();
    return result;
  },
  head: ({ loaderData }) => {
    if (!loaderData?.founder) {
      return { meta: [{ title: "Founder not found — ARISE" }, { name: "robots", content: "noindex" }] };
    }
    const f = loaderData.founder as { name: string; short_bio?: string | null; position?: string | null };
    const description = f.short_bio ?? `${f.name} on ARISE.`;
    return {
      meta: [
        { title: `${f.name} — ARISE Founder Profile` },
        { name: "description", content: description },
        { property: "og:title", content: `${f.name} — ARISE` },
        { property: "og:description", content: description },
        { property: "og:type", content: "profile" },
      ],
    };
  },
  notFoundComponent: () => (
    <PublicShell>
      <div className="mx-auto max-w-2xl px-4 py-24 text-center">
        <h1 className="font-display text-3xl font-bold">Founder not found</h1>
        <Link to="/arise/founders" className="mt-6 inline-block font-semibold text-primary hover:underline">
          Back to founders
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
  component: FounderProfile,
});

function FounderProfile() {
  const { founder, articles } = Route.useLoaderData();
  const posts = articles as unknown as ArticleCardType[];
  if (!founder) return null;
  const person = founder as unknown as {
    name: string;
    photo_url?: string | null;
    position?: string | null;
    company_name?: string | null;
    country?: string | null;
    short_bio?: string | null;
    biography?: string | null;
    website?: string | null;
    socials?: { twitter?: string; linkedin?: string } | null;
    achievements?: string[] | null;
    company?: { name: string; slug: string; industry?: string | null } | null;
  };
  const socials = person.socials ?? {};

  return (
    <PublicShell>
      <section className="hero-gradient">
        <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-14 sm:px-6 md:flex-row md:items-end lg:px-8">
          <div className="h-40 w-40 shrink-0 overflow-hidden rounded-2xl ring-4 ring-white/20">
            <Portrait name={person.name} src={person.photo_url} />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">
              Founder profile
            </p>
            <h1 className="mt-2 font-display text-4xl font-bold text-white sm:text-5xl">
              {person.name}
            </h1>
            <p className="mt-2 text-white/80">
              {person.position}
              {person.company_name ? ` · ${person.company_name}` : ""}
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-4 text-sm text-white/70">
              {person.country ? (
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="size-4" />
                  {person.country}
                </span>
              ) : null}
              {person.website ? (
                <a href={person.website} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 hover:text-white">
                  <Globe className="size-4" /> Website
                </a>
              ) : null}
              {socials.twitter ? (
                <a href={socials.twitter} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 hover:text-white">
                  <Twitter className="size-4" /> X
                </a>
              ) : null}
              {socials.linkedin ? (
                <a href={socials.linkedin} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 hover:text-white">
                  <Linkedin className="size-4" /> LinkedIn
                </a>
              ) : null}
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[1fr_320px] lg:px-8">
        <div>
          <div className="prose-arise">
            {(person.biography ?? person.short_bio ?? "")
              .split(/\n{2,}/)
              .filter(Boolean)
              .map((block, index) => (
                <p key={index}>{block}</p>
              ))}
          </div>

          {posts.length ? (
            <div className="mt-12">
              <h2 className="mb-6 font-display text-2xl font-semibold">Stories</h2>
              <div className="grid gap-6 sm:grid-cols-2">
                {posts.map((article) => (
                  <ArticleCard key={article.id} article={article} />
                ))}
              </div>
            </div>
          ) : null}
        </div>

        <aside className="space-y-6">
          {person.achievements?.length ? (
            <div className="rounded-xl border border-border bg-card p-5">
              <h2 className="font-display text-lg font-semibold">Highlights</h2>
              <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
                {person.achievements.map((item) => (
                  <li key={item} className="flex gap-2">
                    <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-gold" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          {person.company ? (
            <div className="rounded-xl border border-border bg-card p-5">
              <h2 className="font-display text-lg font-semibold">Company</h2>
              <Link
                to="/arise/companies/$slug"
                params={{ slug: person.company.slug }}
                className="mt-2 block font-medium text-primary hover:underline"
              >
                {person.company.name}
              </Link>
              <p className="text-sm text-muted-foreground">{person.company.industry}</p>
            </div>
          ) : null}
        </aside>
      </div>
    </PublicShell>
  );
}