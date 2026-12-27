import type { StaticImageData } from "next/image";

import library from "@/img/home/library.png";
import review from "@/img/home/review.png";
import shadowing from "@/img/home/shadowing.png";
import suggestions from "@/img/home/suggestions.png";

const art: StaticImageData[] = [library, shadowing, suggestions, review];

/** Books have no cover art of their own, so each one gets a stable illustration. */
export function bookArt(index: number) {
  return art[index % art.length];
}

/** The backend fills every book with the FLEN logo until someone picks a cover. */
export function hasCustomCover(coverImage: string | null | undefined): coverImage is string {
  return Boolean(coverImage) && !/\/images\/logo\.png(\?|$)/.test(coverImage as string);
}
