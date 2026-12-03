"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowRight, Compass, MapPin, Menu, Mountain, Phone, X } from "lucide-react";

export function Navbar() {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { href: "/routes", label: "Expeditions" },
    { href: "/permits", label: "Permits & Travel" },
    { href: "/inquire", label: "Inquire" },
  ];

  const featuredTreks = [
    { title: "Annapurna Base Camp", href: "/routes/annapurna-base-camp", days: "10–12 Days" },
    { title: "Annapurna Circuit", href: "/routes/annapurna-circuit", days: "14–18 Days" },
    { title: "Mardi Himal Ridge", href: "/routes/mardi-himal", days: "4–5 Days" },
    { title: "Poon Hill Sunrise", href: "/routes/ghorepani-poon-hill", days: "3–4 Days" },
  ];

  const isActive = (href: string) => {
    if (href === "/routes") {
      return pathname.startsWith("/routes");
    }
    return pathname === href;
  };

  // Close mobile menu on route change
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  // Handle ESC key and scroll locking
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && mobileMenuOpen) {
        setMobileMenuOpen(false);
      }
    };

    if (mobileMenuOpen) {
      document.body.style.overflow = "hidden";
      window.addEventListener("keydown", handleKeyDown);
    } else {
      document.body.style.overflow = "";
    }

    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [mobileMenuOpen]);

  return (
    <header className="sticky top-0 z-50 w-full bg-ivory/95 border-b border-stone backdrop-blur-none transition-colors duration-200">
      <div className="max-w-content mx-auto px-6 lg:px-12 h-20 flex items-center justify-between">
        {/* Brand identity */}
        <Link
          href="/"
          className="flex items-center gap-3.5 group focus:outline-none focus-visible:ring-2 focus-visible:ring-forest rounded-sm"
        >
          <div className="w-10 h-10 rounded-sm bg-forest text-ivory flex items-center justify-center transition-colors duration-200 shadow-subtle group-hover:bg-pine">
            <Compass className="w-5 h-5 transition-transform duration-300 group-hover:rotate-45 text-ivory" />
          </div>
          <div className="flex flex-col">
            <span className="font-serif text-xl sm:text-2xl font-normal tracking-tight text-pine group-hover:text-forest transition-colors leading-tight">
              Trekking Adventure Nepal
            </span>
            <span className="text-xs uppercase tracking-wider text-slate-muted font-sans font-semibold mt-0.5">
              Lakeside Pokhara • Est. 2012
            </span>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-8 text-sm font-medium">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`transition-colors duration-150 py-1.5 px-1 relative font-sans text-sm ${
                isActive(link.href)
                  ? "text-forest font-semibold after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[2px] after:bg-forest"
                  : "text-slate hover:text-forest"
              }`}
            >
              {link.label}
            </Link>
          ))}
          <Link
            href="/inquire"
            className="btn-primary text-sm py-2.5 px-5 rounded-sm"
          >
            Plan Your Trek
          </Link>
        </nav>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="md:hidden flex items-center justify-center w-10 h-10 text-pine hover:text-forest rounded-sm bg-white border border-stone shadow-subtle focus:outline-none focus-visible:ring-2 focus-visible:ring-forest"
          aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={mobileMenuOpen}
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Menu Backdrop & Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 top-20 z-40 md:hidden flex flex-col">
          {/* Subtle Dim Backdrop */}
          <div
            className="fixed inset-0 bg-pine/30 transition-opacity"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />

          {/* Drawer Container (Solid White with Stone Border) */}
          <div className="relative z-50 bg-white border-b border-stone shadow-elevated max-h-[calc(100vh-5rem)] overflow-y-auto px-6 py-6 space-y-6">
            {/* Primary Navigation Links */}
            <div className="space-y-2">
              <span className="text-xs uppercase tracking-wider text-slate-muted font-bold block px-2">
                Navigation
              </span>
              <div className="space-y-1">
                {navLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center justify-between px-3.5 py-3 rounded-sm text-base font-medium transition-colors ${
                      isActive(link.href)
                        ? "bg-forest text-white font-semibold"
                        : "text-slate hover:bg-ivory hover:text-forest"
                    }`}
                  >
                    <span>{link.label}</span>
                    <ArrowRight className="w-4 h-4 opacity-70" />
                  </Link>
                ))}
              </div>
            </div>

            {/* Popular Trek Shortcuts */}
            <div className="pt-4 border-t border-stone space-y-2">
              <span className="text-xs uppercase tracking-wider text-slate-muted font-bold block px-2">
                Popular Expeditions
              </span>
              <div className="grid grid-cols-1 gap-2">
                {featuredTreks.map((trek) => (
                  <Link
                    key={trek.href}
                    href={trek.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-between p-3 rounded-sm bg-ivory/60 border border-stone hover:border-slate/40 hover:bg-ivory text-slate transition-colors"
                  >
                    <div className="flex items-center gap-2.5">
                      <Mountain className="w-4 h-4 text-forest shrink-0" />
                      <span className="text-sm font-medium text-pine">{trek.title}</span>
                    </div>
                    <span className="text-xs text-slate-muted font-sans font-medium">{trek.days}</span>
                  </Link>
                ))}
              </div>
            </div>

            {/* Direct Contact & CTA */}
            <div className="pt-4 border-t border-stone space-y-3">
              <Link
                href="/inquire"
                onClick={() => setMobileMenuOpen(false)}
                className="btn-primary w-full py-3 rounded-sm text-center font-semibold text-sm"
              >
                <span>Plan Your Trek with Local Guides</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <div className="flex items-center justify-between text-xs text-slate-muted px-1 pt-1 font-sans">
                <span className="flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-forest" />
                  <span>Lakeside-6, Pokhara</span>
                </span>
                <span className="flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-forest" />
                  <span>+977 61 465920</span>
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
