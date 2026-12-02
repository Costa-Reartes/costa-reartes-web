"use client";

import { useEffect, useState } from "react";

/**
 * Prefijo de las rutas del panel según cómo se está navegando:
 * - `"/admin"` en localhost/dominio con prefijo (`/admin/cabins`).
 * - `""` en el subdominio de admin, donde el middleware sirve el panel en la raíz.
 *
 * Arranca en `"/admin"` para que el HTML del server y la hidratación coincidan
 * (el HTML prerenderado siempre se generó bajo `/admin`); después del montaje se
 * ajusta según la URL real. Los links con prefijo también funcionan en el
 * subdominio, así que un click antes del ajuste no rompe nada.
 */
export function useAdminBasePath(): "/admin" | "" {
  const [base, setBase] = useState<"/admin" | "">("/admin");

  useEffect(() => {
    const path = window.location.pathname;
    if (path !== "/admin" && !path.startsWith("/admin/")) setBase("");
  }, []);

  return base;
}
