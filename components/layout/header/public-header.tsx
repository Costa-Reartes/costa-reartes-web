"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Trophy, LogIn, Menu } from "lucide-react";
import { useState } from "react";

export function PublicHeader() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="bg-white shadow-sm border-b">
      <div className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link href="/" className="flex items-center space-x-2">
            <Trophy className="h-7 w-7 text-green-600" />
            <span className="text-xl sm:text-2xl font-bold text-gray-900">
              Prode360
            </span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex space-x-8">
            <Link
              href="/tournament/search"
              className="text-gray-700 hover:text-green-600 font-medium"
            >
              Torneos
            </Link>
            <Link
              href="/rankings"
              className="text-gray-700 hover:text-green-600 font-medium"
            >
              Rankings
            </Link>
            <Link
              href="/premios"
              className="text-gray-700 hover:text-green-600 font-medium"
            >
              Premios
            </Link>
          </nav>

          {/* Auth Buttons + Mobile Menu */}
          <div className="flex items-center space-x-2">
            <div className="hidden sm:flex space-x-2">
              <Button variant="outline" asChild>
                <Link href="/login">Iniciar Sesión</Link>
              </Button>
              <Button asChild>
                <Link href="/register">Registrarse</Link>
              </Button>
            </div>
            <button
              className="md:hidden p-2"
              onClick={() => setMenuOpen(!menuOpen)}
            >
              <Menu className="h-6 w-6 text-gray-700" />
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {menuOpen && (
          <div className="md:hidden flex flex-col space-y-2 pb-4">
            <Link
              href="/tournament/search"
              className="text-gray-700 hover:text-green-600 font-medium"
              onClick={() => setMenuOpen(false)}
            >
              Torneos
            </Link>
            <Link
              href="/rankings"
              className="text-gray-700 hover:text-green-600 font-medium"
              onClick={() => setMenuOpen(false)}
            >
              Rankings
            </Link>
            <Link
              href="/premios"
              className="text-gray-700 hover:text-green-600 font-medium"
              onClick={() => setMenuOpen(false)}
            >
              Premios
            </Link>
            <div className="flex flex-col gap-2 mt-3">
              <Button variant="outline" asChild>
                <Link href="/login">Iniciar Sesión</Link>
              </Button>
              <Button asChild>
                <Link href="/register">Registrarse</Link>
              </Button>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
