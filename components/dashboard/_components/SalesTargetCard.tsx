"use client";

import { IconTarget } from "@tabler/icons-react";
import { DashboardCard, formatCurrency } from "./DashboardCard";
import { DashboardData } from "./_types";

interface Props {
  salesTarget: DashboardData["salesTarget"];
}

export function SalesTargetCard({ salesTarget }: Props) {
  return (
    <DashboardCard title="売上目標" icon={IconTarget}>
      <div className="space-y-3 sm:space-y-4">
        <div>
          <div className="text-3xl sm:text-4xl font-black text-[#5c3d4e] mb-1">
            {formatCurrency(salesTarget.current)}
          </div>
          <div className="text-sm sm:text-base font-bold text-[#8b7082]">
            目標: {formatCurrency(salesTarget.target)}
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs sm:text-sm">
            <span className="font-bold text-[#8b7082]">進捗</span>
            <span className="font-bold text-[#5c3d4e]">{salesTarget.progress.toFixed(1)}%</span>
          </div>
          <div className="h-2 sm:h-3 bg-[#fce4ec] rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#f8a5c2] to-[#ff8fab] rounded-full transition-all"
              style={{ width: `${Math.min(salesTarget.progress, 100)}%` }}
            />
          </div>
        </div>

        {salesTarget.target === 0 && (
          <p className="text-xs text-[#8b7082] mt-2">
            設定から月間目標を設定してください
          </p>
        )}
      </div>
    </DashboardCard>
  );
}
