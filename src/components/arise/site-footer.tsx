import { Link } from "@tanstack/react-router";

export function SiteFooter() {
  return (
    <footer className="mt-20 border-t border-border bg-card">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-4 lg:px-8">
        <div className="md:col-span-2">
          <span className="font-display text-2xl font-bold tracking-tight text-primary">ARISE</span>
          <p className="mt-3 max-w-sm text-sm text-muted-foreground">
            A premium digital media platform covering the founders, companies and capital building
            Africa's next decade.
          </p>
        </div>
        <div>
          <h3 className="text-sm font-semibold">Explore</h3>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            <li>
              <Link to="/arise/news" className="hover:text-primary">
                News
              </Link>
            </li>
            <li>
              <Link to="/arise/founders" className="hover:text-primary">
                Founders
              </Link>
            </li>
            <li>
              <Link to="/arise/companies" className="hover:text-primary">
                Companies
              </Link>
            </li>
            <li>
              <Link to="/arise/rankings" className="hover:text-primary">
                Rankings
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <h3 className="text-sm font-semibold">Platform</h3>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            <li>
              <Link to="/arise/search" search={{ q: "" }} className="hover:text-primary">
                Search
              </Link>
            </li>
            <li>
              <Link to="/arise/admin" className="hover:text-primary">
                Admin dashboard
              </Link>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-border py-6 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} ARISE. All rights reserved.
      </div>
    </footer>
  );
}