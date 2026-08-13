import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";

import { AdminShell } from "@/components/arise/admin-shell";
import { Button } from "@/components/ui/button";
import { adminListMessages, setMessageHandled } from "@/lib/admin-community.functions";
import { formatDate } from "@/lib/arise-utils";

export const Route = createFileRoute("/arise/admin/messages")({
  component: AdminMessages,
});

function AdminMessages() {
  const queryClient = useQueryClient();
  const list = useServerFn(adminListMessages);
  const mark = useServerFn(setMessageHandled);
  const { data } = useQuery({ queryKey: ["admin-messages"], queryFn: () => list({}) });

  const toggle = useMutation({
    mutationFn: (input: { id: string; handled: boolean }) => mark({ data: input }),
    onSuccess: async () => {
      toast.success("Message updated.");
      await queryClient.invalidateQueries({ queryKey: ["admin-messages"] });
    },
    onError: (error: Error) => toast.error(error.message),
  });

  return (
    <AdminShell title="Inbox" description="Messages sent through the ARISE contact form.">
      {data?.length ? (
        <ul className="space-y-4">
          {data.map((message) => (
            <li key={message.id} className="rounded-xl border border-border bg-card p-5">
              <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
                <div className="min-w-0">
                  <p className="truncate font-semibold">{message.subject || "No subject"}</p>
                  <p className="truncate text-sm text-muted-foreground">
                    {message.name} · {message.email}
                  </p>
                </div>
                <span className="shrink-0 text-xs text-muted-foreground">{formatDate(message.created_at)}</span>
              </div>
              <p className="mt-3 whitespace-pre-line text-sm text-foreground/85">{message.message}</p>
              <Button
                className="mt-4"
                size="sm"
                variant={message.handled ? "ghost" : "outline"}
                onClick={() => toggle.mutate({ id: message.id, handled: !message.handled })}
              >
                {message.handled ? "Mark unread" : "Mark handled"}
              </Button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="rounded-xl border border-dashed border-border px-6 py-14 text-center text-muted-foreground">
          No messages yet.
        </p>
      )}
    </AdminShell>
  );
}
