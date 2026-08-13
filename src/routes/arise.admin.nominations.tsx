import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";

import { AdminShell } from "@/components/arise/admin-shell";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { adminListNominations, deleteNomination, setNominationStatus } from "@/lib/admin-community.functions";
import { formatDate } from "@/lib/arise-utils";

export const Route = createFileRoute("/arise/admin/nominations")({
  component: AdminNominations,
});

const TABS = ["pending", "approved", "featured", "rejected", "archived"] as const;
type Status = (typeof TABS)[number];

function AdminNominations() {
  const queryClient = useQueryClient();
  const list = useServerFn(adminListNominations);
  const setStatus = useServerFn(setNominationStatus);
  const remove = useServerFn(deleteNomination);
  const [tab, setTab] = useState<Status>("pending");
  const { data, isLoading } = useQuery({ queryKey: ["admin-nominations"], queryFn: () => list({}) });
  const refresh = () => queryClient.invalidateQueries({ queryKey: ["admin-nominations"] });

  const update = useMutation({
    mutationFn: (input: { id: string; status: Status }) => setStatus({ data: input }),
    onSuccess: async () => {
      toast.success("Nomination updated.");
      await refresh();
    },
    onError: () => toast.error("Something went wrong. Please try again."),
  });

  const drop = useMutation({
    mutationFn: (id: string) => remove({ data: { id } }),
    onSuccess: async () => {
      toast.success("Nomination deleted.");
      await refresh();
    },
    onError: () => toast.error("Something went wrong. Please try again."),
  });

  const rows = (data ?? []).filter((row) => row.status === tab);

  return (
    <AdminShell title="Nominations" description="Review community nominations before they go live.">
      <div className="flex flex-wrap gap-2">
        {TABS.map((item) => (
          <Button
            key={item}
            variant={tab === item ? "default" : "outline"}
            size="sm"
            onClick={() => setTab(item)}
            className="capitalize"
          >
            {item} ({(data ?? []).filter((row) => row.status === item).length})
          </Button>
        ))}
      </div>

      {isLoading ? (
        <div className="mt-6 space-y-3">
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
        </div>
      ) : rows.length ? (
        <ul className="mt-6 space-y-4">
          {rows.map((row) => (
            <li key={row.id} className="rounded-xl border border-border bg-card p-5">
              <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
                <div className="min-w-0">
                  <h2 className="font-display text-lg font-semibold">{row.nominee_name}</h2>
                  <p className="text-sm text-muted-foreground">
                    {[row.category, row.organization, row.location].filter(Boolean).join(" · ")}
                  </p>
                </div>
                <span className="shrink-0 text-xs text-muted-foreground">{formatDate(row.created_at)}</span>
              </div>
              <p className="mt-3 text-sm text-foreground/85">{row.description}</p>
              {row.link ? (
                <a
                  href={row.link}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="mt-2 inline-block break-all text-sm text-primary hover:underline"
                >
                  {row.link}
                </a>
              ) : null}
              <p className="mt-3 text-xs text-muted-foreground">
                Nominated by {row.nominator_name || "Anonymous"} · {row.nominator_email}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {TABS.filter((item) => item !== row.status).map((item) => (
                  <Button
                    key={item}
                    size="sm"
                    variant="outline"
                    className="capitalize"
                    disabled={update.isPending}
                    onClick={() => update.mutate({ id: row.id, status: item })}
                  >
                    Mark {item}
                  </Button>
                ))}
                <Button
                  size="sm"
                  variant="ghost"
                  className="text-destructive"
                  disabled={drop.isPending}
                  onClick={() => drop.mutate(row.id)}
                >
                  Delete
                </Button>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-8 rounded-xl border border-dashed border-border px-6 py-14 text-center text-muted-foreground">
          No {tab} nominations.
        </p>
      )}
    </AdminShell>
  );
}
