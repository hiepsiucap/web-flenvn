import type { Metadata } from "next";

import { DesktopRedirect } from "@/components/dashboard/desktop-redirect";
import { YouPage } from "@/components/dashboard/you-page";

export const metadata: Metadata = {
  title: "You",
  description: "Your FLENVN profile, settings and support.",
};

export default function Page() {
  return (
    <DesktopRedirect to="/settings">
      <YouPage />
    </DesktopRedirect>
  );
}
