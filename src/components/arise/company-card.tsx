import { Link } from "@tanstack/react-router";
import { MapPin } from "lucide-react";

import type { CompanyCard as CompanyCardType } from "@/lib/arise-types";
import { PLACEHOLDER_COVER } from "@/lib/arise-utils";

export function CompanyCard({ company }: { company: CompanyCardType }) {
  return (
    <Link
      to="/arise/companies/$slug"
      params={{ slug: company.slug }}
      className="group overflow-hidden rounded-xl border border-border bg-card transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
    >
      <div className="aspect-[16/9] overflow-hidden bg-muted">
        <img
          src={company.cover_url ?? PLACEHOLDER_COVER}
          alt=""
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
      </div>
      <div className="p-5">
        <h3 className="font-display text-lg font-semibold group-hover:text-primary">
          {company.name}
        </h3>
        <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{company.tagline}</p>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
          {company.industry ? (
            <span className="rounded-full bg-secondary px-2.5 py-1 font-medium text-secondary-foreground">
              {company.industry}
            </span>
          ) : null}
          {company.headquarters ? (
            <span className="inline-flex items-center gap-1 text-muted-foreground">
              <MapPin className="size-3" />
              {company.headquarters}
            </span>
          ) : null}
        </div>
      </div>
    </Link>
  );
}