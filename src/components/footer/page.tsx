import Image from "next/image";
import Link from "next/link";

const currentYear = new Date().getFullYear();

const Footer = () => {
  return (
    <footer className="relative mt-16 border-t border-slate-200/70 bg-gradient-to-b from-white via-white to-slate-100 text-slate-700 dark:border-slate-800/60 dark:from-slate-950 dark:via-slate-950 dark:to-black dark:text-slate-200">
      <div className="relative mx-auto max-w-7xl px-6 pb-12 pt-16 lg:px-8">
        <div className="flex flex-col items-center gap-6">
          <span className="relative flex h-12 w-12 overflow-hidden rounded-2xl border border-primary/40 bg-white shadow-lg shadow-primary/20 dark:border-primary/50 dark:bg-slate-900">
            <Image
              src="/image/compass-ariplane-logo-990d7f07-a239-4346-96fb-95b0e1d1ee4f.jpg"
              alt="VoyageAI logo"
              fill
              className="object-cover"
              sizes="48px"
            />
          </span>
          <p className="text-xl font-semibold text-slate-900 dark:text-white">
            VoyageAI
          </p>
          <p className="text-sm text-slate-500 dark:text-slate-400 text-center">
            Navigating smarter journeys with human-centered AI guidance.
          </p>
        </div>
        <div className="mt-12 flex flex-col items-center gap-4 border-t border-slate-200/80 pt-6 text-sm text-slate-500 dark:border-slate-800/80 dark:text-slate-400">
          <p>© {currentYear} VoyageAI. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-4">
            <Link
              href="/#planner"
              className="transition hover:text-accent dark:hover:text-accent"
            >
              Plan a Trip
            </Link>
            <Link
              href="/#conversation"
              className="transition hover:text-accent dark:hover:text-accent"
            >
              Ask VoyageAI
            </Link>
            <Link
              href="/#itinerary"
              className="transition hover:text-accent dark:hover:text-accent"
            >
              Itinerary Preview
            </Link>
            <Link
              href="/#saved-journeys"
              className="transition hover:text-accent dark:hover:text-accent"
            >
              Saved Journeys
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
