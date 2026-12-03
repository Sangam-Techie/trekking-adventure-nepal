"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useAdminAuth } from "@/lib/admin-auth-context";
import { createAdminInquiry, deleteAdminInquiry, fetchAdminInquiries, fetchPublicRoutes } from "@/lib/api";
import { InquiryAdminCreateInput, InquiryAdminSummary, InquiryChannel, RouteSummary } from "@/lib/types";
import {
  AlertCircle,
  CheckCircle2,
  Filter,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";

export default function AdminInquiriesPage() {
  const { token, isLoading: authLoading } = useAdminAuth();
  const [inquiries, setInquiries] = useState<InquiryAdminSummary[]>([]);
  const [routes, setRoutes] = useState<RouteSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  const [statusFilter, setStatusFilter] = useState("all");
  const [channelFilter, setChannelFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");

  // Create Modal State
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [createForm, setCreateForm] = useState<InquiryAdminCreateInput>({
    name: "",
    email: "",
    phone: "",
    whatsapp_number: "",
    message: "",
    group_size: 2,
    preferred_dates: "",
    channel: "web_form",
    status: "new",
    trek_route_id: null,
  });

  // Delete Confirmation State
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const loadInquiries = useCallback(() => {
    if (!token) return;
    setLoading(true);
    fetchAdminInquiries(token, {
      status: statusFilter,
      channel: channelFilter,
    })
      .then((data) => {
        setInquiries(data);
        setError(null);
      })
      .catch((err) => {
        setError(err.message || "Failed to load inquiries");
      })
      .finally(() => {
        setLoading(false);
      });
  }, [token, statusFilter, channelFilter]);

  useEffect(() => {
    loadInquiries();
  }, [loadInquiries]);

  useEffect(() => {
    // Load routes for the dropdown selector
    fetchPublicRoutes()
      .then(setRoutes)
      .catch(() => {});
  }, []);

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setIsCreating(true);
    setError(null);
    setActionSuccess(null);

    try {
      await createAdminInquiry(token, {
        ...createForm,
        group_size: createForm.group_size ? Number(createForm.group_size) : undefined,
      });
      setIsCreateModalOpen(false);
      setCreateForm({
        name: "",
        email: "",
        phone: "",
        whatsapp_number: "",
        message: "",
        group_size: 2,
        preferred_dates: "",
        channel: "web_form",
        status: "new",
        trek_route_id: null,
      });
      setActionSuccess("Inquiry successfully logged.");
      await loadInquiries();
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Failed to create inquiry");
      }
    } finally {
      setIsCreating(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!token || !deletingId) return;
    setIsDeleting(true);
    setError(null);
    setActionSuccess(null);

    try {
      await deleteAdminInquiry(token, deletingId);
      setActionSuccess("Inquiry successfully deleted.");
      setDeletingId(null);
      await loadInquiries();
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Failed to delete inquiry");
      }
    } finally {
      setIsDeleting(false);
    }
  };

  const filteredInquiries = inquiries.filter((inquiry) => {
    if (!searchTerm) return true;
    const term = searchTerm.toLowerCase();
    return (
      inquiry.name.toLowerCase().includes(term) ||
      inquiry.email.toLowerCase().includes(term) ||
      inquiry.message.toLowerCase().includes(term) ||
      (inquiry.phone && inquiry.phone.toLowerCase().includes(term)) ||
      (inquiry.whatsapp_number && inquiry.whatsapp_number.toLowerCase().includes(term))
    );
  });

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="border-b border-[#D8CBB0]/60 pb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="text-xs uppercase tracking-widest text-[#1F3D2B] font-semibold">
            Customer Inquiries
          </span>
          <h1 className="font-serif text-3xl text-[#1A1D1B] mt-1">
            Inquiries Inbox
          </h1>
          <p className="text-xs text-[#1A1D1B]/60 mt-1">
            Review incoming questions, log customer inquiries, draft AI responses, and manage correspondence.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={() => setIsCreateModalOpen(true)}
            id="log-new-inquiry-btn"
            className="inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-lg bg-[#1F3D2B] hover:bg-[#1A3324] text-[#FAF8F3] text-xs font-medium transition-all shadow-sm cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Log New Inquiry</span>
          </button>

          <button
            onClick={loadInquiries}
            className="inline-flex items-center space-x-1.5 px-3 py-2 rounded-lg border border-[#D8CBB0] bg-white/70 hover:bg-white text-xs font-medium text-[#1A1D1B]/80 transition-colors cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Action Alerts */}
      {actionSuccess && (
        <div className="p-4 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-center space-x-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
          <span>{actionSuccess}</span>
        </div>
      )}

      {error && (
        <div className="p-4 rounded-lg bg-red-50 border border-red-200 text-red-800 text-sm flex items-center space-x-2">
          <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="p-4 rounded-xl border border-[#D8CBB0] bg-white/60 shadow-sm flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between">
        {/* Status Pills */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs text-[#1A1D1B]/60 mr-1 flex items-center">
            <Filter className="w-3.5 h-3.5 mr-1" />
            Status:
          </span>
          {["all", "new", "in_progress", "responded", "closed"].map((st) => (
            <button
              key={st}
              id={`filter-status-${st}`}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1 rounded-full text-xs font-medium transition-all cursor-pointer ${
                statusFilter === st
                  ? "bg-[#1F3D2B] text-[#FAF8F3]"
                  : "bg-white/80 text-[#1A1D1B]/70 hover:bg-[#D8CBB0]/40 border border-[#D8CBB0]/60"
              }`}
            >
              {st === "all" ? "All" : st.replace("_", " ")}
            </button>
          ))}
        </div>

        {/* Channel and Search */}
        <div className="flex items-center gap-3">
          <select
            value={channelFilter}
            onChange={(e) => setChannelFilter(e.target.value)}
            className="text-xs rounded-lg border border-[#D8CBB0] bg-white px-3 py-1.5 text-[#1A1D1B] focus:outline-none focus:ring-1 focus:ring-[#1F3D2B]"
          >
            <option value="all">All Channels</option>
            <option value="web_form">Web Form</option>
            <option value="email">Email</option>
            <option value="whatsapp">WhatsApp</option>
          </select>

          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#1A1D1B]/40" />
            <input
              type="text"
              placeholder="Search sender, phone, message..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="text-xs rounded-lg border border-[#D8CBB0] bg-white pl-8 pr-3 py-1.5 text-[#1A1D1B] placeholder-[#1A1D1B]/40 focus:outline-none focus:ring-1 focus:ring-[#1F3D2B] w-48 sm:w-60"
            />
          </div>
        </div>
      </div>

      {/* Inquiries Table / Cards */}
      {loading && inquiries.length === 0 ? (
        <div className="overflow-hidden rounded-xl border border-[#D8CBB0] bg-white shadow-sm divide-y divide-[#D8CBB0]/40">
          {[1, 2, 3].map((i) => (
            <div key={i} className="p-5 space-y-3 animate-pulse">
              <div className="flex items-center gap-3">
                <div className="h-4 w-36 bg-[#D8CBB0]/40 rounded" />
                <div className="h-3.5 w-40 bg-[#D8CBB0]/25 rounded" />
                <div className="h-4 w-16 bg-[#D8CBB0]/30 rounded-full" />
              </div>
              <div className="h-3.5 w-3/4 bg-[#D8CBB0]/20 rounded" />
              <div className="h-3 w-1/3 bg-[#D8CBB0]/15 rounded" />
            </div>
          ))}
        </div>
      ) : filteredInquiries.length === 0 ? (
        <div className="p-12 text-center rounded-xl border border-dashed border-[#D8CBB0] bg-white/40 text-sm text-[#1A1D1B]/60">
          No inquiries found matching selected filters.
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-[#D8CBB0] bg-white shadow-sm">
          <div className="divide-y divide-[#D8CBB0]/60">
            {filteredInquiries.map((inquiry) => (
              <div
                key={inquiry.id}
                className="p-5 hover:bg-[#FAF8F3]/60 transition-colors flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1.5 flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-sm text-[#1A1D1B]">
                      {inquiry.name}
                    </span>
                    <span className="text-xs text-[#1A1D1B]/50">
                      &lt;{inquiry.email}&gt;
                    </span>
                    <span
                      className={`text-[11px] px-2 py-0.5 rounded-full font-medium ${
                        inquiry.status === "new"
                          ? "bg-amber-100 text-amber-800"
                          : inquiry.status === "in_progress"
                          ? "bg-blue-100 text-blue-800"
                          : inquiry.status === "responded"
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-gray-100 text-gray-700"
                      }`}
                    >
                      {inquiry.status.replace("_", " ")}
                    </span>
                    <span className="text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded bg-stone-100 text-stone-600 font-mono">
                      {inquiry.channel}
                    </span>
                    {inquiry.whatsapp_number && (
                      <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200 font-medium">
                        WA: {inquiry.whatsapp_number}
                      </span>
                    )}
                  </div>

                  <p className="text-sm text-[#1A1D1B]/80 font-sans line-clamp-2">
                    {inquiry.message}
                  </p>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#1A1D1B]/50">
                    <span>
                      Received: {new Date(inquiry.created_at).toLocaleString()}
                    </span>
                    {inquiry.preferred_dates && (
                      <span>Dates: {inquiry.preferred_dates}</span>
                    )}
                    {inquiry.group_size && (
                      <span>Party: {inquiry.group_size} travelers</span>
                    )}
                    {inquiry.phone && (
                      <span>Phone: {inquiry.phone}</span>
                    )}
                  </div>
                </div>

                <div className="flex items-center space-x-2 flex-shrink-0 self-start md:self-center">
                  <Link
                    href={`/admin/inquiries/${inquiry.id}`}
                    className="inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-lg bg-[#1F3D2B] hover:bg-[#1A3324] text-[#FAF8F3] text-xs font-medium transition-all shadow-sm"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Open & Draft</span>
                  </Link>

                  <button
                    onClick={() => setDeletingId(inquiry.id)}
                    className="p-2 rounded-lg border border-[#D8CBB0] hover:bg-red-50 text-[#1A1D1B]/60 hover:text-red-600 transition-colors cursor-pointer"
                    title="Delete Inquiry"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Create Inquiry Modal */}
      {isCreateModalOpen && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsCreateModalOpen(false);
          }}
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="bg-white rounded-2xl border border-[#D8CBB0] max-w-lg w-full p-6 shadow-xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[#D8CBB0]/60 pb-3">
              <h2 className="font-serif text-xl text-[#1A1D1B]">Log New Customer Inquiry</h2>
              <button
                onClick={() => setIsCreateModalOpen(false)}
                className="text-[#1A1D1B]/50 hover:text-[#1A1D1B] p-1 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-[#1A1D1B] mb-1">Customer Name *</label>
                  <input
                    type="text"
                    required
                    value={createForm.name}
                    onChange={(e) => setCreateForm({ ...createForm, name: e.target.value })}
                    className="w-full rounded-lg border border-[#D8CBB0] px-3 py-2 text-xs focus:ring-1 focus:ring-[#1F3D2B] outline-none"
                    placeholder="Full name"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#1A1D1B] mb-1">Email Address *</label>
                  <input
                    type="email"
                    required
                    value={createForm.email}
                    onChange={(e) => setCreateForm({ ...createForm, email: e.target.value })}
                    className="w-full rounded-lg border border-[#D8CBB0] px-3 py-2 text-xs focus:ring-1 focus:ring-[#1F3D2B] outline-none"
                    placeholder="traveler@example.com"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-[#1A1D1B] mb-1">Phone Number</label>
                  <input
                    type="tel"
                    value={createForm.phone || ""}
                    onChange={(e) => setCreateForm({ ...createForm, phone: e.target.value })}
                    className="w-full rounded-lg border border-[#D8CBB0] px-3 py-2 text-xs focus:ring-1 focus:ring-[#1F3D2B] outline-none"
                    placeholder="+977-..."
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#1A1D1B] mb-1">WhatsApp Number</label>
                  <input
                    type="tel"
                    value={createForm.whatsapp_number || ""}
                    onChange={(e) => setCreateForm({ ...createForm, whatsapp_number: e.target.value })}
                    className="w-full rounded-lg border border-[#D8CBB0] px-3 py-2 text-xs focus:ring-1 focus:ring-[#1F3D2B] outline-none"
                    placeholder="+977-... (for messaging)"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-[#1A1D1B] mb-1">Channel</label>
                  <select
                    value={createForm.channel}
                    onChange={(e) => setCreateForm({ ...createForm, channel: e.target.value as InquiryChannel })}
                    className="w-full rounded-lg border border-[#D8CBB0] px-3 py-2 text-xs focus:ring-1 focus:ring-[#1F3D2B] outline-none bg-white"
                  >
                    <option value="web_form">Web Form</option>
                    <option value="email">Email (Direct)</option>
                    <option value="whatsapp">WhatsApp / Phone Walk-in</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-[#1A1D1B] mb-1">Status</label>
                  <select
                    value={createForm.status}
                    onChange={(e) => setCreateForm({ ...createForm, status: e.target.value as any })}
                    className="w-full rounded-lg border border-[#D8CBB0] px-3 py-2 text-xs focus:ring-1 focus:ring-[#1F3D2B] outline-none bg-white"
                  >
                    <option value="new">New</option>
                    <option value="in_progress">In Progress</option>
                    <option value="responded">Responded</option>
                    <option value="closed">Closed</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-[#1A1D1B] mb-1">Group Size</label>
                  <input
                    type="number"
                    min="1"
                    value={createForm.group_size || ""}
                    onChange={(e) => setCreateForm({ ...createForm, group_size: e.target.value ? Number(e.target.value) : undefined })}
                    className="w-full rounded-lg border border-[#D8CBB0] px-3 py-2 text-xs focus:ring-1 focus:ring-[#1F3D2B] outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#1A1D1B] mb-1">Preferred Dates</label>
                  <input
                    type="text"
                    value={createForm.preferred_dates || ""}
                    onChange={(e) => setCreateForm({ ...createForm, preferred_dates: e.target.value })}
                    className="w-full rounded-lg border border-[#D8CBB0] px-3 py-2 text-xs focus:ring-1 focus:ring-[#1F3D2B] outline-none"
                    placeholder="e.g. Oct 2026 or Spring"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-[#1A1D1B] mb-1">Inquiry Message / Staff Notes *</label>
                <textarea
                  required
                  rows={4}
                  value={createForm.message}
                  onChange={(e) => setCreateForm({ ...createForm, message: e.target.value })}
                  className="w-full rounded-lg border border-[#D8CBB0] px-3 py-2 text-xs focus:ring-1 focus:ring-[#1F3D2B] outline-none"
                  placeholder="Record customer's query, requirements, or walk-in notes..."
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
                  {isCreating ? "Saving..." : "Save Inquiry"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deletingId && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) setDeletingId(null);
          }}
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="bg-white rounded-2xl border border-[#D8CBB0] max-w-sm w-full p-6 shadow-xl space-y-4">
            <div className="flex items-center space-x-2 text-red-700">
              <AlertCircle className="w-5 h-5" />
              <h3 className="font-serif text-lg">Confirm Deletion</h3>
            </div>
            <p className="text-xs text-[#1A1D1B]/70">
              Are you sure you want to permanently delete this inquiry? This will also remove any drafted or sent AI replies associated with it.
            </p>
            <div className="flex items-center justify-end space-x-3 pt-2">
              <button
                type="button"
                onClick={() => setDeletingId(null)}
                className="px-3 py-1.5 rounded-lg border border-[#D8CBB0] text-xs font-medium text-[#1A1D1B] hover:bg-[#FAF8F3] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteConfirm}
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
