"use client";

import React, { useState } from "react";
import { useAdminAuth } from "@/lib/admin-auth-context";
import { AlertCircle, ArrowRight, Lock, Mail } from "lucide-react";

export default function AdminLoginPage() {
  const { login } = useAdminAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      await login(email, password);
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Invalid email or password");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center px-4">
      <div className="w-full max-w-md bg-[#FAF8F3] border border-[#D8CBB0] rounded-xl p-8 sm:p-10 shadow-sm">
        {/* Header */}
        <div className="text-center mb-8">
          <span className="text-xs uppercase tracking-widest text-[#1F3D2B] font-semibold">
            Trekking Operations
          </span>
          <h1 className="font-serif text-3xl font-normal text-[#1A1D1B] mt-2 mb-2">
            Staff Portal Login
          </h1>
          <p className="text-sm text-[#1A1D1B]/70 font-sans">
            Sign in to access inquiry management and AI draft coordination.
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-6 p-4 rounded-lg bg-red-50/80 border border-red-200 text-red-800 text-sm flex items-start space-x-3"
          >
            <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label
              htmlFor="email"
              className="block text-xs font-semibold uppercase tracking-wider text-[#1A1D1B]/80 mb-2"
            >
              Staff Email
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#1A1D1B]/40">
                <Mail className="w-4 h-4" />
              </div>
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@example.com"
                className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-[#D8CBB0] bg-white/70 text-[#1A1D1B] placeholder-[#1A1D1B]/30 focus:outline-none focus:ring-2 focus:ring-[#1F3D2B] focus:border-transparent text-sm transition-all"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="password"
              className="block text-xs font-semibold uppercase tracking-wider text-[#1A1D1B]/80 mb-2"
            >
              Password
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#1A1D1B]/40">
                <Lock className="w-4 h-4" />
              </div>
              <input
                id="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-[#D8CBB0] bg-white/70 text-[#1A1D1B] placeholder-[#1A1D1B]/30 focus:outline-none focus:ring-2 focus:ring-[#1F3D2B] focus:border-transparent text-sm transition-all"
              />
            </div>
          </div>

          <button
            type="submit"
            id="login-submit-btn"
            disabled={isSubmitting}
            className="w-full mt-2 py-3 px-4 rounded-lg bg-[#1F3D2B] text-[#FAF8F3] font-medium text-sm hover:bg-[#1A3324] transition-colors flex items-center justify-center space-x-2 focus:outline-none focus:ring-2 focus:ring-[#1F3D2B] focus:ring-offset-2 disabled:opacity-50 cursor-pointer shadow-sm"
          >
            {isSubmitting ? (
              <span>Signing in...</span>
            ) : (
              <>
                <span>Sign in to Dashboard</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        <div className="mt-8 pt-6 border-t border-[#D8CBB0]/60 text-center">
          <p className="text-xs text-[#1A1D1B]/60">
            Protected internal area. Human-in-the-loop review required for all correspondence.
          </p>
        </div>
      </div>
    </div>
  );
}
