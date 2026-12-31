"use client";

import { useState } from "react";

import {
  ComboBadge,
  ConfettiBurst,
  CorrectBurst,
  MascotReaction,
  RewardBanner,
  StarBurst,
  StreakFlame,
  XpBar,
  XpFloat,
} from "@/components/game-fx";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import penguin from "@/img/penguin-game.png";

type Mood = "idle" | "cheer" | "oops";

export default function GameFxDemoPage() {
  const [tick, setTick] = useState(0);
  const [mood, setMood] = useState<Mood>("idle");
  const [combo, setCombo] = useState(0);
  const [xp, setXp] = useState(320);
  const [prevXp, setPrevXp] = useState(320);
  const [won, setWon] = useState(false);

  function right() {
    setTick((n) => n + 1);
    setMood("cheer");
    setCombo((c) => c + 1);
    setPrevXp(xp);
    setXp((v) => Math.min(1000, v + 100));
  }
  function wrong() {
    setTick((n) => n + 1);
    setMood("oops");
    setCombo(0);
  }
  function finish() {
    setTick((n) => n + 1);
    setWon(true);
  }

  return (
    <main className="mx-auto flex max-w-xl flex-col gap-4 p-4">
      <Card>
        <CardHeader>
          <CardTitle>Game effects</CardTitle>
        </CardHeader>
        <CardContent className="relative flex flex-col items-center gap-4">
          <div className="flex w-full items-center justify-between">
            <ComboBadge combo={combo} />
            <div className="flex items-center gap-1 text-sm font-bold">
              <StreakFlame size={24} /> 7 day streak
            </div>
          </div>

          <div className="relative grid h-44 w-full place-items-center">
            <CorrectBurst fxKey={mood === "cheer" ? tick : "none"} />
            <MascotReaction src={penguin} mood={mood} fxKey={tick} size={128} />
            <div className="absolute right-4 top-2">{mood === "cheer" ? <XpFloat amount={10} fxKey={tick} /> : null}</div>
          </div>

          <XpBar from={prevXp / 1000} to={xp / 1000} fxKey={tick} />

          <div className="flex gap-2">
            <Button onClick={right}>Right answer</Button>
            <Button variant="outline" onClick={wrong}>
              Wrong answer
            </Button>
            <Button variant="outline" onClick={finish}>
              Finish
            </Button>
          </div>

          {won ? (
            <div className="relative flex w-full flex-col items-center gap-4 py-4">
              <ConfettiBurst fxKey={tick} />
              <StarBurst earned={3} fxKey={tick} />
              <RewardBanner title="Level up!" subtitle="You reached level 4" icon={<StreakFlame size={28} />} />
            </div>
          ) : null}
        </CardContent>
      </Card>
    </main>
  );
}
