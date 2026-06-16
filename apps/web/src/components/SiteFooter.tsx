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

const methodRoutePrefixes = new Set(["overview", "guides", "api", "ai", "diagrams", "demo"]);

const getFooterMethodId = (pathname: string) => {
  const segments = pathname.split("/").filter(Boolean);
  if (segments.length >= 2 && methodRoutePrefixes.has(segments[0])) {
    return segments[1].toLowerCase();
  }
  return "acceptjs";
};

const linkClassName = cn(
  "rounded-sm text-sm text-zinc-300 transition-colors hover:text-zinc-100",
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
  "focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950",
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
    <footer className="mt-10 border-t border-zinc-800 bg-zinc-950 text-zinc-100">
      <div className="mx-auto w-full max-w-6xl px-6 py-10">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 xl:grid-cols-3">
          <section className="space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-zinc-400">
              Applied Practical Thinking
            </p>
            <div className="flex items-center gap-2">
              <ShieldCheck aria-hidden className="h-5 w-5 text-primary" />
              <h2 className="text-base font-semibold leading-none text-zinc-100">Accept Suite Toolbox</h2>
            </div>
            <p className="max-w-sm text-sm leading-6 text-zinc-300">
              Practical integration reference for Authorize.net Accept Suite testing, implementation workflows, and
              operational troubleshooting.
            </p>
          </section>

          <nav aria-label="Footer primary navigation" className="space-y-3">
            <h3 className="text-sm font-semibold text-zinc-200">Navigation</h3>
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
            <h3 className="text-sm font-semibold text-zinc-200">Resources</h3>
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
        </div>
      </div>

      <div className="border-t border-zinc-800">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-2 px-6 py-4 text-xs text-zinc-400 md:flex-row md:items-center md:justify-between">
          <p>© {new Date().getFullYear()} Applied Practical Thinking. All rights reserved.</p>
          <p>Sandbox implementation reference and support-ready documentation.</p>
          <p>Operational system guidance for Accept Suite integration teams.</p>
        </div>
      </div>
    </footer>
  );
};

export default SiteFooter;
