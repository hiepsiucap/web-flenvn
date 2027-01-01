"use client";

import Image, { type StaticImageData } from "next/image";
import type { CSSProperties, ReactNode } from "react";

import { cn } from "@/lib/utils";

import "./game-fx.css";
import { comboTier, confettiPieces, rayAngles } from "./fx-math";

/**
 * Re-trigger any of these by changing `fxKey` (e.g. the question index):
 * React remounts the element and the CSS animation plays again.
 */

/** Expanding ring and sparkle rays behind a child. Place inside a `relative` box. */
export function CorrectBurst({ fxKey, className }: { fxKey: string | number; className?: string }) {
  return (
    <span key={fxKey} aria-hidden className={cn("pointer-events-none absolute inset-0 grid place-items-center", className)}>
      <span className="gfx-ring absolute size-16 rounded-full bg-emerald-500/25" />
      {rayAngles(10).map((angle) => (
        <span
          key={angle}
          className="gfx-ray absolute h-3 w-1 rounded-full bg-emerald-500"
          style={{ "--a": `${angle}deg` } as CSSProperties}
        />
      ))}
    </span>
  );
}

/** "+10 XP" that rises and fades. */
export function XpFloat({ amount, fxKey, className }: { amount: number; fxKey: string | number; className?: string }) {
  return (
    <span
      key={fxKey}
      aria-hidden
      className={cn("gfx-xp pointer-events-none inline-block text-lg font-extrabold text-primary", className)}
    >
      +{amount} XP
    </span>
  );
}

/** Layered SVG flame for streaks. */
export function StreakFlame({ size = 40, className, lit = true }: { size?: number; className?: string; lit?: boolean }) {
  return (
    <svg
      viewBox="0 0 48 56"
      width={size}
      height={(size * 56) / 48}
      aria-hidden
      className={cn(lit && "gfx-flame", className)}
    >
      <path
        d="M24 2c2 9 12 14 12 28 0 9-5 16-12 16S12 39 12 30c0-6 3-9 5-12 1 4 3 6 5 6-2-8 0-16 2-22z"
        fill={lit ? "#ff8a1f" : "#c9ccd6"}
      />
      <g className={lit ? "gfx-flame-inner" : undefined}>
        <path
          d="M24 22c1 5 7 8 7 16 0 5-3 9-7 9s-7-4-7-9c0-4 2-6 3-8 1 2 2 3 3 3-1-4 0-8 1-11z"
          fill={lit ? "#ffc933" : "#e1e3ea"}
        />
      </g>
    </svg>
  );
}

