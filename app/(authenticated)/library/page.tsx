import type { Metadata } from "next";

import { DesktopRedirect } from "@/components/dashboard/desktop-redirect";
import { LibraryMobile } from "@/components/library/library-mobile";

export const metadata: Metadata = {
  title: "Library",
  description: "Your FLENVN books and saved words.",
};

export default function LibraryPage() {
  return (
    <DesktopRedirect to="/books">
      <LibraryMobile />
    </DesktopRedirect>
  );
}
