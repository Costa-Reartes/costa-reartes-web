"use client"

import type React from "react"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Ticket, CreditCard, Wallet } from "lucide-react"

interface Tournament {
  id: string
  name: string
  prediction_cost: number
  league_name: string
}

interface BuyTicketsModalProps {
  selectedTournament: Tournament
  children: React.ReactNode
}

export function BuyTicketsModal({ selectedTournament, children }: BuyTicketsModalProps) {
  const [quantity, setQuantity] = useState(1)
  const [paymentMethod, setPaymentMethod] = useState<string>("")
  const [isLoading, setIsLoading] = useState(false)

  const totalCost = selectedTournament.prediction_cost * quantity

  const handlePurchase = async () => {
    if (!paymentMethod) return

    setIsLoading(true)
    // Simular compra
    await new Promise((resolve) => setTimeout(resolve, 2000))
    setIsLoading(false)

    // Reset form
    setQuantity(1)
    setPaymentMethod("")
  }

  return (
    <Dialog>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <Ticket className="h-5 w-5 text-green-600" />
            <span>Comprar Tickets</span>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <Card className="bg-blue-50 border-blue-200">
            <CardContent className="pt-4">
              <div className="text-center">
                <h3 className="font-semibold text-lg">{selectedTournament.name}</h3>
                <p className="text-sm text-gray-600">{selectedTournament.league_name}</p>
              </div>
            </CardContent>
          </Card>

          {/* Quantity */}
          <div className="space-y-2">
            <Label htmlFor="quantity">Cantidad de Tickets</Label>
            <Input
              id="quantity"
              type="number"
              min="1"
              max="10"
              value={quantity}
              onChange={(e) => setQuantity(Number.parseInt(e.target.value) || 1)}
            />
          </div>

          {/* Tournament Info */}
          <Card className="bg-gray-50">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Detalles de la Compra</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Costo por ticket:</span>
                <span className="font-medium">${selectedTournament.prediction_cost}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Cantidad:</span>
                <span className="font-medium">{quantity} tickets</span>
              </div>
              <div className="flex justify-between text-sm font-semibold border-t pt-2">
                <span>Total:</span>
                <span className="text-green-600">${totalCost}</span>
              </div>
            </CardContent>
          </Card>

          {/* Payment Method */}
          <div className="space-y-2">
            <Label>Método de Pago</Label>
            <div className="grid grid-cols-2 gap-2">
              <Button
                variant={paymentMethod === "card" ? "default" : "outline"}
                onClick={() => setPaymentMethod("card")}
                className="flex items-center space-x-2"
              >
                <CreditCard className="h-4 w-4" />
                <span>Tarjeta</span>
              </Button>
              <Button
                variant={paymentMethod === "wallet" ? "default" : "outline"}
                onClick={() => setPaymentMethod("wallet")}
                className="flex items-center space-x-2"
              >
                <Wallet className="h-4 w-4" />
                <span>Billetera</span>
              </Button>
            </div>
          </div>

          {/* Purchase Button */}
          <Button onClick={handlePurchase} disabled={!paymentMethod || isLoading} className="w-full">
            {isLoading ? "Procesando..." : `Comprar ${quantity} Ticket${quantity > 1 ? "s" : ""}`}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
