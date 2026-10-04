import { ShieldCheck } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";

type FooterLink = {
  label: string;
  to: string;
};

const navigationLinks: FooterLink[] = [
  { label: "Compare", to: "/" },
  { label: "Feature Matrix", to: "/feature-matrix" },
  { label: "AcceptJS Demo", to: "/demo/acceptjs" },
  { label: "AcceptUI Demo", to: "/demo/acceptui" },
];

const policyLinks: FooterLink[] = [
  { label: "Return Policy", to: "/policies/return-policy" },
  { label: "Cancellation Policy", to: "/policies/cancel-policy" },
];

const methodRoutePrefixes = new Set(["overview", "guides", "api", "ai", "diagrams", "demo"]);

const getFooterMethodId = (pathname: string) => {
  const segments = pathname.split("/").filter(Boolean);
  if (segments.length >= 2 && methodRoutePrefixes.has(segments[0])) {
    return segments[1].toLowerCase();
  }
  return "acceptjs";
};

const linkClassName = cn(
  "rounded-sm text-sm text-muted-foreground transition-colors hover:text-foreground",
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
  "focus-visible:ring-offset-2 focus-visible:ring-offset-background",
);

const SiteFooter = () => {
  const { pathname } = useLocation();
  const methodId = getFooterMethodId(pathname);
  const resourceLinks: FooterLink[] = [
    { label: "Guides", to: `/guides/${methodId}` },
    { label: "API Examples", to: `/api/${methodId}` },
    { label: "AI Examples", to: `/ai/${methodId}` },
    { label: "Diagrams", to: `/diagrams/${methodId}` },
  ];

  return (
    <footer className="mt-10 border-t border-border bg-card text-foreground">
      <div className="mx-auto w-full max-w-6xl px-6 py-10">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 xl:grid-cols-4">
          <section className="space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
              Applied Practical Thinking
            </p>
            <div className="flex items-center gap-2">
              <ShieldCheck aria-hidden className="h-5 w-5 text-primary" />
              <h2 className="text-base font-semibold leading-none text-foreground">Authorize.net Integration Toolbox Information & Testing</h2>
            </div>
            <p className="max-w-sm text-sm leading-6 text-muted-foreground">
              Practical integration reference for Authorize.net integration and API implementation workflows, and
              operational troubleshooting.
            </p>
          </section>

          <nav aria-label="Footer primary navigation" className="space-y-3">
            <h3 className="text-sm font-semibold text-foreground">Navigation</h3>
            <ul className="space-y-2">
              {navigationLinks.map((link) => (
                <li key={link.to}>
                  <Link className={linkClassName} to={link.to}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Footer resources" className="space-y-3">
            <h3 className="text-sm font-semibold text-foreground">Resources</h3>
            <ul className="space-y-2">
              {resourceLinks.map((link) => (
                <li key={link.to}>
                  <Link className={linkClassName} to={link.to}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Footer policies" className="space-y-3">
            <h3 className="text-sm font-semibold text-foreground">Policies</h3>
            <ul className="space-y-2">
              {policyLinks.map((link) => (
                <li key={link.to}>
                  <Link className={linkClassName} to={link.to}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>

      <div className="border-t border-border">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-2 px-6 py-4 text-xs text-muted-foreground md:flex-row md:items-center md:justify-between">
          <p>© {new Date().getFullYear()} Applied Practical Thinking. All rights reserved.</p>
          <p>Sandbox implementation reference and support-ready documentation.</p>
        </div>
      </div>
    </footer>
  );
};

export default SiteFooter;
