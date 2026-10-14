import { z } from "zod";
import { CHANNELS } from "@/constants/channels";

export const campaignSchema = z
  .object({
    name: z
      .string()
      .min(3, "Campaign name must be at least 3 characters.")
      .max(80, "Keep the name under 80 characters."),
    description: z
      .string()
      .min(10, "Add a short description (at least 10 characters).")
      .max(400, "Keep the description under 400 characters."),
    budget: z
      .number({ error: "Budget must be a number." })
      .positive("Budget must be greater than 0.")
      .max(10_000_000, "Budget looks too large."),
    startDate: z.string().min(1, "Start date is required."),
    endDate: z.string().min(1, "End date is required."),
    channels: z
      .array(z.enum(CHANNELS))
      .min(1, "Select at least one channel."),
  })
  .refine((data) => data.endDate > data.startDate, {
    message: "End date must be after the start date.",
    path: ["endDate"],
  });

export type CampaignFormValues = z.infer<typeof campaignSchema>;
