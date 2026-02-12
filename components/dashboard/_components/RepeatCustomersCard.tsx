"use client";

import { IconRepeat } from "@tabler/icons-react";
import { DashboardCard } from "./DashboardCard";
import { DashboardData } from "./_types";

interface Props {
  customers: DashboardData["revisitCustomers"];
}

export function RepeatCustomersCard({ customers }: Props) {
  return (
    <DashboardCard title="再訪顧客" icon={IconRepeat} hasBookmark>
      <div className="space-y-2 sm:space-y-3">
        {customers.length === 0 ? (
          <p className="text-sm text-[#8b7082] text-center py-4">現在リマインド対象なし</p>
        ) : (
          customers.map((customer, index) => (
            <div key={index} className="border-t-2 border-dashed border-[#f8bbd9] pt-2 sm:pt-3 first:border-0 first:pt-0">
              <p className="text-sm sm:text-base font-bold text-[#5c3d4e] mb-1">{customer.name}様</p>
              <div className="flex items-center gap-2 text-xs sm:text-sm">
                <span
                  className={`px-2 py-0.5 rounded-full font-black ${
                    customer.daysElapsed > 60
                      ? "bg-gradient-to-r from-[#ffcdd2] to-[#ef9a9a] text-[#b71c1c]"
                      : customer.daysElapsed > 30
                      ? "bg-gradient-to-r from-[#fff9c4] to-[#fff59d] text-[#f57f17]"
                      : "bg-gradient-to-r from-[#c8e6c9] to-[#a5d6a7] text-[#2e7d32]"
                  }`}
                >
                  {customer.daysElapsed}日
                </span>
                <span className="font-semibold text-[#8b7082]">周期: {customer.cycle}日</span>
              </div>
            </div>
          ))
        )}
      </div>
    </DashboardCard>
  );
}
