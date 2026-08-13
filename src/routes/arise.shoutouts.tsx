import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { PublicShell } from "@/components/arise/public-shell";
import { Portrait } from "@/components/arise/portrait";
import { SectionHeading } from "@/components/arise/section-heading";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { listShoutouts } from "@/lib/community.functions";
import { formatDate } from "@/lib/arise-utils";

export const Route = createFileRoute("/arise/shoutouts")({
  validateSearch: z.object({ page: z.number().int().min(1).max(500).catch(1) }),
  loaderDeps: ({ search }) => ({ page: search.page }),
  loader: ({ deps }) => listShoutouts({ data: { page: deps.page } }),
  head: () => ({
    meta: [
      { title: "ARISE Builder Spotlight — Daily recognition for Africa's builders" },
      {
        name: "description",
        content:
          "Daily shoutouts recognising founders, creators, students and community builders across Africa.",
      },
      { property: "og:title", content: "ARISE Builder Spotlight" },
      { property: "og:description", content: "Daily recognition for Africa's builders." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  errorComponent: () => (
    <PublicShell>
      <p className="mx-auto max-w-3xl px-4 py-20 text-center text-muted-foreground">
        Something went wrong loading the spotlight. Please try again.
      </p>
    </PublicShell>
  ),
  pendingComponent: () => (
    <PublicShell>
      <div className="mx-auto grid max-w-7xl gap-4 px-4 py-12 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <Skeleton key={index} className="h-32 w-full" />
        ))}
      </div>
    </PublicShell>
  ),
  component: ShoutoutsPage,
});

function ShoutoutsPage() {
  const initial = Route.useLoaderData();
  const { page } = Route.useSearch();
  const fetchShoutouts = useServerFn(listShoutouts);
  const { data } = useQuery({
    queryKey: ["shoutouts", page],
    queryFn: () => fetchShoutouts({ data: { page } }),
    initialData: initial,
  });

  const totalPages = Math.max(1, Math.ceil((data?.total ?? 0) / (data?.perPage ?? 24)));

  return (
    <PublicShell>
      <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        <SectionHeading
          eyebrow="Recognition"
          title="ARISE Builder Spotlight"
          description="Daily shoutouts for the founders, creators, students and community builders moving Africa forward."
        />

        {data?.shoutouts?.length ? (
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {data.shoutouts.map((builder) => (
              <li
                key={builder.id}
                className="flex gap-4 rounded-xl border border-border bg-card p-4 transition-colors hover:border-primary/40"
              >
                <Portrait name={builder.name} src={builder.image_url} className="size-14 shrink-0 rounded-full" />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="truncate font-semibold">{builder.name}</p>
                    {builder.featured ? (
                      <span className="rounded-full bg-gold/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-gold">
                        Featured
                      </span>
                    ) : null}
                  </div>
                  <p className="truncate text-sm text-muted-foreground">
                    {[builder.company, builder.category].filter(Boolean).join(" · ")}
                  </p>
                  {builder.blurb ? (
                    <p className="mt-2 line-clamp-3 text-sm text-foreground/80">{builder.blurb}</p>
                  ) : null}
                  <p className="mt-2 text-xs text-muted-foreground">
                    {[builder.location, formatDate(builder.shoutout_date)].filter(Boolean).join(" · ")}
                  </p>
                  {builder.link ? (
                    <a
                      href={builder.link}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="mt-2 inline-block text-sm font-medium text-primary hover:underline"
                    >
                      Visit profile
                    </a>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-10 rounded-xl border border-dashed border-border px-6 py-16 text-center text-muted-foreground">
            No builder shoutouts published yet. Check back soon.
          </p>
        )}

        {totalPages > 1 ? (
          <nav className="mt-10 flex items-center justify-between gap-3" aria-label="Pagination">
            <Button asChild variant="outline" disabled={page <= 1}>
              <Link to="/arise/shoutouts" search={{ page: Math.max(1, page - 1) }}>
                Previous
              </Link>
            </Button>
            <span className="text-sm text-muted-foreground">
              Page {page} of {totalPages}
            </span>
            <Button asChild variant="outline" disabled={page >= totalPages}>
              <Link to="/arise/shoutouts" search={{ page: Math.min(totalPages, page + 1) }}>
                Next
              </Link>
            </Button>
          </nav>
        ) : null}
      </div>
    </PublicShell>
  );
}
