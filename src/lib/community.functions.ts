import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { clean } from "./admin-payload";

const ARTICLE_CARD =
  "id,title,slug,subtitle,excerpt,cover_url,author_name,author_role,read_minutes,published_at,featured,trending,tags,category:categories(name,slug,accent)";

/* ---------------------------------- public --------------------------------- */

export const listShoutouts = createServerFn({ method: "GET" })
  .inputValidator((input: { page?: number } | undefined) =>
    z.object({ page: z.number().int().min(1).max(500).optional() }).parse(input ?? {}),
  )
  .handler(async ({ data }) => {
    const { publicDb } = await import("./supabase-public.server");
    const db = publicDb();
    const perPage = 24;
    const page = data.page ?? 1;
    const from = (page - 1) * perPage;

    const { data: shoutouts, count } = await db
      .from("builder_shoutouts")
      .select("id,name,company,category,location,blurb,image_url,link,shoutout_date,featured", {
        count: "exact",
      })
      .order("shoutout_date", { ascending: false })
      .order("featured", { ascending: false })
      .range(from, from + perPage - 1);

    return { shoutouts: shoutouts ?? [], total: count ?? 0, page, perPage };
  });

export const listCategories = createServerFn({ method: "GET" }).handler(async () => {
  const { publicDb } = await import("./supabase-public.server");
  const { data } = await publicDb()
    .from("categories")
    .select("id,name,slug,description,accent")
    .order("sort_order");
  return data ?? [];
});

export const getCategory = createServerFn({ method: "GET" })
  .inputValidator((input: { slug: string }) => z.object({ slug: z.string().max(120) }).parse(input))
  .handler(async ({ data }) => {
    const { publicDb } = await import("./supabase-public.server");
    const db = publicDb();
    const { data: category } = await db
      .from("categories")
      .select("id,name,slug,description,accent")
      .eq("slug", data.slug)
      .maybeSingle();
    if (!category) return { category: null, articles: [] };

    const { data: articles } = await db
      .from("articles")
      .select(ARTICLE_CARD)
      .eq("category_id", category.id)
      .order("published_at", { ascending: false })
      .limit(30);

    return { category, articles: articles ?? [] };
  });

export const listVotingRounds = createServerFn({ method: "GET" }).handler(async () => {
  const { publicDb } = await import("./supabase-public.server");
  const db = publicDb();

  const { data: rounds } = await db
    .from("voting_rounds")
    .select("id,title,slug,category,description,cover_url,starts_at,ends_at,status")
    .order("ends_at", { ascending: false });

  if (!rounds?.length) return [];

  const withNominees = await Promise.all(
    rounds.map(async (round) => {
      const [{ data: nominees }, { data: tallies }] = await Promise.all([
        db
          .from("voting_nominees")
          .select("id,name,organization,blurb,image_url,position")
          .eq("round_id", round.id)
          .order("position"),
        db.rpc("vote_tallies", { _round_id: round.id }),
      ]);
      const counts = new Map((tallies ?? []).map((row) => [row.nominee_id, Number(row.vote_count)]));
      return {
        ...round,
        totalVotes: [...counts.values()].reduce((sum, value) => sum + value, 0),
        nominees: (nominees ?? []).map((nominee) => ({
          ...nominee,
          votes: counts.get(nominee.id) ?? 0,
        })),
      };
    }),
  );

  return withNominees;
});

export const submitNomination = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) =>
    z
      .object({
        nominee_name: z.string().trim().min(2).max(160),
        category: z.string().trim().min(2).max(80),
        organization: z.string().trim().max(160).optional().nullable(),
        location: z.string().trim().max(120).optional().nullable(),
        description: z.string().trim().min(20).max(2000),
        link: z.string().trim().url().max(300).optional().or(z.literal("")).nullable(),
        photo_url: z.string().trim().url().max(400).optional().or(z.literal("")).nullable(),
        nominator_name: z.string().trim().max(160).optional().nullable(),
        nominator_email: z.string().trim().email().max(200),
      })
      .parse(input),
  )
  .handler(async ({ data }) => {
    const { publicDb } = await import("./supabase-public.server");
    const { error } = await publicDb()
      .from("nominations")
      .insert(clean({ ...data, link: data.link || null, photo_url: data.photo_url || null, status: "pending" }));
    if (error) return { ok: false, message: "We couldn't submit that nomination. Please try again." };
    return { ok: true, message: "Nomination received. Our editors will review it shortly." };
  });

export const sendContactMessage = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) =>
    z
      .object({
        name: z.string().trim().min(2).max(120),
        email: z.string().trim().email().max(200),
        subject: z.string().trim().max(160).optional().nullable(),
        message: z.string().trim().min(10).max(4000),
      })
      .parse(input),
  )
  .handler(async ({ data }) => {
    const { publicDb } = await import("./supabase-public.server");
    const { error } = await publicDb().from("contact_messages").insert(clean(data));
    if (error) return { ok: false, message: "We couldn't send that message. Please try again." };
    return { ok: true, message: "Thanks — your message reached the ARISE desk." };
  });

/* ------------------------------ authenticated ------------------------------ */

export const castVote = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) =>
    z.object({ round_id: z.string().uuid(), nominee_id: z.string().uuid() }).parse(input),
  )
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from("votes").insert({
      round_id: data.round_id,
      nominee_id: data.nominee_id,
      user_id: context.userId,
    });
    if (error) {
      if (error.code === "23505") return { ok: false, message: "You've already voted in this category." };
      return { ok: false, message: "Voting is closed for this category." };
    }
    return { ok: true, message: "Your vote has been recorded." };
  });

export const getMyVotes = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data } = await context.supabase
      .from("votes")
      .select("round_id,nominee_id,created_at")
      .eq("user_id", context.userId);
    return data ?? [];
  });

export const getMyAccount = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const [profile, nominations, votes, roles] = await Promise.all([
      context.supabase.from("profiles").select("*").eq("id", context.userId).maybeSingle(),
      context.supabase
        .from("nominations")
        .select("id,nominee_name,category,status,created_at")
        .eq("nominator_user_id", context.userId)
        .order("created_at", { ascending: false }),
      context.supabase
        .from("votes")
        .select("id,created_at,round:voting_rounds(title,slug),nominee:voting_nominees(name)")
        .eq("user_id", context.userId)
        .order("created_at", { ascending: false }),
      context.supabase.from("user_roles").select("role").eq("user_id", context.userId),
    ]);

    return {
      userId: context.userId,
      email: (context.claims as { email?: string } | null)?.email ?? null,
      profile: profile.data ?? null,
      nominations: nominations.data ?? [],
      votes: votes.data ?? [],
      roles: (roles.data ?? []).map((row) => row.role as string),
    };
  });

export const saveMyProfile = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) =>
    z
      .object({
        display_name: z.string().trim().max(120).optional().nullable(),
        avatar_url: z.string().trim().max(400).optional().nullable(),
      })
      .parse(input),
  )
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase
      .from("profiles")
      .upsert(clean({ id: context.userId, ...data }), { onConflict: "id" });
    if (error) return { ok: false, message: "We couldn't save your profile." };
    return { ok: true, message: "Profile updated." };
  });