import { Link } from "@tanstack/react-router";
import { Clock } from "lucide-react";

import { firstCategory, type ArticleCard as ArticleCardType } from "@/lib/arise-types";
import { formatDate, PLACEHOLDER_COVER, readTime } from "@/lib/arise-utils";
import { cn } from "@/lib/utils";

export function ArticleCard({
  article,
  variant = "default",
}: {
  article: ArticleCardType;
  variant?: "default" | "wide" | "compact";
}) {
  const category = firstCategory(article.category ?? null);

  if (variant === "compact") {
    return (
      <Link
        to="/arise/news/$slug"
        params={{ slug: article.slug }}
        className="group flex gap-4 border-b border-border py-4 last:border-none"
      >
        <div className="h-20 w-24 shrink-0 overflow-hidden rounded-md bg-muted">
          <img
            src={article.cover_url ?? PLACEHOLDER_COVER}
            alt=""
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </div>
        <div className="min-w-0">
          {category ? (
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-gold">
              {category.name}
            </p>
          ) : null}
          <h3 className="mt-1 line-clamp-2 font-display text-base font-semibold leading-snug group-hover:text-primary">
            {article.title}
          </h3>
          <p className="mt-1 text-xs text-muted-foreground">
            {formatDate(article.published_at)} · {readTime(article.read_minutes)}
          </p>
        </div>
      </Link>
    );
  }

  return (
    <Link
      to="/arise/news/$slug"
      params={{ slug: article.slug }}
      className={cn(
        "group flex flex-col overflow-hidden rounded-xl border border-border bg-card transition-all duration-300 hover:-translate-y-1 hover:shadow-xl",
        variant === "wide" && "sm:flex-row",
      )}
    >
      <div
        className={cn(
          "aspect-[16/9] overflow-hidden bg-muted",
          variant === "wide" && "sm:aspect-auto sm:w-1/2",
        )}
      >
        <img
          src={article.cover_url ?? PLACEHOLDER_COVER}
          alt=""
          loading="lazy"
          width={1600}
          height={900}
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
      </div>
      <div className="flex flex-1 flex-col p-5">
        {category ? (
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-gold">
            {category.name}
          </p>
        ) : null}
        <h3
          className={cn(
            "font-display font-semibold leading-tight tracking-tight group-hover:text-primary",
            variant === "wide" ? "text-2xl" : "text-xl",
          )}
        >
          {article.title}
        </h3>
        <p className="mt-2 line-clamp-3 text-sm text-muted-foreground">
          {article.excerpt ?? article.subtitle}
        </p>
        <div className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-1 pt-4 text-xs text-muted-foreground">
          <span className="font-medium text-foreground">{article.author_name}</span>
          <span>{formatDate(article.published_at)}</span>
          <span className="inline-flex items-center gap-1">
            <Clock className="size-3" />
            {readTime(article.read_minutes)}
          </span>
        </div>
      </div>
    </Link>
  );
}