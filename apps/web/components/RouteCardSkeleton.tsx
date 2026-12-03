import React from "react";

export function RouteCardSkeleton() {
  return (
    <div className="bg-white border border-stone rounded-md overflow-hidden shadow-subtle flex flex-col animate-pulse">
      {/* Photo Placeholder */}
      <div className="relative aspect-[16/10] w-full bg-stone/40" />

      {/* Content Body Placeholder */}
      <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
        <div className="space-y-3">
          {/* Days pill */}
          <div className="h-4 w-28 bg-stone/50 rounded-sm" />
          {/* Title */}
          <div className="h-6 w-3/4 bg-stone/60 rounded-sm" />
          {/* Description */}
          <div className="space-y-2 pt-1">
            <div className="h-3.5 w-full bg-stone/40 rounded-sm" />
            <div className="h-3.5 w-5/6 bg-stone/40 rounded-sm" />
          </div>
        </div>

        {/* Pricing Row */}
        <div className="pt-4 border-t border-stone flex items-center justify-between">
          <div className="space-y-1.5">
            <div className="h-3 w-12 bg-stone/40 rounded-sm" />
            <div className="h-5 w-20 bg-stone/60 rounded-sm" />
          </div>
          <div className="h-8 w-20 bg-stone/50 rounded-sm" />
        </div>
      </div>
    </div>
  );
}
