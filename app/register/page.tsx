import { Suspense } from "react";
import { RegisterForm } from "@/components/auth/register-form";
import { Trophy } from "lucide-react";
import Link from "next/link";

export default function RegisterPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 flex flex-col">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link href="/" className="flex items-center space-x-2">
              <Trophy className="h-8 w-8 text-green-600" />
              <span className="text-2xl font-bold text-gray-900">Prode360</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Register Form */}
      <div className="flex-1 flex items-center justify-center px-4 py-12">
        <Suspense fallback={<div>Cargando formulario...</div>}>
          <RegisterForm />
        </Suspense>
      </div>
    </div>
  );
}
