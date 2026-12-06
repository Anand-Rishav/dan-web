"use client";

import LeadModalProvider from "@/components/LeadModalProvider";
import Navbar from "@/components/Navbar";
import SiteFooter from "@/components/SiteFooter";
import SmoothScroll from "@/components/SmoothScroll";
import CustomCursor from "@/components/CustomCursor";

export default function PageShell({ children }: { children: React.ReactNode }) {
  return (
    // Headless UI makes this entire app root inert while a portal is open.
    <div id="top">
      <LeadModalProvider>
        <SmoothScroll />
        <CustomCursor />
        <Navbar />
        {children}
        <SiteFooter />
      </LeadModalProvider>
    </div>
  );
}
