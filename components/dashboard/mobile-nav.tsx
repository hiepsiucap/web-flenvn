"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { isMobileTabCurrent, mobileTabs } from "@/components/dashboard/mobile-tabs";
import { Icon } from "@/components/ui/icon";
import { cn } from "@/lib/utils";

export function MobileNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed inset-x-0 bottom-0 z-(--z-layout-topbar) border-t border-border bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden"
    >
      <div className="grid grid-cols-4 px-1">
        {mobileTabs.map((tab) => {
          const current = isMobileTabCurrent(pathname, tab);
          return (
            <Link
              key={tab.href}
              href={tab.href}
              aria-current={current ? "page" : undefined}
              className={cn(
                "flex min-h-16 flex-col items-center justify-center gap-0.5 rounded-xl text-xs font-bold text-muted-foreground focus-visible:outline-2 focus-visible:outline-border",
                current && "text-primary"
              )}
            >
              <Icon icon={tab.icon} className="size-5.5" weight={current ? "fill" : "regular"} />
              <span>{tab.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
