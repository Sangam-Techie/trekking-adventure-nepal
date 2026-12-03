import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  HeartHandshake,
  MapPin,
  Mountain,
  Phone,
  Shield,
  ShieldCheck,
} from "lucide-react";

import { RouteCard } from "@/components/RouteCard";
import { RouteCardSkeleton } from "@/components/RouteCardSkeleton";
import { fetchPublicRoutes } from "@/lib/api";
import { RouteSummary } from "@/lib/types";
import { DEFAULT_BLUR_DATA_URL } from "@/lib/utils";

export const revalidate = 60;

export default async function HomePage() {
  let routes: RouteSummary[] = [];
  try {
    routes = await fetchPublicRoutes();
  } catch {
    // Graceful fallback for offline / server booting
  }

  // Feature top 3 curated routes
  const featuredRoutes = routes.slice(0, 3);

  return (
    <main className="space-y-20 lg:space-y-28 pb-20">
      {/* 1. Cinematic Himalayan Photographic Hero */}
      <section className="relative min-h-[85vh] lg:min-h-[90vh] flex items-center justify-center overflow-hidden">
        {/* Real Mountain Photography with Cinematic Depth Overlay */}
        <div className="absolute inset-0 z-0">
          <Image
            src="/images/treks/annapurna-base-camp.jpg"
            alt="Annapurna Sanctuary in morning alpenglow"
            fill
            priority
            sizes="100vw"
            className="object-cover object-center scale-100 transition-transform duration-1000 ease-out"
            placeholder="blur"
            blurDataURL={DEFAULT_BLUR_DATA_URL}
          />
          {/* Natural high-altitude atmospheric gradient: deep pine into transparent alpenglow */}
          <div className="absolute inset-0 bg-gradient-to-t from-pine/95 via-pine/45 to-pine/25" />
          <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-ivory to-transparent" />
        </div>

        {/* Hero Content */}
        <div className="relative z-10 editorial-container text-center text-ivory py-20 lg:py-28 max-w-4xl mx-auto">
          {/* Editorial Eyebrow Tag */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-sm bg-pine/80 border border-white/20 text-ivory text-xs uppercase tracking-wider font-semibold mb-6 shadow-subtle backdrop-blur-none">
            <Compass className="w-3.5 h-3.5 text-terracotta" />
            <span>Lakeside Pokhara • Est. 2012</span>
          </div>

          <h1 className="font-serif text-4xl sm:text-6xl lg:text-7xl font-normal text-white leading-[1.08] mb-6 tracking-tight">
            Where the High Sanctuary Meets the Human Spirit
          </h1>

          <p className="font-sans text-base sm:text-lg lg:text-xl text-ivory/90 max-w-2xl mx-auto leading-relaxed mb-10 font-normal">
            Intimate, ethically conducted Himalayan expeditions into the Annapurna and Dhaulagiri
            ranges. Guided by licensed local Sherpa and Gurung mountain leaders with transparent
            permits and fair porter welfare.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/inquire"
              className="btn-primary w-full sm:w-auto text-base py-3.5 px-8 rounded-sm shadow-subtle hover:shadow-elevated"
            >
              Plan Your Trek
            </Link>
            <Link
              href="/routes"
              className="btn-secondary w-full sm:w-auto text-base py-3.5 px-8 rounded-sm bg-white/95 text-pine hover:bg-white border-white/80"
            >
              <span>Explore All Routes</span>
              <ArrowRight className="w-4 h-4 text-forest" />
            </Link>
          </div>
        </div>
      </section>

      {/* 2. Restrained Mountain Statistics Strip */}
      <section className="border-y border-stone bg-white/70 -mt-20 relative z-20">
        <div className="editorial-container py-8 lg:py-10">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8">
            <div className="space-y-1">
              <span className="block font-serif text-3xl lg:text-4xl text-pine font-normal">
                {routes.length > 0 ? `${routes.length}` : "6"}
              </span>
              <span className="text-xs uppercase tracking-wider text-slate-muted font-sans font-semibold block">
                Signature Himalayan Routes
              </span>
            </div>
            <div className="space-y-1 md:border-l md:border-stone md:pl-6">
              <span className="block font-serif text-3xl lg:text-4xl text-pine font-normal">
                5,416 m
              </span>
              <span className="text-xs uppercase tracking-wider text-slate-muted font-sans font-semibold block">
                Thorong La Peak Traverse
              </span>
            </div>
            <div className="space-y-1 md:border-l md:border-stone md:pl-6">
              <span className="block font-serif text-3xl lg:text-4xl text-pine font-normal">
                100%
              </span>
              <span className="text-xs uppercase tracking-wider text-slate-muted font-sans font-semibold block">
                Licensed Sherpa & Gurung Guides
              </span>
            </div>
            <div className="space-y-1 md:border-l md:border-stone md:pl-6">
              <span className="block font-serif text-3xl lg:text-4xl text-pine font-normal">
                IPPG
              </span>
              <span className="text-xs uppercase tracking-wider text-slate-muted font-sans font-semibold block">
                Fair Wage & Porter Standards
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Featured Trekking Experiences */}
      <section className="editorial-container">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 lg:mb-14 gap-4">
          <div className="space-y-2 max-w-2xl">
            <span className="text-xs uppercase tracking-wider text-terracotta font-bold font-sans block">
              Signature Expeditions
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-normal text-pine tracking-tight">
              Curated Trails into the Sanctuary
            </h2>
            <p className="text-base text-slate font-sans leading-relaxed">
              From panoramic sunrise ridges to multi-week high mountain traverses, each route is
              paced deliberately for natural acclimatization and authentic teahouse hospitality.
            </p>
          </div>
          <Link
            href="/routes"
            className="inline-flex items-center gap-2 text-sm font-semibold text-forest hover:text-pine transition-colors shrink-0"
          >
            <span>View all {routes.length > 0 ? routes.length : "curated"} expeditions</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {featuredRoutes.length > 0 ? (
            featuredRoutes.map((route) => <RouteCard key={route.slug} route={route} />)
          ) : (
            <>
              <RouteCardSkeleton />
              <RouteCardSkeleton />
              <RouteCardSkeleton />
            </>
          )}
        </div>
      </section>

      {/* 4. Authentic Agency Introduction & Local Expertise (Editorial 2-Column Spread) */}
      <section className="editorial-container">
        <div className="bg-white border border-stone rounded-md p-8 sm:p-12 lg:p-16 shadow-subtle">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            {/* Left Column: Authentic Mountain Photo */}
            <div className="lg:col-span-5 space-y-3">
              <div className="relative aspect-[4/3] rounded-sm overflow-hidden bg-ivory border border-stone">
                <Image
                  src="/images/treks/mardi-himal.jpg"
                  alt="Mardi Himal ridge line overlooking Machapuchare"
                  fill
                  className="object-cover"
                  placeholder="blur"
                  blurDataURL={DEFAULT_BLUR_DATA_URL}
                />
              </div>
              <p className="text-xs text-slate-muted italic font-sans">
                Mardi Himal ridge line (4,500 m) beneath Machapuchare. Guided by our Lakeside Pokhara team.
              </p>
            </div>

            {/* Right Column: Narrative Prose */}
            <div className="lg:col-span-7 space-y-5">
              <span className="text-xs uppercase tracking-wider text-terracotta font-bold font-sans block">
                Local Himalayan Heritage
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl font-normal text-pine tracking-tight leading-tight">
                Born on the High Trails of Gandaki Province
              </h2>
              <div className="text-slate space-y-4 text-base leading-relaxed font-sans">
                <p>
                  We are not an anonymous booking broker or overseas marketing agency. Trekking
                  Adventure Nepal was founded and is operated by certified mountain leaders who call
                  the Annapurna basin home.
                </p>
                <p>
                  From our headquarters on Lakeside Baidam Road, we handle every expedition
                  firsthand: arranging ACAP conservation permits and e-TIMS clearances, verifying
                  trail conditions with community teahouses, and ensuring fair porter gear allowances
                  before any team sets foot on the path.
                </p>
              </div>

              <div className="pt-2 flex flex-wrap items-center gap-6 text-sm text-pine font-medium font-sans">
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-forest shrink-0" />
                  <span>Baidam Road, Lakeside-6, Pokhara</span>
                </div>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-forest shrink-0" />
                  <span>Nepal Tourism Board Certified Guides</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Ethical Trekking Commitments (Editorial Layout with Subtle Separators) */}
      <section className="editorial-container">
        <div className="space-y-12">
          <div className="max-w-2xl space-y-2">
            <span className="text-xs uppercase tracking-wider text-terracotta font-bold font-sans block">
              Our Ethos
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-normal text-pine tracking-tight">
              The Architecture of Ethical Exploration
            </h2>
            <p className="text-base text-slate font-sans leading-relaxed">
              We believe a mountain expedition should uplift everyone it touches — from the traveler
              standing beneath Annapurna I to the village schools powered by our homestay partners.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-10 divide-y md:divide-y-0 md:divide-x divide-stone pt-2">
            {/* Pillar 1 */}
            <div className="pt-6 md:pt-0 md:px-6 first:px-0 space-y-3">
              <div className="w-10 h-10 rounded-sm bg-forest text-ivory flex items-center justify-center mb-4 shadow-subtle">
                <Shield className="w-5 h-5 text-ivory" />
              </div>
              <h3 className="font-serif text-xl font-normal text-pine">
                Certified Mountain Leadership
              </h3>
              <p className="text-sm text-slate leading-relaxed font-sans">
                Every guide is locally raised in the Annapurna basin, certified by the Nepal Tourism
                Board, and equipped with pulse oximeters and high-altitude wilderness first-aid training.
              </p>
            </div>

            {/* Pillar 2 */}
            <div className="pt-6 md:pt-0 md:px-6 space-y-3">
              <div className="w-10 h-10 rounded-sm bg-terracotta text-ivory flex items-center justify-center mb-4 shadow-subtle">
                <HeartHandshake className="w-5 h-5 text-ivory" />
              </div>
              <h3 className="font-serif text-xl font-normal text-pine">
                Porter Welfare Guarantee
              </h3>
              <p className="text-sm text-slate leading-relaxed font-sans">
                We strictly abide by the International Porter Protection Group (IPPG) guidelines:
                maximum 20kg loads, guaranteed thermal gear allowances, heated shelter, and full
                medical insurance.
              </p>
            </div>

            {/* Pillar 3 */}
            <div className="pt-6 md:pt-0 md:px-6 space-y-3">
              <div className="w-10 h-10 rounded-sm bg-forest text-ivory flex items-center justify-center mb-4 shadow-subtle">
                <Compass className="w-5 h-5 text-ivory" />
              </div>
              <h3 className="font-serif text-xl font-normal text-pine">
                Transparent Direct Pricing
              </h3>
              <p className="text-sm text-slate leading-relaxed font-sans">
                No hidden agency surcharges or middlemen commissions. All ACAP permits, e-TIMS cards,
                teahouse accommodations, and private trailhead transit are itemized openly.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Customer Trust Elements (Verified Existing Standards) */}
      <section className="editorial-container">
        <div className="bg-white/80 border border-stone rounded-md p-6 sm:p-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-forest shrink-0 mt-0.5" />
              <div>
                <h4 className="font-sans text-sm font-semibold text-pine">Official NTNC Permits</h4>
                <p className="text-xs text-slate-muted mt-0.5 font-sans leading-normal">
                  Processed in Pokhara prior to departure so you never wait in queues.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-forest shrink-0 mt-0.5" />
              <div>
                <h4 className="font-sans text-sm font-semibold text-pine">Acclimatization Pacing</h4>
                <p className="text-xs text-slate-muted mt-0.5 font-sans leading-normal">
                  Itineraries structured with rest milestones for safe altitude adaptation.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-forest shrink-0 mt-0.5" />
              <div>
                <h4 className="font-sans text-sm font-semibold text-pine">In-Person Briefing</h4>
                <p className="text-xs text-slate-muted mt-0.5 font-sans leading-normal">
                  Detailed route orientation with your guide leader at our Lakeside desk.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-forest shrink-0 mt-0.5" />
              <div>
                <h4 className="font-sans text-sm font-semibold text-pine">Direct Communication</h4>
                <p className="text-xs text-slate-muted mt-0.5 font-sans leading-normal">
                  Speak directly with local coordinators, not an automated chatbot.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. Prominent Inquiry CTA */}
      <section className="editorial-container text-center">
        <div className="bg-pine text-ivory rounded-md p-10 sm:p-14 lg:p-16 relative overflow-hidden border border-white/10 shadow-elevated">
          <div className="max-w-2xl mx-auto space-y-6">
            <span className="text-xs uppercase tracking-wider text-terracotta font-bold font-sans block">
              Personalized Mountain Planning
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-normal text-white tracking-tight">
              Begin Planning Your Himalayan Journey
            </h2>
            <p className="text-ivory/80 text-base leading-relaxed font-sans">
              Whether you are contemplating a 3-day Poon Hill sunrise trek or the 16-day Thorong La
              traverse, our Pokhara team personally drafts each customized plan within 24 hours.
            </p>
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                href="/inquire"
                className="btn-primary w-full sm:w-auto text-base py-3.5 px-8 rounded-sm bg-forest hover:bg-forest-light transition-all"
              >
                <span>Submit an Inquiry</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <div className="flex items-center gap-2 text-xs text-ivory/70 sm:ml-4 font-sans">
                <Phone className="w-3.5 h-3.5 text-terracotta" />
                <span>Direct Desk: +977 9815238021</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
