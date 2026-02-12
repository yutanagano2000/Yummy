"use client";

import { IconCalendar } from "@tabler/icons-react";
import { DashboardCard } from "./DashboardCard";
import { DashboardData } from "./_types";

interface Props {
  customers: DashboardData["recentCustomers"];
}

export function RecentCustomersCard({ customers }: Props) {
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("ja-JP", { month: "short", day: "numeric" });
  };

  return (
    <DashboardCard title="最近のお客様" icon={IconCalendar} hasBookmark>
      <div className="space-y-2 sm:space-y-3">
        {customers.length === 0 ? (
          <p className="text-sm text-[#8b7082] text-center py-4">まだ来店記録がありません</p>
        ) : (
          customers.map((customer, index) => (
            <div key={index} className="border-t-2 border-dashed border-[#f8bbd9] pt-2 sm:pt-3 first:border-0 first:pt-0">
              <div className="flex items-center justify-between mb-1">
                <span className="text-sm sm:text-base font-bold text-[#5c3d4e] px-2 py-0.5 rounded-full border border-[#e8b4c8] bg-[#fff0f5]">
                  {formatDate(customer.lastVisitDate)}
                </span>
              </div>
              <p className="text-sm sm:text-base font-bold text-[#5c3d4e]">{customer.name}様</p>
            </div>
          ))
        )}
      </div>
    </DashboardCard>
  );
}
