import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Calendar, Mountain } from "lucide-react";

import { RouteSummary } from "@/lib/types";
import { DEFAULT_BLUR_DATA_URL, formatDifficulty } from "@/lib/utils";

interface RouteCardProps {
  route: RouteSummary;
}

export function RouteCard({ route }: RouteCardProps) {
  const diff = formatDifficulty(route.difficulty);

  return (
    <article className="group relative bg-white border border-stone rounded-md overflow-hidden shadow-subtle hover:border-slate/40 hover:shadow-elevated transition-all duration-300 flex flex-col">
      {/* Photography Banner with 16:10 aspect ratio */}
      <Link
        href={`/routes/${route.slug}`}
        className="relative aspect-[16/10] w-full overflow-hidden bg-ivory block focus:outline-none"
      >
        <Image
          src={route.hero_image_url || "/images/treks/annapurna-base-camp.jpg"}
          alt={route.title}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          placeholder="blur"
          blurDataURL={DEFAULT_BLUR_DATA_URL}
        />
        {/* Subtle bottom vignette for text legibility */}
        <div className="absolute inset-0 bg-gradient-to-t from-pine/60 via-transparent to-transparent opacity-60 group-hover:opacity-40 transition-opacity duration-300" />

        {/* Difficulty Badge */}
        <div className="absolute top-3 left-3 z-10">
          <span
            className={`inline-flex items-center px-2.5 py-1 rounded-sm text-xs font-semibold tracking-wide bg-white/95 text-pine shadow-subtle border border-stone/50`}
          >
            {diff.label}
          </span>
        </div>

        {/* Max Altitude Badge */}
        <div className="absolute bottom-3 right-3 z-10 flex items-center gap-1.5 px-2.5 py-1 rounded-sm bg-pine/90 text-ivory text-xs font-semibold shadow-subtle">
          <Mountain className="w-3.5 h-3.5 text-terracotta shrink-0" />
          <span>{route.max_altitude_m.toLocaleString()} m</span>
        </div>
      </Link>

      {/* Content Body */}
      <div className="p-6 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-2 text-xs text-slate-muted mb-2 font-medium">
            <Calendar className="w-3.5 h-3.5 text-forest shrink-0" />
            <span>
              {route.duration_days_min}–{route.duration_days_max} Days Expedition
            </span>
          </div>

          <h3 className="font-serif text-2xl font-normal tracking-tight text-pine group-hover:text-forest transition-colors line-clamp-2 min-h-[3.5rem] leading-snug mb-2">
            <Link
              href={`/routes/${route.slug}`}
              className="focus:outline-none focus-visible:ring-2 focus-visible:ring-forest rounded-sm"
            >
              {route.title}
            </Link>
          </h3>

          <p className="text-sm text-slate line-clamp-2 leading-relaxed mb-6 font-sans">
            {route.summary}
          </p>
        </div>

        {/* Bottom Price & Link */}
        <div className="pt-4 border-t border-stone flex items-center justify-between mt-auto">
          <div>
            <span className="text-xs uppercase tracking-wider text-slate-muted block font-sans font-medium">
              All-Inclusive From
            </span>
            <div className="flex items-baseline">
              <span className="text-2xl font-serif font-bold text-pine">
                ${route.price_usd_min.toLocaleString()}
              </span>
              <span className="text-xs text-slate-muted ml-1.5 font-sans font-medium">USD</span>
            </div>
          </div>

          <Link
            href={`/routes/${route.slug}`}
            className="inline-flex items-center gap-1.5 text-xs font-semibold px-4 py-2 rounded-sm bg-forest text-white hover:bg-pine transition-all shadow-subtle focus:outline-none focus-visible:ring-2 focus-visible:ring-forest"
            aria-label={`View details for ${route.title}`}
          >
            <span>Explore</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}
