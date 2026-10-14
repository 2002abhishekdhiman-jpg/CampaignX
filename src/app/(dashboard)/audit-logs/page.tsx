import type { Metadata } from "next";
import { AuditLogsPage } from "@/components/audit-logs/audit-logs-page";

export const metadata: Metadata = {
  title: "Audit Logs",
};

export default function AuditLogsRoute() {
  return <AuditLogsPage />;
}
