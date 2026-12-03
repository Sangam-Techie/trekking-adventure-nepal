import { Mountain } from "lucide-react";

import { DayItinerary } from "@/lib/types";

interface ItineraryTimelineProps {
  itinerary: DayItinerary[];
}

export function ItineraryTimeline({ itinerary }: ItineraryTimelineProps) {
  if (!itinerary || itinerary.length === 0) {
    return (
      <p className="text-sm text-slate-muted italic font-sans">
        Detailed day-by-day itinerary is being finalized by our expedition team.
      </p>
    );
  }

  const sorted = [...itinerary].sort((a, b) => a.day_number - b.day_number);

  return (
    <div className="relative pl-6 sm:pl-8 border-l-2 border-stone space-y-6 my-6">
      {sorted.map((item, index) => (
        <div key={item.id || index} className="relative group">
          {/* Timeline day badge */}
          <div className="absolute -left-[33px] sm:-left-[41px] top-4 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-forest text-white border-2 border-ivory flex items-center justify-center text-xs font-sans font-bold shadow-subtle">
            {item.day_number}
          </div>

          {/* Clean Editorial Day Card */}
          <div className="bg-white border border-stone rounded-md p-5 sm:p-6 shadow-subtle space-y-2.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="text-xs uppercase tracking-wider font-bold text-slate-muted font-sans">
                Day {item.day_number}
              </span>

              {item.elevation_m && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-sm bg-terracotta/10 border border-terracotta/20 text-terracotta text-xs font-semibold">
                  <Mountain className="w-3.5 h-3.5 shrink-0" />
                  <span>{item.elevation_m.toLocaleString()} m</span>
                </span>
              )}
            </div>

            <h4 className="font-serif text-xl sm:text-2xl font-normal text-pine">
              {item.title}
            </h4>

            <p className="text-sm text-slate leading-relaxed font-sans whitespace-pre-line">
              {item.description_md}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}
