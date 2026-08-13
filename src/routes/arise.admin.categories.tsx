import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";

import { AdminShell } from "@/components/arise/admin-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { adminListCategories, deleteCategory, saveCategory } from "@/lib/admin-community.functions";

export const Route = createFileRoute("/arise/admin/categories")({
  component: AdminCategories,
});

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function AdminCategories() {
  const queryClient = useQueryClient();
  const list = useServerFn(adminListCategories);
  const save = useServerFn(saveCategory);
  const remove = useServerFn(deleteCategory);
  const { data } = useQuery({ queryKey: ["admin-categories"], queryFn: () => list({}) });
  const refresh = () => queryClient.invalidateQueries({ queryKey: ["admin-categories"] });

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  const create = useMutation({
    mutationFn: () =>
      save({
        data: {
          name: name.trim(),
          slug: slugify(name),
          description: description.trim() || null,
          accent: "emerald",
          sort_order: (data?.length ?? 0) + 1,
        },
      }),
    onSuccess: async () => {
      toast.success("Category created.");
      setName("");
      setDescription("");
      await refresh();
    },
    onError: (error: Error) => toast.error(error.message || "Something went wrong."),
  });

  const drop = useMutation({
    mutationFn: (id: string) => remove({ data: { id } }),
    onSuccess: async () => {
      toast.success("Category deleted.");
      await refresh();
    },
    onError: () => toast.error("Category is still in use or could not be deleted."),
  });

  return (
    <AdminShell title="Categories" description="Editorial sections powering ARISE navigation.">
      <form
        className="grid gap-3 rounded-xl border border-border bg-card p-5 sm:grid-cols-[1fr_2fr_auto] sm:items-end"
        onSubmit={(event) => {
          event.preventDefault();
          if (name.trim().length < 2) return;
          create.mutate();
        }}
      >
        <div className="space-y-1.5">
          <Label htmlFor="category-name">Name</Label>
          <Input id="category-name" value={name} onChange={(event) => setName(event.target.value)} required />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="category-description">Description</Label>
          <Input
            id="category-description"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
          />
        </div>
        <Button type="submit" disabled={create.isPending}>
          {create.isPending ? "Adding…" : "Add category"}
        </Button>
      </form>

      {data?.length ? (
        <ul className="mt-6 divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
          {data.map((category) => (
            <li key={category.id} className="flex flex-wrap items-center gap-3 px-5 py-3 text-sm">
              <span className="font-medium">{category.name}</span>
              <span className="text-muted-foreground">/{category.slug}</span>
              <Button
                variant="ghost"
                size="sm"
                className="ml-auto text-destructive"
                onClick={() => drop.mutate(category.id)}
              >
                Delete
              </Button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-8 rounded-xl border border-dashed border-border px-6 py-14 text-center text-muted-foreground">
          No categories yet.
        </p>
      )}
    </AdminShell>
  );
}
