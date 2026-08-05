import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const ARTICLE_CARD =
  "id,title,slug,subtitle,excerpt,cover_url,author_name,author_role,read_minutes,published_at,featured,trending,tags,category:categories(name,slug,accent)";

export const getHomeData = createServerFn({ method: "GET" }).handler(async () => {
  const { publicDb } = await import("./supabase-public.server");
  const db = publicDb();

  const [featured, latest, founders, companies, categories, rankings] = await Promise.all([
    db
      .from("articles")
      .select(ARTICLE_CARD)
      .eq("featured", true)
      .order("published_at", { ascending: false })
      .limit(4),
    db
      .from("articles")
      .select(ARTICLE_CARD)
      .order("published_at", { ascending: false })
      .limit(6),
    db
      .from("founders")
      .select("id,name,slug,photo_url,position,company_name,short_bio")
      .eq("featured", true)
      .limit(8),
    db
      .from("companies")
      .select("id,name,slug,logo_url,cover_url,tagline,industry,headquarters")
      .order("featured", { ascending: false })
      .limit(6),
    db.from("categories").select("id,name,slug,description,accent").order("sort_order"),
    db.from("rankings").select("id,title,slug,description,period_label,cover_url").order("sort_order"),
  ]);

  return {
    featured: featured.data ?? [],
    latest: latest.data ?? [],
    founders: founders.data ?? [],
    companies: companies.data ?? [],
    categories: categories.data ?? [],
    rankings: rankings.data ?? [],
  };
});

export const listArticles = createServerFn({ method: "GET" })
  .inputValidator((input: { page?: number; q?: string; category?: string }) =>
    z
      .object({
        page: z.number().int().min(1).max(200).optional(),
        q: z.string().max(120).optional(),
        category: z.string().max(80).optional(),
      })
      .parse(input),
  )
  .handler(async ({ data }) => {
    const { publicDb } = await import("./supabase-public.server");
    const db = publicDb();
    const perPage = 9;
    const page = data.page ?? 1;
    const from = (page - 1) * perPage;

    let query = db
      .from("articles")
      .select(ARTICLE_CARD, { count: "exact" })
      .order("published_at", { ascending: false })
      .range(from, from + perPage - 1);

    if (data.q) query = query.or(`title.ilike.%${data.q}%,excerpt.ilike.%${data.q}%`);
    if (data.category) {
      const cat = await db.from("categories").select("id").eq("slug", data.category).maybeSingle();
      if (cat.data) query = query.eq("category_id", cat.data.id);
    }

    const [{ data: articles, count }, featured, trending, categories] = await Promise.all([
      query,
      db
        .from("articles")
        .select(ARTICLE_CARD)
        .eq("featured", true)
        .order("published_at", { ascending: false })
        .limit(1)
        .maybeSingle(),
      db
        .from("articles")
        .select(ARTICLE_CARD)
        .eq("trending", true)
        .order("published_at", { ascending: false })
        .limit(4),
      db.from("categories").select("id,name,slug,accent").order("sort_order"),
    ]);

    return {
      articles: articles ?? [],
      total: count ?? 0,
      perPage,
      page,
      featured: featured.data ?? null,
      trending: trending.data ?? [],
      categories: categories.data ?? [],
    };
  });

export const getArticle = createServerFn({ method: "GET" })
  .inputValidator((input: { slug: string }) => z.object({ slug: z.string().max(200) }).parse(input))
  .handler(async ({ data }) => {
    const { publicDb } = await import("./supabase-public.server");
    const db = publicDb();

    const { data: article } = await db
      .from("articles")
      .select(
        "id,title,slug,subtitle,excerpt,cover_url,content,author_name,author_role,read_minutes,published_at,tags,category_id,founder_id,company_id,category:categories(name,slug,accent)",
      )
      .eq("slug", data.slug)
      .maybeSingle();

    if (!article) return { article: null, related: [] };

    const { data: related } = await db
      .from("articles")
      .select(ARTICLE_CARD)
      .neq("id", article.id)
      .order("published_at", { ascending: false })
      .limit(3);

    return { article, related: related ?? [] };
  });

export const listFounders = createServerFn({ method: "GET" }).handler(async () => {
  const { publicDb } = await import("./supabase-public.server");
  const db = publicDb();
  const { data } = await db
    .from("founders")
    .select("id,name,slug,photo_url,position,company_name,short_bio,country,featured")
    .order("featured", { ascending: false })
    .order("name");
  return data ?? [];
});

