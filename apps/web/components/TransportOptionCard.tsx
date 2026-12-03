import { Bus, Car, Clock, MapPin, Navigation } from "lucide-react";

import { TransportOption } from "@/lib/types";
import { formatPriceRange } from "@/lib/utils";

interface TransportOptionCardProps {
  option: TransportOption;
}

export function TransportOptionCard({ option }: TransportOptionCardProps) {
  const getIcon = (mode: string) => {
    switch (mode) {
      case "local_bus":
        return <Bus className="w-5 h-5 text-forest" />;
      case "shared_jeep":
        return <Navigation className="w-5 h-5 text-forest" />;
      case "private_sedan":
      case "private_4wd":
      default:
        return <Car className="w-5 h-5 text-forest" />;
    }
  };

  const getModeLabel = (mode: string) => {
    switch (mode) {
      case "local_bus":
        return "Local Public Bus";
      case "shared_jeep":
        return "Shared Mountain Jeep";
      case "private_sedan":
        return "Private Sedan Car";
      case "private_4wd":
        return "Private 4WD Scorpio Jeep";
      default:
        return mode;
    }
  };

  return (
    <div className="bg-white rounded-md border border-stone p-5 sm:p-6 shadow-subtle hover:border-slate/40 hover:shadow-elevated transition-all flex flex-col justify-between space-y-4">
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-sm bg-ivory border border-stone flex items-center justify-center shadow-subtle">
              {getIcon(option.mode)}
            </div>
            <span className="text-xs uppercase tracking-wider font-bold text-slate-muted font-sans">
              {getModeLabel(option.mode)}
            </span>
          </div>

          <span className="text-xs px-2.5 py-0.5 rounded-sm bg-ivory border border-stone font-medium text-slate">
            {option.price_unit === "per_person" ? "Per Seat" : "Private Vehicle"}
          </span>
        </div>

        <h4 className="font-serif text-xl font-normal text-pine">
          {option.destination_label}
        </h4>

        <div className="space-y-1.5 text-xs text-slate font-sans">
          <div className="flex items-center gap-2">
            <Clock className="w-3.5 h-3.5 text-forest shrink-0" />
            <span>Duration: {option.duration_label}</span>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="w-3.5 h-3.5 text-forest shrink-0" />
            <span>Pickup: {option.pickup_location}</span>
          </div>
        </div>
      </div>

      <div className="pt-4 border-t border-stone flex items-baseline justify-between">
        <div>
          <span className="text-xs text-slate-muted block font-sans uppercase tracking-wider font-semibold">
            Estimated Rate
          </span>
          <span className="font-serif text-xl font-bold text-pine">
            {option.price_usd_min !== null && option.price_usd_max !== null
              ? formatPriceRange(option.price_usd_min, option.price_usd_max) + " USD"
              : "Inquire"}
          </span>
        </div>

        {option.price_npr_min !== null && (
          <span className="text-xs text-slate-muted font-sans font-medium">
            NPR {option.price_npr_min.toLocaleString()}
            {option.price_npr_max && option.price_npr_max !== option.price_npr_min
              ? `–${option.price_npr_max.toLocaleString()}`
              : ""}
          </span>
        )}
      </div>
    </div>
  );
}
