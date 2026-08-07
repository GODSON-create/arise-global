import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";

import { PublicShell } from "@/components/arise/public-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { submitNomination } from "@/lib/community.functions";

const CATEGORIES = [
  "Founder",
  "Startup",
  "Innovator",
  "Impactpreneur",
  "Student Founder",
  "Creator",
  "Community Builder",
];

export const Route = createFileRoute("/arise/nominate")({
  head: () => ({
    meta: [
      { title: "Nominate a builder — ARISE" },
      {
        name: "description",
        content:
          "Nominate a founder, startup, innovator, student founder or community builder for ARISE recognition.",
      },
      { property: "og:title", content: "Nominate a builder — ARISE" },
      { property: "og:description", content: "Tell ARISE who deserves recognition." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: NominatePage,
});

const EMPTY = {
  nominee_name: "",
  category: CATEGORIES[0] as string,
  organization: "",
  location: "",
  description: "",
  link: "",
  photo_url: "",
  nominator_name: "",
  nominator_email: "",
};

function NominatePage() {
  const submit = useServerFn(submitNomination);
  const [form, setForm] = useState(EMPTY);
  const [pending, setPending] = useState(false);
  const [done, setDone] = useState(false);

  function update(key: keyof typeof EMPTY, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setPending(true);
    try {
      const result = await submit({
        data: {
          nominee_name: form.nominee_name,
          category: form.category,
          organization: form.organization || null,
          location: form.location || null,
          description: form.description,
          link: form.link || null,
          photo_url: form.photo_url || null,
          nominator_name: form.nominator_name || null,
          nominator_email: form.nominator_email,
        },
      });
      if (result.ok) {
        setDone(true);
        setForm(EMPTY);
      }
      toast[result.ok ? "success" : "error"](result.message);
    } catch {
      toast.error("Please check the form and try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <PublicShell>
      <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6 sm:py-16 lg:px-8">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">Recognition</p>
        <h1 className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-4xl">
          Nominate a builder
        </h1>
        <p className="mt-3 text-muted-foreground">
          Nominations are reviewed by ARISE editors. Approved nominees can appear in the Builder
          Spotlight, editorial rankings or a People's Choice voting round.
        </p>

        {done ? (
          <div className="mt-8 rounded-xl border border-primary/40 bg-primary/5 p-6">
            <p className="font-medium">Nomination received.</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Our editors review every submission before it is published.
            </p>
            <div className="mt-4 flex flex-col gap-2 sm:flex-row">
              <Button variant="outline" onClick={() => setDone(false)}>
                Nominate someone else
              </Button>
              <Button asChild>
                <Link to="/arise/people-choice">See People's Choice</Link>
              </Button>
            </div>
          </div>
        ) : (
          <form onSubmit={onSubmit} className="mt-8 space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="nominee">Nominee name</Label>
              <Input
                id="nominee"
                required
                minLength={2}
                value={form.nominee_name}
                onChange={(event) => update("nominee_name", event.target.value)}
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="category">Category</Label>
                <select
                  id="category"
                  value={form.category}
                  onChange={(event) => update("category", event.target.value)}
                  className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                >
                  {CATEGORIES.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="organization">Organization</Label>
                <Input
                  id="organization"
                  value={form.organization}
                  onChange={(event) => update("organization", event.target.value)}
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="location">Location</Label>
              <Input
                id="location"
                value={form.location}
                onChange={(event) => update("location", event.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="description">Why does this person deserve recognition?</Label>
              <Textarea
                id="description"
                required
                minLength={20}
                rows={5}
                value={form.description}
                onChange={(event) => update("description", event.target.value)}
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="link">Website or social link</Label>
                <Input
                  id="link"
                  type="url"
                  placeholder="https://"
                  value={form.link}
                  onChange={(event) => update("link", event.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="photo">Photo URL</Label>
                <Input
                  id="photo"
                  type="url"
                  placeholder="https://"
                  value={form.photo_url}
                  onChange={(event) => update("photo_url", event.target.value)}
                />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="nominator">Your name</Label>
                <Input
                  id="nominator"
                  value={form.nominator_name}
                  onChange={(event) => update("nominator_name", event.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="nominator-email">Your email</Label>
                <Input
                  id="nominator-email"
                  type="email"
                  required
                  value={form.nominator_email}
                  onChange={(event) => update("nominator_email", event.target.value)}
                />
              </div>
            </div>
            <Button type="submit" size="lg" className="w-full" disabled={pending}>
              {pending ? "Submitting…" : "Submit nomination"}
            </Button>
          </form>
        )}
      </div>
    </PublicShell>
  );
}