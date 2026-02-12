"use client";

import { IconHeart, IconStar, IconSparkles, IconCrown } from "@tabler/icons-react";
import { CuteTableCard } from "./CuteTableCard";
import { DecileBadge } from "./DecileBadge";
import { LoyalCustomerData } from "./_types";

interface LoyalCustomersTableProps {
  customers: LoyalCustomerData[];
}

export function LoyalCustomersTable({ customers }: LoyalCustomersTableProps) {
  return (
    <CuteTableCard title="ロイヤル顧客" hasBookmark icon={IconCrown}>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b-2 border-dashed border-[#f8bbd9]">
              <th className="text-left py-3 px-4 font-bold text-[#8b7082] flex items-center gap-1">
                <IconHeart className="w-3 h-3 text-[#ff6b9d]" />
                顧客名
              </th>
              <th className="text-left py-3 px-4 font-bold text-[#8b7082]">購入金額</th>
              <th className="text-left py-3 px-4 font-bold text-[#8b7082]">来店回数</th>
              <th className="text-left py-3 px-4 font-bold text-[#8b7082]">デシル</th>
              <th className="text-left py-3 px-4 font-bold text-[#8b7082]">推奨施策</th>
            </tr>
          </thead>
          <tbody>
            {customers.map((customer, index) => (
              <tr
                key={index}
                className="border-b border-[#fce4ec] last:border-0 hover:bg-[#fff0f5] transition-colors group"
              >
                <td className="py-4 px-4 font-bold text-[#5c3d4e] group-hover:text-[#ff6b9d] transition-colors">
                  {customer.name}
                </td>
                <td className="py-4 px-4 text-[#5c3d4e] font-medium">
                  {customer.purchaseAmount}
                </td>
                <td className="py-4 px-4">
                  <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-[#e8f5e9] text-[#2e7d32] text-xs font-bold">
                    <IconStar className="w-3 h-3 fill-current" />
                    {customer.visitCount}回
                  </span>
                </td>
                <td className="py-4 px-4">
                  <DecileBadge value={customer.decile} />
                </td>
                <td className="py-4 px-4">
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-gradient-to-r from-[#e1bee7] to-[#ce93d8] text-[#4a148c] text-xs font-bold">
                    <IconSparkles className="w-3 h-3" />
                    {customer.recommendation}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </CuteTableCard>
  );
}
