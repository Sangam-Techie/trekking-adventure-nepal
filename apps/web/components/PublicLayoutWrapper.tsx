"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { FloatingWhatsApp } from "@/components/FloatingWhatsApp";

interface PublicLayoutWrapperProps {
  children: React.ReactNode;
}

export function PublicLayoutWrapper({ children }: PublicLayoutWrapperProps) {
  const pathname = usePathname();
  const isAdmin = pathname.startsWith("/admin");

  // In the admin portal, isolate the view completely from public navigation and footer
  if (isAdmin) {
    return <div className="flex-1 w-full flex flex-col">{children}</div>;
  }

  return (
    <>
      <Navbar />
      <div className="flex-1 w-full">{children}</div>
      <FloatingWhatsApp />
      <Footer />
    </>
  );
}
