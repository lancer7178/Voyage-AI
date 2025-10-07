import Link from "next/link";
import Image from "next/image";
import { Github, Instagram, Linkedin, Twitter } from "lucide-react";

const footerColumns = [
  {
    title: "Platform",
    links: [
      { label: "Plan a Trip", href: "/#planner" },
      { label: "Ask VoyageAI", href: "/#conversation" },
      { label: "Itinerary Preview", href: "/#itinerary" },
      { label: "Saved Journeys", href: "/#saved-journeys" },
    ],
  },
  {
    title: "Travel Resources",
    links: [
      { label: "Destination Library", href: "/destinations" },
      { label: "Packing Checklists", href: "/resources/packing" },
      { label: "Travel Insurance Tips", href: "/resources/insurance" },
      { label: "VoyageAI Stories", href: "/blog" },
    ],
  },
  {
    title: "Support",
    links: [
      { label: "Help Center", href: "/support" },
      { label: "Concierge Team", href: "/contact" },
      { label: "System Status", href: "/status" },
      { label: "Partner With Us", href: "/partners" },
    ],
  },
];

const socialLinks = [
  { label: "Twitter", href: "https://twitter.com", icon: Twitter },
  { label: "Instagram", href: "https://instagram.com", icon: Instagram },
  { label: "GitHub", href: "https://github.com", icon: Github },
  { label: "LinkedIn", href: "https://linkedin.com", icon: Linkedin },
];

const currentYear = new Date().getFullYear();

const Footer = () => {
  return (
    <footer className="relative mt-16 border-t border-slate-200/70 bg-gradient-to-b from-white via-white to-slate-100 text-slate-700 dark:border-slate-800/60 dark:from-slate-950 dark:via-slate-950 dark:to-black dark:text-slate-200">
      <div
        className="absolute inset-x-0 -top-10 mx-auto h-20 max-w-6xl rounded-3xl bg-gradient-to-r from-primary/15 via-accent/10 to-primary/15 blur-2xl dark:from-primary/25 dark:via-accent/20 dark:to-primary/25"
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-7xl px-6 pb-12 pt-16 lg:px-8">
        <div className="flex flex-col gap-12 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-sm space-y-6">
            <div className="flex items-center gap-3">
              <span className="relative flex h-12 w-12 overflow-hidden rounded-2xl border border-primary/40 bg-white shadow-lg shadow-primary/20 dark:border-primary/50 dark:bg-slate-900">
                <Image
                  src="/image/compass-ariplane-logo-990d7f07-a239-4346-96fb-95b0e1d1ee4f.jpg"
                  alt="VoyageAI logo"
                  fill
                  className="object-cover"
                  sizes="48px"
                />
              </span>
              <div>
                <p className="text-xl font-semibold text-slate-900 dark:text-white">
                  VoyageAI
                </p>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Navigating smarter journeys with human-centered AI guidance.
                </p>
              </div>
            </div>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              VoyageAI blends exploratory intelligence with curated insights to
              help teams plan, adapt, and uncover new routes with confidence.
            </p>

            <div className="flex items-center gap-3">
              {socialLinks.map(({ label, href, icon: Icon }) => (
                <Link
                  key={label}
                  href={href}
                  aria-label={label}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-transparent bg-slate-900/90 text-white transition hover:translate-y-[-2px] hover:border-accent/70 hover:bg-accent hover:shadow-lg hover:shadow-accent/25 dark:bg-slate-100/10 dark:text-slate-100 dark:hover:bg-accent/80"
                >
                  <Icon className="h-5 w-5" />
                </Link>
              ))}
            </div>
          </div>

          <div className="grid flex-1 grid-cols-1 gap-10 sm:grid-cols-2 md:grid-cols-3">
            {footerColumns.map((column) => (
              <div key={column.title} className="space-y-4">
                <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  {column.title}
                </h3>
                <ul className="space-y-3 text-sm">
                  {column.links.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className="text-slate-600 transition hover:text-accent dark:text-slate-400 dark:hover:text-accent"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-slate-200/80 pt-6 text-sm text-slate-500 dark:border-slate-800/80 dark:text-slate-400 sm:flex-row sm:items-center">
          <p>© {currentYear} VoyageAI. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-4">
            <Link
              href="/status"
              className="transition hover:text-accent dark:hover:text-accent"
            >
              System Status
            </Link>
            <Link
              href="/privacy"
              className="transition hover:text-accent dark:hover:text-accent"
            >
              Privacy Policy
            </Link>
            <Link
              href="/terms"
              className="transition hover:text-accent dark:hover:text-accent"
            >
              Terms of Service
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
