import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { clean } from "./admin-payload";

const optionalText = z.string().trim().max(4000).optional().nullable();
const idInput = z.object({ id: z.string().uuid() });

/* --------------------------------- shoutouts -------------------------------- */

const shoutoutSchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(2).max(160),
  company: optionalText,
  category: optionalText,
  location: optionalText,
  blurb: optionalText,
  image_url: optionalText,
  link: optionalText,
  shoutout_date: z.string().min(4).max(30),
  featured: z.boolean().default(false),
  published: z.boolean().default(true),
});

export const adminListShoutouts = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data } = await context.supabase
      .from("builder_shoutouts")
      .select("*")
      .order("shoutout_date", { ascending: false })
      .limit(300);
    return data ?? [];
  });

export const saveShoutout = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => shoutoutSchema.parse(input))
  .handler(async ({ data, context }) => {
    const { id, ...values } = data;
    const query = id
      ? context.supabase.from("builder_shoutouts").update(clean(values)).eq("id", id)
      : context.supabase.from("builder_shoutouts").insert(clean(values));
    const { error } = await query;
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const saveShoutoutBatch = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) =>
    z.object({ rows: z.array(shoutoutSchema.omit({ id: true })).min(1).max(100) }).parse(input),
  )
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase
      .from("builder_shoutouts")
      .insert(data.rows.map((row) => clean(row)));
    if (error) throw new Error(error.message);
    return { ok: true, inserted: data.rows.length };
  });

export const deleteShoutout = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => idInput.parse(input))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from("builder_shoutouts").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

/* -------------------------------- nominations ------------------------------- */

export const adminListNominations = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data } = await context.supabase
      .from("nominations")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(500);
    return data ?? [];
  });

export const setNominationStatus = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) =>
    z
      .object({
        id: z.string().uuid(),
        status: z.enum(["pending", "approved", "rejected", "featured", "archived"]),
        admin_note: optionalText,
      })
      .parse(input),
  )
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase
      .from("nominations")
      .update(clean({ status: data.status, admin_note: data.admin_note }))
      .eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const deleteNomination = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => idInput.parse(input))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from("nominations").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

/* ---------------------------------- voting ---------------------------------- */

const roundSchema = z.object({
  id: z.string().uuid().optional(),
  title: z.string().trim().min(2).max(200),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(160)
    .regex(/^[a-z0-9-]+$/, "Use lowercase letters, numbers and hyphens"),
  category: optionalText,
  description: optionalText,
  cover_url: optionalText,
  starts_at: z.string().min(4),
  ends_at: z.string().min(4),
  status: z.enum(["draft", "open", "closed"]).default("draft"),
});

const nomineeSchema = z.object({
  id: z.string().uuid().optional(),
  round_id: z.string().uuid(),
  name: z.string().trim().min(2).max(160),
  organization: optionalText,
  blurb: optionalText,
  image_url: optionalText,
  position: z.number().int().min(1).max(500).default(1),
});

export const adminListVoting = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const [rounds, nominees, votes] = await Promise.all([
      context.supabase.from("voting_rounds").select("*").order("created_at", { ascending: false }),
      context.supabase.from("voting_nominees").select("*").order("position"),
      context.supabase.from("votes").select("round_id,nominee_id"),
    ]);
    return {
      rounds: rounds.data ?? [],
      nominees: nominees.data ?? [],
      votes: votes.data ?? [],
    };
  });

export const saveVotingRound = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => roundSchema.parse(input))
  .handler(async ({ data, context }) => {
    const { id, ...values } = data;
    const query = id
      ? context.supabase.from("voting_rounds").update(clean(values)).eq("id", id)
      : context.supabase.from("voting_rounds").insert(clean(values));
    const { error } = await query;
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const deleteVotingRound = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => idInput.parse(input))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from("voting_rounds").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const saveVotingNominee = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => nomineeSchema.parse(input))
  .handler(async ({ data, context }) => {
    const { id, ...values } = data;
    const query = id
      ? context.supabase.from("voting_nominees").update(clean(values)).eq("id", id)
      : context.supabase.from("voting_nominees").insert(clean(values));
    const { error } = await query;
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const deleteVotingNominee = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => idInput.parse(input))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from("voting_nominees").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

/* --------------------------------- categories ------------------------------- */

const categorySchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(2).max(80),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(80)
    .regex(/^[a-z0-9-]+$/),
  description: optionalText,
  accent: z.string().trim().max(30).default("emerald"),
  sort_order: z.number().int().min(0).max(999).default(0),
});

export const adminListCategories = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data } = await context.supabase.from("categories").select("*").order("sort_order");
    return data ?? [];
  });

export const saveCategory = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => categorySchema.parse(input))
  .handler(async ({ data, context }) => {
    const { id, ...values } = data;
    const query = id
      ? context.supabase.from("categories").update(clean(values)).eq("id", id)
      : context.supabase.from("categories").insert(clean(values));
    const { error } = await query;
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const deleteCategory = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => idInput.parse(input))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from("categories").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

/* --------------------------------- messages --------------------------------- */

export const adminListMessages = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data } = await context.supabase
      .from("contact_messages")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(300);
    return data ?? [];
  });

export const setMessageHandled = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) =>
    z.object({ id: z.string().uuid(), handled: z.boolean() }).parse(input),
  )
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase
      .from("contact_messages")
      .update({ handled: data.handled })
      .eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

/* ----------------------------------- users ---------------------------------- */

export const adminListUsers = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: isAdmin } = await context.supabase.rpc("is_admin");
    if (!isAdmin) throw new Error("Forbidden");

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const [{ data: list }, roles] = await Promise.all([
      supabaseAdmin.auth.admin.listUsers({ page: 1, perPage: 200 }),
      supabaseAdmin.from("user_roles").select("user_id,role"),
    ]);

    return (list?.users ?? []).map((user) => ({
      id: user.id,
      email: user.email ?? "",
      created_at: user.created_at,
      last_sign_in_at: user.last_sign_in_at ?? null,
      roles: (roles.data ?? []).filter((row) => row.user_id === user.id).map((row) => row.role as string),
    }));
  });

export const setUserRole = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) =>
    z
      .object({
        user_id: z.string().uuid(),
        role: z.enum(["admin", "editor", "moderator", "user"]),
        grant: z.boolean(),
      })
      .parse(input),
  )
  .handler(async ({ data, context }) => {
    const { data: isAdmin } = await context.supabase.rpc("is_admin");
    if (!isAdmin) throw new Error("Forbidden");
    if (data.user_id === context.userId && data.role === "admin" && !data.grant) {
      return { ok: false, message: "You can't remove your own admin role." };
    }

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const query = data.grant
      ? supabaseAdmin.from("user_roles").upsert({ user_id: data.user_id, role: data.role }, { onConflict: "user_id,role" })
      : supabaseAdmin.from("user_roles").delete().eq("user_id", data.user_id).eq("role", data.role);
    const { error } = await query;
    if (error) return { ok: false, message: error.message };
    return { ok: true, message: data.grant ? "Role granted." : "Role removed." };
  });