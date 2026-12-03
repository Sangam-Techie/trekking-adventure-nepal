import type { Metadata } from "next";
import {
  Clock,
  Compass,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

import { InquiryForm } from "@/components/InquiryForm";

export const metadata: Metadata = {
  title: "Inquire & Plan Your Annapurna Trek | Trekking Adventure Nepal",
  description:
    "Contact Trekking Adventure Nepal for tailored Annapurna itineraries, private guide bookings, porter welfare guarantees, and permit inquiries from our Pokhara office.",
};

export default function InquirePage() {
  return (
    <main className="max-w-content mx-auto px-6 lg:px-12 py-12 lg:py-20 space-y-12">
      {/* Editorial Page Header */}
      <div className="max-w-3xl space-y-4">
        <div className="flex items-center gap-2 text-forest font-bold text-xs uppercase tracking-wider font-sans">
          <Compass className="w-4 h-4 text-forest" />
          <span>Lakeside Pokhara Mountain Desk</span>
        </div>
        <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-normal text-pine tracking-tight leading-tight">
          Plan Your Himalayan Trek
        </h1>
        <p className="text-base sm:text-lg text-slate leading-relaxed font-sans">
          Tell us about your travel window, mountain experience, and preferred trails. We do not use
          automated bot replies — our licensed mountain leaders at Trekking Adventure Nepal personally
          review every inquiry, verify trail conditions, and draft your tailored day-by-day expedition itinerary.
        </p>
      </div>

      {/* Two-Column Editorial Grid: Form (7 cols) + Contact Dossier (5 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Main Content: Inquiry Form (7 cols) */}
        <div className="lg:col-span-7">
          <InquiryForm />
        </div>

        {/* Sidebar Dossier: Agency Office & Standards Panel (5 cols) */}
        <aside className="lg:col-span-5 space-y-6 lg:sticky lg:top-28">
          {/* Lakeside Office Card */}
          <div className="bg-white rounded-md border border-stone p-6 sm:p-8 shadow-subtle space-y-6">
            <div className="space-y-1.5 border-b border-stone pb-5">
              <span className="text-xs uppercase tracking-wider text-forest font-bold block font-sans">
                Base of Operations
              </span>
              <h2 className="font-serif text-2xl font-normal text-pine">
                Lakeside Agency Office
              </h2>
              <p className="text-xs text-slate-muted leading-relaxed font-sans">
                Prefer discussing your route face-to-face? Visit our Pokhara headquarters on Baidam
                Road or contact our dispatch team directly.
              </p>
            </div>

            {/* Contact Details List */}
            <div className="space-y-4 text-sm font-sans text-slate">
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-forest shrink-0 mt-1" />
                <div>
                  <span className="font-semibold text-pine block">Pokhara Headquarters</span>
                  <span className="text-xs text-slate">Lakeside-6, Baidam Road, Pokhara, Nepal</span>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="w-4 h-4 text-forest shrink-0 mt-1" />
                <div>
                  <span className="font-semibold text-pine block">Desk Operating Hours</span>
                  <span className="text-xs text-slate">07:00 – 20:00 NPT (Open Daily year-round)</span>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="w-4 h-4 text-forest shrink-0 mt-1" />
                <div>
                  <span className="font-semibold text-pine block">Direct Mountain Desk</span>
                  <a
                    href="tel:+97761465920"
                    className="text-xs text-forest hover:text-pine block transition-colors"
                  >
                    +977 9815238021
                  </a>
                  <a
                    href="https://wa.me/9779815238021"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-forest hover:text-pine block font-medium transition-colors"
                  >
                    +977 9815238021 (Direct WhatsApp & Mobile)
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail className="w-4 h-4 text-forest shrink-0 mt-1" />
                <div>
                  <span className="font-semibold text-pine block">Expedition Correspondence</span>
                  <a
                    href="mailto:expeditions@trekkingadventurenepal.com"
                    className="text-xs text-forest hover:text-pine break-all transition-colors"
                  >
                    expeditions@trekkingadventurenepal.com
                  </a>
                </div>
              </div>
            </div>

            {/* Guaranteed Human Review & Standards */}
            <div className="pt-6 border-t border-stone space-y-4">
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-forest font-semibold text-xs font-sans">
                  <ShieldCheck className="w-4 h-4 text-forest shrink-0" />
                  <span className="text-pine font-bold uppercase tracking-wider text-[11px]">
                    Guaranteed Human Review
                  </span>
                </div>
                <p className="text-xs text-slate-muted leading-relaxed font-sans">
                  Every route proposal, elevation profile, and weather assessment is reviewed by a licensed
                  mountain guide before being sent to your inbox.
                </p>
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-2 text-forest font-semibold text-xs font-sans">
                  <Sparkles className="w-4 h-4 text-forest shrink-0" />
                  <span className="text-pine font-bold uppercase tracking-wider text-[11px]">
                    Transparent Breakdown
                  </span>
                </div>
                <p className="text-xs text-slate-muted leading-relaxed font-sans">
                  We itemize all conservation permits, government fees, lodge accommodation, guide daily
                  wages, and transit options without hidden markups.
                </p>
              </div>
            </div>
          </div>

          {/* Walk-in Briefing Callout */}
          <div className="bg-ivory/60 rounded-md border border-stone p-5 space-y-2">
            <div className="flex items-center gap-2 text-forest font-bold text-xs font-sans">
              <MessageSquare className="w-4 h-4 text-forest shrink-0" />
              <span>Arriving Early in Pokhara?</span>
            </div>
            <p className="text-xs text-slate leading-relaxed font-sans">
              Drop into our Lakeside desk upon arrival in Pokhara. We will review physical topographic
              maps, arrange gear rentals, fit trekking poles, and share fresh trail condition reports over tea.
            </p>
          </div>
        </aside>
      </div>
    </main>
  );
}
