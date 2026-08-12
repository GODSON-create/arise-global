import { createFileRoute, Link } from "@tanstack/react-router";
import { z } from "zod";

import { AuthForm } from "@/components/arise/auth-form";
import { PublicShell } from "@/components/arise/public-shell";

export const Route = createFileRoute("/arise/login")({
  ssr: false,
  validateSearch: z.object({ next: z.string().catch("/arise/account") }),
  head: () => ({
    meta: [
      { title: "Sign in — ARISE" },
      { name: "description", content: "Sign in to ARISE to nominate builders and vote in People's Choice." },
      { property: "og:title", content: "Sign in — ARISE" },
      { property: "og:description", content: "Sign in to ARISE to nominate builders and vote." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: LoginPage,
});

function LoginPage() {
  const { next } = Route.useSearch();
  return (
    <PublicShell>
      <AuthForm mode="signin" next={next} />
      <p className="pb-16 text-center text-sm text-muted-foreground">
        New to ARISE?{" "}
        <Link to="/arise/register" search={{ next }} className="font-medium text-primary hover:underline">
          Create an account
        </Link>
      </p>
    </PublicShell>
  );
}
