import { Skeleton } from "@/components/ui/skeleton";

export function StudySkeleton() {
  return (
    <div role="status" aria-label="Loading study hub" className="grid gap-5">
      <Skeleton className="h-8 w-40" />
      <div className="flex gap-3 overflow-hidden"><Skeleton className="size-24 shrink-0 rounded-2xl" /><Skeleton className="size-24 shrink-0 rounded-2xl" /><Skeleton className="size-24 shrink-0 rounded-2xl" /><Skeleton className="size-24 shrink-0 rounded-2xl" /></div>
      <Skeleton className="h-14 rounded-full" />
    </div>
  );
}
