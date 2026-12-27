import Image from "next/image";

import { bookArt, hasCustomCover } from "@/components/home/book-art";
import { cn } from "@/lib/utils";

/** The book's own cover when it has one; otherwise a stable illustration. Square, on a card surface. */
export function BookCover({
  coverImage,
  index,
  className,
  children,
}: {
  coverImage?: string | null;
  index: number;
  className?: string;
  children?: React.ReactNode;
}) {
  const custom = hasCustomCover(coverImage);
  return (
    <span
      className={cn("relative grid aspect-square place-items-center overflow-hidden rounded-2xl bg-card bg-cover bg-center", className)}
      // A plain background image, like the Books page, so remote covers don't depend on the image optimizer.
      style={custom ? { backgroundImage: `url("${coverImage}")` } : undefined}
    >
      {custom ? null : <Image src={bookArt(index)} alt="" width={96} height={96} className="size-3/5 object-contain" />}
      {children}
    </span>
  );
}
