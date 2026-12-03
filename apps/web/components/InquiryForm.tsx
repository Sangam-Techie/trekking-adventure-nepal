"use client";

import React, { useState } from "react";
import {
  AlertCircle,
  Calendar,
  Check,
  CheckCircle2,
  Compass,
  Info,
  Loader2,
  Minus,
  Mountain,
  Plus,
  Send,
  Sparkles,
  Users,
} from "lucide-react";

import { submitInquiry } from "@/lib/api";

export interface RouteOption {
  slug: string;
  title: string;
  duration: string;
  altitude: string;
  difficulty: string;
  headlinePrice: string;
}

export const STANDARD_ROUTES: RouteOption[] = [
  {
    slug: "annapurna-base-camp",
    title: "Annapurna Base Camp (ABC)",
    duration: "10-12 Days",
    altitude: "4,130m",
    difficulty: "Moderate to Strenuous",
    headlinePrice: "$850",
  },
  {
    slug: "annapurna-circuit",
    title: "Annapurna Circuit & Thorong La",
    duration: "14-18 Days",
    altitude: "5,416m",
    difficulty: "Strenuous",
    headlinePrice: "$1,250",
  },
  {
    slug: "mardi-himal",
    title: "Mardi Himal Ridge Trek",
    duration: "4-5 Days",
    altitude: "4,500m",
    difficulty: "Moderate",
    headlinePrice: "$450",
  },
  {
    slug: "khopra-danda",
    title: "Khopra Danda & Khayer Lake",
    duration: "6-8 Days",
    altitude: "4,660m",
    difficulty: "Moderate to Strenuous",
    headlinePrice: "$650",
  },
  {
    slug: "mohare-danda",
    title: "Mohare Danda Community Trek",
    duration: "4-5 Days",
    altitude: "3,300m",
    difficulty: "Easy to Moderate",
    headlinePrice: "$380",
  },
  {
    slug: "ghorepani-poon-hill",
    title: "Ghorepani Poon Hill Sunrise",
    duration: "3-4 Days",
    altitude: "3,210m",
    difficulty: "Easy to Moderate",
    headlinePrice: "$320",
  },
  {
    slug: "custom",
    title: "Custom / Flexible Itinerary",
    duration: "Flexible",
    altitude: "Custom",
    difficulty: "Tailored to You",
    headlinePrice: "Custom Quote",
  },
];

const SEASONS = [
  { id: "autumn", label: "Autumn (Sep–Nov)", badge: "Peak Clarity & Dry Trails" },
  { id: "spring", label: "Spring (Mar–May)", badge: "Rhododendron Wildflowers" },
  { id: "winter", label: "Winter (Dec–Feb)", badge: "Snowy Passes & Quiet Lodges" },
  { id: "monsoon", label: "Monsoon (Jun–Aug)", badge: "Lush Valleys & Rain Shadow" },
];

const PREFERENCES = [
  "Porter Support Needed (1:2 ratio)",
  "Private Jeep Transfer from Pokhara",
  "Vegetarian / Special Diet",
  "First Time Trekking in Himalayas",
  "Private Room in Teahouses",
];

interface InquiryFormProps {
  initialRouteSlug?: string;
  initialRouteTitle?: string;
}

