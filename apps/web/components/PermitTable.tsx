import { FileText } from "lucide-react";

import { Permit } from "@/lib/types";

interface PermitTableProps {
  permits: Permit[];
}

export function PermitTable({ permits }: PermitTableProps) {
  if (!permits || permits.length === 0) {
    return null;
  }

  const formatDemographic = (demo: string) => {
    switch (demo) {
      case "non_saarc":
        return "International (Non-SAARC)";
      case "saarc":
        return "SAARC Citizens";
      case "child_under_10":
        return "Children under 10";
      default:
        return demo;
    }
  };

  return (
    <div className="overflow-hidden rounded-md border border-stone bg-white shadow-subtle my-6">
      {/* Table Header Bar */}
      <div className="px-6 py-4 bg-ivory/80 border-b border-stone flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <FileText className="w-4 h-4 text-forest shrink-0" />
          <h4 className="font-serif text-lg font-normal text-pine">
            Mandatory Permits & Conservation Entry Fees
          </h4>
        </div>
        <span className="text-xs font-sans font-medium px-2.5 py-0.5 rounded-sm bg-white border border-stone text-slate self-start sm:self-auto">
          Official NTNC / TAAN Rates
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[540px] text-left border-collapse text-sm">
          <thead>
            <tr className="bg-ivory/40 text-xs text-slate-muted uppercase tracking-wider font-sans border-b border-stone">
              <th className="px-6 py-3.5 font-bold">Permit / Entry Document</th>
              <th className="px-6 py-3.5 font-bold">Demographic</th>
              <th className="px-6 py-3.5 font-bold">Fee (NPR)</th>
              <th className="px-6 py-3.5 font-bold text-right">Approx (USD)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone">
            {permits.map((permit) => (
              <tr key={permit.id} className="hover:bg-ivory/40 transition-colors">
                <td className="px-6 py-4 font-semibold text-pine">
                  <div>{permit.name}</div>
                  <div className="text-xs text-slate-muted font-sans mt-0.5 font-normal">
                    {permit.issuing_authority}
                  </div>
                </td>
                <td className="px-6 py-4 text-slate font-sans font-medium">
                  {formatDemographic(permit.demographic)}
                </td>
                <td className="px-6 py-4 font-sans font-semibold text-pine">
                  {permit.cost_npr !== null ? `NPR ${Number(permit.cost_npr).toLocaleString()}` : "—"}
                </td>
                <td className="px-6 py-4 text-right font-serif font-bold text-pine text-base">
                  {permit.cost_usd_min !== null
                    ? `$${Number(permit.cost_usd_min).toFixed(2)}${
                        permit.cost_usd_max && permit.cost_usd_max !== permit.cost_usd_min
                          ? `–$${Number(permit.cost_usd_max).toFixed(2)}`
                          : ""
                      }`
                    : "Included in Package"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="p-4 bg-ivory/20 border-t border-stone text-xs text-slate-muted font-sans font-medium">
        * When you book any expedition with our agency, all permit documentation, queueing at NTB counters,
        and passport registration are handled completely on your behalf.
      </div>
    </div>
  );
}