function Star({ filled, delay, size }: { filled: boolean; delay: number; size: number }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      aria-hidden
      className={cn(filled ? "gfx-star" : "opacity-40")}
      style={{ animationDelay: `${delay}ms` }}
    >
      <path
        d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3 6.1 20.6l1.3-6.6L2.5 9.4l6.6-.8z"
        fill={filled ? "#ffc933" : "#d6d9e2"}
        stroke={filled ? "#f0a500" : "#c4c8d4"}
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Stars pop in one after another. `earned` of `total`. */
export function StarBurst({ earned, total = 3, size = 44, fxKey }: { earned: number; total?: number; size?: number; fxKey?: string | number }) {
  return (
    <div key={fxKey} role="img" aria-label={`${earned} of ${total} stars`} className="flex items-end justify-center gap-2">
      {Array.from({ length: total }, (_, i) => (
        <Star key={i} filled={i < earned} delay={i * 180} size={i === 1 ? size * 1.2 : size} />
      ))}
    </div>
  );
}

type MascotMood = "idle" | "cheer" | "oops";

/** Mascot that bobs, jumps on a right answer, shakes on a wrong one. */
export function MascotReaction({
  src,
  mood = "idle",
  fxKey,
  size = 120,
  className,
}: {
  src: StaticImageData;
  mood?: MascotMood;
  fxKey?: string | number;
  size?: number;
  className?: string;
}) {
  const moodClass = { idle: "gfx-mascot-idle", cheer: "gfx-mascot-cheer", oops: "gfx-mascot-oops" }[mood];
  return (
    <div key={`${mood}-${fxKey ?? ""}`} className={cn("inline-block", moodClass, className)} style={{ width: size }}>
      <Image src={src} alt="" width={size} height={size} className="h-auto w-full select-none" draggable={false} />
    </div>
  );
}

const comboLabel = ["", "Nice!", "On fire!", "Unstoppable!"] as const;

/** Combo badge: grows with the streak of correct answers. Hidden below 2. */
export function ComboBadge({ combo, className }: { combo: number; className?: string }) {
  if (combo < 2) return null;
  const tier = comboTier(combo);
  return (
    <div
      key={combo}
      role="status"
      className={cn(
        "gfx-combo relative inline-flex items-center gap-1.5 overflow-hidden rounded-full px-3 py-1 text-sm font-extrabold",
        tier === 0 && "bg-brand-100 text-brand-800",
        tier === 1 && "bg-brand-800 text-white",
        tier >= 2 && "bg-amber-400 text-foreground",
        tier === 3 && "gfx-shine",
        className,
      )}
    >
      <StreakFlame size={16} lit={tier > 0} />
      <span>x{combo}</span>
      {tier > 0 ? <span className="font-bold">{comboLabel[tier]}</span> : null}
    </div>
  );
}

/** Level-up / reward banner with a shine sweep. */
export function RewardBanner({ title, subtitle, icon, className }: { title: string; subtitle?: string; icon?: ReactNode; className?: string }) {
  return (
    <div
      role="status"
      className={cn(
        "gfx-banner gfx-shine relative inline-flex items-center gap-3 overflow-hidden rounded-2xl bg-brand-800 px-5 py-3 text-white",
        className,
      )}
    >
      {icon ? <span className="shrink-0">{icon}</span> : null}
      <span className="flex flex-col leading-tight">
        <span className="text-lg font-extrabold">{title}</span>
        {subtitle ? <span className="text-sm text-white/80">{subtitle}</span> : null}
      </span>
    </div>
  );
}

const confettiTones = ["bg-brand-800", "bg-brand-400", "bg-amber-400", "bg-emerald-500", "bg-rose-500"];

/** One-shot confetti burst from the center of a `relative` box. */
export function ConfettiBurst({ fxKey, count = 28, className }: { fxKey: string | number; count?: number; className?: string }) {
  return (
    <span key={fxKey} aria-hidden className={cn("pointer-events-none absolute inset-x-0 top-1/3 h-0", className)}>
      {confettiPieces(count).map((p, i) => (
        <span
          key={i}
          className={cn("gfx-confetti absolute left-1/2 top-0 rounded-[2px]", confettiTones[p.tone])}
          style={
            {
              width: p.size,
              height: p.size * 1.6,
              "--dx": `${p.dx}px`,
              "--dy": `${p.dy}px`,
              "--r": `${p.rotate}deg`,
              "--dur": `${1000 + p.delay * 4}ms`,
              animationDelay: `${p.delay}ms`,
            } as CSSProperties
          }
        />
      ))}
    </span>
  );
}

/** Progress bar that animates from `from` to `to` (0..1) whenever fxKey changes. */
export function XpBar({ from, to, fxKey, className }: { from: number; to: number; fxKey: string | number; className?: string }) {
  const clamp = (n: number) => Math.min(1, Math.max(0, n));
  return (
    <div className={cn("h-3 w-full overflow-hidden rounded-full bg-brand-100", className)}>
      <div
        key={fxKey}
        className="gfx-bar h-full w-full rounded-full bg-brand-800"
        style={{ "--from": clamp(from), "--to": clamp(to) } as CSSProperties}
      />
    </div>
  );
}
