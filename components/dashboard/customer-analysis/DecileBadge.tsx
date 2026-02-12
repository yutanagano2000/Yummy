"use client";

import { IconCrown, IconStar } from "@tabler/icons-react";

interface DecileBadgeProps {
  value: number;
}

const DECILE_COLORS = {
  1: "from-[#ffd700] to-[#ffb347] text-[#7a5c00]",
  2: "from-[#c0c0c0] to-[#a8a8a8] text-[#4a4a4a]",
  3: "from-[#cd7f32] to-[#b8703c] text-white",
} as const;

export function DecileBadge({ value }: DecileBadgeProps) {
  const colorClass =
    DECILE_COLORS[value as keyof typeof DECILE_COLORS] ||
    "from-[#f8a5c2] to-[#ff8fab] text-white";

  return (
    <span
      className={`inline-flex items-center justify-center w-8 h-8 rounded-full bg-gradient-to-br ${colorClass} text-sm font-black shadow-md`}
    >
      {value === 1 && <IconCrown className="w-4 h-4" />}
      {value === 2 && <IconStar className="w-4 h-4" />}
      {value >= 3 && value}
    </span>
  );
}
