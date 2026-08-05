import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { subscribeNewsletter } from "@/lib/arise.functions";

export function Newsletter() {
  const subscribe = useServerFn(subscribeNewsletter);
  const [email, setEmail] = useState("");
  const [pending, setPending] = useState(false);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setPending(true);
    try {
      const result = await subscribe({ data: { email } });
      if (result.ok) setEmail("");
      toast[result.ok ? "success" : "error"](result.message);
    } catch {
      toast.error("Please enter a valid email address.");
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="hero-gradient rounded-2xl px-6 py-12 text-center sm:px-12">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">The ARISE Brief</p>
      <h2 className="mx-auto mt-3 max-w-2xl font-display text-3xl font-semibold text-white sm:text-4xl">
        Africa's builders, in your inbox every week.
      </h2>
      <p className="mx-auto mt-3 max-w-xl text-sm text-white/70">
        One email. The stories, founders and companies that actually moved.
      </p>
      <form onSubmit={onSubmit} className="mx-auto mt-7 flex max-w-md flex-col gap-3 sm:flex-row">
        <Input
          type="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="you@company.com"
          aria-label="Email address"
          className="h-12 border-white/25 bg-white/10 text-white placeholder:text-white/50"
        />
        <Button type="submit" variant="gold" size="xl" disabled={pending}>
          {pending ? "Joining…" : "Subscribe"}
        </Button>
      </form>
    </section>
  );
}