import { notFound } from "next/navigation";

import { BannerStudio } from "@/components/studio/banner-studio";

export const metadata = { title: "Banner studio" };

// A content tool for the team: on in dev, off in production unless STUDIO_ENABLED=true.
export default function StudioPage() {
  if (process.env.NODE_ENV === "production" && process.env.STUDIO_ENABLED !== "true") notFound();
  return (
    <main>
      <h1 className="px-4 pt-4 text-xl font-bold">Banner studio</h1>
      <BannerStudio />
    </main>
  );
}
