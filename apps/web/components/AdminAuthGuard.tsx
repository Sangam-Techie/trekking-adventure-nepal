"use client";

import React, { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAdminAuth } from "@/lib/admin-auth-context";

interface AdminAuthGuardProps {
  children: React.ReactNode;
}

export function AdminAuthGuard({ children }: AdminAuthGuardProps) {
  const { token, isLoading } = useAdminAuth();
  const router = useRouter();
  const pathname = usePathname();

  const isLoginPage = pathname === "/admin/login";

  useEffect(() => {
    if (!isLoading && !token && !isLoginPage) {
      router.push("/admin/login");
    }
  }, [isLoading, token, isLoginPage, router]);

  if (isLoginPage) {
    return <>{children}</>;
  }

  if (isLoading || !token) {
    return (
      <div className="py-24 text-center space-y-3">
        <div className="inline-block w-8 h-8 border-2 border-[#1F3D2B] border-t-transparent rounded-full animate-spin"></div>
        <p className="text-xs text-[#1A1D1B]/60 font-medium">
          Verifying staff credentials...
        </p>
      </div>
    );
  }

  return <>{children}</>;
}
