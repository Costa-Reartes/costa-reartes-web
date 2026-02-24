"use client";

import { usePathname } from "next/navigation";
import { AppHeader } from "../header";

export function AppWrapper({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  // Rutas donde NO queremos mostrar el header
  const noHeaderRoutes = ["/login", "/register", "/forgot-password"];

  const shouldShowHeader = !noHeaderRoutes.some((r) =>
    pathname.startsWith(r)
  );

  return (
    <>
      {shouldShowHeader && <AppHeader />}
      <main>{children}</main>
    </>
  );
}
