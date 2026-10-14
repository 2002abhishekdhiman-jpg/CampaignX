import { z } from "zod";

export const LEAD_SOURCES = [
  "Website",
  "Google Ads",
  "LinkedIn",
  "Referral",
  "Webinar",
  "Email Campaign",
  "Social Media",
  "Cold Outreach",
] as const;

export const leadSchema = z.object({
  name: z.string().min(2, "Full name is required."),
  email: z.string().email("Enter a valid email address."),
  phone: z.string().min(7, "Enter a valid phone number."),
  organization: z.string().min(2, "Organization is required."),
  source: z.enum(LEAD_SOURCES),
  campaign: z.string().min(2, "Pick a campaign."),
  value: z
    .number()
    .positive("Expected value must be greater than 0.")
    .max(50_000_000, "That value looks too large."),
});

export type LeadFormValues = z.infer<typeof leadSchema>;
