import { createFileRoute, redirect } from "@tanstack/react-router";
import { z } from "zod";

export const Route = createFileRoute("/arise/auth")({
  ssr: false,
  validateSearch: z.object({ next: z.string().catch("/arise/admin") }),
  beforeLoad: ({ search }) => {
    throw redirect({ to: "/arise/login", search: { next: search.next }, replace: true });
  },
});
