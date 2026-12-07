"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  BookOpen,
  Cards,
  DotsThree,
  House,
  Stack,
  Waveform,
  GearSix,
  Lifebuoy,
  ChatCircleText,
  CaretRight,
} from "@phosphor-icons/react";
import { dashboardNavItems } from "@/components/dashboard/dashboard-nav-items";
import {
  Modal,
  ModalBody,
  ModalContent,
  ModalDescription,
  ModalHeader,
  ModalTitle,
  ModalTrigger,
} from "@/components/ui/modal";
import { Icon } from "@/components/ui/icon";
import { cn } from "@/lib/utils";

const primary = [
  { href: "/dashboard", label: "Home", icon: House },
  { href: "/books", label: "Books", icon: Stack },
  { href: "/flip-flashcards", label: "Cards", icon: Cards },
  { href: "/review", label: "Review", icon: BookOpen },
];
const secondaryIcons = {
  vocabulary: ChatCircleText,
  shadowing: Waveform,
  support: Lifebuoy,
  settings: GearSix,
};
function isCurrent(pathname: string, href: string) {
  return (
    pathname === href ||
    (href !== "/dashboard" && pathname.startsWith(`${href}/`))
  );
}

export function MobileNav({
  onFeedbackClick = () => {},
}: { onFeedbackClick?: () => void } = {}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const secondary = dashboardNavItems.filter(
    (item) => item.icon in secondaryIcons,
  );
  const currentSecondary = secondary.find((item) =>
    isCurrent(pathname, item.href),
  );
  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed inset-x-0 bottom-0 z-(--z-layout-topbar) border-t border-border bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden"
    >
      <div className="mx-auto grid max-w-xl grid-cols-5 gap-1 px-2 py-1">
        {primary.map(({ href, label, icon }) => {
          const current = isCurrent(pathname, href);
          return (
            <Link
              key={href}
              href={href}
              aria-current={current ? "page" : undefined}
              className={cn(
                "flex min-h-14 min-w-0 flex-col items-center justify-center gap-1 rounded-2xl text-[11px] font-semibold text-muted-foreground outline-none active:bg-muted focus-visible:ring-2 focus-visible:ring-border",
                current && "bg-muted/60 text-primary",
              )}
            >
              <Icon
                icon={icon}
                className="size-6"
                weight={current ? "fill" : "regular"}
              />
              <span>{label}</span>
            </Link>
          );
        })}
        <Modal open={open} onOpenChange={setOpen}>
          <ModalTrigger
            aria-label={
              currentSecondary
                ? `More destinations, current page ${currentSecondary.label}`
                : "More destinations"
            }
            className={cn(
              "flex min-h-14 flex-col items-center justify-center gap-1 rounded-2xl text-[11px] font-semibold text-muted-foreground outline-none active:bg-muted focus-visible:ring-2 focus-visible:ring-border",
              currentSecondary && "bg-muted/60 text-primary",
            )}
          >
            <Icon icon={DotsThree} className="size-6" weight="bold" />
            <span>More</span>
          </ModalTrigger>
          <ModalContent className="gap-4 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
            <ModalHeader>
              <ModalTitle>Explore FLENVN</ModalTitle>
              <ModalDescription>
                Keep learning, or find what you need.
              </ModalDescription>
            </ModalHeader>
            <ModalBody>
              {secondary.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  aria-current={
                    isCurrent(pathname, item.href) ? "page" : undefined
                  }
                  className={cn(
                    "flex min-h-14 items-center gap-3 rounded-xl px-3 text-base font-medium outline-none active:bg-muted focus-visible:ring-2 focus-visible:ring-border",
                    isCurrent(pathname, item.href) &&
                      "bg-muted/60 text-primary",
                  )}
                >
                  <Icon
                    icon={
                      secondaryIcons[item.icon as keyof typeof secondaryIcons]
                    }
                    className="size-6"
                  />
                  <span className="flex-1">{item.label}</span>
                  <Icon icon={CaretRight} className="text-muted-foreground" />
                </Link>
              ))}
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  onFeedbackClick();
                }}
                className="flex min-h-14 items-center gap-3 rounded-xl px-3 text-left text-base font-medium outline-none active:bg-muted focus-visible:ring-2 focus-visible:ring-border"
              >
                <Icon icon={Lifebuoy} className="size-6" />
                Feedback &amp; reports
              </button>
            </ModalBody>
          </ModalContent>
        </Modal>
      </div>
    </nav>
  );
}
