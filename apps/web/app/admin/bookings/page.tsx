"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useAdminAuth } from "@/lib/admin-auth-context";
import { confirmAdminBooking, fetchAdminBookings } from "@/lib/api";
import { BookingAdminSummary } from "@/lib/types";
import {
  AlertCircle,
  Building2,
  Calendar,
  CheckCircle2,
  CreditCard,
  DollarSign,
  Filter,
  RefreshCw,
  Search,
  ShieldAlert,
} from "lucide-react";

export default function AdminBookingsPage() {
  const { token, isLoading: authLoading } = useAdminAuth();
  const [bookings, setBookings] = useState<BookingAdminSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [providerFilter, setProviderFilter] = useState<string>("all");
  const [confirmingId, setConfirmingId] = useState<string | null>(null);

  const loadBookings = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const filters: { payment_status?: string; payment_provider?: string } = {};
      if (statusFilter !== "all") filters.payment_status = statusFilter;
      if (providerFilter !== "all") filters.payment_provider = providerFilter;

      const data = await fetchAdminBookings(token, filters);
      setBookings(data);
      setError(null);
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Failed to load bookings");
      }
    } finally {
      setLoading(false);
    }
  }, [token, statusFilter, providerFilter]);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  const handleConfirmPayment = async (bookingId: string) => {
    if (!token) return;
    setConfirmingId(bookingId);
    setActionSuccess(null);
    setError(null);

    try {
      const updated = await confirmAdminBooking(token, bookingId, {
        reference: `STAFF-VERIFIED-${Date.now().toString().slice(-6)}`,
      });
      setBookings((prev) =>
        prev.map((b) => (b.id === bookingId ? updated : b))
      );
      setActionSuccess(`Booking ${bookingId.slice(0, 8)} successfully confirmed as paid.`);
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Failed to confirm payment");
      }
    } finally {
      setConfirmingId(null);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status.toLowerCase()) {
      case "paid":
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200">
            Paid / Confirmed
          </span>
        );
      case "pending":
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 border border-amber-200">
            Pending Payment
          </span>
        );
      case "failed":
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-100 text-rose-800 border border-rose-200">
            Failed
          </span>
        );
      case "refunded":
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-purple-100 text-purple-800 border border-purple-200">
            Refunded
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-stone-100 text-stone-700">
            {status}
          </span>
        );
    }
  };

  const getProviderBadge = (provider: string) => {
    if (provider.toLowerCase() === "cybersource") {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-blue-50 text-blue-800 border border-blue-200">
          <CreditCard className="w-3.5 h-3.5 text-blue-600" />
          CyberSource Card
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-emerald-50 text-emerald-800 border border-emerald-200">
        <Building2 className="w-3.5 h-3.5 text-emerald-700" />
        SWIFT Bank Wire
      </span>
    );
  };

  if (authLoading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <RefreshCw className="w-6 h-6 animate-spin text-[#1F3D2B]" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#EBE3D5]">
        <div>
          <h1 className="text-2xl font-serif font-bold text-[#1A1D1B]">Bookings & Payments</h1>
          <p className="text-sm text-[#526053] mt-1">
            Administrative overview of traveler bookings and gateway transactions. (Feature Flag Dormant)
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-stone-100 text-stone-700 text-xs font-medium border border-stone-200">
            <ShieldAlert className="w-3.5 h-3.5 text-stone-500" />
            <span>Public Gateway: Offline</span>
          </div>
          <button
            onClick={loadBookings}
            disabled={loading}
            className="inline-flex items-center space-x-1 px-3 py-1.5 rounded-lg border border-[#D8CBB0] bg-white hover:bg-[#FAF8F3] text-[#1A1D1B] text-xs font-medium transition-colors disabled:opacity-50"
            title="Refresh bookings"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Notifications */}
      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 flex items-start space-x-3 text-red-800 text-sm">
          <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold">Error</p>
            <p>{error}</p>
          </div>
        </div>
      )}

      {actionSuccess && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex items-start space-x-3 text-emerald-800 text-sm">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
          <p className="font-medium">{actionSuccess}</p>
        </div>
      )}

      {/* Filters Bar */}
      <div className="bg-white p-4 rounded-xl border border-[#EBE3D5] shadow-sm flex flex-col md:flex-row gap-4 justify-between items-stretch md:items-center">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center space-x-2 text-xs font-medium text-[#526053]">
            <Filter className="w-3.5 h-3.5 text-[#1F3D2B]" />
            <span>Payment Status:</span>
          </div>
          <select
            id="payment-status-filter"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="text-xs bg-[#FAF8F3] border border-[#D8CBB0] rounded-lg px-3 py-1.5 text-[#1A1D1B] focus:outline-none focus:ring-1 focus:ring-[#1F3D2B]"
          >
            <option value="all">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="paid">Paid / Confirmed</option>
            <option value="failed">Failed</option>
            <option value="refunded">Refunded</option>
          </select>

          <div className="flex items-center space-x-2 text-xs font-medium text-[#526053] ml-2">
            <span>Provider:</span>
          </div>
          <select
            id="payment-provider-filter"
            value={providerFilter}
            onChange={(e) => setProviderFilter(e.target.value)}
            className="text-xs bg-[#FAF8F3] border border-[#D8CBB0] rounded-lg px-3 py-1.5 text-[#1A1D1B] focus:outline-none focus:ring-1 focus:ring-[#1F3D2B]"
          >
            <option value="all">All Providers</option>
            <option value="swift_wire">SWIFT Bank Wire</option>
            <option value="cybersource">CyberSource Card</option>
          </select>
        </div>

        <div className="text-xs text-[#526053]">
          Showing <span className="font-semibold text-[#1A1D1B]">{bookings.length}</span> bookings
        </div>
      </div>

      {/* Bookings Table */}
      <div className="bg-white rounded-xl border border-[#EBE3D5] shadow-sm overflow-hidden">
        {loading && bookings.length === 0 ? (
          <div className="p-12 text-center text-[#526053] flex flex-col items-center">
            <RefreshCw className="w-8 h-8 animate-spin text-[#1F3D2B] mb-3" />
            <p className="text-sm">Loading bookings and transactions...</p>
          </div>
        ) : bookings.length === 0 ? (
          <div className="p-12 text-center text-[#526053]">
            <DollarSign className="w-10 h-10 text-[#C4B69B] mx-auto mb-3" />
            <p className="font-medium text-[#1A1D1B] text-base">No bookings found</p>
            <p className="text-xs text-[#7B8A7C] mt-1 max-w-sm mx-auto">
              Public booking is currently inactive. When bookings are initiated or simulated in testing, they will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm" id="admin-bookings-table">
              <thead className="bg-[#FAF8F3] text-xs uppercase text-[#526053] border-b border-[#EBE3D5]">
                <tr>
                  <th className="px-5 py-3 font-semibold">Booking ID</th>
                  <th className="px-5 py-3 font-semibold">Provider</th>
                  <th className="px-5 py-3 font-semibold">Amount</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 font-semibold">Created At</th>
                  <th className="px-5 py-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EBE3D5]">
                {bookings.map((booking) => (
                  <tr key={booking.id} className="hover:bg-[#FAF8F3]/50 transition-colors">
                    <td className="px-5 py-4 font-mono text-xs text-[#1A1D1B]">
                      {booking.id.slice(0, 8)}...
                      {booking.inquiry_id && (
                        <div className="text-[11px] text-[#7B8A7C] font-sans">
                          Inquiry: {booking.inquiry_id.slice(0, 8)}
                        </div>
                      )}
                    </td>
                    <td className="px-5 py-4">
                      {getProviderBadge(booking.payment_provider)}
                    </td>
                    <td className="px-5 py-4 font-semibold text-[#1F3D2B]">
                      {booking.currency} {Number(booking.amount_usd).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </td>
                    <td className="px-5 py-4">
                      {getStatusBadge(booking.payment_status)}
                    </td>
                    <td className="px-5 py-4 text-xs text-[#526053]">
                      <div className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-[#7B8A7C]" />
                        <span>{new Date(booking.created_at).toLocaleDateString()}</span>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-right">
                      {booking.payment_status === "pending" && (
                        <button
                          id={`confirm-booking-${booking.id}`}
                          onClick={() => handleConfirmPayment(booking.id)}
                          disabled={confirmingId === booking.id}
                          className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-medium transition-colors disabled:opacity-50 cursor-pointer shadow-sm"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>{confirmingId === booking.id ? "Confirming..." : "Confirm Wire"}</span>
                        </button>
                      )}
                      {booking.payment_status === "paid" && (
                        <span className="text-xs text-emerald-700 font-medium inline-flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Confirmed
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
