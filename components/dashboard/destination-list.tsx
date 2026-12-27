import Link from "next/link";
import { CaretRight } from "@phosphor-icons/react/ssr";
import type { Icon as PhosphorIcon } from "@phosphor-icons/react";

import { Card } from "@/components/ui/card";
import { Icon } from "@/components/ui/icon";
import { Text } from "@/components/ui/text";

export type Destination = {
  href: string;
  label: string;
  description: string;
  icon: PhosphorIcon;
};

export function DestinationPage({
  title,
  description,
  destinations,
  children,
}: {
  title: string;
  description: string;
  destinations: Destination[];
  children?: React.ReactNode;
}) {
  return (
    <div className="mx-auto grid w-full max-w-2xl gap-5">
      <div className="grid gap-1">
        <h1 className="text-2xl font-extrabold tracking-normal">
          {title}
        </h1>
        <Text className="text-sm text-muted-foreground">{description}</Text>
      </div>
      {children}
      <Card className="gap-0 py-1">
        {destinations.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="flex min-h-16 items-center gap-3 px-4 py-3 not-first:border-t not-first:border-border focus-visible:outline-2 focus-visible:outline-border"
          >
            <Icon icon={item.icon} size="xl" className="shrink-0 text-primary" />
            <span className="grid min-w-0 flex-1">
              <Text weight="bold" className="truncate">{item.label}</Text>
              <Text className="truncate text-xs text-muted-foreground">{item.description}</Text>
            </span>
            <Icon icon={CaretRight} className="shrink-0 text-muted-foreground" />
          </Link>
        ))}
      </Card>
    </div>
  );
}
