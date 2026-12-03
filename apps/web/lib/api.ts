import {
  AIDraft,
  BookingAdminSummary,
  DashboardStats,
  DayItinerary,
  InquiryAdminCreateInput,
  InquiryAdminSummary,
  InquiryAdminUpdateInput,
  InquiryCreate,
  InquiryDetail,
  InquiryResponse,
  InquiryStatus,
  LoginResponse,
  Permit,
  PricingTier,
  RouteAdminSummary,
  RouteCreateInput,
  RouteDetail,
  RouteDifficulty,
  RouteStatus,
  RouteSummary,
  RouteUpdateInput,
  TransportOption,
} from "./types";

const getBaseUrl = (): string => {
  if (typeof window === "undefined") {
    // Server-side
    return process.env.API_URL || process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";
  }
  // Client-side: use same-origin relative URLs proxied through Next.js rewrites
  return "";
};

export function getEndpoint(path: string): string {
  const base = getBaseUrl();
  return base ? `${base}${path}` : path;
}

export function buildApiUrl(path: string, params?: Record<string, string | number | undefined>): string {
  const base = getBaseUrl();
  if (base) {
    const url = new URL(`${base}${path}`);
    if (params) {
      for (const [key, value] of Object.entries(params)) {
        if (value !== undefined && value !== null && value !== "" && value !== "all") {
          url.searchParams.set(key, String(value));
        }
      }
    }
    return url.toString();
  }

  const queryParams = new URLSearchParams();
  if (params) {
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined && value !== null && value !== "" && value !== "all") {
        queryParams.set(key, String(value));
      }
    }
  }
  const queryString = queryParams.toString();
  return queryString ? `${path}?${queryString}` : path;
}

export async function fetchPublicRoutes(filters?: {
  difficulty?: RouteDifficulty;
  max_duration_days?: number;
}): Promise<RouteSummary[]> {
  const url = buildApiUrl("/api/routes", {
    difficulty: filters?.difficulty,
    max_duration_days: filters?.max_duration_days,
  });

  const res = await fetch(url, {
    next: { revalidate: 60 },
  });

  if (!res.ok) {
    throw new Error(`Failed to fetch routes: ${res.statusText}`);
  }
  return res.json();
}

export async function fetchPublicRouteBySlug(slug: string): Promise<RouteDetail | null> {
  const url = `${getBaseUrl()}/api/routes/${encodeURIComponent(slug)}`;
  const res = await fetch(url, {
    next: { revalidate: 60 },
  });

  if (res.status === 404) {
    return null;
  }
  if (!res.ok) {
    throw new Error(`Failed to fetch route ${slug}: ${res.statusText}`);
  }
  return res.json();
}

export async function fetchPermits(): Promise<Permit[]> {
  const url = `${getBaseUrl()}/api/permits`;
  const res = await fetch(url, {
    next: { revalidate: 60 },
  });

  if (!res.ok) {
    throw new Error(`Failed to fetch permits: ${res.statusText}`);
  }
  return res.json();
}

export async function fetchTransportOptions(): Promise<TransportOption[]> {
  const url = `${getBaseUrl()}/api/transport-options`;
  const res = await fetch(url, {
    next: { revalidate: 60 },
  });

  if (!res.ok) {
    throw new Error(`Failed to fetch transport options: ${res.statusText}`);
  }
  return res.json();
}

export async function submitInquiry(payload: InquiryCreate): Promise<InquiryResponse> {
  const url = `${getBaseUrl()}/api/inquiries`;
  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const errorBody = await res.json().catch(() => ({}));
    throw new Error(errorBody.detail || "Failed to submit inquiry");
  }
  return res.json();
}

// ---------------- Admin API Methods ----------------

export async function loginAdminApi(email: string, password: string): Promise<LoginResponse> {
  const url = `${getBaseUrl()}/api/auth/login`;
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  if (!res.ok) {
    const errorBody = await res.json().catch(() => ({}));
    throw new Error(errorBody.detail || "Invalid email or password");
  }
  return res.json();
}

export async function fetchAdminDashboardStats(token: string): Promise<DashboardStats> {
  const url = `${getBaseUrl()}/api/admin/dashboard/stats`;
  const res = await fetch(url, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(`Failed to fetch dashboard stats: ${res.statusText}`);
  }
  return res.json();
}

export async function fetchAdminInquiries(
  token: string,
  filters?: { status?: string; channel?: string }
): Promise<InquiryAdminSummary[]> {
  const url = buildApiUrl("/api/admin/inquiries", {
    status: filters?.status,
    channel: filters?.channel,
  });

  const res = await fetch(url, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(`Failed to fetch inquiries: ${res.statusText}`);
  }
  return res.json();
}

export async function fetchAdminInquiryById(token: string, id: string): Promise<InquiryDetail> {
  const url = `${getBaseUrl()}/api/admin/inquiries/${id}`;
  const res = await fetch(url, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(`Failed to fetch inquiry: ${res.statusText}`);
  }
  return res.json();
}

