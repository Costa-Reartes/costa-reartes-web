"use client";

import { FileText, Send } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Toaster } from "@/components/ui/sonner";
import { CheckinReminderTab } from "./checkin-reminder-tab";
import { CampaignsTab } from "./campaigns-tab";

export function CommunicationsView() {
  return (
    <div className="space-y-6">
      <Toaster richColors position="top-right" />
      <div>
        <h1 className="text-2xl font-bold text-foreground">Comunicaciones</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Emails automáticos a los huéspedes y envíos especiales.
        </p>
      </div>

      <Tabs defaultValue="reminder" className="space-y-4">
        <TabsList>
          <TabsTrigger value="reminder" className="gap-2">
            <FileText className="h-4 w-4" />
            Voucher Recordatorio
          </TabsTrigger>
          <TabsTrigger value="campaigns" className="gap-2">
            <Send className="h-4 w-4" />
            Envíos Especiales
          </TabsTrigger>
        </TabsList>

        <TabsContent value="reminder">
          <CheckinReminderTab />
        </TabsContent>
        <TabsContent value="campaigns">
          <CampaignsTab />
        </TabsContent>
      </Tabs>
    </div>
  );
}
