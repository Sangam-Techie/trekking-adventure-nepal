"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

interface AdminAuthContextType {
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, pass: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AdminAuthContext = createContext<AdminAuthContextType | undefined>(undefined);

export function AdminAuthProvider({
  children,
  initialToken = null,
}: {
  children: React.ReactNode;
  initialToken?: string | null;
}) {
  const [token, setToken] = useState<string | null>(initialToken);
  const [isLoading, setIsLoading] = useState<boolean>(!initialToken);
  const router = useRouter();

  useEffect(() => {
    let refreshTimer: NodeJS.Timeout | null = null;

    const checkSession = async () => {
      try {
        const res = await fetch("/api/auth/session");
        if (res.ok) {
          const data = await res.json();
          if (data?.authenticated && data?.access_token) {
            setToken(data.access_token);
            return;
          }
        }
        // If session cookie expired, attempt refresh using refresh_token cookie
        const refreshRes = await fetch("/api/auth/refresh", { method: "POST" });
        if (refreshRes.ok) {
          const refreshData = await refreshRes.json();
          if (refreshData?.access_token) {
            setToken(refreshData.access_token);
          }
        }
      } catch {
        // Not authenticated
      } finally {
        setIsLoading(false);
      }
    };

    if (!token) {
      checkSession();
    } else {
      setIsLoading(false);
      // Auto-refresh token every 10 minutes (token expires in 15 minutes)
      refreshTimer = setInterval(async () => {
        try {
          const refreshRes = await fetch("/api/auth/refresh", { method: "POST" });
          if (refreshRes.ok) {
            const refreshData = await refreshRes.json();
            if (refreshData?.access_token) {
              setToken(refreshData.access_token);
            }
          }
        } catch {
          // Keep current token until explicitly unauthorized
        }
      }, 10 * 60 * 1000);
    }

    return () => {
      if (refreshTimer) clearInterval(refreshTimer);
    };
  }, [token]);

  const login = async (email: string, pass: string) => {
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password: pass }),
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.detail || "Invalid login credentials");
    }

    const data = await res.json();
    setToken(data.access_token);
    router.push("/admin");
    router.refresh();
  };

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setToken(null);
    router.push("/admin/login");
    router.refresh();
  };

  return (
    <AdminAuthContext.Provider
      value={{
        token,
        isAuthenticated: !!token,
        isLoading,
        login,
        logout,
      }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth() {
  const context = useContext(AdminAuthContext);
  if (!context) {
    throw new Error("useAdminAuth must be used within an AdminAuthProvider");
  }
  return context;
}
