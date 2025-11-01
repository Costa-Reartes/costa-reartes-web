"use client"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Bell } from "lucide-react"

interface AppHeaderProps {
  userName?: string
  userAvatar?: string
  userInitials?: string
  showNotifications?: boolean
}

export function AppHeader({
  userName = "Usuario",
  userAvatar,
  userInitials = "U",
  showNotifications = true,
}: AppHeaderProps) {
  return (
    <header className="bg-white shadow-sm border-b sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-3">
            <span className="text-2xl font-bold text-green-600">Prode</span>
          </div>
          <div className="flex items-center space-x-4">
            {showNotifications && (
              <Button variant="ghost" size="sm" className="p-2">
                <Bell className="h-5 w-5" />
              </Button>
            )}
            <div className="flex items-center space-x-3">
              <Avatar className="h-9 w-9">
                <AvatarImage src={userAvatar || "/placeholder.svg"} />
                <AvatarFallback>{userInitials}</AvatarFallback>
              </Avatar>
              <span className="text-sm font-medium text-gray-900 hidden sm:block">{userName}</span>
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}
