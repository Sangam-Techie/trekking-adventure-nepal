import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Compass,
  FileText,
  HeartHandshake,
  Mail,
  MapPin,
  Mountain,
  Phone,
  ShieldCheck,
  Users,
} from "lucide-react";

import { InquiryForm } from "@/components/InquiryForm";
import { ItineraryTimeline } from "@/components/ItineraryTimeline";
import { PermitTable } from "@/components/PermitTable";
import { PricingTierTable } from "@/components/PricingTierTable";
import { fetchPublicRouteBySlug } from "@/lib/api";
import { DEFAULT_BLUR_DATA_URL, formatDifficulty } from "@/lib/utils";

export const revalidate = 60;
export const dynamicParams = true;

export async function generateStaticParams() {
  return [
    { slug: "annapurna-base-camp" },
    { slug: "annapurna-circuit" },
    { slug: "mardi-himal" },
    { slug: "khopra-danda" },
    { slug: "mohare-danda" },
    { slug: "ghorepani-poon-hill" },
  ];
}

interface RouteDetailPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export async function generateMetadata({ params }: RouteDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const route = await fetchPublicRouteBySlug(slug);

  if (!route) {
    return {
      title: "Route Not Found | Trekking Adventure Nepal",
    };
  }

  return {
    title: route.seo_title || `${route.title} | Trekking Adventure Nepal`,
    description: route.seo_description || route.summary,
    openGraph: {
      title: `${route.title} | Trekking Adventure Nepal`,
      description: route.summary,
      images: [
        {
          url: route.hero_image_url || "/images/treks/annapurna-base-camp.jpg",
          width: 1200,
          height: 675,
          alt: route.title,
        },
      ],
    },
  };
}

