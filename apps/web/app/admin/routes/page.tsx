"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useAdminAuth } from "@/lib/admin-auth-context";
import {
  addRouteImage,
  addRouteItinerary,
  addRoutePricingTier,
  createAdminRoute,
  deleteAdminRoute,
  deleteRouteItinerary,
  deleteRoutePricingTier,
  fetchAdminRoutes,
  removeRouteImage,
  setRouteHeroImage,
  updateAdminRoute,
  updateAdminRouteStatus,
} from "@/lib/api";
import {
  RouteAdminSummary,
  RouteCreateInput,
  RouteDifficulty,
  RouteStatus,
  RouteUpdateInput,
} from "@/lib/types";
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  DollarSign,
  Edit3,
  ExternalLink,
  Filter,
  Image as ImageIcon,
  ListOrdered,
  MapPin,
  Mountain,
  Plus,
  RefreshCw,
  Search,
  Star,
  Trash2,
  X,
} from "lucide-react";

const IMAGE_PRESETS = [
  { label: "Annapurna Base Camp", url: "/images/treks/annapurna-base-camp.jpg" },
  { label: "Annapurna Circuit", url: "/images/treks/annapurna-circuit.jpg" },
  { label: "Mardi Himal", url: "/images/treks/mardi-himal.jpg" },
  { label: "Poon Hill / Ghorepani", url: "/images/treks/poon-hill.jpg" },
  { label: "Khopra Danda Ridge", url: "/images/treks/khopra-ridge.jpg" },
  { label: "Nar Phu Valley", url: "/images/treks/nar-phu.jpg" },
];

