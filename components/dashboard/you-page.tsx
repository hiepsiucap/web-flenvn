"use client";

import { useEffect, useState } from "react";
import { ChatTeardropText, GearSix, Lifebuoy } from "@phosphor-icons/react";

import { DestinationPage } from "@/components/dashboard/destination-list";
import { FeedbackReportDialog } from "@/components/support/feedback-report-dialog";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { getDashboardShellDataClient } from "@/lib/client-api";

export function YouPage() {
  const [name, setName] = useState("");
  const [feedbackOpen, setFeedbackOpen] = useState(false);

  useEffect(() => {
    let active = true;
    void getDashboardShellDataClient()
      .then((user) => {
        if (active) setName(user.name === user.email ? "" : user.name);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  return (
    <DestinationPage
      title={name || "You"}
      description="Your profile, settings and support."
      destinations={[
        { href: "/settings", label: "Settings", description: "Profile, learning goal and account security", icon: GearSix },
        { href: "/support", label: "Support", description: "Help and answers", icon: Lifebuoy },
      ]}
    >
      <div>
        <Button type="button" variant="outline" className="min-h-11" onClick={() => setFeedbackOpen(true)}>
          <Icon icon={ChatTeardropText} />
          Feedback &amp; reports
        </Button>
      </div>
      <FeedbackReportDialog open={feedbackOpen} onOpenChange={setFeedbackOpen} />
    </DestinationPage>
  );
}
