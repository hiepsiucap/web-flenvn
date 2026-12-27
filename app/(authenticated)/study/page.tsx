import type { Metadata } from "next";

import { DesktopRedirect } from "@/components/dashboard/desktop-redirect";
import { StudyHub } from "@/components/study/study-hub";

export const metadata: Metadata = {
  title: "Study",
  description: "Practice your FLENVN vocabulary.",
};

export default function StudyPage() {
  return (
    <DesktopRedirect to="/review">
      <StudyHub />
    </DesktopRedirect>
  );
}
