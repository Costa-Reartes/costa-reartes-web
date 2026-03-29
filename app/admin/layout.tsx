"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  Calendar,
  Users,
  Home,
  LogOut,
  Menu,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ProtectedRoute } from "@/components/auth/protected-route";

const navItems = [
  { href: "/admin/reservations", label: "Reservas", icon: Calendar },
  { href: "/admin/cabins", label: "Cabañas", icon: Home },
  { href: "/admin/guests", label: "Usuarios", icon: Users },
  { href: "/admin", label: "Dashboard", icon: BarChart3 },
];

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  return (
    <div className="flex h-screen bg-background">
      {/* Sidebar */}
      <div
        className={`${
          sidebarOpen ? "w-64" : "w-20"
        } bg-primary text-primary-foreground transition-all duration-300 flex flex-col border-r border-primary/20`}
      >
        <div className="p-4 flex items-center justify-between h-20 border-b border-primary/20">
          {sidebarOpen && <h1 className="text-lg font-bold">Las Cumbres</h1>}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="text-primary-foreground hover:bg-primary/80"
          >
            {sidebarOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </Button>
        </div>

        <nav className="flex-1 space-y-2 p-4">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link key={item.href} href={item.href}>
                <Button
                  variant={isActive ? "secondary" : "ghost"}
                  className={`w-full justify-start ${
                    isActive
                      ? "bg-primary-foreground text-primary"
                      : "text-primary-foreground hover:bg-primary/80"
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  {sidebarOpen && <span className="ml-3">{item.label}</span>}
                </Button>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-primary/20">
          <Button
            variant="ghost"
            className="w-full justify-start text-primary-foreground hover:bg-primary/80"
          >
            <LogOut className="w-5 h-5" />
            {sidebarOpen && <span className="ml-3">Salir</span>}
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Bar */}
        <div className="bg-white border-b border-border h-20 flex items-center px-6">
          <div className="flex-1">
            <h1 className="text-xl font-semibold text-foreground">
              Panel de Administración
            </h1>
          </div>
          <div className="text-sm text-muted-foreground">Admin User</div>
        </div>

        {/* Page Content */}
        <div className="flex-1 overflow-auto">
          <div className="max-w-7xl mx-auto px-6 py-8">{children}</div>
        </div>
      </div>
    </div>
  );
}
