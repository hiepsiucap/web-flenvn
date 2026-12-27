import type { Icon as PhosphorIcon } from "@phosphor-icons/react";
import { Compass, Stack, Student, UserCircle } from "@phosphor-icons/react";

export type MobileTab = {
  href: string;
  label: string;
  icon: PhosphorIcon;
  /** Route prefixes that belong to this tab, so nested pages keep it highlighted. */
  owns: string[];
};

export const mobileTabs: MobileTab[] = [
  { href: "/home", label: "Explore", icon: Compass, owns: ["/home"] },
  { href: "/library", label: "Library", icon: Stack, owns: ["/library", "/books", "/flashcards"] },
  {
    href: "/study",
    label: "Study",
    icon: Student,
    owns: ["/study", "/review", "/flip-flashcards", "/shadowing"],
  },
  { href: "/you", label: "You", icon: UserCircle, owns: ["/you", "/settings", "/support"] },
];

function matches(pathname: string, prefix: string) {
  return pathname === prefix || pathname.startsWith(`${prefix}/`);
}

export function isMobileTabCurrent(pathname: string, tab: MobileTab) {
  return tab.owns.some((prefix) => matches(pathname, prefix));
}
