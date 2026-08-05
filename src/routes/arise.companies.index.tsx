import { createFileRoute } from "@tanstack/react-router";

import { CompanyCard } from "@/components/arise/company-card";
import { PublicShell } from "@/components/arise/public-shell";
import { listCompanies } from "@/lib/arise.functions";
import type { CompanyCard as CompanyCardType } from "@/lib/arise-types";

export const Route = createFileRoute("/arise/companies/")({
  loader: () => listCompanies(),
  head: () => ({
    meta: [
      { title: "Companies — ARISE" },
      {
        name: "description",
        content: "Company profiles from across African fintech, energy, industry and technology.",
      },
      { property: "og:title", content: "Companies — ARISE" },
      { property: "og:description", content: "Company profiles from across Africa's growth sectors." },
    ],
  }),
  component: CompaniesIndex,
});

function CompaniesIndex() {
  const companies = Route.useLoaderData() as unknown as CompanyCardType[];

  return (
    <PublicShell>
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <header className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">
            Startup spotlight
          </p>
          <h1 className="mt-3 font-display text-4xl font-bold tracking-tight sm:text-5xl">Companies</h1>
          <p className="mt-3 text-muted-foreground">
            The organisations turning African ambition into infrastructure.
          </p>
        </header>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {companies.map((company) => (
            <CompanyCard key={company.id} company={company} />
          ))}
        </div>
      </div>
    </PublicShell>
  );
}