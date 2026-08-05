import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { claimFirstAdmin, getAccessState } from "@/lib/admin.functions";

export const Route = createFileRoute("/arise/admin")({
  ssr: false,
  beforeLoad: async ({ location }) => {
    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) {
      throw redirect({ to: "/arise/auth", search: { next: location.pathname } });
    }
    return { user: data.user };
  },
  component: AdminGate,
});

function AdminGate() {
  const fetchAccess = useServerFn(getAccessState);
  const claim = useServerFn(claimFirstAdmin);
  const access = useQuery({ queryKey: ["admin-access"], queryFn: () => fetchAccess({}) });

  if (access.isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center text-muted-foreground">
        Checking access…
      </div>
    );
  }

  if (!access.data?.isAdmin) {
    return (
      <div className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-6 text-center">
        <h1 className="font-display text-3xl font-bold">Admin access required</h1>
        <p className="mt-3 text-sm text-muted-foreground">
          Your account isn't an ARISE admin yet. If you're setting this platform up for the first
          time, you can claim the first admin seat.
        </p>
        <Button
          className="mt-6"
          size="lg"
          onClick={async () => {
            const result = await claim({});
            toast[result.ok ? "success" : "error"](result.message);
            if (result.ok) await access.refetch();
          }}
        >
          Claim admin access
        </Button>
      </div>
    );
  }

  return <Outlet />;
}