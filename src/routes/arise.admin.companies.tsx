import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";

import { AdminShell } from "@/components/arise/admin-shell";
import { Button } from "@/components/ui/button";
import { adminListCompanies, deleteCompany, saveCompany } from "@/lib/admin.functions";

export const Route = createFileRoute("/arise/admin/companies")({
  component: AdminCompanies,
});

function AdminCompanies() {
  const queryClient = useQueryClient();
  const list = useServerFn(adminListCompanies);
  const save = useServerFn(saveCompany);
  const remove = useServerFn(deleteCompany);
  const { data } = useQuery({ queryKey: ["admin-companies"], queryFn: () => list({}) });
  const refresh = () => queryClient.invalidateQueries({ queryKey: ["admin-companies"] });

  const toggle = useMutation({
    mutationFn: (company: { id: string; name: string; slug: string; featured: boolean }) =>
      save({
        data: { id: company.id, name: company.name, slug: company.slug, featured: !company.featured },
      }),
    onSuccess: async () => {
      toast.success("Company updated.");
      await refresh();
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => remove({ data: { id } }),
    onSuccess: async () => {
      toast.success("Company deleted.");
      await refresh();
    },
    onError: (error: Error) => toast.error(error.message),
  });

  return (
    <AdminShell title="Companies" description="Company profiles in the ARISE database.">
      <div className="overflow-hidden rounded-xl border border-border bg-card">
        <table className="w-full text-sm">
          <thead className="border-b border-border text-left text-muted-foreground">
            <tr>
              <th className="px-4 py-3 font-medium">Name</th>
              <th className="px-4 py-3 font-medium">Industry</th>
              <th className="px-4 py-3 font-medium">Featured</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {(data ?? []).map((company) => (
              <tr key={company.id}>
                <td className="px-4 py-3 font-medium">{company.name}</td>
                <td className="px-4 py-3 text-muted-foreground">{company.industry}</td>
                <td className="px-4 py-3">{company.featured ? "Yes" : "No"}</td>
                <td className="px-4 py-3 text-right">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() =>
                      toggle.mutate({
                        id: company.id,
                        name: company.name,
                        slug: company.slug,
                        featured: company.featured,
                      })
                    }
                  >
                    {company.featured ? "Unfeature" : "Feature"}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-destructive"
                    onClick={() => deleteMutation.mutate(company.id)}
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