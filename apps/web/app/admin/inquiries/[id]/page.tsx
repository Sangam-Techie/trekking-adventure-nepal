"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useAdminAuth } from "@/lib/admin-auth-context";
import {
  approveAIDraft,
  createManualDraft,
  deleteAdminInquiry,
  editAIDraft,
  fetchAdminInquiryById,
  generateAIDraft,
  sendAIDraft,
  updateAdminInquiry,
  updateAdminInquiryStatus,
} from "@/lib/api";
import { AIDraft, InquiryDetail, InquiryStatus } from "@/lib/types";
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  Edit3,
  History,
  MapPin,
  MessageSquare,
  Phone,
  Save,
  Send,
  ShieldCheck,
  Sparkles,
  Trash2,
  User,
  Users,
  X,
} from "lucide-react";

export default function InquiryDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const inquiryId = params?.id;
  const { token, isLoading: authLoading } = useAdminAuth();

  const [inquiry, setInquiry] = useState<InquiryDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Active Draft Workspace State
  const [selectedDraftId, setSelectedDraftId] = useState<string | null>(null);
  const [draftText, setDraftText] = useState<string>("");
  const [tone, setTone] = useState<"friendly" | "formal">("friendly");

  // Manual Staff Reply State
  const [isManualComposerOpen, setIsManualComposerOpen] = useState(false);
  const [manualMessageText, setManualMessageText] = useState("");
  const [isSavingManual, setIsSavingManual] = useState(false);

  // Edit Customer Details Modal State
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isEditingInquiry, setIsEditingInquiry] = useState(false);
  const [editCustomerForm, setEditCustomerForm] = useState({
    name: "",
    email: "",
    phone: "",
    whatsapp_number: "",
    preferred_dates: "",
    group_size: 1,
    message: "",
  });

  // Delete Confirmation Modal State
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isDeletingInquiry, setIsDeletingInquiry] = useState(false);

  // Action status indicators
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSavingEdit, setIsSavingEdit] = useState(false);
  const [isApproving, setIsApproving] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  const loadInquiry = useCallback(async () => {
    if (!token || !inquiryId) {
      if (!authLoading) setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const data = await fetchAdminInquiryById(token, inquiryId);
      setInquiry(data);
      if (data.ai_drafts && data.ai_drafts.length > 0) {
        // Default to the latest draft
        const latest = data.ai_drafts[0];
        setSelectedDraftId(latest.id);
        setDraftText(latest.edited_text ?? latest.generated_text);
      }
      setError(null);
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Failed to load inquiry");
      }
    } finally {
      setLoading(false);
    }
  }, [token, inquiryId, authLoading]);

  useEffect(() => {
    if (token && inquiryId) {
      loadInquiry();
    } else if (!authLoading) {
      setLoading(false);
    }
  }, [token, inquiryId, authLoading, loadInquiry]);

  const openEditModal = () => {
    if (!inquiry) return;
    setEditCustomerForm({
      name: inquiry.name,
      email: inquiry.email,
      phone: inquiry.phone || "",
      whatsapp_number: inquiry.whatsapp_number || "",
      preferred_dates: inquiry.preferred_dates || "",
      group_size: inquiry.group_size || 1,
      message: inquiry.message,
    });
    setIsEditModalOpen(true);
  };

  const handleEditCustomerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !inquiryId) return;
    setIsEditingInquiry(true);
    setError(null);
    setActionSuccess(null);
    try {
      await updateAdminInquiry(token, inquiryId, {
        ...editCustomerForm,
        group_size: editCustomerForm.group_size ? Number(editCustomerForm.group_size) : undefined,
      });
      setIsEditModalOpen(false);
      setActionSuccess("Customer details successfully updated.");
      loadInquiry();
    } catch (err: unknown) {
      if (err instanceof Error) setError(err.message);
      else setError("Failed to update inquiry details");
    } finally {
      setIsEditingInquiry(false);
    }
  };

  const handleDeleteInquiry = async () => {
    if (!token || !inquiryId) return;
    setIsDeletingInquiry(true);
    setError(null);
    try {
      await deleteAdminInquiry(token, inquiryId);
      router.push("/admin/inquiries");
    } catch (err: unknown) {
      if (err instanceof Error) setError(err.message);
      else setError("Failed to delete inquiry");
      setIsDeletingInquiry(false);
    }
  };


  const activeDraft: AIDraft | undefined = inquiry?.ai_drafts.find(
    (d) => d.id === selectedDraftId
  );

  // Select another draft from the audit history
  const handleSelectDraft = (draft: AIDraft) => {
    setSelectedDraftId(draft.id);
    setDraftText(draft.edited_text ?? draft.generated_text);
    setActionSuccess(null);
  };

  // Generate a new AI Draft
  const handleGenerateDraft = async () => {
    if (!token || !inquiryId) return;
    setIsGenerating(true);
    setError(null);
    setActionSuccess(null);

    try {
      const res = await generateAIDraft(token, inquiryId, tone);
      await loadInquiry();
      setSelectedDraftId(res.draft_id);
      setDraftText(res.generated_text);
      setActionSuccess(`New AI draft generated successfully using ${res.model_used}.`);
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Failed to generate AI draft");
      }
    } finally {
      setIsGenerating(false);
    }
  };

  // Create a manual staff reply draft
  const handleCreateManualReply = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!token || !inquiryId || !manualMessageText.trim()) return;
    setIsSavingManual(true);
    setError(null);
    setActionSuccess(null);

    try {
      const res = await createManualDraft(token, inquiryId, manualMessageText.trim());
      await loadInquiry();
      setSelectedDraftId(res.id);
      setDraftText(res.generated_text);
      setManualMessageText("");
      setIsManualComposerOpen(false);
      setActionSuccess("Manual staff reply created. Review, edit, approve, or dispatch when ready.");
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Failed to create manual draft");
      }
    } finally {
      setIsSavingManual(false);
    }
  };

  // Save edits made to draft
  const handleSaveEdit = async () => {
    if (!token || !inquiryId || !selectedDraftId) return;
    setIsSavingEdit(true);
    setError(null);
    setActionSuccess(null);

    try {
      const updated = await editAIDraft(token, inquiryId, selectedDraftId, draftText);
      await loadInquiry();
      setActionSuccess("Draft modifications saved.");
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Failed to save draft edits");
      }
    } finally {
      setIsSavingEdit(false);
    }
  };

  // Human-In-The-Loop Approval Action
  const handleApproveDraft = async () => {
    if (!token || !inquiryId || !selectedDraftId) return;
    setIsApproving(true);
    setError(null);
    setActionSuccess(null);

    try {
      await approveAIDraft(token, inquiryId, selectedDraftId);
      await loadInquiry();
      setActionSuccess(
        "HITL Approval Confirmed: Draft has been verified and approved by staff."
      );
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Failed to approve draft");
      }
    } finally {
      setIsApproving(false);
    }
  };

  // Dispatch Approved Draft Action
  const handleSendDraft = async () => {
    if (!token || !inquiryId || !selectedDraftId) return;
    setIsSending(true);
    setError(null);
    setActionSuccess(null);

    try {
      await sendAIDraft(token, inquiryId, selectedDraftId);
      await loadInquiry();
      setActionSuccess(
        "Response sent successfully! Customer inquiry status updated to Responded."
      );
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Failed to send draft");
      }
    } finally {
      setIsSending(false);
    }
  };

  // Status Change
  const handleStatusChange = async (newStatus: InquiryStatus) => {
    if (!token || !inquiryId) return;
    try {
      await updateAdminInquiryStatus(token, inquiryId, newStatus);
      await loadInquiry();
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      }
    }
  };

  if (authLoading || loading) {
    return (
      <div className="py-20 text-center">
        <div className="inline-block w-8 h-8 border-2 border-[#1F3D2B] border-t-transparent rounded-full animate-spin"></div>
        <p className="mt-3 text-xs text-[#1A1D1B]/60">Loading inquiry details...</p>
      </div>
    );
  }

  if (!inquiry) {
    return (
      <div className="p-8 text-center bg-white rounded-xl border border-[#D8CBB0]">
        <p className="text-sm text-[#1A1D1B]/70">Inquiry not found.</p>
        <Link
          href="/admin/inquiries"
          className="mt-4 inline-block text-xs font-semibold text-[#1F3D2B] hover:underline"
        >
          Return to Inbox
        </Link>
      </div>
    );
  }

  const isApproved = activeDraft?.status === "approved" || activeDraft?.status === "sent";
  const isDirty =
    activeDraft &&
    draftText.trim() !== (activeDraft.edited_text ?? activeDraft.generated_text).trim();

  return (
    <div className="space-y-8">
      {/* Navigation Breadcrumb */}
      <div className="flex items-center justify-between">
        <Link
          href="/admin/inquiries"
          className="inline-flex items-center space-x-1.5 text-xs font-semibold text-[#1F3D2B] hover:text-[#1A1D1B] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Inquiries</span>
        </Link>

        {/* Action Controls */}
        <div className="flex items-center space-x-2.5">
          <button
            onClick={openEditModal}
            id="edit-inquiry-details-btn"
            className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg border border-[#D8CBB0] bg-white hover:bg-[#FAF8F3] text-xs font-medium text-[#1A1D1B] transition-colors cursor-pointer"
          >
            <Edit3 className="w-3.5 h-3.5 text-[#1F3D2B]" />
            <span>Edit Details</span>
          </button>

          <button
            onClick={() => setIsDeleteModalOpen(true)}
            id="delete-inquiry-btn"
            className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 text-xs font-medium text-red-700 transition-colors cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5 text-red-600" />
            <span>Delete</span>
          </button>

          <div className="h-4 w-px bg-[#D8CBB0]/60 mx-1" />

          {/* Status Dropdown */}
          <div className="flex items-center space-x-1.5">
            <span className="text-xs text-[#1A1D1B]/60">Status:</span>
            <select
              id="inquiry-status-select"
              value={inquiry.status}
              onChange={(e) => handleStatusChange(e.target.value as InquiryStatus)}
              className="text-xs font-medium rounded-lg border border-[#D8CBB0] bg-white px-3 py-1.5 text-[#1A1D1B] focus:outline-none focus:ring-1 focus:ring-[#1F3D2B]"
            >
              <option value="new">New</option>
              <option value="in_progress">In Progress</option>
              <option value="responded">Responded</option>
              <option value="closed">Closed</option>
            </select>
          </div>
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

      {/* Main Grid: Left = Inquiry Context, Right = AI HITL Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Customer Context (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="p-6 rounded-xl border border-[#D8CBB0] bg-white shadow-sm space-y-5">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#1F3D2B]">
                  Customer Submission
                </span>
                <h2 className="font-serif text-2xl text-[#1A1D1B] mt-1" id="customer-name-heading">
                  {inquiry.name}
                </h2>
                <p className="text-xs text-[#1A1D1B]/60 mt-0.5">
                  {inquiry.email} {inquiry.phone ? `• ${inquiry.phone}` : ""}
                </p>
                {inquiry.whatsapp_number && (
                  <p className="text-xs text-emerald-700 font-medium mt-1 flex items-center space-x-1">
                    <span>WhatsApp: {inquiry.whatsapp_number}</span>
                  </p>
                )}
                {(inquiry.whatsapp_number || inquiry.phone) && (
                  <div className="pt-2">
                    <a
                      href={`https://wa.me/${(inquiry.whatsapp_number || inquiry.phone || "").replace(/\D/g, "")}?text=${encodeURIComponent(
                        `Namaste ${inquiry.name}! This is Trekking Adventure Nepal reaching out regarding your Himalayan trek inquiry.`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-md bg-[#25D366]/10 text-[#128C7E] hover:bg-[#25D366]/20 font-semibold text-xs transition-colors border border-[#25D366]/25"
                      title="Open direct WhatsApp conversation with client"
                    >
                      <MessageSquare className="w-3.5 h-3.5 text-[#25D366]" />
                      <span>Chat on WhatsApp</span>
                    </a>
                  </div>
                )}
              </div>
              <button
                onClick={openEditModal}
                className="text-xs text-[#1F3D2B] hover:underline flex items-center space-x-1 p-1"
                title="Edit Customer"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Edit</span>
              </button>
            </div>

            {/* Trek Route Association */}
            {inquiry.trek_route ? (
              <div className="p-3.5 rounded-lg bg-[#FAF8F3] border border-[#D8CBB0]/60 space-y-1">
                <div className="flex items-center space-x-2 text-xs font-semibold text-[#1F3D2B]">
                  <MapPin className="w-3.5 h-3.5" />
                  <span>{inquiry.trek_route.title}</span>
                </div>
                <p className="text-xs text-[#1A1D1B]/70 line-clamp-2">
                  {inquiry.trek_route.summary}
                </p>
                <div className="text-[11px] text-[#1A1D1B]/50 flex items-center space-x-3 pt-1">
                  <span>
                    {inquiry.trek_route.duration_days_min}–
                    {inquiry.trek_route.duration_days_max} days
                  </span>
                  <span>Max alt: {inquiry.trek_route.max_altitude_m}m</span>
                </div>
              </div>
            ) : (
              <div className="p-3.5 rounded-lg bg-[#FAF8F3] border border-[#D8CBB0]/60 text-xs text-[#1A1D1B]/60 flex items-center space-x-2">
                <MapPin className="w-3.5 h-3.5 text-[#1F3D2B]" />
                <span>General Annapurna Region Inquiry</span>
              </div>
            )}

            {/* Inquiry Details Grid */}
            <div className="grid grid-cols-2 gap-3 pt-2 text-xs border-t border-[#D8CBB0]/60">
              <div className="flex items-center space-x-2 text-[#1A1D1B]/70">
                <Calendar className="w-3.5 h-3.5 text-[#1F3D2B]" />
                <span>{inquiry.preferred_dates || "Flexible Dates"}</span>
              </div>
              <div className="flex items-center space-x-2 text-[#1A1D1B]/70">
                <Users className="w-3.5 h-3.5 text-[#1F3D2B]" />
                <span>
                  {inquiry.group_size
                    ? `${inquiry.group_size} travelers`
                    : "Individual/Unspecified"}
                </span>
              </div>
            </div>

            {/* Customer Message */}
            <div className="space-y-2 pt-2 border-t border-[#D8CBB0]/60">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#1A1D1B]/60 flex items-center space-x-1.5">
                <MessageSquare className="w-3.5 h-3.5" />
                <span>Inquiry Message</span>
              </span>
              <div className="p-4 rounded-lg bg-[#FAF8F3] border border-[#D8CBB0]/50 text-sm text-[#1A1D1B] whitespace-pre-wrap leading-relaxed">
                {inquiry.message}
              </div>
            </div>

            <div className="text-[11px] text-[#1A1D1B]/40 pt-2 flex justify-between">
              <span>Channel: {inquiry.channel}</span>
              <span>Received: {new Date(inquiry.created_at).toLocaleString()}</span>
            </div>
          </div>

          {/* Audit Trail Timeline Widget */}
          <div className="p-6 rounded-xl border border-[#D8CBB0] bg-white shadow-sm space-y-4" id="audit-trail-widget">
            <div className="flex items-center space-x-2 text-[#1A1D1B]">
              <History className="w-4 h-4 text-[#1F3D2B]" />
              <h3 className="font-serif text-lg font-medium">
                Draft Audit Trail
              </h3>
            </div>

            {inquiry.ai_drafts.length === 0 ? (
              <p className="text-xs text-[#1A1D1B]/50 italic">
                No draft generated yet. Click &quot;Generate AI Draft&quot; to begin.
              </p>
            ) : (
              <div className="space-y-3">
                {inquiry.ai_drafts.map((d, idx) => (
                  <button
                    key={d.id}
                    onClick={() => handleSelectDraft(d)}
                    className={`w-full text-left p-3 rounded-lg border transition-all ${
                      d.id === selectedDraftId
                        ? "border-[#1F3D2B] bg-[#1F3D2B]/5"
                        : "border-[#D8CBB0]/60 hover:bg-[#FAF8F3]"
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-semibold text-[#1A1D1B]">
                        Draft v{inquiry.ai_drafts.length - idx}
                      </span>
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded-full uppercase font-medium tracking-wide ${
                          d.status === "approved"
                            ? "bg-emerald-100 text-emerald-800"
                            : d.status === "edited"
                            ? "bg-blue-100 text-blue-800"
                            : d.status === "sent"
                            ? "bg-purple-100 text-purple-800"
                            : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {d.status}
                      </span>
                    </div>

                    <p className="text-xs text-[#1A1D1B]/70 line-clamp-1">
                      {d.edited_text ?? d.generated_text}
                    </p>

                    <div className="mt-2 text-[10px] text-[#1A1D1B]/50 space-y-0.5 border-t border-[#D8CBB0]/40 pt-1">
                      <div>Generated: {new Date(d.created_at).toLocaleString()} via {d.model_used}</div>
                      {d.approved_at && (
                        <div className="text-emerald-700 font-medium">
                          Approved at: {new Date(d.approved_at).toLocaleString()}
                        </div>
                      )}
                      {d.sent_at && (
                        <div className="text-purple-700 font-medium">
                          Sent at: {new Date(d.sent_at).toLocaleString()}
                        </div>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: AI Drafting & Human Approval Workspace (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          <div className="p-6 rounded-xl border border-[#D8CBB0] bg-white shadow-sm space-y-6">
            {/* Action Bar: Tone & Generate Button */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#D8CBB0]/60">
              <div>
                <span className="text-xs uppercase tracking-widest text-[#1F3D2B] font-semibold">
                  Human-In-The-Loop AI
                </span>
                <h2 className="font-serif text-2xl text-[#1A1D1B] mt-0.5">
                  Reply Drafting Workspace
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <select
                  value={tone}
                  onChange={(e) => setTone(e.target.value as "friendly" | "formal")}
                  className="text-xs rounded-lg border border-[#D8CBB0] bg-white px-2.5 py-2 text-[#1A1D1B] focus:outline-none focus:ring-1 focus:ring-[#1F3D2B]"
                >
                  <option value="friendly">Tone: Friendly</option>
                  <option value="formal">Tone: Formal</option>
                </select>

                <button
                  id="generate-ai-draft-btn"
                  onClick={handleGenerateDraft}
                  disabled={isGenerating}
                  className="inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-lg bg-[#1F3D2B] hover:bg-[#1A3324] text-[#FAF8F3] text-xs font-medium transition-all shadow-sm disabled:opacity-50 cursor-pointer"
                >
                  <Sparkles className={`w-3.5 h-3.5 ${isGenerating ? "animate-spin" : ""}`} />
                  <span>{isGenerating ? "Generating..." : "Generate AI Draft"}</span>
                </button>

                <button
                  id="write-manual-reply-btn"
                  onClick={() => setIsManualComposerOpen(!isManualComposerOpen)}
                  className="inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-lg border border-[#D8CBB0] bg-white hover:bg-[#FAF8F3] text-[#1A1D1B] text-xs font-medium transition-all cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5 text-[#1F3D2B]" />
                  <span>{isManualComposerOpen ? "Close Manual Composer" : "Write Manual Reply"}</span>
                </button>
              </div>
            </div>

            {/* Manual Staff Composer Card */}
            {isManualComposerOpen && (
              <form
                onSubmit={handleCreateManualReply}
                className="p-4 rounded-xl border border-forest/30 bg-mint/20 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Edit3 className="w-4 h-4 text-forest" />
                    <span className="font-semibold text-xs text-pine">
                      Compose Custom Manual Reply (Staff Written)
                    </span>
                  </div>
                  <span className="text-[11px] text-slate-muted">
                    No AI required • Direct staff correspondence
                  </span>
                </div>

                <textarea
                  rows={6}
                  value={manualMessageText}
                  onChange={(e) => setManualMessageText(e.target.value)}
                  placeholder={`Namaste ${inquiry.name},\n\nThank you for reaching out to Trekking Adventure Nepal. Regarding your travel plans...`}
                  className="w-full p-3 rounded-lg border border-stone bg-white text-pine font-sans text-sm focus:outline-none focus:ring-1 focus:ring-forest leading-relaxed"
                />

                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setIsManualComposerOpen(false)}
                    className="px-3 py-1.5 rounded-lg border border-stone text-xs text-slate hover:bg-white"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSavingManual || !manualMessageText.trim()}
                    className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-forest hover:bg-pine text-white text-xs font-medium transition-colors disabled:opacity-40"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>{isSavingManual ? "Saving..." : "Save Staff Reply"}</span>
                  </button>
                </div>
              </form>
            )}

            {/* Editable Draft Area */}
            {activeDraft ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between text-xs text-[#1A1D1B]/70">
                  <div className="flex items-center space-x-2">
                    <span className="font-semibold">Model:</span>
                    <span className="px-1.5 py-0.5 bg-stone-100 rounded text-[11px] font-mono">
                      {activeDraft.model_used}
                    </span>
                    <span
                      id="active-draft-status-badge"
                      className={`ml-2 text-[11px] px-2 py-0.5 rounded-full font-medium ${
                        isApproved
                          ? "bg-emerald-100 text-emerald-800"
                          : activeDraft.status === "edited"
                          ? "bg-blue-100 text-blue-800"
                          : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      Status: {activeDraft.status}
                    </span>
                  </div>

                  <div className="text-[11px] text-[#1A1D1B]/50">
                    {draftText.length} characters • {draftText.trim().split(/\s+/).filter(Boolean).length} words
                  </div>
                </div>

                <div className="relative">
                  <textarea
                    id="draft-textarea"
                    rows={12}
                    value={draftText}
                    onChange={(e) => setDraftText(e.target.value)}
                    placeholder="Draft response content..."
                    className="w-full p-4 rounded-xl border border-[#D8CBB0] bg-[#FAF8F3]/60 text-[#1A1D1B] font-sans text-sm focus:outline-none focus:ring-2 focus:ring-[#1F3D2B] focus:border-transparent leading-relaxed transition-all resize-y"
                  />
                </div>

                {/* HITL Notice */}
                <div className="p-3.5 rounded-lg bg-[#FAF8F3] border border-[#D8CBB0]/60 flex items-start space-x-3 text-xs text-[#1A1D1B]/70">
                  <ShieldCheck className="w-4 h-4 text-[#1F3D2B] flex-shrink-0 mt-0.5" />
                  <span>
                    <strong>Human-In-The-Loop Security Gate:</strong> Review and refine the AI
                    suggestion carefully. An explicit staff approval is strictly required before any
                    draft can be sent to the traveler.
                  </span>
                </div>

                {/* Action Buttons: Save Edits & Approve */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <button
                    id="save-draft-btn"
                    onClick={handleSaveEdit}
                    disabled={isSavingEdit || !isDirty}
                    className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-lg border border-[#D8CBB0] bg-white hover:bg-[#FAF8F3] text-[#1A1D1B] text-xs font-medium transition-colors disabled:opacity-40 cursor-pointer"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>{isSavingEdit ? "Saving..." : "Save Edits"}</span>
                  </button>

                  <div className="flex flex-wrap items-center gap-3">
                    {activeDraft.status === "sent" ? (
                      <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
                        <div
                          id="sent-confirmed-badge"
                          className="inline-flex items-center space-x-2 px-4 py-2 rounded-lg bg-purple-50 border border-purple-300 text-purple-800 text-xs font-semibold"
                        >
                          <Send className="w-4 h-4 text-purple-600" />
                          <span>
                            Sent on {activeDraft.sent_at ? new Date(activeDraft.sent_at).toLocaleDateString() : "today"}
                          </span>
                        </div>
                        <span id="dispatch-details-badge" className="text-xs text-[#526053] font-medium bg-[#FAF8F3] px-3 py-1.5 rounded-md border border-[#EBE3D5]">
                          Delivered to {inquiry.email} {inquiry.phone ? `& WhatsApp (${inquiry.phone})` : "via Resend Email"}
                        </span>
                      </div>
                    ) : activeDraft.status === "approved" ? (
                      <>
                        <div
                          id="approval-confirmed-badge"
                          className="inline-flex items-center space-x-2 px-3.5 py-2 rounded-lg bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs font-semibold"
                        >
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                          <span>
                            Approved on {activeDraft.approved_at ? new Date(activeDraft.approved_at).toLocaleDateString() : "today"}
                          </span>
                        </div>
                        <button
                          id="send-draft-btn"
                          onClick={handleSendDraft}
                          disabled={isSending}
                          className="inline-flex items-center space-x-2 px-4 py-2 rounded-lg bg-[#1F3D2B] hover:bg-[#1A3324] text-white text-xs font-semibold tracking-wide transition-all shadow-sm disabled:opacity-50 cursor-pointer"
                        >
                          <Send className={`w-3.5 h-3.5 ${isSending ? "animate-pulse" : ""}`} />
                          <span>{isSending ? "Sending..." : "Send Approved Reply"}</span>
                        </button>
                      </>
                    ) : (
                      <button
                        id="approve-draft-btn"
                        onClick={handleApproveDraft}
                        disabled={isApproving}
                        className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold tracking-wide transition-all shadow-sm disabled:opacity-50 cursor-pointer"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>{isApproving ? "Approving..." : "Approve Draft (HITL Gate)"}</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div className="py-16 text-center rounded-xl border border-dashed border-[#D8CBB0] bg-[#FAF8F3]/50">
                <Sparkles className="w-8 h-8 text-[#1F3D2B]/40 mx-auto mb-3" />
                <h3 className="font-serif text-lg text-[#1A1D1B]">No Active Draft Selected</h3>
                <p className="text-xs text-[#1A1D1B]/60 max-w-sm mx-auto mt-1 mb-5 leading-relaxed">
                  Generate an AI-assisted draft using trail information and client questions, or compose a personalized manual reply directly as agency staff.
                </p>
                <div className="flex flex-wrap items-center justify-center gap-3">
                  <button
                    onClick={handleGenerateDraft}
                    disabled={isGenerating}
                    className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-lg bg-[#1F3D2B] text-[#FAF8F3] text-xs font-medium hover:bg-[#1A3324] transition-all cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Generate AI Draft</span>
                  </button>

                  <button
                    onClick={() => setIsManualComposerOpen(true)}
                    className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-lg border border-[#D8CBB0] bg-white text-[#1A1D1B] text-xs font-medium hover:bg-[#FAF8F3] transition-all cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5 text-[#1F3D2B]" />
                    <span>Write Manual Staff Reply</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Edit Customer Details Modal */}
      {isEditModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-[#D8CBB0] max-w-lg w-full p-6 shadow-xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[#D8CBB0]/60 pb-3">
              <h2 className="font-serif text-xl text-[#1A1D1B]">Edit Customer Inquiry Details</h2>
              <button
                onClick={() => setIsEditModalOpen(false)}
                className="text-[#1A1D1B]/50 hover:text-[#1A1D1B] p-1 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleEditCustomerSubmit} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-[#1A1D1B] mb-1">Customer Name *</label>
                  <input
                    type="text"
                    required
                    value={editCustomerForm.name}
                    onChange={(e) => setEditCustomerForm({ ...editCustomerForm, name: e.target.value })}
                    className="w-full rounded-lg border border-[#D8CBB0] px-3 py-2 text-xs focus:ring-1 focus:ring-[#1F3D2B] outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#1A1D1B] mb-1">Email Address *</label>
                  <input
                    type="email"
                    required
                    value={editCustomerForm.email}
                    onChange={(e) => setEditCustomerForm({ ...editCustomerForm, email: e.target.value })}
                    className="w-full rounded-lg border border-[#D8CBB0] px-3 py-2 text-xs focus:ring-1 focus:ring-[#1F3D2B] outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-[#1A1D1B] mb-1">Phone Number</label>
                  <input
                    type="tel"
                    value={editCustomerForm.phone}
                    onChange={(e) => setEditCustomerForm({ ...editCustomerForm, phone: e.target.value })}
                    className="w-full rounded-lg border border-[#D8CBB0] px-3 py-2 text-xs focus:ring-1 focus:ring-[#1F3D2B] outline-none"
                    placeholder="+977-..."
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#1A1D1B] mb-1">WhatsApp Number</label>
                  <input
                    type="tel"
                    value={editCustomerForm.whatsapp_number}
                    onChange={(e) => setEditCustomerForm({ ...editCustomerForm, whatsapp_number: e.target.value })}
                    className="w-full rounded-lg border border-[#D8CBB0] px-3 py-2 text-xs focus:ring-1 focus:ring-[#1F3D2B] outline-none"
                    placeholder="+977-... (for messaging)"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-[#1A1D1B] mb-1">Group Size</label>
                  <input
                    type="number"
                    min="1"
                    value={editCustomerForm.group_size}
                    onChange={(e) => setEditCustomerForm({ ...editCustomerForm, group_size: Number(e.target.value) })}
                    className="w-full rounded-lg border border-[#D8CBB0] px-3 py-2 text-xs focus:ring-1 focus:ring-[#1F3D2B] outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#1A1D1B] mb-1">Preferred Dates</label>
                  <input
                    type="text"
                    value={editCustomerForm.preferred_dates}
                    onChange={(e) => setEditCustomerForm({ ...editCustomerForm, preferred_dates: e.target.value })}
                    className="w-full rounded-lg border border-[#D8CBB0] px-3 py-2 text-xs focus:ring-1 focus:ring-[#1F3D2B] outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-[#1A1D1B] mb-1">Customer Message</label>
                <textarea
                  rows={4}
                  value={editCustomerForm.message}
                  onChange={(e) => setEditCustomerForm({ ...editCustomerForm, message: e.target.value })}
                  className="w-full rounded-lg border border-[#D8CBB0] px-3 py-2 text-xs focus:ring-1 focus:ring-[#1F3D2B] outline-none"
                />
              </div>

              <div className="flex items-center justify-end space-x-3 pt-3 border-t border-[#D8CBB0]/60">
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-[#D8CBB0] text-[#1A1D1B] hover:bg-[#FAF8F3] font-medium cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isEditingInquiry}
                  className="px-4 py-2 rounded-lg bg-[#1F3D2B] text-white hover:bg-[#1A3324] font-medium disabled:opacity-50 cursor-pointer shadow-sm"
                >
                  {isEditingInquiry ? "Saving..." : "Update Details"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {isDeleteModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-[#D8CBB0] max-w-sm w-full p-6 shadow-xl space-y-4">
            <div className="flex items-center space-x-2 text-red-700">
              <AlertCircle className="w-5 h-5" />
              <h3 className="font-serif text-lg">Delete Inquiry</h3>
            </div>
            <p className="text-xs text-[#1A1D1B]/70">
              Are you sure you want to permanently delete this inquiry? This action cannot be undone and will delete all associated AI drafts.
            </p>
            <div className="flex items-center justify-end space-x-3 pt-2">
              <button
                type="button"
                onClick={() => setIsDeleteModalOpen(false)}
                className="px-3 py-1.5 rounded-lg border border-[#D8CBB0] text-xs font-medium text-[#1A1D1B] hover:bg-[#FAF8F3] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteInquiry}
                disabled={isDeletingInquiry}
                className="px-3.5 py-1.5 rounded-lg bg-red-600 text-xs font-medium text-white hover:bg-red-700 disabled:opacity-50 cursor-pointer shadow-sm"
              >
                {isDeletingInquiry ? "Deleting..." : "Delete Permanently"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