export const getFounder = createServerFn({ method: "GET" })
  .inputValidator((input: { slug: string }) => z.object({ slug: z.string().max(200) }).parse(input))
  .handler(async ({ data }) => {
    const { publicDb } = await import("./supabase-public.server");
    const db = publicDb();

    const { data: founder } = await db
      .from("founders")
      .select("*, company:companies(name,slug,industry,headquarters)")
      .eq("slug", data.slug)
      .maybeSingle();

    if (!founder) return { founder: null, articles: [] };

    const { data: articles } = await db
      .from("articles")
      .select(ARTICLE_CARD)
      .eq("founder_id", founder.id)
      .order("published_at", { ascending: false });

    return { founder, articles: articles ?? [] };
  });

export const listCompanies = createServerFn({ method: "GET" }).handler(async () => {
  const { publicDb } = await import("./supabase-public.server");
  const db = publicDb();
  const { data } = await db
    .from("companies")
    .select("id,name,slug,logo_url,cover_url,tagline,industry,headquarters,featured")
    .order("featured", { ascending: false })
    .order("name");
  return data ?? [];
});

export const getCompany = createServerFn({ method: "GET" })
  .inputValidator((input: { slug: string }) => z.object({ slug: z.string().max(200) }).parse(input))
  .handler(async ({ data }) => {
    const { publicDb } = await import("./supabase-public.server");
    const db = publicDb();

    const { data: company } = await db.from("companies").select("*").eq("slug", data.slug).maybeSingle();
    if (!company) return { company: null, founders: [], articles: [] };

    const [{ data: founders }, { data: articles }] = await Promise.all([
      db
        .from("founders")
        .select("id,name,slug,photo_url,position,short_bio")
        .eq("company_id", company.id),
      db
        .from("articles")
        .select(ARTICLE_CARD)
        .eq("company_id", company.id)
        .order("published_at", { ascending: false }),
    ]);

    return { company, founders: founders ?? [], articles: articles ?? [] };
  });

export const listRankings = createServerFn({ method: "GET" }).handler(async () => {
  const { publicDb } = await import("./supabase-public.server");
  const db = publicDb();
  const { data } = await db
    .from("rankings")
    .select("id,title,slug,kind,description,period_label,cover_url")
    .order("sort_order");
  return data ?? [];
});

export const getRanking = createServerFn({ method: "GET" })
  .inputValidator((input: { slug: string }) => z.object({ slug: z.string().max(200) }).parse(input))
  .handler(async ({ data }) => {
    const { publicDb } = await import("./supabase-public.server");
    const db = publicDb();

    const { data: ranking } = await db.from("rankings").select("*").eq("slug", data.slug).maybeSingle();
    if (!ranking) return { ranking: null, entries: [] };

    const { data: entries } = await db
      .from("ranking_entries")
      .select(
        "id,position,headline,blurb,image_url,founder:founders(name,slug,photo_url,position,company_name,short_bio),company:companies(name,slug,logo_url,tagline)",
      )
      .eq("ranking_id", ranking.id)
      .order("position");

    return { ranking, entries: entries ?? [] };
  });

export const globalSearch = createServerFn({ method: "GET" })
  .inputValidator((input: { q: string }) => z.object({ q: z.string().max(120) }).parse(input))
  .handler(async ({ data }) => {
    const { publicDb } = await import("./supabase-public.server");
    const db = publicDb();
    const term = `%${data.q}%`;

    if (!data.q.trim()) return { articles: [], founders: [], companies: [] };

    const [articles, founders, companies] = await Promise.all([
      db.from("articles").select(ARTICLE_CARD).or(`title.ilike.${term},excerpt.ilike.${term}`).limit(8),
      db
        .from("founders")
        .select("id,name,slug,photo_url,position,company_name,short_bio")
        .or(`name.ilike.${term},short_bio.ilike.${term},company_name.ilike.${term}`)
        .limit(8),
      db
        .from("companies")
        .select("id,name,slug,logo_url,cover_url,tagline,industry,headquarters")
        .or(`name.ilike.${term},tagline.ilike.${term},industry.ilike.${term}`)
        .limit(8),
    ]);

    return {
      articles: articles.data ?? [],
      founders: founders.data ?? [],
      companies: companies.data ?? [],
    };
  });

export const subscribeNewsletter = createServerFn({ method: "POST" })
  .inputValidator((input: { email: string }) =>
    z.object({ email: z.string().email().max(160) }).parse(input),
  )
  .handler(async ({ data }) => {
    const { publicDb } = await import("./supabase-public.server");
    const db = publicDb();
    const { error } = await db.from("newsletter_subscribers").insert({ email: data.email });
    if (error && !error.message.includes("duplicate")) {
      return { ok: false, message: "We couldn't save that address. Please try again." };
    }
    return { ok: true, message: "You're on the list. Welcome to ARISE." };
  });