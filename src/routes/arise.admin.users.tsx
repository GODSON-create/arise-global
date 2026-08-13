import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";

import { AdminShell } from "@/components/arise/admin-shell";
import { Button } from "@/components/ui/button";
import { adminListUsers, setUserRole } from "@/lib/admin-community.functions";
import { formatDate } from "@/lib/arise-utils";

export const Route = createFileRoute("/arise/admin/users")({
  component: AdminUsers,
});

const ROLES = ["admin", "editor", "moderator"] as const;

function AdminUsers() {
  const queryClient = useQueryClient();
  const list = useServerFn(adminListUsers);
  const setRole = useServerFn(setUserRole);
  const { data } = useQuery({ queryKey: ["admin-users"], queryFn: () => list({}) });

  const change = useMutation({
    mutationFn: (input: { user_id: string; role: (typeof ROLES)[number]; grant: boolean }) =>
      setRole({ data: input }),
    onSuccess: async (result) => {
      toast[result.ok ? "success" : "error"](result.message);
      await queryClient.invalidateQueries({ queryKey: ["admin-users"] });
    },
    onError: (error: Error) => toast.error(error.message),
  });

  return (
    <AdminShell title="Team & roles" description="Grant editorial and moderation access.">
      <div className="overflow-x-auto rounded-xl border border-border bg-card">
        <table className="w-full min-w-[640px] text-sm">
          <thead className="border-b border-border text-left text-muted-foreground">
            <tr>
              <th className="px-4 py-3 font-medium">Email</th>
              <th className="px-4 py-3 font-medium">Joined</th>
              <th className="px-4 py-3 font-medium">Roles</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {(data ?? []).map((user) => (
              <tr key={user.id}>
                <td className="px-4 py-3 font-medium">{user.email}</td>
                <td className="px-4 py-3 text-muted-foreground">{formatDate(user.created_at)}</td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-2">
                    {ROLES.map((role) => {
                      const active = user.roles.includes(role);
                      return (
                        <Button
                          key={role}
                          size="sm"
                          variant={active ? "default" : "outline"}
                          className="capitalize"
                          disabled={change.isPending}
                          onClick={() => change.mutate({ user_id: user.id, role, grant: !active })}
                        >
                          {role}
                        </Button>
                      );
                    })}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminShell>
  );
}
