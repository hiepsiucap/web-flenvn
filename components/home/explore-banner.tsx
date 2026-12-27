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
    <header className="relative isolate -mx-4 -mt-[calc(env(safe-area-inset-top)+1.5rem)] grid gap-1 overflow-hidden bg-primary px-4 pt-[calc(env(safe-area-inset-top)+0.75rem)] pb-5 text-primary-foreground sm:mx-0 sm:mt-0 sm:rounded-3xl sm:px-6 sm:pt-6">
      <Image src={banner} alt="" fill priority sizes="(min-width: 672px) 672px, 100vw" className="-z-10 object-cover" />
      <h1 className="sr-only">{name ? `Hi, ${name}` : "Welcome back"}</h1>
      <div>
        <div className="flex items-end justify-between gap-3">
          {/* The penguin rests its flippers on the top edge of the search field. */}
          <Image src={logo} alt="" width={88} height={88} priority className="relative z-10 -mb-[18px] ml-5 size-[88px]" />
          {user ? (
            <p className="mb-6 flex h-9 shrink-0 items-center gap-1.5 rounded-full bg-white/15 px-3 text-sm font-bold tabular-nums" aria-label={`${user.exp} XP`}>
              <Image src={xpIcon} alt="" className="size-5 object-contain" />
              <span>{user.exp.toLocaleString("en-US")}</span>
              <span className="text-xs font-medium text-primary-foreground/80">XP</span>
            </p>
          ) : (
            <Skeleton className="mb-6 h-9 w-20 rounded-full bg-white/20" role="status" aria-label="Loading profile" />
          )}
        </div>
        {children}
      </div>
    </header>
  );
}
