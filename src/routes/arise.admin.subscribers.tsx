import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";

import { AdminShell } from "@/components/arise/admin-shell";
import { adminListSubscribers } from "@/lib/admin.functions";
import { formatDate } from "@/lib/arise-utils";

export const Route = createFileRoute("/arise/admin/subscribers")({
  component: AdminSubscribers,
});

function AdminSubscribers() {
  const list = useServerFn(adminListSubscribers);
  const { data } = useQuery({ queryKey: ["admin-subscribers"], queryFn: () => list({}) });

  return (
    <AdminShell title="Subscribers" description="People signed up to The ARISE Brief.">
      <div className="overflow-hidden rounded-xl border border-border bg-card">
        <table className="w-full text-sm">
          <thead className="border-b border-border text-left text-muted-foreground">
            <tr>
              <th className="px-4 py-3 font-medium">Email</th>
              <th className="px-4 py-3 font-medium">Joined</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {(data ?? []).map((subscriber) => (
              <tr key={subscriber.id}>
                <td className="px-4 py-3 font-medium">{subscriber.email}</td>
                <td className="px-4 py-3 text-muted-foreground">
                  {formatDate(subscriber.created_at)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminShell>
  );
}