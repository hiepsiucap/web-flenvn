import type { Metadata } from "next";

export const metadata: Metadata = { title: "Home", description: "Your FLENVN learning home." };

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return children;
}