export function InquiryForm({ initialRouteSlug, initialRouteTitle }: InquiryFormProps) {
  // Determine initial selected route
  const defaultSlug = initialRouteSlug || "annapurna-base-camp";
  const [selectedRouteSlug, setSelectedRouteSlug] = useState<string>(defaultSlug);
  const [showAllRoutes, setShowAllRoutes] = useState(!initialRouteSlug);

  // Group size interactive states
  const [groupSize, setGroupSize] = useState<number>(2);

  // Dates & season
  const [selectedSeason, setSelectedSeason] = useState<string>("autumn");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [preferredDates, setPreferredDates] = useState("");
  const [isManualDateEntry, setIsManualDateEntry] = useState(false);

  // Sync date picker values into preferredDates formatted string
  const handleStartDateChange = (val: string) => {
    setStartDate(val);
    updateDateRange(val, endDate);
  };

  const handleEndDateChange = (val: string) => {
    setEndDate(val);
    updateDateRange(startDate, val);
  };

  const updateDateRange = (start: string, end: string) => {
    if (!start && !end) {
      setPreferredDates("");
      return;
    }
    const formatDate = (dateStr: string) => {
      if (!dateStr) return "";
      try {
        const [year, month, day] = dateStr.split("-");
        const d = new Date(Number(year), Number(month) - 1, Number(day));
        return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
      } catch {
        return dateStr;
      }
    };

    if (start && end) {
      setPreferredDates(`${formatDate(start)} – ${formatDate(end)}`);
    } else if (start) {
      setPreferredDates(`${formatDate(start)} onwards`);
    } else if (end) {
      setPreferredDates(`Until ${formatDate(end)}`);
    }
  };

  // Preference chips
  const [selectedPrefs, setSelectedPrefs] = useState<string[]>([
    "Porter Support Needed (1:2 ratio)",
    "Private Jeep Transfer from Pokhara",
  ]);

  // Contact info
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [whatsappNumber, setWhatsappNumber] = useState("");
  const [message, setMessage] = useState("");

  // Status states
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successId, setSuccessId] = useState<string | null>(null);

  // Active route info
  const activeRoute =
    STANDARD_ROUTES.find((r) => r.slug === selectedRouteSlug) ||
    (initialRouteTitle
      ? {
          slug: initialRouteSlug || "custom",
          title: initialRouteTitle,
          duration: "Signature",
          altitude: "High Alpine",
          difficulty: "Certified Trail",
          headlinePrice: "From $350",
        }
      : STANDARD_ROUTES[0]);

  const togglePreference = (pref: string) => {
    setSelectedPrefs((prev) =>
      prev.includes(pref) ? prev.filter((p) => p !== pref) : [...prev, pref]
    );
  };

  const handleGroupSizeChange = (delta: number) => {
    setGroupSize((prev) => {
      const next = prev + delta;
      if (next < 1) return 1;
      if (next > 30) return 30;
      return next;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    // Form validation
    if (!fullName.trim() || fullName.trim().length < 2) {
      setErrorMessage("Please enter your full name (minimum 2 characters).");
      return;
    }
    if (!email.trim() || !email.includes("@")) {
      setErrorMessage("Please enter a valid email address.");
      return;
    }

    setLoading(true);

    try {
      const seasonObj = SEASONS.find((s) => s.id === selectedSeason);
      const structuredNotes = [
        `[Expedition]: ${activeRoute.title} (${activeRoute.duration})`,
        seasonObj ? `[Season Window]: ${seasonObj.label} (${seasonObj.badge})` : null,
        preferredDates.trim() ? `[Target Dates]: ${preferredDates.trim()}` : null,
        selectedPrefs.length > 0 ? `[Expedition Preferences]: ${selectedPrefs.join(", ")}` : null,
        message.trim() ? `[Client Note]: ${message.trim()}` : null,
      ]
        .filter(Boolean)
        .join("\n\n");

      const res = await submitInquiry({
        trek_route_slug: selectedRouteSlug !== "custom" ? selectedRouteSlug : undefined,
        name: fullName.trim(),
        email: email.trim(),
        phone: phone.trim() || undefined,
        whatsapp_number: whatsappNumber.trim() || phone.trim() || undefined,
        message: structuredNotes,
        group_size: groupSize,
        preferred_dates: preferredDates.trim() || (seasonObj ? seasonObj.label : undefined),
      });

      setSuccessId(res.id);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Network error. Please try again.";
      setErrorMessage(msg);
    } finally {
      setLoading(false);
    }
  };

  if (successId) {
    return (
      <div className="bg-white rounded-md border border-stone p-8 sm:p-12 text-center space-y-6 shadow-subtle">
        <div className="w-16 h-16 rounded-full bg-forest/10 text-forest flex items-center justify-center mx-auto border border-forest/20">
          <CheckCircle2 className="w-8 h-8 text-forest" />
        </div>
        <div className="space-y-2">
          <span className="text-xs uppercase tracking-wider text-forest font-bold block font-sans">
            Trekking Adventure Nepal • Expedition Desk
          </span>
          <h3 className="font-serif text-2xl sm:text-3xl text-pine font-normal">
            Namaste! We have received your inquiry.
          </h3>
          <p className="text-sm sm:text-base text-slate max-w-xl mx-auto leading-relaxed font-sans">
            A certified local mountain guide from our Pokhara office is reviewing your preferences for{" "}
            <span className="font-semibold text-pine">{activeRoute.title}</span> ({groupSize} trekker
            {groupSize > 1 ? "s" : ""}). We will prepare a personalized itinerary and clear pricing quote within 24 hours.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-ivory border border-stone text-xs font-mono text-pine shadow-none">
          <span className="text-slate-muted">Inquiry Reference:</span>
          <span className="font-bold text-pine">{successId}</span>
        </div>

        <div className="pt-4">
          <button
            type="button"
            onClick={() => {
              setSuccessId(null);
              setMessage("");
            }}
            className="text-xs font-semibold text-forest hover:text-pine underline underline-offset-4 cursor-pointer"
          >
            Submit another route request or change parameters
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white rounded-md border border-stone p-6 sm:p-10 shadow-subtle space-y-10"
      noValidate
    >
      {/* Live Error Banner */}
      {errorMessage && (
        <div
          className="flex items-start gap-3 p-4 rounded-md bg-red-50 border border-red-200 text-red-800 text-sm"
          role="alert"
        >
          <AlertCircle className="w-5 h-5 text-red-700 shrink-0 mt-0.5" />
          <span className="font-medium font-sans">{errorMessage}</span>
        </div>
      )}

      {/* Step 1: Route Selection Section */}
      <div className="space-y-4 pb-8 border-b border-stone">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs uppercase tracking-wider font-bold text-forest font-sans">
            <Mountain className="w-4 h-4 text-forest" />
            <span>1. Select Your Route</span>
          </div>
          {initialRouteSlug && (
            <button
              type="button"
              onClick={() => setShowAllRoutes(!showAllRoutes)}
              className="text-xs font-semibold text-forest hover:text-pine cursor-pointer underline underline-offset-2"
            >
              {showAllRoutes ? "Hide Route Options" : "Change Route"}
            </button>
          )}
        </div>

        {/* Selected Route Spotlight Card */}
        <div className="p-4 sm:p-5 rounded-md bg-ivory border border-stone flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <span className="text-xs uppercase tracking-wider text-forest font-bold block font-sans">
              Selected Route
            </span>
            <h4 className="font-serif text-xl sm:text-2xl font-normal text-pine">
              {activeRoute.title}
            </h4>
            <div className="flex flex-wrap items-center gap-2 text-xs font-sans text-slate pt-1">
              <span className="px-2.5 py-1 rounded-sm bg-white border border-stone">
                {activeRoute.duration}
              </span>
              <span className="px-2.5 py-1 rounded-sm bg-white border border-stone">
                Max: {activeRoute.altitude}
              </span>
              <span className="px-2.5 py-1 rounded-sm bg-mint text-forest font-semibold border border-forest/20">
                {activeRoute.difficulty}
              </span>
            </div>
          </div>
          <div className="sm:text-right border-t sm:border-t-0 pt-3 sm:pt-0 border-stone shrink-0">
            <span className="text-xs text-slate-muted block font-sans uppercase tracking-wider font-semibold">
              Guide & Expedition Rate
            </span>
            <span className="font-serif text-2xl font-normal text-pine">
              {activeRoute.headlinePrice}
            </span>
          </div>
        </div>

        {/* Expanded Route Grid */}
        {showAllRoutes && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            {STANDARD_ROUTES.map((route) => {
              const isSelected = selectedRouteSlug === route.slug;
              return (
                <button
                  key={route.slug}
                  type="button"
                  onClick={() => setSelectedRouteSlug(route.slug)}
                  className={`p-4 rounded-md text-left border transition-all cursor-pointer flex flex-col justify-between ${
                    isSelected
                      ? "bg-forest text-white border-forest shadow-sm"
                      : "bg-white hover:bg-ivory/60 text-pine border-stone hover:border-forest/40"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-serif text-base font-normal leading-snug">
                      {route.title}
                    </span>
                    {isSelected && <Check className="w-4 h-4 shrink-0 text-white mt-0.5" />}
                  </div>
                  <div
                    className={`flex items-center justify-between text-xs pt-3 font-sans ${
                      isSelected ? "text-stone" : "text-slate"
                    }`}
                  >
                    <span>
                      {route.duration} • {route.altitude}
                    </span>
                    <span className="font-semibold">{route.headlinePrice}</span>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Step 2: Group Size & Travel Timing */}
      <div className="space-y-4 pb-8 border-b border-stone">
        <div className="flex items-center gap-2 text-xs uppercase tracking-wider font-bold text-forest font-sans">
          <Users className="w-4 h-4 text-forest" />
          <span>2. Group Size & Travel Timing</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {/* Group Counter */}
          <div className="p-4 sm:p-5 rounded-md bg-ivory/40 border border-stone space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate font-sans">
                Number of Trekkers
              </span>
              <span className="text-xs text-forest font-semibold font-sans">
                {groupSize === 1
                  ? "Solo Expedition"
                  : groupSize === 2
                  ? "Standard Pair"
                  : groupSize <= 5
                  ? "Small Group Tier"
                  : "Large Group Tier"}
              </span>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => handleGroupSizeChange(-1)}
                disabled={groupSize <= 1}
                className="w-11 h-11 rounded-md border border-stone bg-white hover:bg-ivory text-pine flex items-center justify-center transition-colors disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer shadow-subtle"
                aria-label="Decrease group size"
              >
                <Minus className="w-4 h-4" />
              </button>

              <div
                role="status"
                aria-live="polite"
                aria-label={`Number of trekkers: ${groupSize}`}
                className="flex-1 text-center py-2 px-4 rounded-md border border-stone bg-white font-serif text-2xl font-normal text-pine"
              >
                {groupSize}
              </div>

              <button
                type="button"
                onClick={() => handleGroupSizeChange(1)}
                disabled={groupSize >= 30}
                className="w-11 h-11 rounded-md border border-stone bg-white hover:bg-ivory text-pine flex items-center justify-center transition-colors disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer shadow-subtle"
                aria-label="Increase group size"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-slate-muted leading-relaxed font-sans">
              {groupSize === 1
                ? "Dedicated 1:1 certified mountain guide and luggage porter."
                : groupSize === 2
                ? "Standard 2:1 porter ratio and private certified mountain guide."
                : groupSize <= 5
                ? "Group discount automatically applied; standard porter ratios preserved."
                : "Includes lead guide, assistant guide, and dedicated porter team."}
            </p>
          </div>

          {/* Target Dates Date Picker */}
          <div className="p-4 sm:p-5 rounded-md bg-ivory/40 border border-stone space-y-3">
            <div className="flex items-center justify-between">
              <label
                htmlFor="inquiry-start-date"
                className="text-xs font-bold uppercase tracking-wider text-slate block font-sans"
              >
                Preferred Dates / Travel Window
              </label>
              <button
                type="button"
                onClick={() => setIsManualDateEntry(!isManualDateEntry)}
                className="text-[11px] text-forest hover:text-pine underline font-sans focus:outline-none"
              >
                {isManualDateEntry ? "Use Calendar Picker" : "Type window"}
              </button>
            </div>

            {!isManualDateEntry ? (
              <div className="space-y-2.5">
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <span className="text-[10px] uppercase tracking-wider text-slate-muted block font-sans font-semibold mb-1">
                      Start Date
                    </span>
                    <input
                      id="inquiry-start-date"
                      type="date"
                      min={new Date().toISOString().split("T")[0]}
                      value={startDate}
                      onChange={(e) => handleStartDateChange(e.target.value)}
                      className="w-full px-3 py-2 rounded-md border border-stone bg-white text-pine text-xs sm:text-sm font-sans focus:outline-none focus:border-forest focus:ring-1 focus:ring-forest transition-colors"
                      aria-label="Expedition Start Date"
                    />
                  </div>
                  <div>
                    <span className="text-[10px] uppercase tracking-wider text-slate-muted block font-sans font-semibold mb-1">
                      End Date
                    </span>
                    <input
                      id="inquiry-end-date"
                      type="date"
                      min={startDate || new Date().toISOString().split("T")[0]}
                      value={endDate}
                      onChange={(e) => handleEndDateChange(e.target.value)}
                      className="w-full px-3 py-2 rounded-md border border-stone bg-white text-pine text-xs sm:text-sm font-sans focus:outline-none focus:border-forest focus:ring-1 focus:ring-forest transition-colors"
                      aria-label="Expedition End Date"
                    />
                  </div>
                </div>

                {preferredDates ? (
                  <div className="flex items-center gap-2 text-xs text-forest font-semibold bg-mint/50 px-3 py-1.5 rounded-sm border border-forest/15">
                    <Calendar className="w-3.5 h-3.5 text-forest shrink-0" />
                    <span>Selected Window: {preferredDates}</span>
                  </div>
                ) : (
                  <p className="text-xs text-slate-muted font-sans">
                    Pick your travel dates or select a preferred season below.
                  </p>
                )}
              </div>
            ) : (
              <div className="space-y-2">
                <div className="relative">
                  <Calendar className="w-4 h-4 text-slate-muted absolute left-3.5 top-3.5 pointer-events-none" />
                  <input
                    id="inquiry-dates"
                    type="text"
                    suppressHydrationWarning
                    value={preferredDates}
                    onChange={(e) => setPreferredDates(e.target.value)}
                    placeholder="e.g. October 15–28, 2026 or Spring 2027"
                    className="w-full pl-10 pr-4 py-2.5 rounded-md border border-stone bg-white text-pine text-sm font-sans placeholder:text-slate-muted focus:outline-none focus:border-forest focus:ring-1 focus:ring-forest transition-colors"
                  />
                </div>
                <p className="text-xs text-slate-muted font-sans">
                  Custom travel window entered.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Season Chips */}
        <div className="space-y-2 pt-2">
          <span className="text-xs uppercase tracking-wider font-bold text-slate block font-sans">
            Target Season Preference
          </span>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {SEASONS.map((season) => {
              const isSelected = selectedSeason === season.id;
              return (
                <button
                  key={season.id}
                  type="button"
                  onClick={() => setSelectedSeason(season.id)}
                  className={`p-3 rounded-md text-left border transition-all cursor-pointer ${
                    isSelected
                      ? "bg-forest text-white border-forest shadow-sm"
                      : "bg-white text-pine border-stone hover:bg-ivory hover:border-forest/40"
                  }`}
                >
                  <span className="text-xs font-semibold block">{season.label}</span>
                  <span
                    className={`text-[11px] block mt-0.5 line-clamp-1 ${
                      isSelected ? "text-stone" : "text-slate-muted"
                    }`}
                  >
                    {season.badge}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Step 3: Expedition Preferences Chips */}
      <div className="space-y-4 pb-8 border-b border-stone">
        <div className="flex items-center gap-2 text-xs uppercase tracking-wider font-bold text-forest font-sans">
          <Sparkles className="w-4 h-4 text-forest" />
          <span>3. Inclusions & Service Preferences</span>
        </div>

        <div className="flex flex-wrap gap-2.5">
          {PREFERENCES.map((pref) => {
            const isChecked = selectedPrefs.includes(pref);
            return (
              <button
                key={pref}
                type="button"
                onClick={() => togglePreference(pref)}
                className={`px-3.5 py-2 rounded-md text-xs font-semibold transition-all cursor-pointer flex items-center gap-2 border ${
                  isChecked
                    ? "bg-forest text-white border-forest shadow-sm"
                    : "bg-white text-pine border-stone hover:bg-ivory hover:border-forest/40"
                }`}
              >
                <div
                  className={`w-3.5 h-3.5 rounded-sm flex items-center justify-center border ${
                    isChecked ? "bg-white text-forest border-white" : "border-stone bg-white"
                  }`}
                >
                  {isChecked && <Check className="w-3 h-3 stroke-[3]" />}
                </div>
                <span className="font-sans">{pref}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Step 4: Contact Details Section */}
      <div className="space-y-4 pb-8 border-b border-stone">
        <div className="flex items-center gap-2 text-xs uppercase tracking-wider font-bold text-forest font-sans">
          <Compass className="w-4 h-4 text-forest" />
          <span>4. Lead Traveler Contact Info</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label
              htmlFor="inquiry-name"
              className="block text-xs font-bold uppercase tracking-wider text-slate mb-1.5 font-sans"
            >
              Full Name *
            </label>
            <input
              id="inquiry-name"
              type="text"
              required
              suppressHydrationWarning
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="e.g. Maya Lin"
              className="w-full px-4 py-3 rounded-md border border-stone bg-white text-pine text-sm font-sans placeholder:text-slate-muted focus:outline-none focus:border-forest focus:ring-1 focus:ring-forest transition-colors"
            />
          </div>

          <div>
            <label
              htmlFor="inquiry-email"
              className="block text-xs font-bold uppercase tracking-wider text-slate mb-1.5 font-sans"
            >
              Email Address *
            </label>
            <input
              id="inquiry-email"
              type="email"
              required
              suppressHydrationWarning
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="maya@example.com"
              className="w-full px-4 py-3 rounded-md border border-stone bg-white text-pine text-sm font-sans placeholder:text-slate-muted focus:outline-none focus:border-forest focus:ring-1 focus:ring-forest transition-colors"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label
              htmlFor="inquiry-phone"
              className="block text-xs font-bold uppercase tracking-wider text-slate mb-1.5 font-sans"
            >
              Phone Number (Optional)
            </label>
            <input
              id="inquiry-phone"
              type="tel"
              suppressHydrationWarning
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+1 555-0199"
              className="w-full px-4 py-3 rounded-md border border-stone bg-white text-pine text-sm font-sans placeholder:text-slate-muted focus:outline-none focus:border-forest focus:ring-1 focus:ring-forest transition-colors"
            />
          </div>

          <div>
            <label
              htmlFor="inquiry-whatsapp"
              className="block text-xs font-bold uppercase tracking-wider text-slate mb-1.5 font-sans"
            >
              WhatsApp (Optional for fast updates)
            </label>
            <input
              id="inquiry-whatsapp"
              type="tel"
              suppressHydrationWarning
              value={whatsappNumber}
              onChange={(e) => setWhatsappNumber(e.target.value)}
              placeholder="+977 98560-12345"
              className="w-full px-4 py-3 rounded-md border border-stone bg-white text-pine text-sm font-sans placeholder:text-slate-muted focus:outline-none focus:border-forest focus:ring-1 focus:ring-forest transition-colors"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="inquiry-message"
            className="block text-xs font-bold uppercase tracking-wider text-slate mb-1.5 font-sans"
          >
            Trail Inquiries or Custom Pacing Notes
          </label>
          <textarea
            id="inquiry-message"
            rows={4}
            suppressHydrationWarning
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Tell us about your mountain experience, questions on permits, flight connections from Kathmandu, or extra acclimatization days..."
            className="w-full px-4 py-3 rounded-md border border-stone bg-white text-pine text-sm font-sans placeholder:text-slate-muted focus:outline-none focus:border-forest focus:ring-1 focus:ring-forest transition-colors"
          />
        </div>
      </div>

      {/* Live Estimate Summary & Submit Button */}
      <div className="space-y-6">
        <div className="p-4 sm:p-5 rounded-md bg-ivory border border-stone flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="text-xs uppercase tracking-wider text-forest font-bold flex items-center gap-1.5 font-sans">
              <Info className="w-3.5 h-3.5" />
              <span>Standard Expedition Inclusions</span>
            </span>
            <p className="text-xs text-slate font-sans leading-relaxed">
              Includes ACAP & e-TIMS permit clearances, licensed mountain guide, insured porter, and roundtrip Pokhara road transit.
            </p>
          </div>
          <div className="sm:text-right shrink-0">
            <span className="text-xs text-slate-muted block font-sans uppercase tracking-wider font-semibold">
              Party Size
            </span>
            <span className="font-serif text-xl font-normal text-pine">
              {groupSize} Traveler{groupSize > 1 ? "s" : ""}
            </span>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
          <p className="text-xs text-slate-muted font-sans">
            * All route inquiries receive a customized proposal with detailed day-by-day pacing within 24 hours.
          </p>

          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-3.5 text-sm font-bold cursor-pointer disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Submitting to Mountain Desk...</span>
              </>
            ) : (
              <>
                <Send className="w-4 h-4" />
                <span>Send Expedition Inquiry</span>
              </>
            )}
          </button>
        </div>
      </div>
    </form>
  );
}
