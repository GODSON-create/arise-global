import { Link } from "@tanstack/react-router";

import { Portrait } from "@/components/arise/portrait";
import type { FounderCard as FounderCardType } from "@/lib/arise-types";

export function FounderCard({ founder }: { founder: FounderCardType }) {
  return (
    <Link
      to="/arise/founders/$slug"
      params={{ slug: founder.slug }}
      className="group overflow-hidden rounded-xl border border-border bg-card transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
    >
      <div className="aspect-[4/5] overflow-hidden">
        <Portrait
          name={founder.name}
          src={founder.photo_url}
          className="transition-transform duration-700 group-hover:scale-105"
        />
      </div>
      <div className="p-4">
        <h3 className="font-display text-lg font-semibold leading-tight group-hover:text-primary">
          {founder.name}
        </h3>
        <p className="mt-0.5 text-sm font-medium text-gold">{founder.company_name}</p>
        <p className="text-xs uppercase tracking-wide text-muted-foreground">{founder.position}</p>
        <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{founder.short_bio}</p>
      </div>
    </Link>
  );
}