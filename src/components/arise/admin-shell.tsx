import type { ReactNode } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import {
  BarChart3,
  Building2,
  Inbox,
  LayoutGrid,
  LogOut,
  Mail,
  Megaphone,
  Newspaper,
  Shield,
  Trophy,
  Users,
  Vote,
} from "lucide-react";

import { ThemeToggle } from "@/components/arise/theme-toggle";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";

const LINKS = [
  { to: "/arise/admin", label: "Overview", icon: BarChart3, exact: true },
  { to: "/arise/admin/articles", label: "Articles", icon: Newspaper, exact: false },
  { to: "/arise/admin/founders", label: "Founders", icon: Users, exact: false },
  { to: "/arise/admin/companies", label: "Companies", icon: Building2, exact: false },
  { to: "/arise/admin/rankings", label: "Rankings", icon: Trophy, exact: false },
  { to: "/arise/admin/shoutouts", label: "Spotlight", icon: Megaphone, exact: false },
  { to: "/arise/admin/nominations", label: "Nominations", icon: Inbox, exact: false },
  { to: "/arise/admin/voting", label: "People's Choice", icon: Vote, exact: false },
  { to: "/arise/admin/categories", label: "Categories", icon: LayoutGrid, exact: false },
  { to: "/arise/admin/messages", label: "Inbox", icon: Mail, exact: false },
  { to: "/arise/admin/subscribers", label: "Subscribers", icon: Mail, exact: false },
  { to: "/arise/admin/users", label: "Team & roles", icon: Shield, exact: false },
] as const;

export function AdminShell({
  title,
  description,
  actions,
  children,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  async function signOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    navigate({ to: "/arise/login", search: { next: "/arise/admin" }, replace: true });
  }

  return (
    <div className="flex min-h-screen bg-muted/30">
      <aside className="hidden w-60 shrink-0 flex-col border-r border-border bg-card p-4 md:flex">
        <Link to="/arise" className="mb-8 flex items-baseline gap-1.5 px-2">
          <span className="font-display text-xl font-bold text-primary">ARISE</span>
          <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-gold">CMS</span>
        </Link>
        <nav className="flex flex-1 flex-col gap-1">
          {LINKS.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              activeOptions={{ exact: link.exact }}
              activeProps={{ className: "bg-primary text-primary-foreground hover:bg-primary" }}
              className="flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium transition-colors hover:bg-accent"
            >
              <link.icon className="size-4" />
              {link.label}
            </Link>
          ))}
        </nav>
        <Button variant="ghost" size="sm" className="justify-start" onClick={signOut}>
          <LogOut /> Sign out
        </Button>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex flex-wrap items-center gap-3 border-b border-border bg-card px-6 py-4">
          <div className="min-w-0">
            <h1 className="font-display text-2xl font-semibold">{title}</h1>
            {description ? (
              <p className="text-sm text-muted-foreground">{description}</p>
            ) : null}
          </div>
          <div className="ml-auto flex items-center gap-2">
            {actions}
            <ThemeToggle />
            <Button asChild variant="outline" size="sm">
              <Link to="/arise">View site</Link>
            </Button>
          </div>
        </header>

        <nav className="flex gap-1 overflow-x-auto border-b border-border bg-card px-4 py-2 md:hidden">
          {LINKS.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              activeOptions={{ exact: link.exact }}
              activeProps={{ className: "bg-primary text-primary-foreground" }}
              className="whitespace-nowrap rounded-md px-3 py-1.5 text-sm font-medium"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}