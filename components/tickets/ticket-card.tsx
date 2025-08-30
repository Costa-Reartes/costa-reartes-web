"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Ticket, Calendar, Trophy } from "lucide-react"

interface TicketCardProps {
  ticket: {
    id: string
    tournament_name: string
    purchased_at: string
    expires_at: string
    is_used: boolean
  }
  onUse?: (ticketId: string) => void
  showUseButton?: boolean
}

export function TicketCard({ ticket, onUse, showUseButton = false }: TicketCardProps) {
  const isExpired = new Date(ticket.expires_at) < new Date()
  const isUsable = !ticket.is_used && !isExpired

  return (
    <Card className={`${ticket.is_used ? "opacity-60" : ""} ${isExpired ? "border-red-200" : ""}`}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Ticket className="h-5 w-5 text-green-600" />
            <CardTitle className="text-lg">Ticket #{ticket.id.slice(-8)}</CardTitle>
          </div>
          <Badge variant={ticket.is_used ? "secondary" : isExpired ? "destructive" : "default"}>
            {ticket.is_used ? "Usado" : isExpired ? "Expirado" : "Disponible"}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          <div className="flex items-center space-x-2">
            <Trophy className="h-4 w-4 text-gray-500" />
            <span className="text-sm font-medium">{ticket.tournament_name}</span>
          </div>

          <div className="flex items-center space-x-2">
            <Calendar className="h-4 w-4 text-gray-500" />
            <span className="text-sm text-gray-600">
              Comprado: {new Date(ticket.purchased_at).toLocaleDateString()}
            </span>
          </div>

          <div className="flex items-center space-x-2">
            <Calendar className="h-4 w-4 text-gray-500" />
            <span className="text-sm text-gray-600">Expira: {new Date(ticket.expires_at).toLocaleDateString()}</span>
          </div>

          {showUseButton && isUsable && onUse && (
            <Button onClick={() => onUse(ticket.id)} className="w-full mt-3" size="sm">
              Usar Ticket
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
