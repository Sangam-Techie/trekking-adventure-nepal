import React from "react";
import { Compass } from "lucide-react";

export default function RootLoading() {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center px-6 py-24 bg-ivory text-pine">
      <div className="relative flex items-center justify-center mb-6">
        {/* Subtle breathing ring */}
        <div className="w-16 h-16 rounded-full border border-forest/20 animate-ping absolute opacity-40" />
        <div className="w-14 h-14 rounded-full bg-forest text-ivory flex items-center justify-center shadow-subtle relative z-10">
          <Compass className="w-7 h-7 text-ivory animate-spin [animation-duration:8s]" />
        </div>
      </div>

      <div className="text-center space-y-2 max-w-sm">
        <h2 className="font-serif text-2xl font-normal text-pine tracking-tight">
          Trekking Adventure Nepal
        </h2>
        <div className="flex items-center justify-center gap-1.5 text-xs uppercase tracking-widest text-slate-muted font-sans font-semibold">
          <span>Preparing Himalayan Expedition</span>
          <span className="inline-flex gap-1 animate-pulse">
            <span>•</span>
            <span>•</span>
            <span>•</span>
          </span>
        </div>
      </div>
    </div>
  );
}