export async function updateAdminInquiryStatus(
  token: string,
  id: string,
  status: InquiryStatus
): Promise<InquiryDetail> {
  const url = `${getBaseUrl()}/api/admin/inquiries/${id}`;
  const res = await fetch(url, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ status }),
  });

  if (!res.ok) {
    const errorBody = await res.json().catch(() => ({}));
    throw new Error(errorBody.detail || "Failed to update inquiry status");
  }
  return res.json();
}

export async function createAdminInquiry(
  token: string,
  payload: InquiryAdminCreateInput
): Promise<InquiryDetail> {
  const url = `${getBaseUrl()}/api/admin/inquiries`;
  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const errorBody = await res.json().catch(() => ({}));
    throw new Error(errorBody.detail || "Failed to create inquiry");
  }
  return res.json();
}

export async function updateAdminInquiry(
  token: string,
  inquiryId: string,
  payload: InquiryAdminUpdateInput
): Promise<InquiryDetail> {
  const url = `${getBaseUrl()}/api/admin/inquiries/${inquiryId}`;
  const res = await fetch(url, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const errorBody = await res.json().catch(() => ({}));
    throw new Error(errorBody.detail || "Failed to update inquiry");
  }
  return res.json();
}

export async function deleteAdminInquiry(token: string, inquiryId: string): Promise<void> {
  const url = `${getBaseUrl()}/api/admin/inquiries/${inquiryId}`;
  const res = await fetch(url, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!res.ok) {
    const errorBody = await res.json().catch(() => ({}));
    throw new Error(errorBody.detail || "Failed to delete inquiry");
  }
}

export async function generateAIDraft(
  token: string,
  inquiryId: string,
  tone: "friendly" | "formal" = "friendly"
): Promise<{ draft_id: string; generated_text: string; model_used: string; status: string }> {
  const url = `${getBaseUrl()}/api/admin/inquiries/${inquiryId}/ai-draft`;
  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ tone }),
  });

  if (!res.ok) {
    const errorBody = await res.json().catch(() => ({}));
    throw new Error(errorBody.detail || "Failed to generate AI draft");
  }
  return res.json();
}

export async function editAIDraft(
  token: string,
  inquiryId: string,
  draftId: string,
  editedText: string
): Promise<AIDraft> {
  const url = `${getBaseUrl()}/api/admin/inquiries/${inquiryId}/draft/${draftId}`;
  const res = await fetch(url, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ edited_text: editedText }),
  });

  if (!res.ok) {
    const errorBody = await res.json().catch(() => ({}));
    throw new Error(errorBody.detail || "Failed to edit draft");
  }
  return res.json();
}

export async function approveAIDraft(
  token: string,
  inquiryId: string,
  draftId: string
): Promise<AIDraft> {
  const url = `${getBaseUrl()}/api/admin/inquiries/${inquiryId}/draft/${draftId}/approve`;
  const res = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!res.ok) {
    const errorBody = await res.json().catch(() => ({}));
    throw new Error(errorBody.detail || "Failed to approve draft");
  }
  return res.json();
}

export async function createManualDraft(
  token: string,
  inquiryId: string,
  messageText: string
): Promise<AIDraft> {
  const url = `${getBaseUrl()}/api/admin/inquiries/${inquiryId}/manual-draft`;
  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ message_text: messageText }),
  });

  if (!res.ok) {
    const errorBody = await res.json().catch(() => ({}));
    throw new Error(errorBody.detail || "Failed to create manual staff reply");
  }
  return res.json();
}

export async function sendAIDraft(
  token: string,
  inquiryId: string,
  draftId: string
): Promise<AIDraft> {
  const url = `${getBaseUrl()}/api/admin/inquiries/${inquiryId}/draft/${draftId}/send`;
  const res = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!res.ok) {
    const errorBody = await res.json().catch(() => ({}));
    throw new Error(errorBody.detail || "Failed to send draft");
  }
  return res.json();
}

export async function fetchAdminRoutes(token: string): Promise<RouteAdminSummary[]> {
  const url = `${getBaseUrl()}/api/admin/routes`;
  const res = await fetch(url, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(`Failed to fetch admin routes: ${res.statusText}`);
  }
  return res.json();
}

export async function updateAdminRouteStatus(
  token: string,
  routeId: string,
  status: RouteStatus
): Promise<RouteAdminSummary> {
  const url = `${getBaseUrl()}/api/admin/routes/${routeId}`;
  const res = await fetch(url, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ status }),
  });

  if (!res.ok) {
    const errorBody = await res.json().catch(() => ({}));
    throw new Error(errorBody.detail || "Failed to update route status");
  }
  return res.json();
}

export async function createAdminRoute(
  token: string,
  payload: RouteCreateInput
): Promise<RouteAdminSummary> {
  const url = `${getBaseUrl()}/api/admin/routes`;
  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const errorBody = await res.json().catch(() => ({}));
    throw new Error(errorBody.detail || "Failed to create route");
  }
  return res.json();
}

