import { CardContent } from "@/components/ui/card"

interface NextCloseTimeCardProps {
  nextCloseTime?: string
  nextCloseRoundName?: string
}

export function NextCloseTimeCard({ nextCloseTime, nextCloseRoundName }: NextCloseTimeCardProps) {
  if (!nextCloseTime || !nextCloseRoundName) {
    return (
      <CardContent>
        <div className="text-2xl font-bold text-gray-400">--</div>
        <p className="text-xs text-muted-foreground">Sin fechas programadas</p>
      </CardContent>
    )
  }

  // Parse the date string and format it nicely
  const closeDate = new Date(nextCloseTime)
  const now = new Date()
  const timeDiff = closeDate.getTime() - now.getTime()

  // Calculate time remaining
  const daysRemaining = Math.floor(timeDiff / (1000 * 60 * 60 * 24))
  const hoursRemaining = Math.floor((timeDiff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
  const minutesRemaining = Math.floor((timeDiff % (1000 * 60 * 60)) / (1000 * 60))

  let timeDisplay = ""
  let timeColor = "text-gray-900"

  if (timeDiff <= 0) {
    timeDisplay = "Cerrado"
    timeColor = "text-red-600"
  } else if (daysRemaining > 0) {
    timeDisplay = `${daysRemaining}d ${hoursRemaining}h`
    timeColor = "text-gray-900"
  } else if (hoursRemaining > 0) {
    timeDisplay = `${hoursRemaining}h ${minutesRemaining}m`
    timeColor = hoursRemaining <= 2 ? "text-orange-600" : "text-gray-900"
  } else {
    timeDisplay = `${minutesRemaining}m`
    timeColor = "text-red-600"
  }

  return (
    <CardContent>
      <div className={`text-2xl font-bold ${timeColor}`}>{timeDisplay}</div>
      <p className="text-xs text-muted-foreground">{nextCloseRoundName}</p>
    </CardContent>
  )
}
