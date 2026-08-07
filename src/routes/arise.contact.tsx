import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";

import { PublicShell } from "@/components/arise/public-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { sendContactMessage } from "@/lib/community.functions";

export const Route = createFileRoute("/arise/contact")({
  head: () => ({
    meta: [
      { title: "Contact ARISE" },
      {
        name: "description",
        content: "Reach the ARISE editorial desk with story tips, partnership requests and corrections.",
      },
      { property: "og:title", content: "Contact ARISE" },
      { property: "og:description", content: "Reach the ARISE editorial desk." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ContactPage,
});

function ContactPage() {
  const send = useServerFn(sendContactMessage);
  const [pending, setPending] = useState(false);
  const [sent, setSent] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setPending(true);
    try {
      const result = await send({ data: { ...form, subject: form.subject || null } });
      if (result.ok) {
        setSent(true);
        setForm({ name: "", email: "", subject: "", message: "" });
      }
      toast[result.ok ? "success" : "error"](result.message);
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <PublicShell>
      <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6 sm:py-16 lg:px-8">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">Contact</p>
        <h1 className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-4xl">
          Talk to the ARISE desk
        </h1>
        <p className="mt-3 text-muted-foreground">
          Story tips, corrections, partnerships and campus programmes.
        </p>

        {sent ? (
          <div className="mt-8 rounded-xl border border-primary/40 bg-primary/5 p-6">
            <p className="font-medium">Message sent.</p>
            <p className="mt-1 text-sm text-muted-foreground">
              We read everything that reaches the desk and reply when a response is needed.
            </p>
            <Button variant="outline" className="mt-4" onClick={() => setSent(false)}>
              Send another
            </Button>
          </div>
        ) : (
          <form onSubmit={onSubmit} className="mt-8 space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="name">Name</Label>
              <Input
                id="name"
                required
                minLength={2}
                value={form.name}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                required
                value={form.email}
                onChange={(event) => setForm({ ...form, email: event.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="subject">Subject</Label>
              <Input
                id="subject"
                value={form.subject}
                onChange={(event) => setForm({ ...form, subject: event.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="message">Message</Label>
              <Textarea
                id="message"
                required
                minLength={10}
                rows={6}
                value={form.message}
                onChange={(event) => setForm({ ...form, message: event.target.value })}
              />
            </div>
            <Button type="submit" size="lg" className="w-full" disabled={pending}>
              {pending ? "Sending…" : "Send message"}
            </Button>
          </form>
        )}
      </div>
    </PublicShell>
  );
}