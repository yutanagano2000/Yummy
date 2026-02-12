"use client";

import { IconCrown } from "@tabler/icons-react";
import { DashboardCard, formatCurrency } from "./DashboardCard";
import { DashboardData } from "./_types";

interface Props {
  customers: DashboardData["loyalCustomers"];
}

export function LoyalCustomersCard({ customers }: Props) {
  return (
    <DashboardCard title="ロイヤル顧客" icon={IconCrown} hasBookmark>
      <div className="space-y-2 sm:space-y-3">
        {customers.length === 0 ? (
          <p className="text-sm text-[#8b7082] text-center py-4">まだ来店記録がありません</p>
        ) : (
          customers.map((customer, index) => (
            <div key={index} className="border-t-2 border-dashed border-[#f8bbd9] pt-2 sm:pt-3 first:border-0 first:pt-0">
              <div className="flex items-center justify-between mb-1">
                <p className="text-sm sm:text-base font-bold text-[#5c3d4e]">{customer.name}様</p>
                <span className="inline-flex items-center justify-center w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-gradient-to-br from-[#ffd700] to-[#ffb347] text-white text-xs sm:text-sm font-black">
                  {customer.decile}
                </span>
              </div>
              <p className="text-xs sm:text-sm font-bold text-[#8b7082]">{formatCurrency(customer.amount)}</p>
            </div>
          ))
        )}
      </div>
    </DashboardCard>
  );
}
