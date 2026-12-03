import React from "react";
import { AdminAuthGuard } from "@/components/AdminAuthGuard";
import { AdminNav } from "@/components/AdminNav";
import { AdminAuthProvider } from "@/lib/admin-auth-context";

export const metadata = {
  title: "Staff Admin | Trekking Adventure Nepal",
  robots: { index: false, follow: false },
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AdminAuthProvider>
      <div className="min-h-screen bg-[#FAF8F3] text-[#1A1D1B] flex flex-col font-sans selection:bg-[#1F3D2B]/20">
        <AdminNav />
        <main className="flex-1 w-full max-w-7xl mx-auto px-6 py-8">
          <AdminAuthGuard>{children}</AdminAuthGuard>
        </main>
        <footer className="border-t border-[#D8CBB0]/50 py-4 px-6 text-center text-xs text-[#1A1D1B]/50 bg-[#FAF8F3]/80">
          Trekking Adventure Nepal • Staff Administration Portal
        </footer>
      </div>
    </AdminAuthProvider>
  );
}
