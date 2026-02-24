"use client";

import { useAuth } from "@/lib/auth";
import { AuthHeader } from "./auth-header";
import { PublicHeader } from "./public-header";

export function AppHeader() {
  const { user } = useAuth();
  return user ? <AuthHeader /> : <PublicHeader />;
}
