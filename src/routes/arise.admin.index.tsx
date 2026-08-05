import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";

import { AdminShell } from "@/components/arise/admin-shell";
import { getAdminOverview } from "@/lib/admin.functions";
import { formatDate } from "@/lib/arise-utils";

export const Route = createFileRoute("/arise/admin/")({
  component: AdminOverview,
});

function AdminOverview() {
  const fetchOverview = useServerFn(getAdminOverview);
  const { data } = useQuery({ queryKey: ["admin-overview"], queryFn: () => fetchOverview({}) });
  const counts = data?.counts;

  const cards = [
    { label: "Articles", value: counts?.articles },
    { label: "Drafts", value: counts?.drafts },
    { label: "Founders", value: counts?.founders },
    { label: "Companies", value: counts?.companies },
    { label: "Rankings", value: counts?.rankings },
    { label: "Subscribers", value: counts?.subscribers },
  ];

  return (
    <AdminShell title="Overview" description="Everything published on ARISE at a glance.">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((card) => (
          <div key={card.label} className="rounded-xl border border-border bg-card p-5">
            <p className="text-sm text-muted-foreground">{card.label}</p>
            <p className="mt-1 font-display text-3xl font-bold">{card.value ?? "—"}</p>
          </div>
        ))}
      </div>

      <div className="mt-8 rounded-xl border border-border bg-card">
        <div className="border-b border-border px-5 py-4">
          <h2 className="font-display text-lg font-semibold">Recently updated</h2>
        </div>
        <ul className="divide-y divide-border">
          {(data?.recent ?? []).map((item) => (
            <li key={item.id} className="flex flex-wrap items-center gap-3 px-5 py-3 text-sm">
              <span className="font-medium">{item.title}</span>
              <span
                className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                  item.status === "published"
                    ? "bg-primary/10 text-primary"
                    : "bg-secondary text-secondary-foreground"
                }`}
              >
                {item.status}
              </span>
              <span className="ml-auto text-muted-foreground">{formatDate(item.updated_at)}</span>
            </li>
          ))}
        </ul>
      </div>

      <Link to="/arise/admin/articles" className="mt-6 inline-block font-semibold text-primary hover:underline">
        Manage articles
      </Link>
    </AdminShell>
  );
}