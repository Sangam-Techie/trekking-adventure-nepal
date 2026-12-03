import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Compass, MapPin } from "lucide-react";

import { RouteCard } from "@/components/RouteCard";
import { RouteFilters } from "@/components/RouteFilters";
import { fetchPublicRoutes } from "@/lib/api";
import { RouteDifficulty, RouteSummary } from "@/lib/types";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Annapurna Trekking Routes & Expeditions | Trekking Adventure Nepal",
  description:
    "Explore our signature Annapurna routes and community eco-treks with transparent pricing, certified Sherpa leaders, and fair porter welfare.",
};

interface RoutesPageProps {
  searchParams: Promise<{
    difficulty?: RouteDifficulty;
    max_duration_days?: string;
  }>;
}

export default async function RoutesPage({ searchParams }: RoutesPageProps) {
  const resolvedParams = await searchParams;
  const maxDays = resolvedParams.max_duration_days
    ? parseInt(resolvedParams.max_duration_days, 10)
    : undefined;

  let routes: RouteSummary[] = [];
  try {
    routes = await fetchPublicRoutes({
      difficulty: resolvedParams.difficulty,
      max_duration_days: maxDays,
    });
  } catch {
    // Graceful fallback for offline / server boot
  }

  const isFiltered = Boolean(resolvedParams.difficulty || resolvedParams.max_duration_days);

  return (
    <main className="editorial-container py-12 lg:py-20 space-y-10">
      {/* Editorial Page Heading */}
      <div className="max-w-3xl space-y-3.5">
        <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-terracotta font-bold font-sans">
          <Compass className="w-3.5 h-3.5" />
          <span>Curated Himalayan Itineraries</span>
        </div>

        <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-normal text-pine tracking-tight leading-[1.1]">
          The Annapurna Expeditions
        </h1>

        <p className="text-base sm:text-lg text-slate font-sans leading-relaxed">
          From tranquil eco-community trails to the formidable 5,416m crossing of Thorong La Pass,
          each expedition is paced for natural acclimatization and led by licensed local mountain
          guides with itemized, all-inclusive pricing.
        </p>

        <div className="pt-1 text-xs text-slate-muted font-sans font-medium">
          Showing {routes.length} signature {routes.length === 1 ? "route" : "routes"} from Lakeside
          Pokhara
          {isFiltered && " (filtered)"}
        </div>
      </div>

      {/* Filter Controls */}
      <RouteFilters />

      {/* Results Grid */}
      {routes.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {routes.map((route) => (
            <RouteCard key={route.slug} route={route} />
          ))}
        </div>
      ) : (
        <div className="text-center py-16 px-6 sm:px-10 bg-white rounded-md border border-stone shadow-subtle space-y-4 max-w-lg mx-auto">
          <div className="w-12 h-12 rounded-sm bg-ivory border border-stone text-forest flex items-center justify-center mx-auto shadow-subtle">
            <Compass className="w-6 h-6 text-forest" />
          </div>
          <h3 className="font-serif text-2xl text-pine font-normal">No Matching Expeditions Found</h3>
          <p className="text-sm text-slate leading-relaxed font-sans">
            We couldn&apos;t find an expedition matching your active filters. You can reset your
            filters to browse all routes or contact our Lakeside Pokhara desk for a custom itinerary.
          </p>
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href="/routes"
              className="btn-primary text-xs font-semibold px-5 py-2.5 rounded-sm"
            >
              Reset All Filters
            </Link>
            <Link
              href="/inquire"
              className="btn-secondary text-xs font-semibold px-5 py-2.5 rounded-sm"
            >
              Custom Route Inquiry
            </Link>
          </div>
        </div>
      )}

      {/* Bespoke Route Assistance Banner */}
      <section className="mt-16 pt-8 border-t border-stone">
        <div className="bg-white border border-stone rounded-md p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-subtle">
          <div className="space-y-1.5 max-w-2xl">
            <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-forest font-bold font-sans">
              <MapPin className="w-3.5 h-3.5" />
              <span>Bespoke Expedition Planning</span>
            </div>
            <h3 className="font-serif text-xl sm:text-2xl text-pine font-normal">
              Contemplating a Custom or Less-Traveled Route?
            </h3>
            <p className="text-sm text-slate font-sans leading-relaxed">
              Our Pokhara team organizes custom expeditions into Manaslu, Upper Mustang, Dhaulagiri,
              or flexible Annapurna side-loops tailored to your timeline and physical goals.
            </p>
          </div>

          <Link
            href="/inquire"
            className="btn-primary text-sm py-3 px-6 rounded-sm shrink-0 self-start md:self-auto"
          >
            <span>Discuss a Custom Trek</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>
    </main>
  );
}
