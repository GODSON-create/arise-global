import { createFileRoute, Link } from "@tanstack/react-router";
import { z } from "zod";

import { AuthForm } from "@/components/arise/auth-form";
import { PublicShell } from "@/components/arise/public-shell";

export const Route = createFileRoute("/arise/register")({
  ssr: false,
  validateSearch: z.object({ next: z.string().catch("/arise/account") }),
  head: () => ({
    meta: [
      { title: "Create an account — ARISE" },
      { name: "description", content: "Create an ARISE account to nominate builders and vote in People's Choice." },
      { property: "og:title", content: "Create an account — ARISE" },
      { property: "og:description", content: "Join ARISE to nominate builders and vote." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: RegisterPage,
});

function RegisterPage() {
  const { next } = Route.useSearch();
  return (
    <PublicShell>
      <AuthForm mode="signup" next={next} />
      <p className="pb-16 text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link to="/arise/login" search={{ next }} className="font-medium text-primary hover:underline">
          Sign in
        </Link>
      </p>
    </PublicShell>
  );
}
