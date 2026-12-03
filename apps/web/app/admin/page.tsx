"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useAdminAuth } from "@/lib/admin-auth-context";
import { fetchAdminDashboardStats, fetchAdminInquiries } from "@/lib/api";
import { DashboardStats, InquiryAdminSummary } from "@/lib/types";
import { ArrowRight, Clock, Compass, Inbox, Sparkles } from "lucide-react";

export default function AdminDashboardPage() {
  const { token, isLoading: authLoading } = useAdminAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentInquiries, setRecentInquiries] = useState<InquiryAdminSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!token) return;

    let isMounted = true;
    setLoading(true);

    Promise.all([
      fetchAdminDashboardStats(token).catch((err) => {
        console.error(err);
        return { open_inquiries: 0, avg_response_hours: 0, routes_published: 6 };
      }),
      fetchAdminInquiries(token).catch((err) => {
        console.error(err);
        return [];
      }),
    ])
      .then(([statsData, inquiriesData]) => {
        if (isMounted) {
          setStats(statsData);
          setRecentInquiries(inquiriesData.slice(0, 5));
          setError(null);
        }
      })
      .catch((err) => {
        if (isMounted) {
          setError(err.message || "Failed to load dashboard data");
        }
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [token]);

  if (authLoading || loading) {
    return (
      <div className="py-16 text-center">
        <div className="inline-block w-8 h-8 border-2 border-[#1F3D2B] border-t-transparent rounded-full animate-spin"></div>
        <p className="mt-4 text-sm text-[#1A1D1B]/60">Loading staff dashboard...</p>
      </div>
    );
  }

  return (
    <div className="space-y-10">
      {/* Editorial Header */}
      <div className="border-b border-[#D8CBB0]/60 pb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="text-xs uppercase tracking-widest text-[#1F3D2B] font-semibold">
            Operations & AI Desk
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl text-[#1A1D1B] mt-1">
            Staff Overview
          </h1>
        </div>
        <div className="flex items-center space-x-3">
          <Link
            href="/admin/inquiries"
            id="view-all-inquiries-btn"
            className="inline-flex items-center space-x-2 px-4 py-2 rounded-lg bg-[#1F3D2B] text-[#FAF8F3] text-sm font-medium hover:bg-[#1A3324] transition-colors"
          >
            <Inbox className="w-4 h-4" />
            <span>Manage Inquiries</span>
          </Link>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-lg bg-red-50 border border-red-200 text-red-800 text-sm">
          {error}
        </div>
      )}

      {/* Stats Cards Widget */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6" id="dashboard-stats-widget">
        <div className="p-6 rounded-xl bg-white/60 border border-[#D8CBB0] shadow-sm">
          <div className="flex items-center justify-between text-[#1F3D2B] mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#1A1D1B]/70">
              Open Inquiries
            </span>
            <Inbox className="w-5 h-5" />
          </div>
          <div className="font-serif text-3xl sm:text-4xl text-[#1A1D1B]" id="stat-open-inquiries">
            {stats?.open_inquiries ?? 0}
          </div>
          <p className="mt-2 text-xs text-[#1A1D1B]/60">
            Awaiting staff review or reply drafting
          </p>
        </div>

        <div className="p-6 rounded-xl bg-white/60 border border-[#D8CBB0] shadow-sm">
          <div className="flex items-center justify-between text-[#4A7C9E] mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#1A1D1B]/70">
              Avg Response Time
            </span>
            <Clock className="w-5 h-5" />
          </div>
          <div className="font-serif text-3xl sm:text-4xl text-[#1A1D1B]" id="stat-avg-response">
            {stats?.avg_response_hours ?? 0}
            <span className="text-base font-sans font-normal text-[#1A1D1B]/60 ml-1.5">
              hrs
            </span>
          </div>
          <p className="mt-2 text-xs text-[#1A1D1B]/60">
            From customer submission to draft approval
          </p>
        </div>

        <div className="p-6 rounded-xl bg-white/60 border border-[#D8CBB0] shadow-sm">
          <div className="flex items-center justify-between text-[#1F3D2B] mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#1A1D1B]/70">
              Published Routes
            </span>
            <Compass className="w-5 h-5" />
          </div>
          <div className="font-serif text-3xl sm:text-4xl text-[#1A1D1B]" id="stat-routes-published">
            {stats?.routes_published ?? 0}
          </div>
          <p className="mt-2 text-xs text-[#1A1D1B]/60">
            Annapurna itineraries active on public site
          </p>
        </div>
      </div>

      {/* Recent Inquiries List */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-2xl text-[#1A1D1B]">
            Recent Customer Inquiries
          </h2>
          <Link
            href="/admin/inquiries"
            className="text-xs font-semibold text-[#1F3D2B] hover:underline flex items-center space-x-1"
          >
            <span>View All</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {recentInquiries.length === 0 ? (
          <div className="p-8 text-center rounded-xl border border-dashed border-[#D8CBB0] bg-white/30 text-[#1A1D1B]/60 text-sm">
            No inquiries logged yet. Test by submitting an inquiry on the public site.
          </div>
        ) : (
          <div className="overflow-hidden rounded-xl border border-[#D8CBB0] bg-white/70 shadow-sm divide-y divide-[#D8CBB0]/60">
            {recentInquiries.map((inquiry) => (
              <div
                key={inquiry.id}
                className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-white/90 transition-colors"
              >
                <div className="space-y-1">
                  <div className="flex items-center space-x-3">
                    <span className="font-medium text-[#1A1D1B]">
                      {inquiry.name}
                    </span>
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full font-medium ${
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
                    <span className="text-xs text-[#1A1D1B]/50 uppercase tracking-wider">
                      {inquiry.channel}
                    </span>
                  </div>
                  <p className="text-sm text-[#1A1D1B]/70 line-clamp-1">
                    {inquiry.message}
                  </p>
                  <p className="text-xs text-[#1A1D1B]/50">
                    Received {new Date(inquiry.created_at).toLocaleDateString()}
                    {inquiry.preferred_dates && ` • Preferred: ${inquiry.preferred_dates}`}
                    {inquiry.group_size && ` • ${inquiry.group_size} travelers`}
                  </p>
                </div>

                <div className="flex items-center space-x-3 flex-shrink-0">
                  <Link
                    href={`/admin/inquiries/${inquiry.id}`}
                    className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-[#FAF8F3] hover:bg-[#1F3D2B] text-[#1A1D1B] hover:text-[#FAF8F3] border border-[#D8CBB0] text-xs font-medium transition-all"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Review & AI Draft</span>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
