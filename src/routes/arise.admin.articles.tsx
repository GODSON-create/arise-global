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
import { adminListArticles, deleteArticle, saveArticle } from "@/lib/admin.functions";
import { formatDate } from "@/lib/arise-utils";

export const Route = createFileRoute("/arise/admin/articles")({
  component: AdminArticles,
});

type Draft = {
  id?: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  cover_url: string;
  author_name: string;
  read_minutes: number;
  status: "draft" | "published";
  featured: boolean;
  trending: boolean;
  category_id: string;
};

const EMPTY: Draft = {
  title: "",
  slug: "",
  excerpt: "",
  content: "",
  cover_url: "",
  author_name: "ARISE Newsroom",
  read_minutes: 4,
  status: "draft",
  featured: false,
  trending: false,
  category_id: "",
};

function AdminArticles() {
  const queryClient = useQueryClient();
  const list = useServerFn(adminListArticles);
  const save = useServerFn(saveArticle);
  const remove = useServerFn(deleteArticle);
  const [draft, setDraft] = useState<Draft | null>(null);

  const { data } = useQuery({ queryKey: ["admin-articles"], queryFn: () => list({}) });

  const saveMutation = useMutation({
    mutationFn: (values: Draft) =>
      save({
        data: {
          ...(values.id ? { id: values.id } : {}),
          title: values.title,
          slug: values.slug,
          excerpt: values.excerpt || null,
          content: values.content,
          cover_url: values.cover_url || null,
          author_name: values.author_name,
          read_minutes: Number(values.read_minutes) || 4,
          status: values.status,
          featured: values.featured,
          trending: values.trending,
          category_id: values.category_id || null,
          tags: [],
        },
      }),
    onSuccess: async () => {
      toast.success("Article saved.");
      setDraft(null);
      await queryClient.invalidateQueries({ queryKey: ["admin-articles"] });
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => remove({ data: { id } }),
    onSuccess: async () => {
      toast.success("Article deleted.");
      await queryClient.invalidateQueries({ queryKey: ["admin-articles"] });
    },
    onError: (error: Error) => toast.error(error.message),
  });

  return (
    <AdminShell
      title="Articles"
      description="Write, publish and curate the ARISE newsroom."
      actions={<Button onClick={() => setDraft({ ...EMPTY })}>New article</Button>}
    >
      {draft ? (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            saveMutation.mutate(draft);
          }}
          className="mb-8 grid gap-4 rounded-xl border border-border bg-card p-6 md:grid-cols-2"
        >
          <Field label="Title">
            <Input
              required
              value={draft.title}
              onChange={(event) =>
                setDraft({
                  ...draft,
                  title: event.target.value,
                  slug:
                    draft.id || draft.slug
                      ? draft.slug
                      : event.target.value
                          .toLowerCase()
                          .replace(/[^a-z0-9]+/g, "-")
                          .replace(/^-|-$/g, ""),
                })
              }
            />
          </Field>
          <Field label="Slug">
            <Input
              required
              value={draft.slug}
              onChange={(event) => setDraft({ ...draft, slug: event.target.value })}
            />
          </Field>
          <Field label="Cover image URL">
            <Input
              value={draft.cover_url}
              onChange={(event) => setDraft({ ...draft, cover_url: event.target.value })}
            />
          </Field>
          <Field label="Author">
            <Input
              value={draft.author_name}
              onChange={(event) => setDraft({ ...draft, author_name: event.target.value })}
            />
          </Field>
          <Field label="Category">
            <select
              value={draft.category_id}
              onChange={(event) => setDraft({ ...draft, category_id: event.target.value })}
              className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
            >
              <option value="">No category</option>
              {(data?.categories ?? []).map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Status">
            <select
              value={draft.status}
              onChange={(event) =>
                setDraft({ ...draft, status: event.target.value as Draft["status"] })
              }
              className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
            >
              <option value="draft">Draft</option>
              <option value="published">Published</option>
            </select>
          </Field>
          <div className="md:col-span-2">
            <Field label="Excerpt">
              <Textarea
                rows={2}
                value={draft.excerpt}
                onChange={(event) => setDraft({ ...draft, excerpt: event.target.value })}
              />
            </Field>
          </div>
          <div className="md:col-span-2">
            <Field label="Body">
              <Textarea
                rows={10}
                value={draft.content}
                onChange={(event) => setDraft({ ...draft, content: event.target.value })}
                placeholder={"Paragraphs separated by blank lines. Use ## for headings."}
              />
            </Field>
          </div>
          <div className="flex flex-wrap items-center gap-6 md:col-span-2">
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={draft.featured}
                onChange={(event) => setDraft({ ...draft, featured: event.target.checked })}
              />
              Featured
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={draft.trending}
                onChange={(event) => setDraft({ ...draft, trending: event.target.checked })}
              />
              Trending
            </label>
            <label className="flex items-center gap-2 text-sm">
              Read time
              <Input
                type="number"
                min={1}
                className="w-20"
                value={draft.read_minutes}
                onChange={(event) =>
                  setDraft({ ...draft, read_minutes: Number(event.target.value) })
                }
              />
            </label>
            <div className="ml-auto flex gap-2">
              <Button type="button" variant="outline" onClick={() => setDraft(null)}>
                Cancel
              </Button>
              <Button type="submit" disabled={saveMutation.isPending}>
                {saveMutation.isPending ? "Saving…" : "Save article"}
              </Button>
            </div>
          </div>
        </form>
      ) : null}

      <div className="overflow-hidden rounded-xl border border-border bg-card">
        <table className="w-full text-sm">
          <thead className="border-b border-border text-left text-muted-foreground">
            <tr>
              <th className="px-4 py-3 font-medium">Title</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Updated</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {(data?.articles ?? []).map((article) => (
              <tr key={article.id}>
                <td className="px-4 py-3 font-medium">{article.title}</td>
                <td className="px-4 py-3">{article.status}</td>
                <td className="px-4 py-3 text-muted-foreground">{formatDate(article.updated_at)}</td>
                <td className="px-4 py-3 text-right">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() =>
                      setDraft({
                        id: article.id,
                        title: article.title,
                        slug: article.slug,
                        excerpt: article.excerpt ?? "",
                        content: article.content ?? "",
                        cover_url: article.cover_url ?? "",
                        author_name: article.author_name,
                        read_minutes: article.read_minutes,
                        status: article.status === "published" ? "published" : "draft",
                        featured: article.featured,
                        trending: article.trending,
                        category_id: article.category_id ?? "",
                      })
                    }
                  >
                    Edit
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-destructive"
                    onClick={() => deleteMutation.mutate(article.id)}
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

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label>{label}</Label>
      {children}
    </div>
  );
}