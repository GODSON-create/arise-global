import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Trophy } from "lucide-react";

import { ArticleCard } from "@/components/arise/article-card";
import { CompanyCard } from "@/components/arise/company-card";
import { FounderCard } from "@/components/arise/founder-card";
import { Newsletter } from "@/components/arise/newsletter";
import { PublicShell } from "@/components/arise/public-shell";
import { SectionHeading } from "@/components/arise/section-heading";
import { Button } from "@/components/ui/button";
import { getHomeData } from "@/lib/arise.functions";
import type { ArticleCard as ArticleCardType, CompanyCard as CompanyCardType, FounderCard as FounderCardType } from "@/lib/arise-types";
import { formatDate, PLACEHOLDER_COVER, readTime } from "@/lib/arise-utils";

export const Route = createFileRoute("/arise/")({
  loader: () => getHomeData(),
  head: () => ({
    meta: [
      { title: "ARISE — Africa's Home for Builders and Innovation" },
      {
        name: "description",
        content:
          "Daily reporting on Africa's founders, startups, capital and rankings. ARISE covers the people building the continent's next decade.",
      },
      { property: "og:title", content: "ARISE — Africa's Home for Builders and Innovation" },
      {
        property: "og:description",
        content: "Daily reporting on Africa's founders, startups, capital and rankings.",
      },
    ],
  }),
  component: AriseHome,
});

function AriseHome() {
  const data = Route.useLoaderData();
  const featured = data.featured as unknown as ArticleCardType[];
  const latest = data.latest as unknown as ArticleCardType[];
  const founders = data.founders as unknown as FounderCardType[];
  const companies = data.companies as unknown as CompanyCardType[];
  const rankings = data.rankings as unknown as Array<{
    id: string;
    title: string;
    slug: string;
    description: string | null;
  }>;
  const lead = featured[0] ?? latest[0];
  const secondary = (featured.slice(1).length ? featured.slice(1) : latest.slice(1)).slice(0, 3);

  return (
    <PublicShell>
      {/* Hero */}
      <section className="hero-gradient relative overflow-hidden">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-24">
          <div className="animate-fade-up">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-gold">
              Africa's builders, documented
            </p>
            <h1 className="mt-4 font-display text-4xl font-bold leading-[1.05] text-white sm:text-6xl">
              The continent is building. We're keeping the record.
            </h1>
            <p className="mt-5 max-w-lg text-base text-white/70">
              ARISE covers the founders, companies and capital shaping Africa's innovation economy —
              with the depth of a newsroom and the eye of an investor.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild variant="gold" size="xl">
                <Link to="/arise/news">Read the latest</Link>
              </Button>
              <Button asChild variant="heroGhost" size="xl">
                <Link to="/arise/rankings">Explore rankings</Link>
              </Button>
            </div>
          </div>

          {lead ? (
            <Link
              to="/arise/news/$slug"
              params={{ slug: lead.slug }}
              className="glass group animate-fade-in overflow-hidden rounded-2xl p-3"
            >
              <div className="aspect-[16/10] overflow-hidden rounded-xl">
                <img
                  src={lead.cover_url ?? PLACEHOLDER_COVER}
                  alt=""
                  width={1600}
                  height={1000}
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
              </div>
              <div className="p-4">
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-gold">
                  Lead story
                </p>
                <h2 className="mt-2 font-display text-2xl font-semibold leading-tight text-white">
                  {lead.title}
                </h2>
                <p className="mt-2 line-clamp-2 text-sm text-white/70">{lead.excerpt}</p>
                <p className="mt-3 text-xs text-white/60">
                  {lead.author_name} · {formatDate(lead.published_at)} · {readTime(lead.read_minutes)}
                </p>
              </div>
            </Link>
          ) : null}
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        {/* Latest news */}
        <SectionHeading
          eyebrow="Newsroom"
          title="Latest news"
          description="Reporting from across the continent's technology, capital and industry beats."
          href="/arise/news"
        />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {latest.slice(0, 6).map((article) => (
            <ArticleCard key={article.id} article={article} />
          ))}
        </div>

        {secondary.length ? (
          <div className="mt-16 grid gap-6 lg:grid-cols-2">
            {secondary.slice(0, 2).map((article) => (
              <ArticleCard key={article.id} article={article} variant="wide" />
            ))}
          </div>
        ) : null}

        {/* Featured founders */}
        <div className="mt-20">
          <SectionHeading
            eyebrow="The people"
            title="Featured founders"
            description="Operators turning hard problems into companies."
            href="/arise/founders"
          />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {founders.slice(0, 4).map((founder) => (
              <FounderCard key={founder.id} founder={founder} />
            ))}
          </div>
        </div>

        {/* Startup spotlight */}
        <div className="mt-20">
          <SectionHeading
            eyebrow="Startup spotlight"
            title="Companies to watch"
            description="The teams scaling infrastructure, fintech, energy and beyond."
            href="/arise/companies"
          />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {companies.slice(0, 3).map((company) => (
              <CompanyCard key={company.id} company={company} />
            ))}
          </div>
        </div>

        {/* Rankings */}
        <div className="mt-20">
          <SectionHeading
            eyebrow="Benchmarks"
            title="ARISE rankings"
            description="Our recurring lists of the continent's most consequential builders."
            href="/arise/rankings"
          />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {rankings.map((ranking) => (
              <Link
                key={ranking.id}
                to="/arise/rankings/$slug"
                params={{ slug: ranking.slug }}
                className="group flex flex-col rounded-xl border border-border bg-card p-6 transition-all hover:-translate-y-1 hover:shadow-xl"
              >
                <Trophy className="size-6 text-gold" />
                <h3 className="mt-4 font-display text-xl font-semibold group-hover:text-primary">
                  {ranking.title}
                </h3>
                <p className="mt-2 line-clamp-3 text-sm text-muted-foreground">
                  {ranking.description}
                </p>
                <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-primary">
                  See the list
                  <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
                </span>
              </Link>
            ))}
          </div>
        </div>

        <div className="mt-20">
          <Newsletter />
        </div>
      </div>
    </PublicShell>
  );
}