"use client";

import { motion } from "framer-motion";
import { CampaignXIcon } from "./campaignx-logo";

/**
 * Global loading splash — subtle fade + 0.96 → 1 scale over ~500ms.
 * Framer's `reducedMotion="user"` (set app-wide in AppProviders) disables
 * the animation for users who prefer reduced motion.
 */
export function CampaignXLoader({ label = "Loading CampaignX" }: { label?: string }) {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center gap-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
      >
        <CampaignXIcon className="size-14" label="CampaignX" />
      </motion.div>
      <p className="text-[11px] font-medium tracking-[0.22em] text-muted-foreground uppercase">
        {label}
      </p>
    </div>
  );
}
