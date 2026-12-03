export type VoucherSettings = {
  checkInTime: string;
  checkOutTime: string;
  /** Uno por línea. */
  services: string;
  /** Uno por línea. */
  rules: string;
  contactPhone: string;
  address: string;
  instagram: string;
  website: string;
};

export type TemplateVariable = { key: string; token: string; label: string };

export type CheckinReminderConfig = {
  type: "CHECKIN_REMINDER";
  enabled: boolean;
  daysBefore: number;
  sendHour: number;
  timezone: string;
  subject: string;
  body: string;
  settings: VoucherSettings;
  lastRunAt: string | null;
  updatedAt: string;
  variables: TemplateVariable[];
  emailConfigured: boolean;
  sender: string;
};

export type EmailCampaignStatus =
  | "SCHEDULED"
  | "PROCESSING"
  | "SENT"
  | "FAILED"
  | "CANCELLED";

export type EmailCampaign = {
  id: string;
  title: string;
  subject: string;
  body: string;
  attachmentName: string | null;
  attachmentSize: number | null;
  scheduledAt: string;
  sentAt: string | null;
  status: EmailCampaignStatus;
  recipientCount: number;
  failedCount: number;
  errorMessage: string | null;
  createdBy: string | null;
  createdAt: string;
  updatedAt: string;
};
