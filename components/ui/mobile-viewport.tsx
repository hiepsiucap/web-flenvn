"use client";

import { useEffect } from "react";

/** Keep phone sheets and composers inside the visible area when the keyboard opens. */
export function MobileViewport() {
  useEffect(() => {
    const viewport = window.visualViewport;
    if (!viewport) return;
    const root = document.documentElement;
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        root.style.setProperty(
          "--mobile-viewport-height",
          `${viewport.height}px`,
        );
        root.style.setProperty(
          "--mobile-viewport-top",
          `${viewport.offsetTop}px`,
        );
        root.style.setProperty(
          "--mobile-keyboard-inset",
          `${Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop)}px`,
        );
      });
    };
    update();
    viewport.addEventListener("resize", update);
    viewport.addEventListener("scroll", update);
    return () => {
      cancelAnimationFrame(frame);
      viewport.removeEventListener("resize", update);
      viewport.removeEventListener("scroll", update);
      root.style.removeProperty("--mobile-viewport-height");
      root.style.removeProperty("--mobile-viewport-top");
      root.style.removeProperty("--mobile-keyboard-inset");
    };
  }, []);
  return null;
}
