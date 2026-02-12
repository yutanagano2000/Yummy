"use client";

import { IconHeart } from "@tabler/icons-react";

interface CuteTableCardProps {
  title: string;
  children: React.ReactNode;
  hasBookmark?: boolean;
  icon?: React.ComponentType<{ className?: string }>;
}

export function CuteTableCard({
  title,
  children,
  hasBookmark = false,
  icon: Icon = IconHeart,
}: CuteTableCardProps) {
  return (
    <div className="cute-card relative overflow-hidden">
      {hasBookmark && (
        <div className="ribbon">
          <IconHeart className="absolute top-2 left-1/2 -translate-x-1/2 w-3 h-3 text-white fill-white" />
        </div>
      )}

      <div className="absolute top-4 right-16 opacity-10">
        <Icon className="w-16 h-16 text-[#ff6b9d]" />
      </div>

      <div className="px-5 py-4 border-b-2 border-dashed border-[#f8bbd9] bg-gradient-to-r from-white/50 to-transparent">
        <div className="cute-badge inline-flex">
          <Icon className="w-3 h-3" />
          <span>{title}</span>
        </div>
      </div>

      <div className="p-5 bg-dots">{children}</div>
    </div>
  );
}
