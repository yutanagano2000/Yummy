"use client";

import { IconHeart, IconCalendarHeart, IconClockHeart } from "@tabler/icons-react";
import { CuteTableCard } from "./CuteTableCard";
import { ReturnCustomerData } from "./_types";

interface ReturnCustomersTableProps {
  customers: ReturnCustomerData[];
}

function getDaysPassedStyle(daysPassed: number): string {
  if (daysPassed > 60) {
    return "bg-gradient-to-r from-[#ffcdd2] to-[#ef9a9a] text-[#b71c1c]";
  }
  if (daysPassed > 30) {
    return "bg-gradient-to-r from-[#fff9c4] to-[#fff59d] text-[#f57f17]";
  }
  return "bg-gradient-to-r from-[#c8e6c9] to-[#a5d6a7] text-[#2e7d32]";
}

export function ReturnCustomersTable({ customers }: ReturnCustomersTableProps) {
  return (
    <CuteTableCard title="再来店促進顧客" icon={IconCalendarHeart}>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b-2 border-dashed border-[#f8bbd9]">
              <th className="text-left py-3 px-4 font-bold text-[#8b7082] flex items-center gap-1">
                <IconHeart className="w-3 h-3 text-[#ff6b9d]" />
                顧客名
              </th>
              <th className="text-left py-3 px-4 font-bold text-[#8b7082]">最終来店日</th>
              <th className="text-left py-3 px-4 font-bold text-[#8b7082]">経過日数</th>
              <th className="text-left py-3 px-4 font-bold text-[#8b7082]">来店周期</th>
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
                <td className="py-4 px-4 text-[#5c3d4e] font-medium flex items-center gap-1">
                  <IconCalendarHeart className="w-4 h-4 text-[#8b7082]" />
                  {customer.lastVisitDate}
                </td>
                <td className="py-4 px-4">
                  <span
                    className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold shadow-sm ${getDaysPassedStyle(
                      customer.daysPassed
                    )}`}
                  >
                    <IconClockHeart className="w-3 h-3" />
                    {customer.daysPassed}日
                  </span>
                </td>
                <td className="py-4 px-4">
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-gradient-to-r from-[#bbdefb] to-[#90caf9] text-[#1565c0] text-xs font-bold">
                    {customer.visitCycle}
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
