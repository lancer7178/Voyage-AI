"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Menu, Moon, Sun, X } from "lucide-react";
import { useTheme } from "@/components/theme-provider";

const navLinks = [
  { name: "Plan a Trip", href: "/#planner" },
  { name: "Ask VoyageAI", href: "/#conversation" },
  { name: "Itinerary Preview", href: "/#itinerary" },
  { name: "Saved Journeys", href: "/#saved-journeys" },
];

const Navbar = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  return (
    <nav className="w-full bg-white/85 dark:bg-slate-950/85 backdrop-blur border-b border-slate-200/70 dark:border-slate-800/60 fixed top-0 left-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          {/* Logo */}
          <Link
            href="/"
            className="group flex items-center gap-3 text-primary dark:text-primary-foreground"
          >
            <span className="relative flex h-10 w-10 overflow-hidden rounded-2xl border border-primary/30 bg-white shadow-md shadow-primary/10 transition group-hover:shadow-lg group-hover:shadow-primary/20 dark:border-primary/40 dark:bg-slate-900">
              <Image
                src="/image/compass-ariplane-logo-990d7f07-a239-4346-96fb-95b0e1d1ee4f.jpg"
                alt="VoyageAI logo"
                fill
                className="object-cover"
                sizes="40px"
                priority
              />
            </span>
            <span className="text-xl font-semibold tracking-tight transition group-hover:text-accent dark:group-hover:text-primary/90 dark:text-slate-200">
              VoyageAI
            </span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex gap-8 items-center">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                className="text-slate-700 dark:text-slate-200 hover:text-accent dark:hover:text-accent transition-colors font-medium"
              >
                {link.name}
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-2 md:gap-4">
            <button
              type="button"
              onClick={toggleTheme}
              className="relative inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 transition hover:border-accent/60 hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
              aria-label="Toggle color mode"
            >
              <Sun
                className={`h-5 w-5 transition-all duration-300 ${
                  isMounted && theme === "dark"
                    ? "scale-0 -rotate-90 opacity-0"
                    : "scale-100 rotate-0 opacity-100"
                }`}
              />
              <Moon
                className={`absolute h-5 w-5 transition-all duration-300 ${
                  isMounted && theme === "dark"
                    ? "scale-100 rotate-0 opacity-100"
                    : "scale-0 rotate-90 opacity-0"
                }`}
              />
              <span className="sr-only">
                {isMounted && theme === "dark"
                  ? "Switch to light mode"
                  : "Switch to dark mode"}
              </span>
            </button>
            <button
              type="button"
              className="md:hidden p-2 rounded focus:outline-none focus:ring-2 focus:ring-accent"
              onClick={() => setMenuOpen((open) => !open)}
              aria-label="Toggle menu"
            >
              {menuOpen ? (
                <X className="w-6 h-6" />
              ) : (
                <Menu className="w-6 h-6" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Nav */}
      {menuOpen && (
        <div className="md:hidden bg-white/95 dark:bg-slate-950/95 border-t border-slate-200 dark:border-slate-800 px-4 pb-4 pt-2 animate-fade-in-down">
          <div className="flex flex-col gap-4">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                className="text-slate-700 dark:text-slate-200 hover:text-accent dark:hover:text-accent transition-colors font-medium text-lg"
                onClick={() => setMenuOpen(false)}
              >
                {link.name}
              </Link>
            ))}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
