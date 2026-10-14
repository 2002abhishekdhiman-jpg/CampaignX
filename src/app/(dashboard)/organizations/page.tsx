import type { Metadata } from "next";
import { OrganizationsPage } from "@/components/organizations/organizations-page";

export const metadata: Metadata = {
  title: "Organizations",
};

export default function OrganizationsRoute() {
  return <OrganizationsPage />;
}
