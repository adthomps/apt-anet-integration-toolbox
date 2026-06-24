import { useEffect, useState } from "react";
import { BookOpen, Grid2X2, Menu, ShieldCheck, X } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const methodRoutePrefixes = ["/overview/", "/demo/", "/guides/", "/api/", "/ai/", "/diagrams/"];

const navigation = [
  {
    label: "Methods",
    to: "/",
    icon: Grid2X2,
    isActive: (pathname: string) =>
      pathname === "/" || methodRoutePrefixes.some((prefix) => pathname.startsWith(prefix)),
  },
  {
    label: "Feature Matrix",
    to: "/feature-matrix",
    icon: ShieldCheck,
    isActive: (pathname: string) => pathname === "/feature-matrix",
  },
  {
    label: "Reference Library",
    to: "/reference",
    icon: BookOpen,
    isActive: (pathname: string) => pathname.startsWith("/reference"),
  },
];

const navLinkClassName = (active: boolean) =>
  cn(
    "relative inline-flex h-10 items-center gap-2 px-3 text-sm font-medium transition-colors",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
    "focus-visible:ring-offset-background",
    active ? "text-foreground" : "text-muted-foreground hover:text-foreground",
    active &&
      "after:absolute after:inset-x-3 after:bottom-0 after:h-0.5 after:rounded-full after:bg-primary",
  );

const SiteHeader = () => {
  const { pathname } = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  return (
    <header className="sticky top-0 z-50 border-b border-border/80 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/85">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center gap-4 px-4 sm:px-6">
        <Link
          to="/"
          aria-label="APT Authorize.net Integration Toolbox home"
          className="flex min-w-0 items-center gap-3 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-md border border-primary/40 bg-primary/10 text-xs font-bold text-primary">
            APT
          </span>
          <span className="min-w-0">
            <span className="block truncate text-sm font-semibold leading-5 text-foreground">
              Authorize.net Toolbox
            </span>
            <span className="hidden truncate text-xs leading-4 text-muted-foreground sm:block">
              Applied Practical Thinking
            </span>
          </span>
        </Link>

        <nav aria-label="Primary navigation" className="ml-auto hidden items-stretch md:flex">
          {navigation.map((item) => {
            const active = item.isActive(pathname);
            return (
              <Link
                key={item.to}
                to={item.to}
                aria-current={active ? "page" : undefined}
                className={navLinkClassName(active)}
              >
                <item.icon aria-hidden className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2 border-l border-border pl-4 lg:flex">
          <span className="h-2 w-2 rounded-full bg-warning" aria-hidden />
          <span className="text-xs font-medium text-muted-foreground">Sandbox reference</span>
        </div>

        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="ml-auto md:hidden"
          aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={mobileOpen}
          aria-controls="mobile-navigation"
          onClick={() => setMobileOpen((open) => !open)}
        >
          {mobileOpen ? <X aria-hidden /> : <Menu aria-hidden />}
        </Button>
      </div>

      {mobileOpen && (
        <nav
          id="mobile-navigation"
          aria-label="Mobile navigation"
          className="border-t border-border bg-background px-4 py-3 md:hidden"
        >
          <div className="mx-auto flex max-w-7xl flex-col gap-1">
            {navigation.map((item) => {
              const active = item.isActive(pathname);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex min-h-11 items-center gap-3 rounded-md px-3 text-sm font-medium transition-colors",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    active
                      ? "bg-primary/10 text-primary"
                      : "text-muted-foreground hover:bg-secondary hover:text-foreground",
                  )}
                >
                  <item.icon aria-hidden className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })}
            <div className="mt-2 flex items-center gap-2 border-t border-border px-3 pt-3">
              <span className="h-2 w-2 rounded-full bg-warning" aria-hidden />
              <span className="text-xs font-medium text-muted-foreground">Sandbox implementation reference</span>
            </div>
          </div>
        </nav>
      )}
    </header>
  );
};

export default SiteHeader;