export default function AdminRoutesPage() {
  const { token, isLoading: authLoading } = useAdminAuth();
  const [routes, setRoutes] = useState<RouteAdminSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [difficultyFilter, setDifficultyFilter] = useState<string>("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [updatingRouteId, setUpdatingRouteId] = useState<string | null>(null);

  // Create Route Modal State
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [createForm, setCreateForm] = useState<RouteCreateInput>({
    slug: "",
    title: "",
    summary: "",
    description_md: "",
    difficulty: "moderate",
    duration_days_min: 5,
    duration_days_max: 7,
    max_altitude_m: 4000,
    trailhead_access: "Pokhara",
    price_usd_min: 400,
    price_usd_max: 700,
    hero_image_url: "/images/treks/annapurna-base-camp.jpg",
    status: "draft",
    seo_title: "",
    seo_description: "",
  });

  // Edit Route Modal State
  const [editingRoute, setEditingRoute] = useState<RouteAdminSummary | null>(null);
  const [editForm, setEditForm] = useState<RouteUpdateInput>({});
  const [isUpdating, setIsUpdating] = useState(false);

  // Images Modal State
  const [imageModalRoute, setImageModalRoute] = useState<RouteAdminSummary | null>(null);
  const [newImageUrl, setNewImageUrl] = useState("");
  const [isSavingImage, setIsSavingImage] = useState(false);

  // Itinerary Modal State
  const [itineraryModalRoute, setItineraryModalRoute] = useState<RouteAdminSummary | null>(null);
  const [newItinerary, setNewItinerary] = useState({
    day_number: 1,
    title: "",
    description_md: "",
    elevation_m: 2000,
  });
  const [isSavingItinerary, setIsSavingItinerary] = useState(false);

  // Pricing Tiers Modal State
  const [pricingModalRoute, setPricingModalRoute] = useState<RouteAdminSummary | null>(null);
  const [newTier, setNewTier] = useState({
    group_size_min: 1,
    group_size_max: 2,
    price_usd_min: 500,
    price_usd_max: 600,
  });
  const [isSavingTier, setIsSavingTier] = useState(false);

  // Delete Route State
  const [deletingRoute, setDeletingRoute] = useState<RouteAdminSummary | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const loadRoutes = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const data = await fetchAdminRoutes(token);
      setRoutes(data);
      // Keep active open modal data fresh if still open
      setImageModalRoute((curr) => (curr ? data.find((r) => r.id === curr.id) || null : null));
      setItineraryModalRoute((curr) => (curr ? data.find((r) => r.id === curr.id) || null : null));
      setPricingModalRoute((curr) => (curr ? data.find((r) => r.id === curr.id) || null : null));
      setError(null);
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Failed to load routes");
      }
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadRoutes();
  }, [loadRoutes]);

  const handleStatusChange = async (routeId: string, newStatus: RouteStatus) => {
    if (!token) return;
    setUpdatingRouteId(routeId);
    setActionSuccess(null);
    setError(null);

    try {
      await updateAdminRouteStatus(token, routeId, newStatus);
      await loadRoutes();
      setActionSuccess(`Route status successfully updated to ${newStatus}.`);
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Failed to update route status");
      }
    } finally {
      setUpdatingRouteId(null);
    }
  };

  const handleCreateRoute = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setIsCreating(true);
    setError(null);
    try {
      await createAdminRoute(token, createForm);
      setIsCreateModalOpen(false);
      setActionSuccess(`Trek route "${createForm.title}" created successfully.`);
      loadRoutes();
    } catch (err: unknown) {
      if (err instanceof Error) setError(err.message);
      else setError("Failed to create route");
    } finally {
      setIsCreating(false);
    }
  };

  const openEditModal = (route: RouteAdminSummary) => {
    setEditingRoute(route);
    setEditForm({
      slug: route.slug,
      title: route.title,
      summary: route.summary,
      description_md: route.description_md || "",
      difficulty: route.difficulty,
      duration_days_min: route.duration_days_min,
      duration_days_max: route.duration_days_max,
      max_altitude_m: route.max_altitude_m,
      trailhead_access: route.trailhead_access,
      price_usd_min: route.price_usd_min,
      price_usd_max: route.price_usd_max,
      hero_image_url: route.hero_image_url,
      status: route.status,
      seo_title: route.seo_title || "",
      seo_description: route.seo_description || "",
    });
  };

  const handleUpdateRoute = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !editingRoute) return;
    setIsUpdating(true);
    setError(null);
    try {
      await updateAdminRoute(token, editingRoute.id, editForm);
      setEditingRoute(null);
      setActionSuccess(`Route "${editForm.title}" updated successfully.`);
      loadRoutes();
    } catch (err: unknown) {
      if (err instanceof Error) setError(err.message);
      else setError("Failed to update route");
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDeleteRoute = async () => {
    if (!token || !deletingRoute) return;
    setIsDeleting(true);
    setError(null);
    try {
      await deleteAdminRoute(token, deletingRoute.id);
      setActionSuccess(`Route "${deletingRoute.title}" permanently deleted.`);
      setDeletingRoute(null);
      loadRoutes();
    } catch (err: unknown) {
      if (err instanceof Error) setError(err.message);
      else setError("Failed to delete route");
    } finally {
      setIsDeleting(false);
    }
  };

  // Image Handlers
  const handleAddImage = async (urlToAdd?: string) => {
    const targetUrl = urlToAdd || newImageUrl.trim();
    if (!token || !imageModalRoute || !targetUrl) return;
    setIsSavingImage(true);
    try {
      const updated = await addRouteImage(token, imageModalRoute.id, targetUrl);
      setImageModalRoute(updated);
      setNewImageUrl("");
      loadRoutes();
    } catch (err: unknown) {
      if (err instanceof Error) setError(err.message);
    } finally {
      setIsSavingImage(false);
    }
  };

  const handleRemoveImage = async (imgUrl: string) => {
    if (!token || !imageModalRoute) return;
    setIsSavingImage(true);
    try {
      const updated = await removeRouteImage(token, imageModalRoute.id, imgUrl);
      setImageModalRoute(updated);
      loadRoutes();
    } catch (err: unknown) {
      if (err instanceof Error) setError(err.message);
    } finally {
      setIsSavingImage(false);
    }
  };

  const handleSetHeroImage = async (imgUrl: string) => {
    if (!token || !imageModalRoute) return;
    setIsSavingImage(true);
    try {
      const updated = await setRouteHeroImage(token, imageModalRoute.id, imgUrl);
      setImageModalRoute(updated);
      loadRoutes();
    } catch (err: unknown) {
      if (err instanceof Error) setError(err.message);
    } finally {
      setIsSavingImage(false);
    }
  };

  // Itinerary Handlers
  const handleAddItineraryDay = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !itineraryModalRoute) return;
    setIsSavingItinerary(true);
    try {
      await addRouteItinerary(token, itineraryModalRoute.id, newItinerary);
      setNewItinerary({
        day_number: (itineraryModalRoute.itineraries?.length || 0) + 2,
        title: "",
        description_md: "",
        elevation_m: 2000,
      });
      loadRoutes();
    } catch (err: unknown) {
      if (err instanceof Error) setError(err.message);
    } finally {
      setIsSavingItinerary(false);
    }
  };

  const handleDeleteItineraryDay = async (itinId: string) => {
    if (!token || !itineraryModalRoute) return;
    try {
      await deleteRouteItinerary(token, itineraryModalRoute.id, itinId);
      loadRoutes();
    } catch (err: unknown) {
      if (err instanceof Error) setError(err.message);
    }
  };

  // Pricing Handlers
  const handleAddPricingTier = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !pricingModalRoute) return;
    setIsSavingTier(true);
    try {
      await addRoutePricingTier(token, pricingModalRoute.id, newTier);
      loadRoutes();
    } catch (err: unknown) {
      if (err instanceof Error) setError(err.message);
    } finally {
      setIsSavingTier(false);
    }
  };

  const handleDeletePricingTier = async (tierId: string) => {
    if (!token || !pricingModalRoute) return;
    try {
      await deleteRoutePricingTier(token, pricingModalRoute.id, tierId);
      loadRoutes();
    } catch (err: unknown) {
      if (err instanceof Error) setError(err.message);
    }
  };

  const filteredRoutes = routes.filter((route) => {
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      const matches =
        route.title.toLowerCase().includes(term) ||
        route.slug.toLowerCase().includes(term) ||
        route.summary.toLowerCase().includes(term);
      if (!matches) return false;
    }
    if (statusFilter !== "all" && route.status !== statusFilter) return false;
    if (difficultyFilter !== "all" && route.difficulty !== difficultyFilter) return false;
    return true;
  });

  const publishedCount = routes.filter((r) => r.status === "published").length;
  const draftCount = routes.filter((r) => r.status === "draft").length;

  if (authLoading || (loading && routes.length === 0)) {
    return (
      <div className="py-20 text-center">
        <div className="inline-block w-8 h-8 border-2 border-[#1F3D2B] border-t-transparent rounded-full animate-spin"></div>
        <p className="mt-3 text-xs text-[#1A1D1B]/60">Loading trek routes...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="border-b border-[#D8CBB0]/60 pb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="text-xs uppercase tracking-widest text-[#1F3D2B] font-semibold">
            Trek Catalog
          </span>
          <h1 className="font-serif text-3xl text-[#1A1D1B] mt-1">
            Route Management
          </h1>
          <p className="text-xs text-[#1A1D1B]/60 mt-1">
            Curated Annapurna region routes, images, itineraries, pricing tiers, and publication statuses.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={() => setIsCreateModalOpen(true)}
            id="create-route-btn"
            className="inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-lg bg-[#1F3D2B] hover:bg-[#1A3324] text-[#FAF8F3] text-xs font-medium transition-all shadow-sm cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Create New Route</span>
          </button>

          <button
            onClick={loadRoutes}
            className="inline-flex items-center space-x-1.5 px-3 py-2 rounded-lg border border-[#D8CBB0] bg-white hover:bg-[#FAF8F3] text-xs font-medium text-[#1A1D1B]/80 transition-colors cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Feedback Alerts */}
      {error && (
        <div
          role="alert"
          className="p-4 rounded-lg bg-red-50 border border-red-200 text-red-800 text-sm flex items-center space-x-2"
        >
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {actionSuccess && (
        <div
          role="status"
          className="p-4 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-center space-x-2"
        >
          <CheckCircle2 className="w-4 h-4 flex-shrink-0 text-emerald-600" />
          <span>{actionSuccess}</span>
        </div>
      )}

      {/* Summary KPI Counters */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-xl bg-white border border-[#D8CBB0] shadow-sm">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#1A1D1B]/60">
            Total Routes
          </span>
          <div className="font-serif text-2xl text-[#1A1D1B] mt-1">{routes.length}</div>
        </div>
        <div className="p-4 rounded-xl bg-white border border-[#D8CBB0] shadow-sm">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-emerald-700">
            Published Active
          </span>
          <div className="font-serif text-2xl text-emerald-800 mt-1">{publishedCount}</div>
        </div>
        <div className="p-4 rounded-xl bg-white border border-[#D8CBB0] shadow-sm">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-amber-700">
            Draft / Unlisted
          </span>
          <div className="font-serif text-2xl text-amber-800 mt-1">{draftCount}</div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-4 rounded-xl border border-[#D8CBB0] bg-white/70 shadow-sm flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between">
        {/* Status Pills */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs text-[#1A1D1B]/60 mr-1 flex items-center">
            <Filter className="w-3.5 h-3.5 mr-1" />
            Status:
          </span>
          {["all", "published", "draft"].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1 rounded-full text-xs font-medium transition-all cursor-pointer ${
                statusFilter === st
                  ? "bg-[#1F3D2B] text-[#FAF8F3]"
                  : "bg-white text-[#1A1D1B]/70 hover:bg-[#D8CBB0]/40 border border-[#D8CBB0]/60"
              }`}
            >
              {st === "all" ? "All Statuses" : st.charAt(0).toUpperCase() + st.slice(1)}
            </button>
          ))}
        </div>

        {/* Difficulty and Search */}
        <div className="flex flex-wrap items-center gap-3">
          <select
            value={difficultyFilter}
            onChange={(e) => setDifficultyFilter(e.target.value)}
            className="text-xs rounded-lg border border-[#D8CBB0] bg-white px-3 py-1.5 text-[#1A1D1B] focus:outline-none focus:ring-1 focus:ring-[#1F3D2B]"
          >
            <option value="all">All Difficulties</option>
            <option value="easy">Easy</option>
            <option value="easy_moderate">Easy-Moderate</option>
            <option value="moderate">Moderate</option>
            <option value="moderate_strenuous">Moderate-Strenuous</option>
            <option value="strenuous">Strenuous</option>
          </select>

          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#1A1D1B]/40" />
            <input
              type="text"
              placeholder="Search title, slug..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="text-xs rounded-lg border border-[#D8CBB0] bg-white pl-8 pr-3 py-1.5 text-[#1A1D1B] placeholder-[#1A1D1B]/40 focus:outline-none focus:ring-1 focus:ring-[#1F3D2B] w-48 sm:w-60"
            />
          </div>
        </div>
      </div>

      {/* Routes List */}
      {filteredRoutes.length === 0 ? (
        <div className="p-12 text-center rounded-xl border border-dashed border-[#D8CBB0] bg-white/40 text-sm text-[#1A1D1B]/60">
          No routes found matching selected filters.
        </div>
      ) : (
        <div className="space-y-4">
          {filteredRoutes.map((route) => (
            <div
              key={route.id}
              className="p-6 rounded-xl border border-[#D8CBB0] bg-white shadow-sm hover:shadow-md transition-shadow flex flex-col lg:flex-row lg:items-center justify-between gap-6"
            >
              <div className="space-y-2 flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h2 className="font-serif text-xl font-medium text-[#1A1D1B]">
                    {route.title}
                  </h2>
                  <span className="text-xs font-mono text-[#1A1D1B]/50 bg-stone-100 px-2 py-0.5 rounded">
                    /{route.slug}
                  </span>
                  <span
                    className={`text-[11px] px-2.5 py-0.5 rounded-full font-medium ${
                      route.status === "published"
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {route.status}
                  </span>
                  <span className="text-[11px] px-2 py-0.5 rounded bg-[#FAF8F3] border border-[#D8CBB0] text-[#1F3D2B] font-medium">
                    {route.difficulty.replace("_", "-")}
                  </span>
                </div>

                <p className="text-sm text-[#1A1D1B]/70 line-clamp-2 max-w-3xl">
                  {route.summary}
                </p>

                <div className="flex flex-wrap items-center gap-x-6 gap-y-1.5 text-xs text-[#1A1D1B]/60 pt-1">
                  <div className="flex items-center space-x-1.5">
                    <Calendar className="w-3.5 h-3.5 text-[#1F3D2B]" />
                    <span>
                      {route.duration_days_min}–{route.duration_days_max} days
                    </span>
                  </div>
                  <div className="flex items-center space-x-1.5">
                    <Mountain className="w-3.5 h-3.5 text-[#1F3D2B]" />
                    <span>Max: {route.max_altitude_m.toLocaleString()}m</span>
                  </div>
                  <div className="flex items-center space-x-1.5">
                    <span className="font-semibold text-[#1F3D2B]">$</span>
                    <span>
                      ${route.price_usd_min} – ${route.price_usd_max} USD
                    </span>
                  </div>
                  <div className="flex items-center space-x-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#1F3D2B]" />
                    <span>{route.trailhead_access}</span>
                  </div>
                </div>
              </div>

              {/* Sub-resource Management & Actions */}
              <div className="flex flex-wrap items-center gap-2 flex-shrink-0 pt-3 lg:pt-0 border-t lg:border-t-0 border-[#D8CBB0]/60">
                {/* Images Manager Button */}
                <button
                  onClick={() => setImageModalRoute(route)}
                  className="inline-flex items-center space-x-1 px-3 py-1.5 rounded-lg border border-[#D8CBB0] bg-white hover:bg-[#FAF8F3] text-xs font-medium text-[#1A1D1B] transition-colors cursor-pointer"
                  title="Manage Route Images"
                >
                  <ImageIcon className="w-3.5 h-3.5 text-[#1F3D2B]" />
                  <span>Images ({route.gallery_images?.length || (route.hero_image_url ? 1 : 0)})</span>
                </button>

                {/* Itinerary Button */}
                <button
                  onClick={() => setItineraryModalRoute(route)}
                  className="inline-flex items-center space-x-1 px-3 py-1.5 rounded-lg border border-[#D8CBB0] bg-white hover:bg-[#FAF8F3] text-xs font-medium text-[#1A1D1B] transition-colors cursor-pointer"
                  title="Manage Itinerary Days"
                >
                  <ListOrdered className="w-3.5 h-3.5 text-[#1F3D2B]" />
                  <span>Itinerary ({route.itineraries?.length || 0})</span>
                </button>

                {/* Pricing Tiers Button */}
                <button
                  onClick={() => setPricingModalRoute(route)}
                  className="inline-flex items-center space-x-1 px-3 py-1.5 rounded-lg border border-[#D8CBB0] bg-white hover:bg-[#FAF8F3] text-xs font-medium text-[#1A1D1B] transition-colors cursor-pointer"
                  title="Manage Pricing Tiers"
                >
                  <DollarSign className="w-3.5 h-3.5 text-[#1F3D2B]" />
                  <span>Tiers ({route.pricing_tiers?.length || 0})</span>
                </button>

                {/* Edit Route Button */}
                <button
                  onClick={() => openEditModal(route)}
                  className="p-1.5 rounded-lg border border-[#D8CBB0] bg-white hover:bg-[#FAF8F3] text-[#1A1D1B] text-xs font-medium transition-colors cursor-pointer"
                  title="Edit Route Details"
                >
                  <Edit3 className="w-3.5 h-3.5 text-[#1F3D2B]" />
                </button>

                {/* Status Selector */}
                <select
                  value={route.status}
                  disabled={updatingRouteId === route.id}
                  onChange={(e) =>
                    handleStatusChange(route.id, e.target.value as RouteStatus)
                  }
                  className="text-xs font-medium rounded-lg border border-[#D8CBB0] bg-white px-2.5 py-1.5 text-[#1A1D1B] focus:outline-none focus:ring-1 focus:ring-[#1F3D2B] disabled:opacity-50"
                >
                  <option value="published">Published</option>
                  <option value="draft">Draft</option>
                  <option value="archived">Archived</option>
                </select>

                <Link
                  href={`/routes/${route.slug}`}
                  target="_blank"
                  className="inline-flex items-center space-x-1 px-3 py-1.5 rounded-lg border border-[#D8CBB0] bg-[#FAF8F3] hover:bg-[#1F3D2B] text-[#1A1D1B] hover:text-[#FAF8F3] text-xs font-medium transition-all"
                  title="View customer page"
                >
                  <span>Preview</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </Link>

                {/* Delete Route */}
                <button
                  onClick={() => setDeletingRoute(route)}
                  className="p-1.5 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 text-red-600 transition-colors cursor-pointer"
                  title="Delete Route"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* CREATE ROUTE MODAL */}
      {isCreateModalOpen && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsCreateModalOpen(false);
          }}
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="bg-white rounded-2xl border border-[#D8CBB0] max-w-2xl w-full p-6 shadow-xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[#D8CBB0]/60 pb-3">
              <h2 className="font-serif text-xl text-[#1A1D1B]">Create New Trek Route</h2>
              <button
                onClick={() => setIsCreateModalOpen(false)}
                className="text-[#1A1D1B]/50 hover:text-[#1A1D1B] p-1 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateRoute} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-[#1A1D1B] mb-1">Route Title *</label>
                  <input
                    type="text"
                    required
                    value={createForm.title}
                    onChange={(e) => {
                      const val = e.target.value;
                      setCreateForm({
                        ...createForm,
                        title: val,
                        slug: createForm.slug || val.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""),
                      });
                    }}
                    className="w-full rounded-lg border border-[#D8CBB0] px-3 py-2 text-xs focus:ring-1 focus:ring-[#1F3D2B] outline-none"
                    placeholder="e.g. Annapurna Base Camp Trek"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#1A1D1B] mb-1">URL Slug *</label>
                  <input
                    type="text"
                    required
                    value={createForm.slug}
                    onChange={(e) => setCreateForm({ ...createForm, slug: e.target.value })}
                    className="w-full rounded-lg border border-[#D8CBB0] px-3 py-2 text-xs focus:ring-1 focus:ring-[#1F3D2B] outline-none font-mono"
                    placeholder="annapurna-base-camp"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-[#1A1D1B] mb-1">Summary (1-2 sentences) *</label>
                <input
                  type="text"
                  required
                  value={createForm.summary}
                  onChange={(e) => setCreateForm({ ...createForm, summary: e.target.value })}
                  className="w-full rounded-lg border border-[#D8CBB0] px-3 py-2 text-xs focus:ring-1 focus:ring-[#1F3D2B] outline-none"
                  placeholder="One-line summary shown on search cards..."
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-[#1A1D1B] mb-1">Difficulty</label>
                  <select
                    value={createForm.difficulty}
                    onChange={(e) => setCreateForm({ ...createForm, difficulty: e.target.value as RouteDifficulty })}
                    className="w-full rounded-lg border border-[#D8CBB0] px-3 py-2 text-xs focus:ring-1 focus:ring-[#1F3D2B] outline-none bg-white"
                  >
                    <option value="easy">Easy</option>
                    <option value="easy_moderate">Easy-Moderate</option>
                    <option value="moderate">Moderate</option>
                    <option value="moderate_strenuous">Moderate-Strenuous</option>
                    <option value="strenuous">Strenuous</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-[#1A1D1B] mb-1">Duration (Min Days) *</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={createForm.duration_days_min}
                    onChange={(e) => setCreateForm({ ...createForm, duration_days_min: Number(e.target.value) })}
                    className="w-full rounded-lg border border-[#D8CBB0] px-3 py-2 text-xs focus:ring-1 focus:ring-[#1F3D2B] outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#1A1D1B] mb-1">Duration (Max Days) *</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={createForm.duration_days_max}
                    onChange={(e) => setCreateForm({ ...createForm, duration_days_max: Number(e.target.value) })}
                    className="w-full rounded-lg border border-[#D8CBB0] px-3 py-2 text-xs focus:ring-1 focus:ring-[#1F3D2B] outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-[#1A1D1B] mb-1">Max Altitude (meters) *</label>
                  <input
                    type="number"
                    min="100"
                    required
                    value={createForm.max_altitude_m}
                    onChange={(e) => setCreateForm({ ...createForm, max_altitude_m: Number(e.target.value) })}
                    className="w-full rounded-lg border border-[#D8CBB0] px-3 py-2 text-xs focus:ring-1 focus:ring-[#1F3D2B] outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#1A1D1B] mb-1">Price USD Min *</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={createForm.price_usd_min}
                    onChange={(e) => setCreateForm({ ...createForm, price_usd_min: Number(e.target.value) })}
                    className="w-full rounded-lg border border-[#D8CBB0] px-3 py-2 text-xs focus:ring-1 focus:ring-[#1F3D2B] outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#1A1D1B] mb-1">Price USD Max *</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={createForm.price_usd_max}
                    onChange={(e) => setCreateForm({ ...createForm, price_usd_max: Number(e.target.value) })}
                    className="w-full rounded-lg border border-[#D8CBB0] px-3 py-2 text-xs focus:ring-1 focus:ring-[#1F3D2B] outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-[#1A1D1B] mb-1">Trailhead Access *</label>
                  <input
                    type="text"
                    required
                    value={createForm.trailhead_access}
                    onChange={(e) => setCreateForm({ ...createForm, trailhead_access: e.target.value })}
                    className="w-full rounded-lg border border-[#D8CBB0] px-3 py-2 text-xs focus:ring-1 focus:ring-[#1F3D2B] outline-none"
                    placeholder="Nayapul / Birethanti"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#1A1D1B] mb-1">Hero Image URL</label>
                  <input
                    type="text"
                    value={createForm.hero_image_url || ""}
                    onChange={(e) => setCreateForm({ ...createForm, hero_image_url: e.target.value })}
                    className="w-full rounded-lg border border-[#D8CBB0] px-3 py-2 text-xs focus:ring-1 focus:ring-[#1F3D2B] outline-none font-mono"
                    placeholder="/images/treks/annapurna-base-camp.jpg"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-[#1A1D1B] mb-1">Full Description (Markdown)</label>
                <textarea
                  rows={4}
                  value={createForm.description_md || ""}
                  onChange={(e) => setCreateForm({ ...createForm, description_md: e.target.value })}
                  className="w-full rounded-lg border border-[#D8CBB0] px-3 py-2 text-xs focus:ring-1 focus:ring-[#1F3D2B] outline-none"
                  placeholder="Detailed overview and background about the route..."
                />
              </div>

              <div className="flex items-center justify-end space-x-3 pt-3 border-t border-[#D8CBB0]/60">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-[#D8CBB0] text-[#1A1D1B] hover:bg-[#FAF8F3] font-medium cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isCreating}
                  className="px-4 py-2 rounded-lg bg-[#1F3D2B] text-white hover:bg-[#1A3324] font-medium disabled:opacity-50 cursor-pointer shadow-sm"
                >
                  {isCreating ? "Creating Route..." : "Create Route"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT ROUTE MODAL */}
      {editingRoute && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) setEditingRoute(null);
          }}
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="bg-white rounded-2xl border border-[#D8CBB0] max-w-2xl w-full p-6 shadow-xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[#D8CBB0]/60 pb-3">
              <h2 className="font-serif text-xl text-[#1A1D1B]">Edit Trek Route Details</h2>
              <button
                onClick={() => setEditingRoute(null)}
                className="text-[#1A1D1B]/50 hover:text-[#1A1D1B] p-1 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUpdateRoute} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-[#1A1D1B] mb-1">Route Title *</label>
                  <input
                    type="text"
                    required
                    value={editForm.title || ""}
                    onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                    className="w-full rounded-lg border border-[#D8CBB0] px-3 py-2 text-xs focus:ring-1 focus:ring-[#1F3D2B] outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#1A1D1B] mb-1">URL Slug</label>
                  <input
                    type="text"
                    required
                    value={editForm.slug || ""}
                    onChange={(e) => setEditForm({ ...editForm, slug: e.target.value })}
                    className="w-full rounded-lg border border-[#D8CBB0] px-3 py-2 text-xs focus:ring-1 focus:ring-[#1F3D2B] outline-none font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-[#1A1D1B] mb-1">Summary *</label>
                <input
                  type="text"
                  required
                  value={editForm.summary || ""}
                  onChange={(e) => setEditForm({ ...editForm, summary: e.target.value })}
                  className="w-full rounded-lg border border-[#D8CBB0] px-3 py-2 text-xs focus:ring-1 focus:ring-[#1F3D2B] outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-[#1A1D1B] mb-1">Difficulty</label>
                  <select
                    value={editForm.difficulty}
                    onChange={(e) => setEditForm({ ...editForm, difficulty: e.target.value as RouteDifficulty })}
                    className="w-full rounded-lg border border-[#D8CBB0] px-3 py-2 text-xs focus:ring-1 focus:ring-[#1F3D2B] outline-none bg-white"
                  >
                    <option value="easy">Easy</option>
                    <option value="easy_moderate">Easy-Moderate</option>
                    <option value="moderate">Moderate</option>
                    <option value="moderate_strenuous">Moderate-Strenuous</option>
                    <option value="strenuous">Strenuous</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-[#1A1D1B] mb-1">Duration (Min Days)</label>
                  <input
                    type="number"
                    min="1"
                    value={editForm.duration_days_min || ""}
                    onChange={(e) => setEditForm({ ...editForm, duration_days_min: Number(e.target.value) })}
                    className="w-full rounded-lg border border-[#D8CBB0] px-3 py-2 text-xs focus:ring-1 focus:ring-[#1F3D2B] outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#1A1D1B] mb-1">Duration (Max Days)</label>
                  <input
                    type="number"
                    min="1"
                    value={editForm.duration_days_max || ""}
                    onChange={(e) => setEditForm({ ...editForm, duration_days_max: Number(e.target.value) })}
                    className="w-full rounded-lg border border-[#D8CBB0] px-3 py-2 text-xs focus:ring-1 focus:ring-[#1F3D2B] outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-[#1A1D1B] mb-1">Max Altitude (m)</label>
                  <input
                    type="number"
                    value={editForm.max_altitude_m || ""}
                    onChange={(e) => setEditForm({ ...editForm, max_altitude_m: Number(e.target.value) })}
                    className="w-full rounded-lg border border-[#D8CBB0] px-3 py-2 text-xs focus:ring-1 focus:ring-[#1F3D2B] outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#1A1D1B] mb-1">Price Min ($)</label>
                  <input
                    type="number"
                    value={editForm.price_usd_min || ""}
                    onChange={(e) => setEditForm({ ...editForm, price_usd_min: Number(e.target.value) })}
                    className="w-full rounded-lg border border-[#D8CBB0] px-3 py-2 text-xs focus:ring-1 focus:ring-[#1F3D2B] outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#1A1D1B] mb-1">Price Max ($)</label>
                  <input
                    type="number"
                    value={editForm.price_usd_max || ""}
                    onChange={(e) => setEditForm({ ...editForm, price_usd_max: Number(e.target.value) })}
                    className="w-full rounded-lg border border-[#D8CBB0] px-3 py-2 text-xs focus:ring-1 focus:ring-[#1F3D2B] outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-[#1A1D1B] mb-1">Trailhead Access</label>
                  <input
                    type="text"
                    value={editForm.trailhead_access || ""}
                    onChange={(e) => setEditForm({ ...editForm, trailhead_access: e.target.value })}
                    className="w-full rounded-lg border border-[#D8CBB0] px-3 py-2 text-xs focus:ring-1 focus:ring-[#1F3D2B] outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#1A1D1B] mb-1">Hero Image URL</label>
                  <input
                    type="text"
                    value={editForm.hero_image_url || ""}
                    onChange={(e) => setEditForm({ ...editForm, hero_image_url: e.target.value })}
                    className="w-full rounded-lg border border-[#D8CBB0] px-3 py-2 text-xs focus:ring-1 focus:ring-[#1F3D2B] outline-none font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-[#1A1D1B] mb-1">Full Description (Markdown)</label>
                <textarea
                  rows={4}
                  value={editForm.description_md || ""}
                  onChange={(e) => setEditForm({ ...editForm, description_md: e.target.value })}
                  className="w-full rounded-lg border border-[#D8CBB0] px-3 py-2 text-xs focus:ring-1 focus:ring-[#1F3D2B] outline-none"
                />
              </div>

              <div className="flex items-center justify-end space-x-3 pt-3 border-t border-[#D8CBB0]/60">
                <button
                  type="button"
                  onClick={() => setEditingRoute(null)}
                  className="px-4 py-2 rounded-lg border border-[#D8CBB0] text-[#1A1D1B] hover:bg-[#FAF8F3] font-medium cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isUpdating}
                  className="px-4 py-2 rounded-lg bg-[#1F3D2B] text-white hover:bg-[#1A3324] font-medium disabled:opacity-50 cursor-pointer shadow-sm"
                >
                  {isUpdating ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* IMAGES MANAGER MODAL */}
      {imageModalRoute && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) setImageModalRoute(null);
          }}
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="bg-white rounded-2xl border border-[#D8CBB0] max-w-2xl w-full p-6 shadow-xl space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[#D8CBB0]/60 pb-3">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#1F3D2B]">Media Manager</span>
                <h2 className="font-serif text-xl text-[#1A1D1B]">Images for {imageModalRoute.title}</h2>
              </div>
              <button
                onClick={() => setImageModalRoute(null)}
                className="text-[#1A1D1B]/50 hover:text-[#1A1D1B] p-1 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Current Images Grid */}
            <div className="space-y-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#1A1D1B]/60">
                Current Gallery & Hero Images
              </span>

              {(!imageModalRoute.gallery_images || imageModalRoute.gallery_images.length === 0) &&
              !imageModalRoute.hero_image_url ? (
                <div className="p-8 text-center rounded-xl border border-dashed border-[#D8CBB0] text-xs text-[#1A1D1B]/60">
                  No images added yet for this route. Add one below!
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {/* Hero image card */}
                  {imageModalRoute.hero_image_url && (
                    <div className="relative rounded-xl border-2 border-emerald-600 overflow-hidden bg-stone-100 group aspect-video">
                      <Image
                        src={imageModalRoute.hero_image_url}
                        alt="Hero Image"
                        fill
                        className="object-cover"
                      />
                      <div className="absolute top-1.5 left-1.5 bg-emerald-700 text-white text-[10px] font-semibold px-2 py-0.5 rounded-full flex items-center space-x-1 shadow-sm">
                        <Star className="w-3 h-3 fill-current" />
                        <span>Hero Image</span>
                      </div>
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center space-x-2">
                        <button
                          type="button"
                          onClick={() => handleRemoveImage(imageModalRoute.hero_image_url!)}
                          disabled={isSavingImage}
                          className="p-1.5 rounded-lg bg-red-600 text-white hover:bg-red-700 transition-colors cursor-pointer"
                          title="Remove Image"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Gallery image cards */}
                  {imageModalRoute.gallery_images
                    ?.filter((img) => img !== imageModalRoute.hero_image_url)
                    .map((img) => (
                      <div
                        key={img}
                        className="relative rounded-xl border border-[#D8CBB0] overflow-hidden bg-stone-100 group aspect-video"
                      >
                        <Image src={img} alt="Gallery Image" fill className="object-cover" />
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center space-x-2">
                          <button
                            type="button"
                            onClick={() => handleSetHeroImage(img)}
                            disabled={isSavingImage}
                            className="px-2 py-1 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 text-[11px] font-medium transition-colors cursor-pointer flex items-center space-x-1"
                            title="Set as Hero Image"
                          >
                            <Star className="w-3 h-3" />
                            <span>Set Hero</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRemoveImage(img)}
                            disabled={isSavingImage}
                            className="p-1.5 rounded-lg bg-red-600 text-white hover:bg-red-700 transition-colors cursor-pointer"
                            title="Remove Image"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </div>

            {/* Add New Image URL */}
            <div className="space-y-3 pt-3 border-t border-[#D8CBB0]/60 text-xs">
              <span className="block font-semibold text-[#1A1D1B]">Add Image URL</span>
              <div className="flex space-x-2">
                <input
                  type="text"
                  value={newImageUrl}
                  onChange={(e) => setNewImageUrl(e.target.value)}
                  placeholder="https://... or /images/treks/..."
                  className="flex-1 rounded-lg border border-[#D8CBB0] px-3 py-2 text-xs focus:ring-1 focus:ring-[#1F3D2B] outline-none font-mono"
                />
                <button
                  type="button"
                  onClick={() => handleAddImage()}
                  disabled={isSavingImage || !newImageUrl.trim()}
                  className="px-4 py-2 rounded-lg bg-[#1F3D2B] text-white hover:bg-[#1A3324] font-medium disabled:opacity-50 cursor-pointer"
                >
                  {isSavingImage ? "Adding..." : "Add Image"}
                </button>
              </div>

              {/* Quick Presets */}
              <div className="pt-2">
                <span className="text-[11px] text-[#1A1D1B]/60 block mb-1.5 font-medium">
                  Or select from Annapurna photo library:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {IMAGE_PRESETS.map((preset) => (
                    <button
                      key={preset.url}
                      type="button"
                      onClick={() => handleAddImage(preset.url)}
                      disabled={isSavingImage}
                      className="px-2.5 py-1 rounded-md border border-[#D8CBB0] bg-[#FAF8F3] hover:bg-[#1F3D2B] hover:text-white text-[11px] text-[#1A1D1B] transition-colors cursor-pointer"
                    >
                      + {preset.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end pt-3 border-t border-[#D8CBB0]/60">
              <button
                type="button"
                onClick={() => setImageModalRoute(null)}
                className="px-4 py-2 rounded-lg bg-[#1F3D2B] text-white text-xs font-medium hover:bg-[#1A3324] cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ITINERARY BUILDER MODAL */}
      {itineraryModalRoute && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-[#D8CBB0] max-w-2xl w-full p-6 shadow-xl space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[#D8CBB0]/60 pb-3">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#1F3D2B]">Day-by-Day Itinerary</span>
                <h2 className="font-serif text-xl text-[#1A1D1B]">{itineraryModalRoute.title}</h2>
              </div>
              <button
                onClick={() => setItineraryModalRoute(null)}
                className="text-[#1A1D1B]/50 hover:text-[#1A1D1B] p-1 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Itinerary List */}
            <div className="space-y-2">
              {(!itineraryModalRoute.itineraries || itineraryModalRoute.itineraries.length === 0) ? (
                <div className="p-8 text-center rounded-xl border border-dashed border-[#D8CBB0] text-xs text-[#1A1D1B]/60">
                  No itinerary days recorded yet. Add Day 1 below!
                </div>
              ) : (
                <div className="divide-y divide-[#D8CBB0]/50 border border-[#D8CBB0] rounded-xl overflow-hidden text-xs">
                  {itineraryModalRoute.itineraries.map((itin) => (
                    <div key={itin.id} className="p-3.5 bg-white flex items-start justify-between gap-4">
                      <div className="space-y-1">
                        <div className="flex items-center space-x-2">
                          <span className="font-semibold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded">
                            Day {itin.day_number}
                          </span>
                          <span className="font-medium text-[#1A1D1B]">{itin.title}</span>
                          {itin.elevation_m && (
                            <span className="text-[#1A1D1B]/50 font-mono text-[11px]">
                              ({itin.elevation_m}m)
                            </span>
                          )}
                        </div>
                        {itin.description_md && (
                          <p className="text-[#1A1D1B]/70 line-clamp-2">{itin.description_md}</p>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => handleDeleteItineraryDay(itin.id)}
                        className="text-red-500 hover:text-red-700 p-1 flex-shrink-0 cursor-pointer"
                        title="Delete Day"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Add Itinerary Day Form */}
            <form onSubmit={handleAddItineraryDay} className="space-y-3 pt-3 border-t border-[#D8CBB0]/60 text-xs">
              <span className="block font-semibold text-[#1A1D1B]">Add Next Itinerary Day</span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[#1A1D1B]/70 mb-1">Day #</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={newItinerary.day_number}
                    onChange={(e) => setNewItinerary({ ...newItinerary, day_number: Number(e.target.value) })}
                    className="w-full rounded-lg border border-[#D8CBB0] px-3 py-1.5 text-xs focus:ring-1 focus:ring-[#1F3D2B] outline-none"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[#1A1D1B]/70 mb-1">Day Title *</label>
                  <input
                    type="text"
                    required
                    value={newItinerary.title}
                    onChange={(e) => setNewItinerary({ ...newItinerary, title: e.target.value })}
                    className="w-full rounded-lg border border-[#D8CBB0] px-3 py-1.5 text-xs focus:ring-1 focus:ring-[#1F3D2B] outline-none"
                    placeholder="e.g. Drive to Nayapul & Trek to Tikhedhunga"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[#1A1D1B]/70 mb-1">Elevation (m)</label>
                <input
                  type="number"
                  value={newItinerary.elevation_m || ""}
                  onChange={(e) => setNewItinerary({ ...newItinerary, elevation_m: Number(e.target.value) })}
                  className="w-full rounded-lg border border-[#D8CBB0] px-3 py-1.5 text-xs focus:ring-1 focus:ring-[#1F3D2B] outline-none"
                  placeholder="e.g. 1540"
                />
              </div>

              <div>
                <label className="block text-[#1A1D1B]/70 mb-1">Description (Markdown)</label>
                <textarea
                  rows={2}
                  value={newItinerary.description_md}
                  onChange={(e) => setNewItinerary({ ...newItinerary, description_md: e.target.value })}
                  className="w-full rounded-lg border border-[#D8CBB0] px-3 py-1.5 text-xs focus:ring-1 focus:ring-[#1F3D2B] outline-none"
                  placeholder="Distance, tea houses, terrain notes..."
                />
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  disabled={isSavingItinerary}
                  className="px-4 py-2 rounded-lg bg-[#1F3D2B] text-white hover:bg-[#1A3324] font-medium disabled:opacity-50 cursor-pointer"
                >
                  {isSavingItinerary ? "Adding..." : "Add Day"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PRICING TIERS BUILDER MODAL */}
      {pricingModalRoute && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-[#D8CBB0] max-w-xl w-full p-6 shadow-xl space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[#D8CBB0]/60 pb-3">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#1F3D2B]">Pricing Matrix</span>
                <h2 className="font-serif text-xl text-[#1A1D1B]">{pricingModalRoute.title}</h2>
              </div>
              <button
                onClick={() => setPricingModalRoute(null)}
                className="text-[#1A1D1B]/50 hover:text-[#1A1D1B] p-1 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Tiers List */}
            <div className="space-y-2">
              {(!pricingModalRoute.pricing_tiers || pricingModalRoute.pricing_tiers.length === 0) ? (
                <div className="p-8 text-center rounded-xl border border-dashed border-[#D8CBB0] text-xs text-[#1A1D1B]/60">
                  No group pricing tiers configured yet. Add one below!
                </div>
              ) : (
                <div className="divide-y divide-[#D8CBB0]/50 border border-[#D8CBB0] rounded-xl overflow-hidden text-xs">
                  {pricingModalRoute.pricing_tiers.map((tier) => (
                    <div key={tier.id} className="p-3 bg-white flex items-center justify-between">
                      <div className="space-y-0.5">
                        <span className="font-semibold text-[#1A1D1B]">
                          {tier.group_size_min}
                          {tier.group_size_max ? `–${tier.group_size_max}` : "+"} Travelers
                        </span>
                        <div className="text-emerald-800 font-medium text-[11px]">
                          ${tier.price_usd_min} – ${tier.price_usd_max} USD / person
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeletePricingTier(tier.id)}
                        className="text-red-500 hover:text-red-700 p-1 cursor-pointer"
                        title="Delete Tier"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Add Tier Form */}
            <form onSubmit={handleAddPricingTier} className="space-y-3 pt-3 border-t border-[#D8CBB0]/60 text-xs">
              <span className="block font-semibold text-[#1A1D1B]">Add Group Pricing Tier</span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-[#1A1D1B]/70 mb-1">Group Min</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={newTier.group_size_min}
                    onChange={(e) => setNewTier({ ...newTier, group_size_min: Number(e.target.value) })}
                    className="w-full rounded-lg border border-[#D8CBB0] px-3 py-1.5 text-xs focus:ring-1 focus:ring-[#1F3D2B] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[#1A1D1B]/70 mb-1">Group Max</label>
                  <input
                    type="number"
                    value={newTier.group_size_max || ""}
                    onChange={(e) => setNewTier({ ...newTier, group_size_max: Number(e.target.value) })}
                    className="w-full rounded-lg border border-[#D8CBB0] px-3 py-1.5 text-xs focus:ring-1 focus:ring-[#1F3D2B] outline-none"
                    placeholder="Blank = +"
                  />
                </div>
                <div>
                  <label className="block text-[#1A1D1B]/70 mb-1">Price Min ($)</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={newTier.price_usd_min}
                    onChange={(e) => setNewTier({ ...newTier, price_usd_min: Number(e.target.value) })}
                    className="w-full rounded-lg border border-[#D8CBB0] px-3 py-1.5 text-xs focus:ring-1 focus:ring-[#1F3D2B] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[#1A1D1B]/70 mb-1">Price Max ($)</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={newTier.price_usd_max}
                    onChange={(e) => setNewTier({ ...newTier, price_usd_max: Number(e.target.value) })}
                    className="w-full rounded-lg border border-[#D8CBB0] px-3 py-1.5 text-xs focus:ring-1 focus:ring-[#1F3D2B] outline-none"
                  />
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  disabled={isSavingTier}
                  className="px-4 py-2 rounded-lg bg-[#1F3D2B] text-white hover:bg-[#1A3324] font-medium disabled:opacity-50 cursor-pointer"
                >
                  {isSavingTier ? "Adding..." : "Add Tier"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE ROUTE CONFIRMATION MODAL */}
      {deletingRoute && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) setDeletingRoute(null);
          }}
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="bg-white rounded-2xl border border-[#D8CBB0] max-w-sm w-full p-6 shadow-xl space-y-4">
            <div className="flex items-center space-x-2 text-red-700">
              <AlertCircle className="w-5 h-5" />
              <h3 className="font-serif text-lg">Delete Route</h3>
            </div>
            <p className="text-xs text-[#1A1D1B]/70">
              Are you sure you want to permanently delete <strong>{deletingRoute.title}</strong>? This will remove all day-by-day itineraries and pricing tiers.
            </p>
            <div className="flex items-center justify-end space-x-3 pt-2">
              <button
                type="button"
                onClick={() => setDeletingRoute(null)}
                className="px-3 py-1.5 rounded-lg border border-[#D8CBB0] text-xs font-medium text-[#1A1D1B] hover:bg-[#FAF8F3] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteRoute}
                disabled={isDeleting}
                className="px-3.5 py-1.5 rounded-lg bg-red-600 text-xs font-medium text-white hover:bg-red-700 disabled:opacity-50 cursor-pointer shadow-sm"
              >
                {isDeleting ? "Deleting..." : "Delete Permanently"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
