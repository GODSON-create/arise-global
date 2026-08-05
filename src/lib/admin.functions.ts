import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { clean } from "./admin-payload";

const optionalText = z.string().trim().max(20000).optional().nullable();

const articleSchema = z.object({
  id: z.string().uuid().optional(),
  title: z.string().trim().min(2).max(240),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(160)
    .regex(/^[a-z0-9-]+$/, "Use lowercase letters, numbers and hyphens"),
  subtitle: optionalText,
  excerpt: optionalText,
  content: z.string().max(80000).default(""),
  cover_url: optionalText,
  author_name: z.string().trim().max(120).default("ARISE Newsroom"),
  author_role: optionalText,
  read_minutes: z.number().int().min(1).max(120).default(4),
  status: z.enum(["draft", "published"]).default("draft"),
  featured: z.boolean().default(false),
  trending: z.boolean().default(false),
  category_id: z.string().uuid().nullable().optional(),
  founder_id: z.string().uuid().nullable().optional(),
  company_id: z.string().uuid().nullable().optional(),
  tags: z.array(z.string().max(40)).max(12).default([]),
  published_at: z.string().optional().nullable(),
});

const founderSchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(2).max(160),
  slug: z.string().trim().min(2).max(160).regex(/^[a-z0-9-]+$/),
  position: optionalText,
  company_name: optionalText,
  company_id: z.string().uuid().nullable().optional(),
  country: optionalText,
  short_bio: optionalText,
  biography: optionalText,
  photo_url: optionalText,
  website: optionalText,
  achievements: z.array(z.string().max(200)).max(20).default([]),
  featured: z.boolean().default(false),
});

const companySchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(2).max(160),
  slug: z.string().trim().min(2).max(160).regex(/^[a-z0-9-]+$/),
  tagline: optionalText,
  description: optionalText,
  industry: optionalText,
  headquarters: optionalText,
  founded_year: z.number().int().min(1800).max(2100).nullable().optional(),
  website: optionalText,
  logo_url: optionalText,
  cover_url: optionalText,
  featured: z.boolean().default(false),
});

const rankingSchema = z.object({
  id: z.string().uuid().optional(),
  title: z.string().trim().min(2).max(200),
  slug: z.string().trim().min(2).max(160).regex(/^[a-z0-9-]+$/),
  kind: z.enum(["founders", "companies", "mixed"]).default("founders"),
  description: optionalText,
  body: optionalText,
  period_label: optionalText,
  cover_url: optionalText,
  sort_order: z.number().int().min(0).max(999).default(0),
  published: z.boolean().default(true),
});

const entrySchema = z.object({
  id: z.string().uuid().optional(),
  ranking_id: z.string().uuid(),
  position: z.number().int().min(1).max(500),
  headline: optionalText,
  blurb: optionalText,
  image_url: optionalText,
  founder_id: z.string().uuid().nullable().optional(),
  company_id: z.string().uuid().nullable().optional(),
});

const deleteSchema = z.object({ id: z.string().uuid() });

export const getAccessState = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data } = await context.supabase.rpc("is_admin");
    return { userId: context.userId, isAdmin: Boolean(data) };
  });

export const claimFirstAdmin = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase.rpc("claim_first_admin");
    if (error) return { ok: false, message: error.message };
    return {
      ok: Boolean(data),
      message: data ? "You are now an admin." : "An admin already exists for this workspace.",
    };
  });

export const getAdminOverview = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const db = context.supabase;
    const count = (table: "articles" | "founders" | "companies" | "rankings" | "newsletter_subscribers") =>
      db.from(table).select("id", { count: "exact", head: true });

    const [articles, founders, companies, rankings, subscribers, drafts, recent] = await Promise.all([
      count("articles"),
      count("founders"),
      count("companies"),
      count("rankings"),
      count("newsletter_subscribers"),
      db.from("articles").select("id", { count: "exact", head: true }).eq("status", "draft"),
      db
        .from("articles")
        .select("id,title,slug,status,updated_at,author_name")
        .order("updated_at", { ascending: false })
        .limit(6),
    ]);

    return {
      counts: {
        articles: articles.count ?? 0,
        founders: founders.count ?? 0,
        companies: companies.count ?? 0,
        rankings: rankings.count ?? 0,
        subscribers: subscribers.count ?? 0,
        drafts: drafts.count ?? 0,
      },
      recent: recent.data ?? [],
    };
  });