export async function updateAdminRoute(
  token: string,
  routeId: string,
  payload: RouteUpdateInput
): Promise<RouteAdminSummary> {
  const url = `${getBaseUrl()}/api/admin/routes/${routeId}`;
  const res = await fetch(url, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const errorBody = await res.json().catch(() => ({}));
    throw new Error(errorBody.detail || "Failed to update route");
  }
  return res.json();
}

export async function deleteAdminRoute(token: string, routeId: string): Promise<void> {
  const url = `${getBaseUrl()}/api/admin/routes/${routeId}`;
  const res = await fetch(url, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!res.ok) {
    const errorBody = await res.json().catch(() => ({}));
    throw new Error(errorBody.detail || "Failed to delete route");
  }
}

export async function addRouteImage(
  token: string,
  routeId: string,
  imageUrl: string
): Promise<RouteAdminSummary> {
  const url = `${getBaseUrl()}/api/admin/routes/${routeId}/images`;
  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ image_url: imageUrl }),
  });

  if (!res.ok) {
    const errorBody = await res.json().catch(() => ({}));
    throw new Error(errorBody.detail || "Failed to add route image");
  }
  return res.json();
}

export async function removeRouteImage(
  token: string,
  routeId: string,
  imageUrl: string
): Promise<RouteAdminSummary> {
  const url = `${getBaseUrl()}/api/admin/routes/${routeId}/images`;
  const res = await fetch(url, {
    method: "DELETE",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ image_url: imageUrl }),
  });

  if (!res.ok) {
    const errorBody = await res.json().catch(() => ({}));
    throw new Error(errorBody.detail || "Failed to remove route image");
  }
  return res.json();
}

export async function setRouteHeroImage(
  token: string,
  routeId: string,
  imageUrl: string | null
): Promise<RouteAdminSummary> {
  const url = `${getBaseUrl()}/api/admin/routes/${routeId}/hero-image`;
  const res = await fetch(url, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ image_url: imageUrl }),
  });

  if (!res.ok) {
    const errorBody = await res.json().catch(() => ({}));
    throw new Error(errorBody.detail || "Failed to set hero image");
  }
  return res.json();
}

export async function addRouteItinerary(
  token: string,
  routeId: string,
  data: { day_number: number; title: string; description_md: string; elevation_m?: number | null }
): Promise<DayItinerary> {
  const url = `${getBaseUrl()}/api/admin/routes/${routeId}/itinerary`;
  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  });

  if (!res.ok) {
    const errorBody = await res.json().catch(() => ({}));
    throw new Error(errorBody.detail || "Failed to add itinerary day");
  }
  return res.json();
}

export async function deleteRouteItinerary(
  token: string,
  routeId: string,
  itineraryId: string
): Promise<void> {
  const url = `${getBaseUrl()}/api/admin/routes/${routeId}/itinerary/${itineraryId}`;
  const res = await fetch(url, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!res.ok) {
    const errorBody = await res.json().catch(() => ({}));
    throw new Error(errorBody.detail || "Failed to delete itinerary day");
  }
}

export async function addRoutePricingTier(
  token: string,
  routeId: string,
  data: { group_size_min: number; group_size_max?: number | null; price_usd_min: number; price_usd_max: number }
): Promise<PricingTier> {
  const url = `${getBaseUrl()}/api/admin/routes/${routeId}/pricing-tiers`;
  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  });

  if (!res.ok) {
    const errorBody = await res.json().catch(() => ({}));
    throw new Error(errorBody.detail || "Failed to add pricing tier");
  }
  return res.json();
}

export async function deleteRoutePricingTier(
  token: string,
  routeId: string,
  tierId: string
): Promise<void> {
  const url = `${getBaseUrl()}/api/admin/routes/${routeId}/pricing-tiers/${tierId}`;
  const res = await fetch(url, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!res.ok) {
    const errorBody = await res.json().catch(() => ({}));
    throw new Error(errorBody.detail || "Failed to delete pricing tier");
  }
}

export async function fetchAdminBookings(
  token: string,
  filters?: { payment_status?: string; payment_provider?: string }
): Promise<BookingAdminSummary[]> {
  const url = buildApiUrl("/api/admin/bookings", {
    payment_status: filters?.payment_status,
    payment_provider: filters?.payment_provider,
  });

  const res = await fetch(url, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!res.ok) {
    throw new Error(`Failed to fetch bookings: ${res.statusText}`);
  }
  return res.json();
}

export async function confirmAdminBooking(
  token: string,
  bookingId: string,
  payload?: { transaction_id?: string; reference?: string }
): Promise<BookingAdminSummary> {
  const url = `${getBaseUrl()}/api/admin/bookings/${bookingId}/confirm`;
  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload || {}),
  });

  if (!res.ok) {
    const errorBody = await res.json().catch(() => ({}));
    throw new Error(errorBody.detail || "Failed to confirm booking payment");
  }
  return res.json();
}

