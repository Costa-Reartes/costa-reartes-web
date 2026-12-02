import { LoginForm } from "@/components/auth/login-form";
import { MountainSnow } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";

export const metadata = {
  title: "Ingreso — Panel Costa Reartes",
};

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-linear-to-br from-emerald-50 to-sky-50 flex flex-col">
      <header className="bg-white/80 backdrop-blur-md border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center h-16">
            <Link href="/" prefetch={false} className="flex items-center gap-2">
              <MountainSnow className="h-7 w-7 text-emerald-600" />
              <span className="text-xl font-bold text-gray-900">Costa Reartes</span>
            </Link>
          </div>
        </div>
      </header>

      <div className="flex-1 flex items-center justify-center px-4 py-12">
        <Suspense fallback={<div>Cargando…</div>}>
          <LoginForm />
        </Suspense>
      </div>
    </div>
  );
}
