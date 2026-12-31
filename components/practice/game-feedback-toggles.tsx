"use client";

import { useEffect, useId, useState } from "react";

import { Switch } from "@/components/ui/switch";
import { useGameFeedbackSettings } from "@/lib/use-game-feedback-settings";

function ToggleRow({
  label,
  checked,
  onCheckedChange,
}: {
  label: string;
  checked: boolean;
  onCheckedChange: (value: boolean) => void;
}) {
  const id = useId();
  return (
    <div className="flex min-h-11 items-center justify-between gap-4">
      <label htmlFor={id} className="flex-1 cursor-pointer text-sm font-medium">
        {label}
      </label>
      <Switch id={id} checked={checked} onCheckedChange={onCheckedChange} />
    </div>
  );
}

/** Sound and Vibration switches. Switch on = feedback enabled. */
export function GameFeedbackToggles() {
  const { soundMuted, hapticsMuted, setSoundMuted, setHapticsMuted } = useGameFeedbackSettings();
  const [canVibrate, setCanVibrate] = useState(true);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- feature detection only possible after mount
    setCanVibrate(typeof navigator !== "undefined" && typeof navigator.vibrate === "function");
  }, []);

  return (
    <div className="flex flex-col">
      <ToggleRow label="Sound" checked={!soundMuted} onCheckedChange={(on) => setSoundMuted(!on)} />
      {canVibrate ? (
        <ToggleRow
          label="Vibration"
          checked={!hapticsMuted}
          onCheckedChange={(on) => setHapticsMuted(!on)}
        />
      ) : null}
    </div>
  );
}
