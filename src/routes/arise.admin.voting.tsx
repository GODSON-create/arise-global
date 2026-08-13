import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";

import { AdminShell } from "@/components/arise/admin-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  adminListVoting,
  deleteVotingNominee,
  deleteVotingRound,
  saveVotingNominee,
  saveVotingRound,
} from "@/lib/admin-community.functions";
import { formatDate } from "@/lib/arise-utils";

export const Route = createFileRoute("/arise/admin/voting")({
  component: AdminVoting,
});

function slugify(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function AdminVoting() {
  const queryClient = useQueryClient();
  const list = useServerFn(adminListVoting);
  const saveRound = useServerFn(saveVotingRound);
  const dropRound = useServerFn(deleteVotingRound);
  const saveNominee = useServerFn(saveVotingNominee);
  const dropNominee = useServerFn(deleteVotingNominee);
  const { data } = useQuery({ queryKey: ["admin-voting"], queryFn: () => list({}) });
  const refresh = () => queryClient.invalidateQueries({ queryKey: ["admin-voting"] });

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("");
  const [nominee, setNominee] = useState<Record<string, string>>({});

  const createRound = useMutation({
    mutationFn: () => {
      const starts = new Date();
      const ends = new Date(starts.getTime() + 30 * 24 * 60 * 60 * 1000);
      return saveRound({
        data: {
          title: title.trim(),
          slug: slugify(title),
          category: category.trim() || null,
          description: null,
          cover_url: null,
          starts_at: starts.toISOString(),
          ends_at: ends.toISOString(),
          status: "draft",
        },
      });
    },
    onSuccess: async () => {
      toast.success("Voting round created.");
      setTitle("");
      setCategory("");
      await refresh();
    },
    onError: (error: Error) => toast.error(error.message || "Something went wrong."),
  });

  const changeStatus = useMutation({
    mutationFn: (round: {
      id: string;
      title: string;
      slug: string;
      category: string | null;
      description: string | null;
      cover_url: string | null;
      starts_at: string;
      ends_at: string;
      status: "draft" | "open" | "closed";
    }) => saveRound({ data: round }),
    onSuccess: async () => {
      toast.success("Round updated.");
      await refresh();
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const addNominee = useMutation({
    mutationFn: (input: { round_id: string; name: string; position: number }) =>
      saveNominee({
        data: {
          round_id: input.round_id,
          name: input.name,
          organization: null,
          blurb: null,
          image_url: null,
          position: input.position,
        },
      }),
    onSuccess: async () => {
      toast.success("Nominee added.");
      await refresh();
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const removeNominee = useMutation({
    mutationFn: (id: string) => dropNominee({ data: { id } }),
    onSuccess: async () => {
      toast.success("Nominee removed.");
      await refresh();
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const removeRound = useMutation({
    mutationFn: (id: string) => dropRound({ data: { id } }),
    onSuccess: async () => {
      toast.success("Round deleted.");
      await refresh();
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const votes = data?.votes ?? [];

  return (
    <AdminShell title="People's Choice" description="Create voting rounds, manage nominees and watch tallies.">
      <form
        className="grid gap-3 rounded-xl border border-border bg-card p-5 sm:grid-cols-[2fr_1fr_auto] sm:items-end"
        onSubmit={(event) => {
          event.preventDefault();
          if (title.trim().length < 2) return;
          createRound.mutate();
        }}
      >
        <div className="space-y-1.5">
          <Label htmlFor="round-title">Round title</Label>
          <Input id="round-title" value={title} onChange={(event) => setTitle(event.target.value)} required />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="round-category">Category</Label>
          <Input id="round-category" value={category} onChange={(event) => setCategory(event.target.value)} />
        </div>
        <Button type="submit" disabled={createRound.isPending}>
          Create round
        </Button>
      </form>

      <div className="mt-6 space-y-6">
        {(data?.rounds ?? []).map((round) => {
          const nominees = (data?.nominees ?? []).filter((item) => item.round_id === round.id);
          return (
            <div key={round.id} className="rounded-xl border border-border bg-card">
              <div className="flex flex-wrap items-center gap-3 border-b border-border px-5 py-4">
                <h2 className="font-display text-lg font-semibold">{round.title}</h2>
                <span className="rounded-full bg-secondary px-2 py-0.5 text-xs font-medium capitalize">
                  {round.status}
                </span>
                <span className="text-xs text-muted-foreground">
                  {formatDate(round.starts_at)} – {formatDate(round.ends_at)}
                </span>
                <div className="ml-auto flex flex-wrap gap-2">
                  {(["draft", "open", "closed"] as const)
                    .filter((status) => status !== round.status)
                    .map((status) => (
                      <Button
                        key={status}
                        size="sm"
                        variant="outline"
                        className="capitalize"
                        onClick={() =>
                          changeStatus.mutate({
                            id: round.id,
                            title: round.title,
                            slug: round.slug,
                            category: round.category,
                            description: round.description,
                            cover_url: round.cover_url,
                            starts_at: round.starts_at,
                            ends_at: round.ends_at,
                            status,
                          })
                        }
                      >
                        {status}
                      </Button>
                    ))}
                  <Button
                    size="sm"
                    variant="ghost"
                    className="text-destructive"
                    onClick={() => removeRound.mutate(round.id)}
                  >
                    Delete
                  </Button>
                </div>
              </div>

              <ul className="divide-y divide-border">
                {nominees.map((item) => (
                  <li key={item.id} className="flex flex-wrap items-center gap-3 px-5 py-3 text-sm">
                    <span className="w-6 font-display font-bold text-gold">{item.position}</span>
                    <span className="font-medium">{item.name}</span>
                    <span className="ml-auto text-muted-foreground">
                      {votes.filter((vote) => vote.nominee_id === item.id).length} votes
                    </span>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-destructive"
                      onClick={() => removeNominee.mutate(item.id)}
                    >
                      Remove
                    </Button>
                  </li>
                ))}
              </ul>

              <form
                className="flex flex-wrap items-end gap-3 border-t border-border px-5 py-4"
                onSubmit={(event) => {
                  event.preventDefault();
                  const name = (nominee[round.id] ?? "").trim();
                  if (name.length < 2) return;
                  addNominee.mutate({ round_id: round.id, name, position: nominees.length + 1 });
                  setNominee({ ...nominee, [round.id]: "" });
                }}
              >
                <div className="min-w-0 flex-1 space-y-1.5">
                  <Label htmlFor={`nominee-${round.id}`}>Add nominee</Label>
                  <Input
                    id={`nominee-${round.id}`}
                    value={nominee[round.id] ?? ""}
                    onChange={(event) => setNominee({ ...nominee, [round.id]: event.target.value })}
                  />
                </div>
                <Button type="submit" variant="outline">
                  Add
                </Button>
              </form>
            </div>
          );
        })}
      </div>
    </AdminShell>
  );
}
