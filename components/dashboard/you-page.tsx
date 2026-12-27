"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CaretRight, ChatTeardropText, GearSix, Lifebuoy, SignOut } from "@phosphor-icons/react";
import type { Icon as PhosphorIcon } from "@phosphor-icons/react";

import { FeedbackReportDialog } from "@/components/support/feedback-report-dialog";
import { Card } from "@/components/ui/card";
import { Icon } from "@/components/ui/icon";
import { Skeleton } from "@/components/ui/skeleton";
import { Text } from "@/components/ui/text";
import { getCachedDashboardShellDataClient, getDashboardShellDataClient, type ClientDashboardShellData } from "@/lib/client-api";

const rowClass =
  "flex min-h-14 w-full items-center gap-3 px-4 py-3 text-left not-first:border-t not-first:border-border outline-none focus-visible:ring-3 focus-visible:ring-border focus-visible:ring-inset";

function Row({ icon, label, description, href, onClick }: { icon: PhosphorIcon; label: string; description: string; href?: string; onClick?: () => void }) {
  const content = (
    <>
      <Icon icon={icon} size="xl" className="shrink-0 text-primary" />
      <span className="grid min-w-0 flex-1">
        <Text weight="bold" className="truncate">{label}</Text>
        <Text className="truncate text-xs text-muted-foreground">{description}</Text>
      </span>
      <Icon icon={CaretRight} className="shrink-0 text-muted-foreground" />
    </>
  );
  return href ? (
    <Link href={href} className={rowClass}>{content}</Link>
  ) : (
    <button type="button" onClick={onClick} className={rowClass}>{content}</button>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div className="grid justify-items-center gap-0.5 px-2 py-4 not-first:border-l not-first:border-border">
      <Text weight="bold" className="text-xl">{value}</Text>
      <Text className="text-xs text-muted-foreground">{label}</Text>
    </div>
  );
}

/** Shows the picture when it loads, and the initials when it is missing or broken. */
function Avatar({ src, initials, name }: { src: string | null; initials: string; name: string }) {
  const [failed, setFailed] = useState(false);
  if (src && !failed) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- avatars come from arbitrary hosts and may 404
      <img src={src} alt={name} className="size-24 rounded-full bg-secondary object-cover" onError={() => setFailed(true)} />
    );
  }
  return (
    <span className="grid size-24 place-items-center rounded-full bg-primary text-3xl font-bold text-primary-foreground" aria-hidden="true">
      {initials}
    </span>
  );
}

function logout() {
  window.localStorage.removeItem("accessToken");
  window.localStorage.removeItem("refreshToken");
  window.sessionStorage.removeItem("accessToken");
  window.sessionStorage.removeItem("refreshToken");
  window.location.replace("/?auth=login");
}

export function YouPage() {
  const [user, setUser] = useState<ClientDashboardShellData | null>(() => getCachedDashboardShellDataClient());
  const [feedbackOpen, setFeedbackOpen] = useState(false);

  useEffect(() => {
    let active = true;
    void getDashboardShellDataClient()
      .then((data) => {
        if (active) setUser(data);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const name = user && user.name !== user.email ? user.name : "You";

  return (
    <div className="mx-auto grid w-full max-w-2xl gap-5">
      <h1 className="sr-only">You</h1>

      <section className="grid justify-items-center gap-3 pt-2 text-center">
        {user ? <Avatar src={user.avatar} initials={user.initials} name={name} /> : <Skeleton className="size-24 rounded-full" />}
        <div className="grid min-w-0 max-w-full gap-1">
          {user ? (
            <>
              <Text weight="bold" className="truncate text-2xl">{name}</Text>
              {user.email ? <Text className="truncate text-sm text-muted-foreground">{user.email}</Text> : null}
            </>
          ) : (
            <>
              <Skeleton className="mx-auto h-7 w-40" />
              <Skeleton className="mx-auto h-4 w-52" />
            </>
          )}
        </div>
      </section>

      <Card className="grid grid-cols-3 gap-0 py-0" aria-label="Your progress">
        {user ? (
          <>
            <Stat value={String(user.streak)} label="Day streak" />
            <Stat value={String(user.level)} label="Level" />
            <Stat value={user.exp.toLocaleString()} label="XP" />
          </>
        ) : (
          [0, 1, 2].map((key) => (
            <div key={key} className="grid justify-items-center gap-1 px-2 py-4 not-first:border-l not-first:border-border">
              <Skeleton className="h-6 w-10" />
              <Skeleton className="h-3 w-14" />
            </div>
          ))
        )}
      </Card>

      <Card className="gap-0 overflow-hidden py-0">
        <Row href="/settings" icon={GearSix} label="Settings" description="Profile, learning goal and account security" />
        <Row href="/support" icon={Lifebuoy} label="Support" description="Help and answers" />
        <Row icon={ChatTeardropText} label="Feedback & reports" description="Tell us what to fix or improve" onClick={() => setFeedbackOpen(true)} />
      </Card>

      <Card className="gap-0 overflow-hidden py-0">
        <button type="button" onClick={logout} className={`${rowClass} text-destructive`}>
          <Icon icon={SignOut} size="xl" className="shrink-0" />
          <Text weight="bold" className="text-destructive">Log out</Text>
        </button>
      </Card>

      <FeedbackReportDialog open={feedbackOpen} onOpenChange={setFeedbackOpen} />
    </div>
  );
}
