import type { Metadata } from "next";
import { SocialMediaPage } from "@/components/social-media/social-media-page";

export const metadata: Metadata = {
  title: "Social Media",
};

export default function SocialMediaRoute() {
  return <SocialMediaPage />;
}
