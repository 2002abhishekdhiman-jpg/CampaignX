import type { Metadata } from "next";
import { ContactsPage } from "@/components/contacts/contacts-page";

export const metadata: Metadata = {
  title: "Contacts",
};

export default function ContactsRoute() {
  return <ContactsPage />;
}
