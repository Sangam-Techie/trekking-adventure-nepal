export type RouteDifficulty =
  | "easy"
  | "easy_moderate"
  | "moderate"
  | "moderate_strenuous"
  | "strenuous";

export type RouteStatus = "draft" | "published" | "archived";

export interface DayItinerary {
  id: string;
  trek_route_id: string;
  day_number: number;
  title: string;
  description_md: string;
  elevation_m: number | null;
}

export interface PricingTier {
  id: string;
  trek_route_id: string;
  group_size_min: number;
  group_size_max: number | null;
  price_usd_min: number;
  price_usd_max: number;
}

export interface Permit {
  id: string;
  name: string;
  demographic: "non_saarc" | "saarc" | "child_under_10";
  cost_npr: number | null;
  cost_usd_min: number | null;
  cost_usd_max: number | null;
  issuing_authority: string;
  notes: string | null;
}

export interface TransportOption {
  id: string;
  mode: string;
  destination_label: string;
  pickup_location: string;
  duration_label: string;
  price_npr_min: number | null;
  price_npr_max: number | null;
  price_usd_min: number | null;
  price_usd_max: number | null;
  price_unit: string;
}

export interface RouteSummary {
  slug: string;
  title: string;
  summary: string;
  difficulty: RouteDifficulty;
  duration_days_min: number;
  duration_days_max: number;
  max_altitude_m: number;
  price_usd_min: number;
  price_usd_max: number;
  hero_image_url: string | null;
  gallery_images?: string[];
}

export interface RouteDetail extends RouteSummary {
  id: string;
  description_md: string;
  trailhead_access: string;
  status: RouteStatus;
  seo_title: string | null;
  seo_description: string | null;
  itinerary: DayItinerary[];
  pricing_tiers: PricingTier[];
  permits: Permit[];
}

export interface RouteCreateInput {
  slug: string;
  title: string;
  summary: string;
  description_md?: string;
  difficulty: RouteDifficulty;
  duration_days_min: number;
  duration_days_max: number;
  max_altitude_m: number;
  trailhead_access: string;
  price_usd_min: number;
  price_usd_max: number;
  hero_image_url?: string | null;
  gallery_images?: string[];
  status?: RouteStatus;
  seo_title?: string | null;
  seo_description?: string | null;
}

export type RouteUpdateInput = Partial<RouteCreateInput>;

export interface InquiryCreate {
  trek_route_slug?: string;
  name: string;
  email: string;
  phone?: string;
  whatsapp_number?: string;
  message: string;
  group_size?: number;
  preferred_dates?: string;
}

export interface InquiryAdminCreateInput {
  trek_route_id?: string | null;
  name: string;
  email: string;
  phone?: string | null;
  whatsapp_number?: string | null;
  message: string;
  group_size?: number | null;
  preferred_dates?: string | null;
  channel?: InquiryChannel;
  status?: InquiryStatus;
}

export interface InquiryAdminUpdateInput {
  trek_route_id?: string | null;
  name?: string;
  email?: string;
  phone?: string | null;
  whatsapp_number?: string | null;
  message?: string;
  group_size?: number | null;
  preferred_dates?: string | null;
  channel?: InquiryChannel;
  status?: InquiryStatus;
}

export interface InquiryResponse {
  id: string;
  status: string;
}

export type InquiryChannel = "web_form" | "email" | "whatsapp";
export type InquiryStatus = "new" | "in_progress" | "responded" | "closed";
export type DraftStatus = "pending" | "edited" | "approved" | "sent" | "rejected";

export interface AIDraft {
  id: string;
  inquiry_id: string;
  admin_user_id: string | null;
  generated_text: string;
  edited_text: string | null;
  model_used: string;
  status: DraftStatus;
  approved_at: string | null;
  approved_by: string | null;
  sent_at: string | null;
  created_at: string;
}

export interface InquiryAdminSummary {
  id: string;
  trek_route_id: string | null;
  name: string;
  email: string;
  phone: string | null;
  whatsapp_number?: string | null;
  message: string;
  group_size: number | null;
  preferred_dates: string | null;
  channel: InquiryChannel;
  status: InquiryStatus;
  created_at: string;
}

export interface InquiryDetail extends InquiryAdminSummary {
  trek_route: RouteSummary | null;
  ai_drafts: AIDraft[];
}

export interface DashboardStats {
  open_inquiries: number;
  avg_response_hours: number;
  routes_published: number;
}

export interface LoginResponse {
  access_token: string;
  expires_in: number;
}

export interface RouteAdminSummary extends RouteSummary {
  id: string;
  status: RouteStatus;
  trailhead_access: string;
  description_md?: string;
  seo_title?: string | null;
  seo_description?: string | null;
  created_at: string;
  updated_at: string;
  itineraries?: DayItinerary[];
  pricing_tiers?: PricingTier[];
}

export interface BookingAdminSummary {
  id: string;
  inquiry_id: string | null;
  trek_route_id: string;
  payment_provider: "cybersource" | "swift_wire" | string;
  payment_status: "pending" | "paid" | "failed" | "refunded" | string;
  amount_usd: number;
  currency: string;
  created_at: string;
  trek_route_title?: string | null;
}
