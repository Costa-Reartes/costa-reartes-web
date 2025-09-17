import { useEffect, useState } from "react";
import { CardContent } from "./card";

  export function NextCloseTimeCard({
    nextCloseTime,
    nextCloseRoundName,
  }: {
    nextCloseTime?: string;
    nextCloseRoundName?: string;
  }) {
    const [timeLeft, setTimeLeft] = useState<string>("");

  useEffect(() => {
    if (!nextCloseTime) return;

    const targetDate = new Date(nextCloseTime);

    const updateTimeLeft = () => {
      const now = new Date();
      const diffMs = targetDate.getTime() - now.getTime();

      if (diffMs <= 0) {
        setTimeLeft("Cerrado");
        return;
      }

      const totalMinutes = Math.floor(diffMs / 1000 / 60);
      const hours = Math.floor(totalMinutes / 60);
      const minutes = totalMinutes % 60;

      setTimeLeft(`${hours}hs ${minutes}min`);
    };

    updateTimeLeft(); // cálculo inicial
    const interval = setInterval(updateTimeLeft, 60 * 1000); // cada 1 minuto

    return () => clearInterval(interval);
  }, [nextCloseTime]);
  
  return (
    <CardContent>
      <div className="text-2xl font-bold">
        {timeLeft || "-"}
      </div>
      <p className="text-xs text-muted-foreground">
        {nextCloseRoundName}
      </p>
    </CardContent>
  );
  }