export const adminListArticles = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const [articles, categories, founders, companies] = await Promise.all([
      context.supabase.from("articles").select("*").order("updated_at", { ascending: false }),
      context.supabase.from("categories").select("id,name,slug").order("sort_order"),
      context.supabase.from("founders").select("id,name").order("name"),
      context.supabase.from("companies").select("id,name").order("name"),
    ]);
    return {
      articles: articles.data ?? [],
      categories: categories.data ?? [],
      founders: founders.data ?? [],
      companies: companies.data ?? [],
    };
  });

export const saveArticle = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => articleSchema.parse(input))
  .handler(async ({ data, context }) => {
    const { id, ...values } = data;
    const payload = {
      ...values,
      published_at:
        values.status === "published" ? (values.published_at ?? new Date().toISOString()) : null,
    };
    const query = id
      ? context.supabase.from("articles").update(clean(payload)).eq("id", id)
      : context.supabase.from("articles").insert(clean(payload));
    const { error } = await query;
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const deleteArticle = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => deleteSchema.parse(input))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from("articles").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const adminListFounders = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const [founders, companies] = await Promise.all([
      context.supabase.from("founders").select("*").order("name"),
      context.supabase.from("companies").select("id,name").order("name"),
    ]);
    return { founders: founders.data ?? [], companies: companies.data ?? [] };
  });

export const saveFounder = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => founderSchema.parse(input))
  .handler(async ({ data, context }) => {
    const { id, ...values } = data;
    const query = id
      ? context.supabase.from("founders").update(clean(values)).eq("id", id)
      : context.supabase.from("founders").insert(clean(values));
    const { error } = await query;
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const deleteFounder = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => deleteSchema.parse(input))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from("founders").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const adminListCompanies = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data } = await context.supabase.from("companies").select("*").order("name");
    return data ?? [];
  });

export const saveCompany = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => companySchema.parse(input))
  .handler(async ({ data, context }) => {
    const { id, ...values } = data;
    const query = id
      ? context.supabase.from("companies").update(clean(values)).eq("id", id)
      : context.supabase.from("companies").insert(clean(values));
    const { error } = await query;
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const deleteCompany = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => deleteSchema.parse(input))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from("companies").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const adminListRankings = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const [rankings, entries, founders, companies] = await Promise.all([
      context.supabase.from("rankings").select("*").order("sort_order"),
      context.supabase.from("ranking_entries").select("*").order("position"),
      context.supabase.from("founders").select("id,name").order("name"),
      context.supabase.from("companies").select("id,name").order("name"),
    ]);
    return {
      rankings: rankings.data ?? [],
      entries: entries.data ?? [],
      founders: founders.data ?? [],
      companies: companies.data ?? [],
    };
  });

export const saveRanking = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => rankingSchema.parse(input))
  .handler(async ({ data, context }) => {
    const { id, ...values } = data;
    const query = id
      ? context.supabase.from("rankings").update(clean(values)).eq("id", id)
      : context.supabase.from("rankings").insert(clean(values));
    const { error } = await query;
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const deleteRanking = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => deleteSchema.parse(input))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from("rankings").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const saveRankingEntry = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => entrySchema.parse(input))
  .handler(async ({ data, context }) => {
    const { id, ...values } = data;
    const query = id
      ? context.supabase.from("ranking_entries").update(clean(values)).eq("id", id)
      : context.supabase.from("ranking_entries").insert(clean(values));
    const { error } = await query;
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const deleteRankingEntry = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => deleteSchema.parse(input))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from("ranking_entries").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const adminListSubscribers = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data } = await context.supabase
      .from("newsletter_subscribers")
      .select("id,email,created_at")
      .order("created_at", { ascending: false });
    return data ?? [];
  });