
"use client";

import { Suspense } from "react";
import { usePathname } from "next/navigation";
import Navbar from "@/components/layout/Navbar";

function SiteShellContent({ children }) {
  const pathname = usePathname();

  const isAdmin = pathname.startsWith("/admin");

  return (
    <>
      {!isAdmin && <Navbar />}
      {children}
    </>
  );
}

export default function SiteShell({ children }) {
  return (
    <Suspense fallback={<>{children}</>}>
      <SiteShellContent>{children}</SiteShellContent>
    </Suspense>
  );
}
