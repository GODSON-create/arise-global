import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";

import { AdminShell } from "@/components/arise/admin-shell";
import { Button } from "@/components/ui/button";
import { adminListFounders, deleteFounder, saveFounder } from "@/lib/admin.functions";

export const Route = createFileRoute("/arise/admin/founders")({
  component: AdminFounders,
});

function AdminFounders() {
  const queryClient = useQueryClient();
  const list = useServerFn(adminListFounders);
  const save = useServerFn(saveFounder);
  const remove = useServerFn(deleteFounder);
  const { data } = useQuery({ queryKey: ["admin-founders"], queryFn: () => list({}) });

  const refresh = () => queryClient.invalidateQueries({ queryKey: ["admin-founders"] });

  const toggle = useMutation({
    mutationFn: (founder: { id: string; name: string; slug: string; featured: boolean }) =>
      save({
        data: {
          id: founder.id,
          name: founder.name,
          slug: founder.slug,
          featured: !founder.featured,
          achievements: [],
        },
      }),
    onSuccess: async () => {
      toast.success("Founder updated.");
      await refresh();
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => remove({ data: { id } }),
    onSuccess: async () => {
      toast.success("Founder deleted.");
      await refresh();
    },
    onError: (error: Error) => toast.error(error.message),
  });

  return (
    <AdminShell title="Founders" description="Profiles featured across ARISE.">
      <div className="overflow-hidden rounded-xl border border-border bg-card">
        <table className="w-full text-sm">
          <thead className="border-b border-border text-left text-muted-foreground">
            <tr>
              <th className="px-4 py-3 font-medium">Name</th>
              <th className="px-4 py-3 font-medium">Company</th>
              <th className="px-4 py-3 font-medium">Featured</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {(data?.founders ?? []).map((founder) => (
              <tr key={founder.id}>
                <td className="px-4 py-3 font-medium">{founder.name}</td>
                <td className="px-4 py-3 text-muted-foreground">{founder.company_name}</td>
                <td className="px-4 py-3">{founder.featured ? "Yes" : "No"}</td>
                <td className="px-4 py-3 text-right">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() =>
                      toggle.mutate({
                        id: founder.id,
                        name: founder.name,
                        slug: founder.slug,
                        featured: founder.featured,
                      })
                    }
                  >
                    {founder.featured ? "Unfeature" : "Feature"}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-destructive"
                    onClick={() => deleteMutation.mutate(founder.id)}
                  >
                    Delete
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminShell>
  );
}