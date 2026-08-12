import { useEffect, useState } from "react";
import { createFileRoute, Link, redirect, useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";

import { PublicShell } from "@/components/arise/public-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { supabase } from "@/integrations/supabase/client";
import { getMyAccount, saveMyProfile } from "@/lib/community.functions";
import { formatDate } from "@/lib/arise-utils";

export const Route = createFileRoute("/arise/account")({
  ssr: false,
  beforeLoad: async () => {
    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) {
      throw redirect({ to: "/arise/login", search: { next: "/arise/account" } });
    }
    return { user: data.user };
  },
  head: () => ({
    meta: [
      { title: "Your account — ARISE" },
      { name: "description", content: "Manage your ARISE profile, nominations and voting record." },
      { property: "og:title", content: "Your account — ARISE" },
      { property: "og:description", content: "Manage your ARISE profile, nominations and votes." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AccountPage,
});

function AccountPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const fetchAccount = useServerFn(getMyAccount);
  const saveProfile = useServerFn(saveMyProfile);
  const { data, isLoading } = useQuery({ queryKey: ["my-account"], queryFn: () => fetchAccount({}) });
  const [displayName, setDisplayName] = useState("");

  useEffect(() => {
    if (data?.profile?.display_name) setDisplayName(data.profile.display_name);
  }, [data?.profile?.display_name]);

  const save = useMutation({
    mutationFn: () => saveProfile({ data: { display_name: displayName.trim() || null } }),
    onSuccess: async (result) => {
      toast[result.ok ? "success" : "error"](result.message);
      await queryClient.invalidateQueries({ queryKey: ["my-account"] });
    },
    onError: () => toast.error("Something went wrong. Please try again."),
  });

  async function signOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    navigate({ to: "/arise/login", search: { next: "/arise/account" }, replace: true });
  }

  return (
    <PublicShell>
      <div className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
        <header className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4">
          <div className="min-w-0">
            <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">Your account</h1>
            <p className="truncate text-sm text-muted-foreground">{data?.email ?? ""}</p>
          </div>
          <Button variant="outline" size="sm" onClick={signOut}>
            Sign out
          </Button>
        </header>

        {isLoading ? (
          <div className="mt-10 space-y-3">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-24 w-full" />
          </div>
        ) : (
          <>
            <section className="mt-10 rounded-xl border border-border bg-card p-5">
              <h2 className="font-display text-lg font-semibold">Profile</h2>
              <div className="mt-4 space-y-1.5">
                <Label htmlFor="display-name">Display name</Label>
                <Input
                  id="display-name"
                  value={displayName}
                  maxLength={120}
                  onChange={(event) => setDisplayName(event.target.value)}
                  placeholder="How you appear on ARISE"
                />
              </div>
              <Button className="mt-4" onClick={() => save.mutate()} disabled={save.isPending}>
                {save.isPending ? "Saving…" : "Save profile"}
              </Button>
              {data?.roles?.length ? (
                <p className="mt-4 text-xs uppercase tracking-wide text-muted-foreground">
                  Roles: {data.roles.join(", ")}
                </p>
              ) : null}
            </section>

            <section className="mt-8 rounded-xl border border-border bg-card">
              <div className="border-b border-border px-5 py-4">
                <h2 className="font-display text-lg font-semibold">Your nominations</h2>
              </div>
              {data?.nominations?.length ? (
                <ul className="divide-y divide-border">
                  {data.nominations.map((item) => (
                    <li key={item.id} className="flex flex-wrap items-center gap-3 px-5 py-3 text-sm">
                      <span className="font-medium">{item.nominee_name}</span>
                      <span className="text-muted-foreground">{item.category}</span>
                      <span className="rounded-full bg-secondary px-2 py-0.5 text-xs font-semibold">
                        {item.status}
                      </span>
                      <span className="ml-auto text-muted-foreground">{formatDate(item.created_at)}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="px-5 py-6 text-sm text-muted-foreground">
                  No nominations yet.{" "}
                  <Link to="/arise/nominate" className="font-medium text-primary hover:underline">
                    Nominate a builder
                  </Link>
                  .
                </p>
              )}
            </section>

            <section className="mt-8 rounded-xl border border-border bg-card">
              <div className="border-b border-border px-5 py-4">
                <h2 className="font-display text-lg font-semibold">Your votes</h2>
              </div>
              {data?.votes?.length ? (
                <ul className="divide-y divide-border">
                  {data.votes.map((vote) => (
                    <li key={vote.id} className="flex flex-wrap items-center gap-3 px-5 py-3 text-sm">
                      <span className="font-medium">{vote.nominee?.name ?? "Nominee"}</span>
                      <span className="text-muted-foreground">{vote.round?.title ?? ""}</span>
                      <span className="ml-auto text-muted-foreground">{formatDate(vote.created_at)}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="px-5 py-6 text-sm text-muted-foreground">
                  You haven't voted yet.{" "}
                  <Link to="/arise/people-choice" className="font-medium text-primary hover:underline">
                    Open People's Choice
                  </Link>
                  .
                </p>
              )}
            </section>
          </>
        )}
      </div>
    </PublicShell>
  );
}
