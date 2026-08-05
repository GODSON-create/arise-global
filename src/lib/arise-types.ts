export type CategoryRef =
  | { name: string; slug: string; accent?: string | null }
  | { name: string; slug: string; accent?: string | null }[]
  | null;

export interface ArticleCard {
  id: string;
  title: string;
  slug: string;
  subtitle?: string | null;
  excerpt?: string | null;
  cover_url?: string | null;
  author_name?: string | null;
  author_role?: string | null;
  read_minutes?: number | null;
  published_at?: string | null;
  featured?: boolean | null;
  trending?: boolean | null;
  tags?: string[] | null;
  category?: CategoryRef;
}

export interface FounderCard {
  id: string;
  name: string;
  slug: string;
  photo_url?: string | null;
  position?: string | null;
  company_name?: string | null;
  short_bio?: string | null;
  country?: string | null;
  featured?: boolean | null;
}

export interface CompanyCard {
  id: string;
  name: string;
  slug: string;
  logo_url?: string | null;
  cover_url?: string | null;
  tagline?: string | null;
  industry?: string | null;
  headquarters?: string | null;
  featured?: boolean | null;
}

export function firstCategory(category: CategoryRef) {
  if (!category) return null;
  return Array.isArray(category) ? (category[0] ?? null) : category;
}