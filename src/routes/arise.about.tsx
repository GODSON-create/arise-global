import { createFileRoute, Link } from "@tanstack/react-router";

import { PublicShell } from "@/components/arise/public-shell";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/arise/about")({
  head: () => ({
    meta: [
      { title: "About ARISE — Africa's builder publication" },
      {
        name: "description",
        content:
          "ARISE documents the founders, companies and ideas shaping Africa's future through reporting, recognition and rankings.",
      },
      { property: "og:title", content: "About ARISE" },
      {
        property: "og:description",
        content: "ARISE documents the founders, companies and ideas shaping Africa's future.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AboutPage,
});

const PILLARS = [
  {
    title: "Reporting",
    body: "Daily coverage of AI, technology, the African economy and campus innovation — written for builders.",
  },
  {
    title: "Discovery",
    body: "Directories of founders and companies so the people building can actually be found.",
  },
  {
    title: "Recognition",
    body: "Editorial rankings selected by the ARISE desk, plus community-decided People's Choice awards.",
  },
  {
    title: "Participation",
    body: "Anyone can nominate a builder. Signed-in members vote in open categories.",
  },
];

function AboutPage() {
  return (
    <PublicShell>
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-16 lg:px-8">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">About</p>
        <h1 className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-5xl">
          Documenting the people building Africa's future
        </h1>
        <p className="mt-5 text-base leading-relaxed text-muted-foreground sm:text-lg">
          ARISE is a media, recognition and discovery platform for founders, entrepreneurs,
          impactpreneurs, innovators, creators, researchers, investors, students and the institutions
          backing them. It is part of the Aurion ecosystem.
        </p>

        <div className="mt-10 grid gap-4 sm:grid-cols-2">
          {PILLARS.map((pillar) => (
            <div key={pillar.title} className="rounded-xl border border-border bg-card p-5">
              <h2 className="font-display text-lg font-semibold">{pillar.title}</h2>
              <p className="mt-2 text-sm text-muted-foreground">{pillar.body}</p>
            </div>
          ))}
        </div>

        <section className="mt-12">
          <h2 className="font-display text-2xl font-semibold">Editorial standards</h2>
          <p className="mt-3 text-muted-foreground">
            ARISE does not publish unverified achievements, funding figures or quotes. Where source
            material is still being confirmed, the story or profile carries an editorial placeholder
            instead of an invented claim.
          </p>
        </section>

        <div className="mt-10 flex flex-col gap-3 sm:flex-row">
          <Button asChild size="lg">
            <Link to="/arise/nominate">Nominate a builder</Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link to="/arise/contact">Contact the desk</Link>
          </Button>
        </div>
      </div>
    </PublicShell>
  );
}