import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { PublicShell } from "@/components/arise/public-shell";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { castVote, getMyVotes, listVotingRounds } from "@/lib/community.functions";
import { avatarGradient, formatDate, initials } from "@/lib/arise-utils";

type Nominee = {
  id: string;
  name: string;
  organization: string | null;
  blurb: string | null;
  image_url: string | null;
  votes: number;
};

type Round = {
  id: string;
  title: string;
  slug: string;
  category: string | null;
  description: string | null;
  starts_at: string;
  ends_at: string;
  status: string;
  totalVotes: number;
  nominees: Nominee[];
};

export const Route = createFileRoute("/arise/people-choice")({
  loader: () => listVotingRounds(),
  head: () => ({
    meta: [
      { title: "People's Choice — ARISE" },
      {
        name: "description",
        content:
          "Vote for the founders, startups and builders the ARISE community believes deserve recognition.",
      },
      { property: "og:title", content: "People's Choice — ARISE" },
      { property: "og:description", content: "Community-decided recognition for Africa's builders." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PeoplesChoicePage,
});

function PeoplesChoicePage() {
  const initial = Route.useLoaderData() as unknown as Round[];
  const queryClient = useQueryClient();
  const fetchRounds = useServerFn(listVotingRounds);
  const fetchMyVotes = useServerFn(getMyVotes);
  const vote = useServerFn(castVote);

  const [signedIn, setSignedIn] = useState(false);
  const [pendingId, setPendingId] = useState<string | null>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSignedIn(Boolean(data.session)));
  }, []);

  const rounds = useQuery({
    queryKey: ["voting-rounds"],
    queryFn: () => fetchRounds(),
    initialData: initial as never,
  });

  const myVotes = useQuery({
    queryKey: ["my-votes"],
    queryFn: () => fetchMyVotes(),
    enabled: signedIn,
  });

  const list = (rounds.data ?? []) as unknown as Round[];
  const votedRounds = new Set((myVotes.data ?? []).map((row) => row.round_id));

  async function onVote(round: Round, nominee: Nominee) {
    setPendingId(nominee.id);
    try {
      const result = await vote({ data: { round_id: round.id, nominee_id: nominee.id } });
      toast[result.ok ? "success" : "error"](result.message);
      if (result.ok) {
        await Promise.all([
          queryClient.invalidateQueries({ queryKey: ["voting-rounds"] }),
          queryClient.invalidateQueries({ queryKey: ["my-votes"] }),
        ]);
      }
    } catch {
      toast.error("We couldn't record that vote. Please try again.");
    } finally {
      setPendingId(null);
    }
  }

  return (
    <PublicShell>
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        <span className="inline-flex rounded-full bg-gold/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-gold">
          People's Choice
        </span>
        <h1 className="mt-4 font-display text-3xl font-bold tracking-tight sm:text-5xl">
          The community decides
        </h1>
        <p className="mt-3 max-w-2xl text-muted-foreground">
          People's Choice awards are decided by ARISE members — one vote per person, per category.
          Editorial rankings are chosen separately by the ARISE desk.
        </p>

        {!signedIn ? (
          <div className="mt-6 flex flex-col gap-3 rounded-xl border border-border bg-card p-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-muted-foreground">Sign in to cast your vote.</p>
            <Button asChild>
              <Link to="/arise/auth" search={{ next: "/arise/people-choice" }}>
                Sign in to vote
              </Link>
            </Button>
          </div>
        ) : null}

        {list.length === 0 ? (
          <p className="mt-10 rounded-lg border border-dashed border-border p-8 text-center text-muted-foreground">
            No active People's Choice awards right now. Check back soon.
          </p>
        ) : (
          <div className="mt-10 space-y-12">
            {list.map((round) => {
              const alreadyVoted = votedRounds.has(round.id);
              const open = round.status === "open" && new Date(round.ends_at) > new Date();

              return (
                <section key={round.id}>
                  <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
                    <div className="min-w-0">
                      <h2 className="font-display text-2xl font-semibold">{round.title}</h2>
                      {round.description ? (
                        <p className="mt-1 text-sm text-muted-foreground">{round.description}</p>
                      ) : null}
                      <p className="mt-1 text-xs text-muted-foreground">
                        {open ? `Voting closes ${formatDate(round.ends_at)}` : "Voting closed"} ·{" "}
                        {round.totalVotes} vote{round.totalVotes === 1 ? "" : "s"}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-wide ${
                        open ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"
                      }`}
                    >
                      {open ? "Open" : "Closed"}
                    </span>
                  </div>

                  {round.nominees.length === 0 ? (
                    <p className="mt-4 rounded-lg border border-dashed border-border p-6 text-sm text-muted-foreground">
                      Nominees for this category are being finalised.
                    </p>
                  ) : (
                    <ul className="mt-5 grid gap-4 sm:grid-cols-2">
                      {round.nominees.map((nominee) => {
                        const share =
                          round.totalVotes > 0
                            ? Math.round((nominee.votes / round.totalVotes) * 100)
                            : 0;
                        return (
                          <li
                            key={nominee.id}
                            className="flex flex-col rounded-xl border border-border bg-card p-4"
                          >
                            <div className="flex items-center gap-3">
                              {nominee.image_url ? (
                                <img
                                  src={nominee.image_url}
                                  alt={nominee.name}
                                  loading="lazy"
                                  className="size-12 shrink-0 rounded-full object-cover"
                                />
                              ) : (
                                <span
                                  aria-hidden
                                  className="grid size-12 shrink-0 place-items-center rounded-full text-sm font-semibold text-white"
                                  style={{ backgroundImage: avatarGradient(nominee.name) }}
                                >
                                  {initials(nominee.name)}
                                </span>
                              )}
                              <div className="min-w-0">
                                <p className="truncate font-semibold">{nominee.name}</p>
                                {nominee.organization ? (
                                  <p className="truncate text-xs text-muted-foreground">
                                    {nominee.organization}
                                  </p>
                                ) : null}
                              </div>
                            </div>

                            {nominee.blurb ? (
                              <p className="mt-3 line-clamp-3 text-sm text-muted-foreground">
                                {nominee.blurb}
                              </p>
                            ) : null}

                            <div className="mt-4">
                              <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                                <div
                                  className="h-full rounded-full bg-primary"
                                  style={{ width: `${share}%` }}
                                />
                              </div>
                              <p className="mt-1.5 text-xs text-muted-foreground">
                                {nominee.votes} vote{nominee.votes === 1 ? "" : "s"} · {share}%
                              </p>
                            </div>

                            <Button
                              className="mt-4 w-full"
                              variant={alreadyVoted ? "outline" : "default"}
                              disabled={!open || !signedIn || alreadyVoted || pendingId === nominee.id}
                              onClick={() => onVote(round, nominee)}
                            >
                              {alreadyVoted
                                ? "You voted in this category"
                                : pendingId === nominee.id
                                  ? "Recording…"
                                  : open
                                    ? "Vote"
                                    : "Voting closed"}
                            </Button>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </section>
              );
            })}
          </div>
        )}
      </div>
    </PublicShell>
  );
}