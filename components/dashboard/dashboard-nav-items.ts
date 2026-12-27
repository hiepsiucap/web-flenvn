import type { SidebarNavItem } from "@/components/dashboard/sidebar-nav";

export const dashboardNavItems: SidebarNavItem[] = [
  { label: "Home", href: "/home", icon: "dashboard" },
  { label: "Books", href: "/books", icon: "books" },
  { label: "AI chat", href: "/vocabulary", icon: "vocabulary" },
  { label: "Flip cards", href: "/flip-flashcards", icon: "flip" },
  { label: "Review", href: "/review", icon: "review" },
  { label: "Shadowing", href: "/shadowing", icon: "shadowing" },
  { label: "Support", href: "/support", icon: "support" },
  { label: "Settings", href: "/settings", icon: "settings" },
];
