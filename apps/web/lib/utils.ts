import { RouteDifficulty } from "./types";

export function formatDifficulty(diff: RouteDifficulty): { label: string; color: string } {
  switch (diff) {
    case "easy":
      return { label: "Easy", color: "bg-mint text-forest border border-mint-dark/30" };
    case "easy_moderate":
      return { label: "Easy–Moderate", color: "bg-mint text-forest border border-mint-dark/30" };
    case "moderate":
      return { label: "Moderate", color: "bg-ivory text-slate border border-stone" };
    case "moderate_strenuous":
      return {
        label: "Moderate–Strenuous",
        color: "bg-terracotta-light text-terracotta-dark border border-terracotta/20",
      };
    case "strenuous":
      return { label: "Strenuous", color: "bg-terracotta text-white border border-terracotta" };
    default:
      return { label: diff, color: "bg-ivory text-slate border border-stone" };
  }
}

export function formatPriceRange(min: number, max: number): string {
  if (min === max) {
    return `$${min}`;
  }
  return `$${min}–$${max}`;
}

// Minimal warm neutral blur data URL placeholder for next/image
export const DEFAULT_BLUR_DATA_URL =
  "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA4IDUiPjxyZWN0IHdpZHRoPSI4IiBoZWlnaHQ9IjUiIGZpbGw9IiNEMTJDQiIvPjwvc3ZnPg==";
