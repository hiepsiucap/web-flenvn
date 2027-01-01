import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import penguin from "@/img/penguin-game.png";

import { ComboBadge, ConfettiBurst, CorrectBurst, MascotReaction, RewardBanner, StarBurst, StreakFlame, XpBar, XpFloat } from "./game-fx";

const stage = (node: React.ReactNode) => <div className="relative grid min-h-48 place-items-center p-8">{node}</div>;

const meta = { title: "Game/Effects", parameters: { layout: "centered" } } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const Combo: Story = {
  args: { combo: 5 } as never,
  argTypes: { combo: { control: { type: "range", min: 0, max: 12, step: 1 } } } as never,
  render: (args) => stage(<ComboBadge combo={(args as unknown as { combo: number }).combo} />),
};

export const Stars: Story = {
  args: { earned: 2, total: 3 } as never,
  argTypes: { earned: { control: { type: "range", min: 0, max: 5, step: 1 } }, total: { control: { type: "range", min: 1, max: 5, step: 1 } } } as never,
  render: (args) => {
    const a = args as unknown as { earned: number; total: number };
    return stage(<StarBurst earned={a.earned} total={a.total} fxKey={`${a.earned}-${a.total}`} />);
  },
};

export const Xp: Story = {
  args: { from: 0.2, to: 0.7 } as never,
  argTypes: { from: { control: { type: "range", min: 0, max: 1, step: 0.05 } }, to: { control: { type: "range", min: 0, max: 1, step: 0.05 } } } as never,
  render: (args) => {
    const a = args as unknown as { from: number; to: number };
    return stage(
      <div className="w-72 space-y-3">
        <XpBar from={a.from} to={a.to} fxKey={`${a.from}-${a.to}`} />
        <XpFloat amount={10} fxKey={`${a.from}-${a.to}`} />
      </div>,
    );
  },
};

export const Mascot: Story = {
  args: { mood: "cheer" } as never,
  argTypes: { mood: { control: "inline-radio", options: ["idle", "cheer", "oops"] } } as never,
  render: (args) => {
    const mood = (args as unknown as { mood: "idle" | "cheer" | "oops" }).mood;
    return stage(
      <>
        <CorrectBurst fxKey={mood} />
        <MascotReaction src={penguin} mood={mood} fxKey={mood} />
      </>,
    );
  },
};

export const Confetti: Story = {
  args: { count: 28 } as never,
  argTypes: { count: { control: { type: "range", min: 4, max: 60, step: 2 } } } as never,
  render: (args) => stage(<ConfettiBurst fxKey={(args as unknown as { count: number }).count} count={(args as unknown as { count: number }).count} />),
};

export const Reward: Story = {
  args: { title: "Level up!", subtitle: "You reached level 4" } as never,
  render: (args) => {
    const a = args as unknown as { title: string; subtitle: string };
    return stage(<RewardBanner title={a.title} subtitle={a.subtitle} icon={<StreakFlame size={28} />} />);
  },
};

export const Flame: Story = {
  args: { lit: true } as never,
  render: (args) => stage(<StreakFlame size={64} lit={(args as unknown as { lit: boolean }).lit} />),
};