export default async function RouteDetailPage({ params }: RouteDetailPageProps) {
  const { slug } = await params;
  const route = await fetchPublicRouteBySlug(slug);

  if (!route) {
    notFound();
  }

  const diff = formatDifficulty(route.difficulty);

  // Structured Data Schema for TouristTrip (SEO)
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "TouristTrip",
    name: route.title,
    description: route.summary,
    touristType: "Adventure travelers",
    offers: {
      "@type": "AggregateOffer",
      priceCurrency: "USD",
      lowPrice: route.price_usd_min,
      highPrice: route.price_usd_max,
    },
    provider: {
      "@type": "TravelAgency",
      name: "Trekking Adventure Nepal",
      url: "https://trekkingadventurenepal.com",
      telephone: "+9779815238021",
    },
    itinerary: {
      "@type": "ItemList",
      numberOfItems: route.itinerary.length,
      itemListElement: route.itinerary.map((day, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        name: day.title,
        description: day.description_md,
      })),
    },
  };

  return (
    <main className="pb-24 relative z-10">
      {/* JSON-LD Schema Injection */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* 1. Cinematic Photographic Hero */}
      <section className="relative min-h-[68vh] lg:min-h-[78vh] flex items-end pb-12 lg:pb-16 overflow-hidden bg-pine">
        <div className="absolute inset-0 z-0">
          <Image
            src={route.hero_image_url || "/images/treks/annapurna-base-camp.jpg"}
            alt={route.title}
            fill
            priority
            sizes="100vw"
            className="object-cover object-center scale-100 transition-transform duration-1000 ease-out"
            placeholder="blur"
            blurDataURL={DEFAULT_BLUR_DATA_URL}
          />
          {/* Natural high-altitude atmospheric gradient: Deep Pine into transparent */}
          <div className="absolute inset-0 bg-gradient-to-t from-pine via-pine/45 to-pine/20" />
          <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-ivory to-transparent" />
        </div>

        <div className="relative z-10 editorial-container w-full text-white space-y-4">
          <Link
            href="/routes"
            className="inline-flex items-center gap-1.5 text-xs uppercase tracking-wider text-ivory/80 hover:text-white mb-2 transition-colors font-semibold font-sans"
          >
            <ArrowLeft className="w-4 h-4 text-terracotta" />
            <span>All Annapurna Expeditions</span>
          </Link>

          <div className="flex flex-wrap items-center gap-2.5">
            <span
              className={`px-3 py-1 rounded-sm text-xs font-semibold tracking-wide shadow-subtle ${diff.color}`}
            >
              {diff.label}
            </span>
            <span className="inline-flex items-center gap-1.5 text-xs text-ivory font-semibold px-3 py-1 rounded-sm bg-pine/80 border border-white/20">
              <ShieldCheck className="w-3.5 h-3.5 text-terracotta" />
              <span>100% Sherpa & Gurung Guided</span>
            </span>
          </div>

          <h1 className="font-serif text-3xl sm:text-5xl lg:text-6xl font-normal text-white max-w-4xl leading-[1.08] tracking-tight">
            {route.title}
          </h1>

          <p className="font-sans text-base sm:text-lg text-ivory/90 max-w-2xl font-normal leading-relaxed">
            {route.summary}
          </p>
        </div>
      </section>

      {/* 2. Quick-Specification Strip (Below Hero) */}
      <section className="editorial-container -mt-10 relative z-20">
        <div className="bg-white border border-stone rounded-md p-6 shadow-subtle">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 divide-y sm:divide-y-0 sm:divide-x divide-stone">
            <div className="pt-2 sm:pt-0 sm:px-4 first:px-0 flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-sm bg-ivory border border-stone flex items-center justify-center text-forest shrink-0">
                <Mountain className="w-5 h-5 text-forest" />
              </div>
              <div>
                <span className="text-xs text-slate-muted font-sans block uppercase tracking-wider font-semibold">
                  Max Elevation
                </span>
                <span className="font-serif text-xl font-bold text-pine">
                  {route.max_altitude_m.toLocaleString()} m
                </span>
              </div>
            </div>

            <div className="pt-4 sm:pt-0 sm:px-4 flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-sm bg-ivory border border-stone flex items-center justify-center text-forest shrink-0">
                <Calendar className="w-5 h-5 text-forest" />
              </div>
              <div>
                <span className="text-xs text-slate-muted font-sans block uppercase tracking-wider font-semibold">
                  Duration
                </span>
                <span className="font-serif text-xl font-bold text-pine">
                  {route.duration_days_min}–{route.duration_days_max} Days
                </span>
              </div>
            </div>

            <div className="pt-4 sm:pt-0 sm:px-4 flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-sm bg-ivory border border-stone flex items-center justify-center text-forest shrink-0">
                <MapPin className="w-5 h-5 text-forest" />
              </div>
              <div>
                <span className="text-xs text-slate-muted font-sans block uppercase tracking-wider font-semibold">
                  Trailhead
                </span>
                <span className="font-sans text-xs sm:text-sm font-semibold text-pine leading-snug block">
                  {route.trailhead_access}
                </span>
              </div>
            </div>

            <div className="pt-4 sm:pt-0 sm:px-4 flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-sm bg-forest text-ivory flex items-center justify-center shrink-0">
                <Compass className="w-5 h-5 text-ivory" />
              </div>
              <div>
                <span className="text-xs text-slate-muted font-sans block uppercase tracking-wider font-semibold">
                  All-Inclusive From
                </span>
                <span className="font-serif text-xl font-bold text-pine">
                  ${route.price_usd_min.toLocaleString()} USD
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Sticky Jump Navigation Bar */}
      <nav className="sticky top-20 z-30 bg-ivory/95 border-y border-stone backdrop-blur-none mt-8">
        <div className="editorial-container flex items-center justify-between overflow-x-auto py-3 gap-6 text-xs font-semibold uppercase tracking-wider font-sans">
          <div className="flex items-center gap-6 shrink-0">
            <a href="#overview" className="text-slate hover:text-forest transition-colors">
              Overview
            </a>
            <a href="#itinerary" className="text-slate hover:text-forest transition-colors">
              Day-by-Day Itinerary
            </a>
            {route.gallery_images && route.gallery_images.length > 0 && (
              <a href="#gallery" className="text-slate hover:text-forest transition-colors">
                Photo Gallery
              </a>
            )}
            <a href="#pricing" className="text-slate hover:text-forest transition-colors">
              Group Rates
            </a>
            <a href="#permits" className="text-slate hover:text-forest transition-colors">
              Permits
            </a>
          </div>

          <div className="shrink-0">
            <a
              href="#inquire"
              className="btn-primary text-xs py-1.5 px-4 rounded-sm font-medium"
            >
              Inquire About Trek
            </a>
          </div>
        </div>
      </nav>

      {/* 4. Main Two-Column Editorial Layout */}
      <div className="editorial-container py-12 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Main Column (8 cols) */}
          <div className="lg:col-span-8 space-y-16">
            {/* Section 1: Overview & Terrain */}
            <section id="overview" className="scroll-mt-36 space-y-4">
              <span className="text-xs uppercase tracking-wider text-terracotta font-bold font-sans block">
                Expedition Overview
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl font-normal text-pine tracking-tight">
                The Journey & Alpine Terrain
              </h2>
              <div className="text-base text-slate leading-relaxed space-y-4 font-sans whitespace-pre-line max-w-prose">
                {route.description_md}
              </div>
            </section>

            {/* Section 2: Day-by-Day Itinerary (No 3D widget!) */}
            <section id="itinerary" className="scroll-mt-36 space-y-4 pt-6 border-t border-stone">
              <div className="space-y-2">
                <span className="text-xs uppercase tracking-wider text-terracotta font-bold font-sans block">
                  Trail Milestones
                </span>
                <h2 className="font-serif text-3xl sm:text-4xl font-normal text-pine tracking-tight">
                  Day-by-Day Expedition Journal
                </h2>
                <p className="text-sm text-slate font-sans leading-relaxed max-w-2xl">
                  Paced deliberately to support natural acclimatization, scenic rest breaks, and
                  authentic teahouse hospitality.
                </p>
              </div>

              <ItineraryTimeline itinerary={route.itinerary} />
            </section>

            {/* Section 3: Photo Gallery */}
            {route.gallery_images && route.gallery_images.length > 0 && (
              <section id="gallery" className="scroll-mt-36 space-y-4 pt-6 border-t border-stone">
                <div className="space-y-1.5">
                  <span className="text-xs uppercase tracking-wider text-terracotta font-bold font-sans block">
                    Trail Imagery
                  </span>
                  <h2 className="font-serif text-3xl sm:text-4xl font-normal text-pine tracking-tight">
                    Expedition Photography
                  </h2>
                  <p className="text-sm text-slate max-w-xl font-sans">
                    Authentic glimpses of the high peaks, alpine camps, and ridgeline paths along this
                    route.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 pt-2">
                  {route.gallery_images.map((img, idx) => (
                    <div
                      key={idx}
                      className="relative aspect-[4/3] rounded-sm overflow-hidden border border-stone bg-ivory group shadow-subtle"
                    >
                      <Image
                        src={img}
                        alt={`${route.title} photograph ${idx + 1}`}
                        fill
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                        placeholder="blur"
                        blurDataURL={DEFAULT_BLUR_DATA_URL}
                      />
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Section 4: Group Size Pricing Bands */}
            <section id="pricing" className="scroll-mt-36 space-y-4 pt-6 border-t border-stone">
              <div className="space-y-1.5">
                <span className="text-xs uppercase tracking-wider text-terracotta font-bold font-sans block">
                  Transparent Pricing
                </span>
                <h2 className="font-serif text-3xl sm:text-4xl font-normal text-pine tracking-tight">
                  Group Size Pricing Bands
                </h2>
                <p className="text-sm text-slate max-w-xl font-sans">
                  All prices include certified guide wages, fair porter allowances, teahouse lodging,
                  all three daily meals, and private trailhead transit from Lakeside Pokhara.
                </p>
              </div>

              <PricingTierTable tiers={route.pricing_tiers} />
            </section>

            {/* Section 5: Required Permits Table */}
            <section id="permits" className="scroll-mt-36 space-y-4 pt-6 border-t border-stone">
              <div className="space-y-1.5">
                <span className="text-xs uppercase tracking-wider text-terracotta font-bold font-sans block">
                  Compliance & Conservation
                </span>
                <h2 className="font-serif text-3xl sm:text-4xl font-normal text-pine tracking-tight">
                  Permits Required for This Trek
                </h2>
                <p className="text-sm text-slate max-w-xl font-sans">
                  Both ACAP and e-TIMS cards are mandated by Nepal law. Our office processes all
                  documentation in Pokhara prior to your departure so you never have to stand in permit
                  queues.
                </p>
              </div>

              <PermitTable permits={route.permits} />
            </section>

            {/* Section 6: Comprehensive Inclusions & Welfare Charter */}
            <section className="bg-white border border-stone rounded-md p-6 sm:p-8 space-y-6 shadow-subtle">
              <h3 className="font-serif text-2xl font-normal text-pine">
                What Is Included in Your Expedition
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-slate font-sans">
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-forest shrink-0 mt-0.5" />
                  <span>Licensed Nepal Tourism Board Guide (Sherpa/Gurung)</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-forest shrink-0 mt-0.5" />
                  <span>IPPG-compliant porter support (1 porter per 2 trekkers, max 20kg)</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-forest shrink-0 mt-0.5" />
                  <span>All ACAP Conservation entry permits & official e-TIMS cards</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-forest shrink-0 mt-0.5" />
                  <span>Private road transport between Lakeside Pokhara and trailhead</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-forest shrink-0 mt-0.5" />
                  <span>Clean teahouse accommodation throughout the trekking route</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-forest shrink-0 mt-0.5" />
                  <span>Three freshly prepared hot meals daily with hot tea/coffee</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-forest shrink-0 mt-0.5" />
                  <span>Pulse oximeter health checks & wilderness first-aid kit</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-forest shrink-0 mt-0.5" />
                  <span>Full medical insurance & high-altitude gear for guides and porters</span>
                </div>
              </div>
            </section>

            {/* Section 7: Embedded Inquiry Block */}
            <section id="inquire" className="scroll-mt-36 space-y-6 pt-6 border-t border-stone">
              <div className="space-y-1.5">
                <span className="text-xs uppercase tracking-wider text-forest font-bold font-sans block">
                  Personalized Planning
                </span>
                <h2 className="font-serif text-3xl sm:text-4xl font-normal text-pine tracking-tight">
                  Inquire About {route.title}
                </h2>
                <p className="text-sm text-slate max-w-xl font-sans">
                  Contact our mountain desk in Lakeside Pokhara. We will tailor departure dates,
                  porter requirements, and private transport to your schedule within 24 hours.
                </p>
              </div>

              <div className="bg-white border border-stone rounded-md p-6 sm:p-8 shadow-subtle">
                <InquiryForm
                  initialRouteSlug={route.slug}
                  initialRouteTitle={route.title}
                />
              </div>
            </section>
          </div>

          {/* Sticky Sidebar (4 cols) */}
          <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-36">
            {/* Quick Action Card (Desktop Sticky Sidebar) */}
            <div className="hidden lg:block bg-white border border-stone rounded-md p-6 shadow-subtle space-y-5">
              <div className="border-b border-stone pb-4">
                <span className="text-xs uppercase tracking-wider text-slate-muted block font-sans font-medium">
                  All-Inclusive From
                </span>
                <div className="flex items-baseline gap-1 mt-1">
                  <span className="font-serif text-3xl font-bold text-pine">
                    ${route.price_usd_min.toLocaleString()}
                  </span>
                  <span className="text-xs text-slate-muted font-sans font-medium">USD / person</span>
                </div>
                <p className="text-xs text-forest font-sans mt-1 font-medium">
                  Itemized pricing with zero hidden agency fees
                </p>
              </div>

              <div className="space-y-3 text-xs text-slate font-sans">
                <div className="flex items-center justify-between py-1 border-b border-stone/50">
                  <span className="text-slate-muted">Duration:</span>
                  <span className="font-semibold text-pine">
                    {route.duration_days_min}–{route.duration_days_max} Days
                  </span>
                </div>
                <div className="flex items-center justify-between py-1 border-b border-stone/50">
                  <span className="text-slate-muted">Max Altitude:</span>
                  <span className="font-semibold text-pine">
                    {route.max_altitude_m.toLocaleString()} m
                  </span>
                </div>
                <div className="flex items-center justify-between py-1 border-b border-stone/50">
                  <span className="text-slate-muted">Difficulty:</span>
                  <span className="font-semibold text-pine">{diff.label}</span>
                </div>
                <div className="flex items-center justify-between py-1 border-b border-stone/50">
                  <span className="text-slate-muted">Trailhead:</span>
                  <span className="font-semibold text-pine text-right line-clamp-1">
                    {route.trailhead_access}
                  </span>
                </div>
              </div>

              <div className="space-y-2.5 pt-2">
                <a
                  href="#inquire"
                  className="btn-primary w-full py-3 rounded-sm text-center font-semibold text-sm"
                >
                  Inquire About This Trek
                </a>
                <p className="text-[11px] text-center text-slate-muted font-sans">
                  Free cancellation up to 14 days before departure
                </p>
              </div>

              <div className="pt-4 border-t border-stone space-y-2.5">
                <div className="flex items-center gap-2 text-xs font-semibold text-pine">
                  <ShieldCheck className="w-4 h-4 text-forest shrink-0" />
                  <span>Licensed Sherpa & Gurung Leaders</span>
                </div>
                <div className="flex items-center gap-2 text-xs font-semibold text-pine">
                  <HeartHandshake className="w-4 h-4 text-forest shrink-0" />
                  <span>IPPG Porter Protection Standards</span>
                </div>
              </div>
            </div>

            {/* Lakeside Pokhara Mountain Desk Contact */}
            <div className="bg-white border border-stone rounded-md p-6 shadow-subtle space-y-3.5">
              <h4 className="font-serif text-lg font-normal text-pine">
                Lakeside Agency Office
              </h4>
              <p className="text-xs text-slate font-sans leading-relaxed">
                Prefer planning in person? Drop by our Pokhara desk on Baidam Road or message our
                expedition coordinators directly.
              </p>

              <div className="space-y-2 text-xs text-slate pt-2 border-t border-stone font-sans">
                <div className="flex items-start gap-2.5">
                  <MapPin className="w-3.5 h-3.5 text-forest shrink-0 mt-0.5" />
                  <span>Lakeside-6, Baidam Road, Pokhara, Nepal</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Phone className="w-3.5 h-3.5 text-forest shrink-0" />
                  <a
                    href="https://wa.me/9779815238021"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-forest transition-colors"
                  >
                    +977 9815238021 (Direct WhatsApp & Mobile)
                  </a>
                </div>
                <div className="flex items-center gap-2.5">
                  <Mail className="w-3.5 h-3.5 text-forest shrink-0" />
                  <span className="break-all">expeditions@trekkingadventurenepal.com</span>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
