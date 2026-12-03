"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback } from "react";
import { X } from "lucide-react";

const DIFFICULTIES = [
  { value: "", label: "All Levels" },
  { value: "easy_moderate", label: "Easy–Moderate" },
  { value: "moderate", label: "Moderate" },
  { value: "moderate_strenuous", label: "Moderate–Strenuous" },
  { value: "strenuous", label: "Strenuous" },
];

const DURATIONS = [
  { value: "", label: "Any Duration" },
  { value: "4", label: "Up to 4 Days" },
  { value: "5", label: "Up to 5 Days" },
  { value: "7", label: "Up to 7 Days" },
  { value: "9", label: "Up to 9 Days" },
];

export function RouteFilters() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const currentDifficulty = searchParams.get("difficulty") || "";
  const currentDuration = searchParams.get("max_duration_days") || "";
  const hasActiveFilters = Boolean(currentDifficulty || currentDuration);

  const updateParam = useCallback(
    (name: string, value: string) => {
      const params = new URLSearchParams(searchParams.toString());
      if (value) {
        params.set(name, value);
      } else {
        params.delete(name);
      }
      router.push(`/routes?${params.toString()}`);
    },
    [router, searchParams]
  );

  return (
    <div className="bg-white p-4 sm:p-5 rounded-md mb-10 shadow-subtle border border-stone space-y-4">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        {/* Filter Groups */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-y-4 gap-x-6">
          {/* Difficulty Group */}
          <div className="space-y-1.5 sm:space-y-0 sm:flex sm:items-center sm:gap-2">
            <span className="text-xs uppercase tracking-wider text-slate-muted font-bold font-sans block sm:inline-block sm:mr-1 shrink-0">
              Difficulty:
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              {DIFFICULTIES.map((d) => {
                const active = currentDifficulty === d.value;
                return (
                  <button
                    key={d.value}
                    type="button"
                    onClick={() => updateParam("difficulty", d.value)}
                    className={`px-3 py-1 rounded-sm text-xs font-medium transition-all duration-150 cursor-pointer ${
                      active
                        ? "bg-forest text-white border border-forest font-semibold shadow-subtle"
                        : "bg-ivory/80 text-slate border border-stone hover:border-slate/40 hover:text-pine hover:bg-ivory"
                    }`}
                  >
                    {d.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="hidden sm:block h-5 w-[1px] bg-stone shrink-0" />

          {/* Duration Group */}
          <div className="space-y-1.5 sm:space-y-0 sm:flex sm:items-center sm:gap-2">
            <span className="text-xs uppercase tracking-wider text-slate-muted font-bold font-sans block sm:inline-block sm:mr-1 shrink-0">
              Duration:
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              {DURATIONS.map((dur) => {
                const active = currentDuration === dur.value;
                return (
                  <button
                    key={dur.value}
                    type="button"
                    onClick={() => updateParam("max_duration_days", dur.value)}
                    className={`px-3 py-1 rounded-sm text-xs font-medium transition-all duration-150 cursor-pointer ${
                      active
                        ? "bg-pine text-white border border-pine font-semibold shadow-subtle"
                        : "bg-ivory/80 text-slate border border-stone hover:border-slate/40 hover:text-pine hover:bg-ivory"
                    }`}
                  >
                    {dur.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Reset Filter Button */}
        {hasActiveFilters && (
          <button
            type="button"
            onClick={() => router.push("/routes")}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-terracotta hover:text-terracotta-hover transition-colors self-start md:self-auto cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
            <span>Reset filters</span>
          </button>
        )}
      </div>
    </div>
  );
}
