"use client";

import { IconHeart, IconLoader2 } from "@tabler/icons-react";
import { DashboardCardProps } from "./_types";

export function DashboardCard({ title, icon: Icon, children, hasBookmark = false, className = "" }: DashboardCardProps) {
  return (
    <div className={`relative rounded-xl sm:rounded-2xl border-2 border-[#e8b4c8] bg-white p-3 sm:p-4 hover:shadow-md transition-shadow md:aspect-square flex flex-col overflow-hidden ${className}`}>
      {hasBookmark && (
        <div className="absolute -top-0.5 right-3 sm:right-4 w-4 h-6 sm:w-5 sm:h-8 bg-[#f8a5c2] rounded-b-sm flex items-end justify-center pb-0.5 sm:pb-1 z-10">
          <IconHeart className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-white fill-white" />
        </div>
      )}

      <div className="flex-shrink-0 flex items-center gap-2 mb-2 sm:mb-3">
        <div className="p-1.5 sm:p-2 rounded-lg bg-gradient-to-br from-[#f8a5c2] to-[#ff8fab]">
          <Icon className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
        </div>
        <h3 className="font-black text-base sm:text-lg text-[#5c3d4e]">{title}</h3>
      </div>

      <div className="flex-1 overflow-y-auto min-h-0 pr-1">
        {children}
      </div>
    </div>
  );
}

export function LoadingCard({ title, icon }: { title: string; icon: React.ComponentType<{ className?: string }> }) {
  return (
    <DashboardCard title={title} icon={icon}>
      <div className="flex items-center justify-center h-full">
        <IconLoader2 className="w-8 h-8 text-[#f8a5c2] animate-spin" />
      </div>
    </DashboardCard>
  );
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("ja-JP", {
    style: "currency",
    currency: "JPY",
  }).format(amount);
}
