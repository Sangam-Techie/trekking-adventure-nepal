import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  FileText,
  Info,
  MapPin,
  Phone,
  ShieldAlert,
  ShieldCheck,
  Truck,
} from "lucide-react";

import { PermitTable } from "@/components/PermitTable";
import { TransportOptionCard } from "@/components/TransportOptionCard";
import { fetchPermits, fetchTransportOptions } from "@/lib/api";
import { Permit, TransportOption } from "@/lib/types";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Annapurna Permits, Fees & Trailhead Transport Guide | Trekking Adventure Nepal",
  description:
    "Everything you need to know about ACAP permits, e-TIMS cards, official government rates, and overland connections from Lakeside Pokhara to Annapurna trailheads.",
};

export default async function PermitsPage() {
  let permits: Permit[] = [];
  let transportOptions: TransportOption[] = [];

  try {
    [permits, transportOptions] = await Promise.all([
      fetchPermits(),
      fetchTransportOptions(),
    ]);
  } catch {
    // Graceful fallback for offline / dev data
  }

  return (
    <main className="editorial-container py-12 lg:py-20 space-y-16 lg:space-y-24">
      {/* 1. Page Header */}
      <div className="max-w-3xl space-y-3.5">
        <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-terracotta font-bold font-sans">
          <Compass className="w-3.5 h-3.5" />
          <span>Planning & Expedition Logistics</span>
        </div>

        <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-normal text-pine tracking-tight leading-[1.1]">
          Permits, Fees & Trailhead Transit
        </h1>

        <p className="text-base sm:text-lg text-slate font-sans leading-relaxed">
          A comprehensive guide to Annapurna Conservation Area Project (ACAP) regulations, mandatory
          government entry documents, and reliable overland transport from Lakeside Pokhara.
        </p>
      </div>

      {/* 2. Chapter 1: Mandatory Conservation Permits */}
      <section className="space-y-8">
        <div className="space-y-2.5 max-w-2xl">
          <div className="flex items-center gap-2 text-forest font-bold text-xs uppercase tracking-wider font-sans">
            <FileText className="w-4 h-4 text-forest" />
            <span>Conservation Documentation</span>
          </div>

          <h2 className="font-serif text-3xl sm:text-4xl font-normal text-pine tracking-tight">
            Required Permits (ACAP & e-TIMS)
          </h2>

          <p className="text-sm sm:text-base text-slate leading-relaxed font-sans">
            Every trekker entering the Annapurna Sanctuary or surrounding loops must carry both an
            ACAP conservation entry permit and an official e-TIMS card. Park checkpoints are
            stationed along the trail at Birethanti, Chhomrong, Ghandruk, and Dharapani.
          </p>
        </div>

        {/* Permits Table Component */}
        <PermitTable permits={permits} />

        {/* 3 Key Rules Callouts */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
          <div className="bg-white p-6 rounded-md border border-stone shadow-subtle space-y-3">
            <div className="flex items-center gap-2 text-forest font-bold text-sm">
              <CheckCircle2 className="w-4 h-4 text-forest shrink-0" />
              <span className="font-sans text-pine">Full Agency Processing</span>
            </div>
            <p className="text-xs text-slate leading-relaxed font-sans">
              When trekking with us, our staff handles the entire permit application process at the
              NTNC counter in Pokhara prior to departure so you never have to stand in permit queues.
            </p>
          </div>

          <div className="bg-white p-6 rounded-md border border-stone shadow-subtle space-y-3">
            <div className="flex items-center gap-2 text-forest font-bold text-sm">
              <Info className="w-4 h-4 text-forest shrink-0" />
              <span className="font-sans text-pine">Passport & Photo Checklist</span>
            </div>
            <p className="text-xs text-slate leading-relaxed font-sans">
              Required items: 2 passport-size color photographs and a clear photocopy of your
              passport photo page and Nepal tourist visa page. Digital copies can be emailed ahead.
            </p>
          </div>

          <div className="bg-white p-6 rounded-md border border-stone shadow-subtle space-y-3">
            <div className="flex items-center gap-2 text-forest font-bold text-sm">
              <ShieldAlert className="w-4 h-4 text-terracotta shrink-0" />
              <span className="font-sans text-pine">Mandatory Guide Rule</span>
            </div>
            <p className="text-xs text-slate leading-relaxed font-sans">
              Under Nepal Tourism Board and TAAN regulations, all foreign trekkers entering the
              Annapurna Conservation Area must be accompanied by a government-licensed mountain guide.
            </p>
          </div>
        </div>
      </section>

      {/* 3. Chapter 2: Trailhead Transport Section (Clean separation, No 3D widget!) */}
      <section id="transport" className="space-y-8 pt-12 border-t border-stone">
        <div className="space-y-2.5 max-w-2xl">
          <div className="flex items-center gap-2 text-forest font-bold text-xs uppercase tracking-wider font-sans">
            <Truck className="w-4 h-4 text-forest" />
            <span>Overland Logistics</span>
          </div>

          <h2 className="font-serif text-3xl sm:text-4xl font-normal text-pine tracking-tight">
            Trailhead Transport from Lakeside Pokhara
          </h2>

          <p className="text-sm sm:text-base text-slate leading-relaxed font-sans">
            All our expeditions depart from Lakeside Pokhara. Depending on your preference and
            budget, you can take economical local public buses from Baglung Bus Park, shared mountain
            jeeps from Hari Chowk, or private 4WD door-to-trailhead transfers.
          </p>
        </div>

        {/* Transport Options Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {transportOptions.map((opt) => (
            <TransportOptionCard key={opt.id} option={opt} />
          ))}
        </div>

        {/* Trailhead Pickup Advice Panel */}
        <div className="bg-white p-6 sm:p-8 rounded-md border border-stone shadow-subtle space-y-3">
          <div className="flex items-center gap-2.5 text-pine font-serif text-lg font-normal">
            <MapPin className="w-5 h-5 text-forest" />
            <span>Door-to-Door Lakeside Hotel Pickup</span>
          </div>
          <p className="text-sm text-slate leading-relaxed font-sans max-w-3xl">
            All private sedan and private 4WD arrangements include direct morning pickup from your
            hotel lobby in Lakeside Pokhara. We recommend 7:00 AM departures to reach the trailhead
            early and maximize daylight visibility on the trail.
          </p>
        </div>
      </section>

      {/* 4. Consultation & Custom Logistics Banner */}
      <section className="bg-pine text-ivory rounded-md p-8 sm:p-12 border border-white/10 shadow-elevated">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-terracotta font-bold font-sans">
              <ShieldCheck className="w-4 h-4 text-terracotta" />
              <span>Full-Service Expedition Preparation</span>
            </div>
            <h3 className="font-serif text-2xl sm:text-3xl text-white font-normal">
              Have Specific Travel Dates or Permit Questions?
            </h3>
            <p className="text-sm text-ivory/80 leading-relaxed font-sans">
              Our Pokhara desk will verify current trail checkpost requirements, arrange TIMS cards,
              and coordinate private 4WD transfers to match your schedule.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 shrink-0">
            <Link
              href="/inquire"
              className="btn-primary py-3 px-6 rounded-sm bg-forest hover:bg-forest-light text-white text-sm font-semibold"
            >
              <span>Contact Mountain Desk</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <div className="flex items-center gap-2 text-xs text-ivory/70 font-sans">
              <Phone className="w-3.5 h-3.5 text-terracotta" />
              <span>+977 61 465920</span>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
