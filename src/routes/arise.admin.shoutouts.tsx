import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";

import { AdminShell } from "@/components/arise/admin-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { adminListShoutouts, deleteShoutout, saveShoutout, saveShoutoutBatch } from "@/lib/admin-community.functions";
import { formatDate } from "@/lib/arise-utils";

export const Route = createFileRoute("/arise/admin/shoutouts")({
  component: AdminShoutouts,
});

const today = () => new Date().toISOString().slice(0, 10);

function AdminShoutouts() {
  const queryClient = useQueryClient();
  const list = useServerFn(adminListShoutouts);
  const save = useServerFn(saveShoutout);
  const saveBatch = useServerFn(saveShoutoutBatch);
  const remove = useServerFn(deleteShoutout);
  const { data } = useQuery({ queryKey: ["admin-shoutouts"], queryFn: () => list({}) });
  const refresh = () => queryClient.invalidateQueries({ queryKey: ["admin-shoutouts"] });

  const [form, setForm] = useState({
    name: "",
    company: "",
    category: "",
    location: "",
    blurb: "",
    link: "",
    image_url: "",
    shoutout_date: today(),
  });
  const [bulk, setBulk] = useState("");

  const create = useMutation({
    mutationFn: () =>
      save({
        data: {
          name: form.name.trim(),
          company: form.company.trim() || null,
          category: form.category.trim() || null,
          location: form.location.trim() || null,
          blurb: form.blurb.trim() || null,
          link: form.link.trim() || null,
          image_url: form.image_url.trim() || null,
          shoutout_date: form.shoutout_date,
          featured: false,
          published: true,
        },
      }),
    onSuccess: async () => {
      toast.success("Shoutout published.");
      setForm({ ...form, name: "", company: "", location: "", blurb: "", link: "", image_url: "" });
      await refresh();
    },
    onError: (error: Error) => toast.error(error.message || "Something went wrong."),
  });

  const importBulk = useMutation({
    mutationFn: () => {
      const rows = bulk
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean)
        .map((line) => {
          const [name, company, category, location, blurb] = line.split("|").map((part) => part?.trim() ?? "");
          return {
            name: name ?? "",
            company: company || null,
            category: category || null,
            location: location || null,
            blurb: blurb || null,
            image_url: null,
            link: null,
            shoutout_date: form.shoutout_date,
            featured: false,
            published: true,
          };
        })
        .filter((row) => row.name.length > 1);
      if (!rows.length) throw new Error("Add at least one valid line.");
      return saveBatch({ data: { rows } });
    },
    onSuccess: async () => {
      toast.success("Batch imported.");
      setBulk("");
      await refresh();
    },
    onError: (error: Error) => toast.error(error.message || "Import failed."),
  });

  const drop = useMutation({
    mutationFn: (id: string) => remove({ data: { id } }),
    onSuccess: async () => {
      toast.success("Shoutout removed.");
      await refresh();
    },
    onError: () => toast.error("Could not delete that shoutout."),
  });

  return (
    <AdminShell title="Builder Spotlight" description="Publish daily recognitions for Africa's builders.">
      <div className="grid gap-6 lg:grid-cols-2">
        <form
          className="space-y-3 rounded-xl border border-border bg-card p-5"
          onSubmit={(event) => {
            event.preventDefault();
            create.mutate();
          }}
        >
          <h2 className="font-display text-lg font-semibold">New shoutout</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="so-name">Name</Label>
              <Input id="so-name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="so-company">Company</Label>
              <Input id="so-company" value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="so-category">Category</Label>
              <Input id="so-category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="so-location">Location</Label>
              <Input id="so-location" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="so-date">Date</Label>
              <Input
                id="so-date"
                type="date"
                value={form.shoutout_date}
                onChange={(e) => setForm({ ...form, shoutout_date: e.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="so-link">Link</Label>
              <Input id="so-link" value={form.link} onChange={(e) => setForm({ ...form, link: e.target.value })} />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="so-image">Image URL</Label>
            <Input id="so-image" value={form.image_url} onChange={(e) => setForm({ ...form, image_url: e.target.value })} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="so-blurb">Why they're being recognised</Label>
            <Textarea id="so-blurb" rows={3} value={form.blurb} onChange={(e) => setForm({ ...form, blurb: e.target.value })} />
          </div>
          <Button type="submit" disabled={create.isPending}>
            {create.isPending ? "Publishing…" : "Publish shoutout"}
          </Button>
        </form>

        <form
          className="space-y-3 rounded-xl border border-border bg-card p-5"
          onSubmit={(event) => {
            event.preventDefault();
            importBulk.mutate();
          }}
        >
          <h2 className="font-display text-lg font-semibold">Bulk entry</h2>
          <p className="text-sm text-muted-foreground">
            One builder per line: Name | Company | Category | Location | Blurb
          </p>
          <Textarea rows={10} value={bulk} onChange={(event) => setBulk(event.target.value)} aria-label="Bulk shoutouts" />
          <Button type="submit" variant="outline" disabled={importBulk.isPending}>
            {importBulk.isPending ? "Importing…" : "Import batch"}
          </Button>
        </form>
      </div>

      <div className="mt-8 overflow-hidden rounded-xl border border-border bg-card">
        <ul className="divide-y divide-border">
          {(data ?? []).map((row) => (
            <li key={row.id} className="flex flex-wrap items-center gap-3 px-5 py-3 text-sm">
              <span className="font-medium">{row.name}</span>
              <span className="text-muted-foreground">{[row.company, row.category].filter(Boolean).join(" · ")}</span>
              <span className="ml-auto text-xs text-muted-foreground">{formatDate(row.shoutout_date)}</span>
              <Button variant="ghost" size="sm" className="text-destructive" onClick={() => drop.mutate(row.id)}>
                Delete
              </Button>
            </li>
          ))}
        </ul>
      </div>
    </AdminShell>
  );
}
