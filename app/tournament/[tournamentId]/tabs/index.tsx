"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/lib/auth";
import { RoundsTab } from "./rounds-tab";
import { PredictionsTab } from "./predictions-tab";
import { TeamsTab } from "./teams-tab";

interface TournamentTabsProps {
  tournamentId: string;
}

export function TournamentTabs({ tournamentId }: TournamentTabsProps) {
  const { user } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();

  const tabs = [
    { id: "rounds", label: "Fechas", component: <RoundsTab tournamentId={tournamentId} /> },
    ...(user
      ? [{ id: "predictions", label: "Predicciones", component: <PredictionsTab tournamentId={tournamentId} /> }]
      : []),
    { id: "teams", label: "Equipos", component: <TeamsTab tournamentId={tournamentId} /> },
  ];

  const validTabIds = tabs.map((t) => t.id);

  const tabParam = searchParams.get("tab");
  const initialTab = validTabIds.includes(tabParam || "") ? tabParam! : "rounds";
  const [activeTab, setActiveTab] = useState(initialTab);

  useEffect(() => {
    const currentTab = searchParams.get("tab");
    if (currentTab && validTabIds.includes(currentTab) && currentTab !== activeTab) {
      setActiveTab(currentTab);
    }
  }, [searchParams, activeTab, validTabIds]);

  const handleTabChange = (value: string) => {
    setActiveTab(value);
    const params = new URLSearchParams();
    params.set("tab", value);
    router.replace(`?${params.toString()}`, { scroll: false });
  };

  return (
    <Tabs value={activeTab} onValueChange={handleTabChange} className="space-y-6">
      <TabsList className={`grid w-full grid-cols-${tabs.length}`}>
        {tabs.map((tab) => (
          <TabsTrigger key={tab.id} value={tab.id}>
            {tab.label}
          </TabsTrigger>
        ))}
      </TabsList>

      {tabs.map((tab) => (
        <TabsContent key={tab.id} value={tab.id}>
          {tab.component}
        </TabsContent>
      ))}
    </Tabs>
  );
}
