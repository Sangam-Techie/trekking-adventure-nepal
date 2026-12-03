"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAdminAuth } from "@/lib/admin-auth-context";
import {
  CreditCard,
  ExternalLink,
  Inbox,
  LayoutDashboard,
  LogOut,
  Map,
  Menu,
  X,
} from "lucide-react";

export function AdminNav() {
  const pathname = usePathname();
  const { logout } = useAdminAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Close mobile drawer on route transition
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

  // Do not render the admin header on the login page
  if (pathname === "/admin/login") {
    return null;
  }

  const navItems = [
    { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
    { href: "/admin/inquiries", label: "Inquiries", icon: Inbox, exact: false },
    { href: "/admin/routes", label: "Routes", icon: Map, exact: false },
    { href: "/admin/bookings", label: "Bookings", icon: CreditCard, exact: false },
  ];

  return (
    <header className="border-b border-[#D8CBB0]/60 bg-[#FAF8F3] sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        <div className="flex items-center space-x-8">
          <Link href="/admin" className="flex items-center space-x-3 group">
            <span className="font-serif text-xl tracking-tight text-[#1A1D1B] group-hover:text-[#1F3D2B] transition-colors">
              Trekking Adventure Nepal
            </span>
            <span className="text-xs uppercase tracking-widest px-2 py-0.5 rounded bg-[#1F3D2B]/10 text-[#1F3D2B] font-medium">
              Staff Portal
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-1">
            {navItems.map((item) => {
              const isActive = item.exact
                ? pathname === item.href
                : pathname.startsWith(item.href);
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-md text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-[#1F3D2B] text-[#FAF8F3]"
                      : "text-[#1A1D1B]/80 hover:text-[#1A1D1B] hover:bg-[#D8CBB0]/30"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center space-x-3">
          <Link
            href="/"
            target="_blank"
            className="hidden sm:inline-flex items-center space-x-1.5 px-3 py-1.5 rounded text-xs font-medium text-[#1A1D1B]/70 hover:text-[#1F3D2B] hover:bg-[#D8CBB0]/30 transition-colors"
            title="Open public website in a new tab"
          >
            <span>View Website</span>
            <ExternalLink className="w-3 h-3 opacity-60" />
          </Link>

          <div className="hidden sm:flex items-center space-x-2 text-xs text-[#1A1D1B]/70">
            <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse"></span>
            <span>Staff Authenticated</span>
          </div>

          <button
            onClick={() => logout()}
            className="hidden sm:flex items-center space-x-1.5 px-3 py-1.5 rounded text-xs font-medium text-[#1A1D1B]/80 hover:text-red-700 hover:bg-red-50 transition-colors border border-[#D8CBB0]/60 cursor-pointer"
            title="Log out of Staff Portal"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Logout</span>
          </button>

          {/* Mobile hamburger toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden flex items-center justify-center w-10 h-10 rounded-lg border border-[#D8CBB0]/80 bg-white/80 text-[#1A1D1B] hover:text-[#1F3D2B] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1F3D2B]"
            aria-label={mobileMenuOpen ? "Close staff menu" : "Open staff menu"}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Drawer for Admin Staff */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 top-16 z-50 md:hidden flex flex-col">
          <div
            className="fixed inset-0 bg-[#1A1D1B]/30 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />

          <div className="relative z-50 bg-[#FAF8F3] border-b border-[#D8CBB0] shadow-paper-lg px-6 py-6 space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-[#D8CBB0]/40 text-xs text-[#1A1D1B]/70">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse"></span>
                <span>Active Session</span>
              </span>
              <span className="font-mono text-[11px] text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                Staff Verified
              </span>
            </div>

            <nav className="space-y-1.5">
              {navItems.map((item) => {
                const isActive = item.exact
                  ? pathname === item.href
                  : pathname.startsWith(item.href);
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
                      isActive
                        ? "bg-[#1F3D2B] text-[#FAF8F3] shadow-sm font-semibold"
                        : "text-[#1A1D1B] hover:bg-white"
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>

            <div className="pt-3 border-t border-[#D8CBB0]/50 space-y-2">
              <Link
                href="/"
                target="_blank"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-between px-4 py-2.5 rounded-lg text-xs font-medium text-[#1A1D1B]/80 hover:bg-white transition-colors"
              >
                <span>View Public Website</span>
                <ExternalLink className="w-3.5 h-3.5 opacity-60" />
              </Link>

              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  logout();
                }}
                className="flex items-center justify-center space-x-2 w-full py-3 rounded-xl text-xs font-semibold text-red-700 bg-red-50 border border-red-200 hover:bg-red-100 transition-colors"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out of Staff Portal</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
