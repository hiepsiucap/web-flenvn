import Image from "next/image";

import banner from "@/img/home/banner.jpg";
import logo from "@/img/home/logo.png";
import xpIcon from "@/img/start.png";
import { Skeleton } from "@/components/ui/skeleton";
import type { ClientDashboardShellData } from "@/lib/client-api";
import { getGreetingName } from "@/lib/vocabulary-search";

/** Identity, XP and the search field on the brand banner. Full-bleed on phones, a rounded card from sm up. */
export function ExploreBanner({ user, children }: { user: ClientDashboardShellData | null; children: React.ReactNode }) {
  const name = user ? getGreetingName(user.name, user.email) : "";

  return (
    <header className="relative isolate -mx-4 -mt-[calc(env(safe-area-inset-top)+1.5rem)] grid gap-4 overflow-hidden bg-primary px-4 pt-[calc(env(safe-area-inset-top)+1.25rem)] pb-5 text-primary-foreground sm:mx-0 sm:mt-0 sm:rounded-3xl sm:px-6 sm:pt-6">
      <Image src={banner} alt="" fill priority sizes="(min-width: 672px) 672px, 100vw" className="-z-10 object-cover" />
      <div className="flex min-h-12 items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <Image src={logo} alt="" width={48} height={48} priority className="size-12 shrink-0" />
          {user ? (
            <h1 className="truncate text-xl font-bold">{name ? `Hi, ${name}` : "Welcome back"}</h1>
          ) : (
            <Skeleton className="h-6 w-32 bg-white/20" role="status" aria-label="Loading profile" />
          )}
        </div>
        {user ? (
          <p className="flex h-9 shrink-0 items-center gap-1.5 rounded-full bg-white/15 px-3 text-sm font-bold tabular-nums" aria-label={`${user.exp} XP`}>
            <Image src={xpIcon} alt="" className="size-5 object-contain" />
            <span>{user.exp.toLocaleString("en-US")}</span>
            <span className="text-xs font-medium text-primary-foreground/80">XP</span>
          </p>
        ) : null}
      </div>
      {children}
    </header>
  );
}
