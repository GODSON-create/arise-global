import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";

import { AdminShell } from "@/components/arise/admin-shell";
import { Button } from "@/components/ui/button";
import { adminListRankings, deleteRankingEntry } from "@/lib/admin.functions";

export const Route = createFileRoute("/arise/admin/rankings")({
  component: AdminRankings,
});

function AdminRankings() {
  const queryClient = useQueryClient();
  const list = useServerFn(adminListRankings);
  const removeEntry = useServerFn(deleteRankingEntry);
  const { data } = useQuery({ queryKey: ["admin-rankings"], queryFn: () => list({}) });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => removeEntry({ data: { id } }),
    onSuccess: async () => {
      toast.success("Entry removed.");
      await queryClient.invalidateQueries({ queryKey: ["admin-rankings"] });
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const names = new Map<string, string>();
  (data?.founders ?? []).forEach((founder) => names.set(founder.id, founder.name));
  (data?.companies ?? []).forEach((company) => names.set(company.id, company.name));

  return (
    <AdminShell title="Rankings" description="Lists and their entries.">
      <div className="space-y-6">
        {(data?.rankings ?? []).map((ranking) => (
          <div key={ranking.id} className="rounded-xl border border-border bg-card">
            <div className="flex flex-wrap items-center gap-3 border-b border-border px-5 py-4">
              <h2 className="font-display text-lg font-semibold">{ranking.title}</h2>
              <span className="rounded-full bg-secondary px-2 py-0.5 text-xs font-medium">
                {ranking.published ? "Published" : "Draft"}
              </span>
              <span className="ml-auto text-sm text-muted-foreground">{ranking.period_label}</span>
            </div>
            <ul className="divide-y divide-border">
              {(data?.entries ?? [])
                .filter((entry) => entry.ranking_id === ranking.id)
                .map((entry) => (
                  <li key={entry.id} className="flex items-center gap-4 px-5 py-3 text-sm">
                    <span className="w-8 font-display font-bold text-gold">{entry.position}</span>
                    <span className="font-medium">
                      {names.get(entry.founder_id ?? entry.company_id ?? "") ??
                        entry.headline ??
                        "Untitled entry"}
                    </span>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="ml-auto text-destructive"
                      onClick={() => deleteMutation.mutate(entry.id)}
                    >
                      Remove
                    </Button>
                  </li>
                ))}
            </ul>
          </div>
        ))}
      </div>
    </AdminShell>
  );
}