import { Users } from "lucide-react";

import { PricingTier } from "@/lib/types";
import { formatPriceRange } from "@/lib/utils";

interface PricingTierTableProps {
  tiers: PricingTier[];
}

export function PricingTierTable({ tiers }: PricingTierTableProps) {
  if (!tiers || tiers.length === 0) {
    return null;
  }

  const sorted = [...tiers].sort((a, b) => a.group_size_min - b.group_size_min);

  const formatGroupSize = (min: number, max: number | null) => {
    if (min === 1 && max === 1) return "Solo Trekker (1 Person)";
    if (min === 2 && max === 2) return "2 Persons (Pair)";
    if (max === null) return `${min}+ Persons (Large Group)`;
    return `${min}–${max} Persons`;
  };

  return (
    <div className="overflow-hidden rounded-md border border-stone bg-white shadow-subtle my-6">
      {/* Table Header Bar */}
      <div className="px-6 py-4 bg-ivory/80 border-b border-stone flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <Users className="w-4 h-4 text-forest shrink-0" />
          <h4 className="font-serif text-lg font-normal text-pine">
            Tiered Group Rates (Per Person)
          </h4>
        </div>
        <span className="text-xs font-sans font-medium px-2.5 py-0.5 rounded-sm bg-white border border-stone text-slate self-start sm:self-auto">
          All-Inclusive Expedition Bands
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[540px] text-left border-collapse text-sm">
          <thead>
            <tr className="bg-ivory/40 text-xs text-slate-muted uppercase tracking-wider font-sans border-b border-stone">
              <th className="px-6 py-3.5 font-bold">Group Size</th>
              <th className="px-6 py-3.5 font-bold">Per Person Rate (USD)</th>
              <th className="px-6 py-3.5 font-bold text-right">Inclusions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone">
            {sorted.map((tier) => (
              <tr key={tier.id} className="hover:bg-ivory/40 transition-colors">
                <td className="px-6 py-4 font-semibold text-pine whitespace-nowrap">
                  {formatGroupSize(tier.group_size_min, tier.group_size_max)}
                </td>
                <td className="px-6 py-4 font-serif font-bold text-pine text-xl whitespace-nowrap">
                  {formatPriceRange(tier.price_usd_min, tier.price_usd_max)}
                </td>
                <td className="px-6 py-4 text-right text-xs text-slate font-sans font-medium">
                  Guide, Porter, Lodging, Permits & Transfers
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="p-4 bg-ivory/20 border-t border-stone text-xs text-slate-muted italic font-sans font-medium">
        * Rates depend on season (high vs shoulder months) and choice of private room vs shared teahouse.
      </div>
    </div>
  );
}
