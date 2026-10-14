import type { Metadata } from "next";
import { PermissionsPage } from "@/components/permissions/permissions-page";

export const metadata: Metadata = {
  title: "Permissions",
};

export default function PermissionsRoute() {
  return <PermissionsPage />;
}
