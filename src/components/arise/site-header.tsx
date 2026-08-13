import { useEffect, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { Menu, Search, User } from "lucide-react";

import { ThemeToggle } from "@/components/arise/theme-toggle";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { supabase } from "@/integrations/supabase/client";

const PRIMARY = [
  { to: "/arise/news", label: "News" },
  { to: "/arise/founders", label: "Founders" },
  { to: "/arise/companies", label: "Companies" },
  { to: "/arise/rankings", label: "Rankings" },
  { to: "/arise/people-choice", label: "People's Choice" },
  { to: "/arise/nominate", label: "Nominate" },
] as const;

const DRAWER = [
  { to: "/arise", label: "Home" },
  ...PRIMARY,
  { to: "/arise/shoutouts", label: "Builder Spotlight" },
  { to: "/arise/categories", label: "Categories" },
  { to: "/arise/about", label: "About" },
  { to: "/arise/contact", label: "Contact" },
] as const;

export function SiteHeader() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [term, setTerm] = useState("");
  const [signedIn, setSignedIn] = useState<boolean | null>(null);

  useEffect(() => {
    let active = true;
    supabase.auth.getSession().then(({ data }) => {
      if (active) setSignedIn(Boolean(data.session));
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setSignedIn(Boolean(session));
    });
    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  function submitSearch(event: React.FormEvent) {
    event.preventDefault();
    setOpen(false);
    navigate({ to: "/arise/search", search: { q: term } });
  }

  async function signOut() {
    setOpen(false);
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    navigate({ to: "/arise", replace: true });
  }

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
      <div className="mx-auto flex h-14 max-w-7xl items-center gap-3 px-4 sm:h-16 sm:px-6 lg:px-8">
        <Link to="/arise" className="flex shrink-0 items-baseline gap-1.5">
          <span className="font-display text-xl font-bold tracking-tight text-primary sm:text-2xl">
            ARISE
          </span>
          <span className="hidden text-[10px] font-semibold uppercase tracking-[0.2em] text-gold sm:inline">
            Africa
          </span>
        </Link>

        <nav className="ml-4 hidden min-w-0 items-center gap-0.5 lg:flex" aria-label="ARISE">
          {PRIMARY.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              activeProps={{ className: "text-primary" }}
              className="rounded-md px-2.5 py-2 text-sm font-medium text-foreground/80 transition-colors hover:text-primary"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <form onSubmit={submitSearch} className="ml-auto hidden items-center xl:flex">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={term}
              onChange={(event) => setTerm(event.target.value)}
              placeholder="Search ARISE"
              aria-label="Search ARISE"
              className="h-9 w-52 pl-9"
            />
          </div>
        </form>

        <div className="ml-auto flex shrink-0 items-center gap-1 xl:ml-2">
          <Button asChild variant="ghost" size="icon" className="xl:hidden" aria-label="Search ARISE">
            <Link to="/arise/search" search={{ q: "" }}>
              <Search />
            </Link>
          </Button>
          <ThemeToggle />

          {signedIn === null ? (
            <span className="hidden h-9 w-20 sm:block" aria-hidden />
          ) : signedIn ? (
            <Button asChild variant="outline" size="sm" className="hidden sm:inline-flex">
              <Link to="/arise/account">
                <User /> Account
              </Link>
            </Button>
          ) : (
            <Button asChild size="sm" className="hidden sm:inline-flex">
              <Link to="/arise/login" search={{ next: "/arise/account" }}>
                Sign in
              </Link>
            </Button>
          )}

          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Open menu">
                <Menu />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[85vw] max-w-sm overflow-y-auto">
              <SheetTitle className="font-display text-xl">ARISE</SheetTitle>
              <form onSubmit={submitSearch} className="mt-4">
                <Input
                  value={term}
                  onChange={(event) => setTerm(event.target.value)}
                  placeholder="Search ARISE"
                  aria-label="Search ARISE"
                  className="h-11"
                />
              </form>
              <nav className="mt-6 flex flex-col gap-0.5">
                {DRAWER.map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setOpen(false)}
                    className="rounded-md px-3 py-3 text-base font-medium hover:bg-accent"
                  >
                    {item.label}
                  </Link>
                ))}
                {signedIn ? (
                  <>
                    <Link
                      to="/arise/account"
                      onClick={() => setOpen(false)}
                      className="rounded-md px-3 py-3 text-base font-medium hover:bg-accent"
                    >
                      Account
                    </Link>
                    <button
                      type="button"
                      onClick={signOut}
                      className="rounded-md px-3 py-3 text-left text-base font-medium hover:bg-accent"
                    >
                      Sign out
                    </button>
                  </>
                ) : (
                  <Link
                    to="/arise/login"
                    search={{ next: "/arise/account" }}
                    onClick={() => setOpen(false)}
                    className="rounded-md px-3 py-3 text-base font-medium hover:bg-accent"
                  >
                    Sign in
                  </Link>
                )}
                <a
                  href="/"
                  className="mt-2 rounded-md px-3 py-3 text-base font-medium text-muted-foreground hover:bg-accent"
                >
                  Back to Aurion
                </a>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
