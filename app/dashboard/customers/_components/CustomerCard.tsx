"use client";

import Link from "next/link";
import { IconCalendar, IconPhone } from "@tabler/icons-react";
import { Customer } from "../_types";

interface Props {
  customer: Customer;
}

export function CustomerCard({ customer }: Props) {
  return (
    <Link
      href={`/dashboard/customers/${customer.id}`}
      className="block bg-white rounded-2xl border-2 border-[#e8b4c8] p-4 hover:shadow-md hover:border-[#f8a5c2] transition-all"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#ff8fab] to-[#f8a5c2] flex items-center justify-center text-white font-bold text-lg">
            {customer.name.charAt(0)}
          </div>
          <div>
            <h3 className="font-bold text-[#5c3d4e]">{customer.name}</h3>
            {customer.nameKana && (
              <p className="text-xs text-[#8b7082]">{customer.nameKana}</p>
            )}
            {customer.tags.length > 0 && (
              <div className="flex flex-wrap gap-1 mt-1">
                {customer.tags.slice(0, 3).map((tag) => (
                  <span
                    key={tag.id}
                    className="px-2 py-0.5 rounded-full text-[10px] font-bold"
                    style={{ backgroundColor: tag.color + "30", color: "#5c3d4e" }}
                  >
                    {tag.name}
                  </span>
                ))}
                {customer.tags.length > 3 && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#f5f5f5] text-[#8b7082]">
                    +{customer.tags.length - 3}
                  </span>
                )}
              </div>
            )}
          </div>
        </div>
        <div className="text-right">
          <div className="flex items-center gap-1 text-sm text-[#8b7082]">
            <IconCalendar className="w-4 h-4" />
            来店 {customer._count.visits}回
          </div>
          {customer.phone && (
            <div className="flex items-center gap-1 text-xs text-[#8b7082] mt-1">
              <IconPhone className="w-3 h-3" />
              {customer.phone}
            </div>
          )}
        </div>
      </div>
    </Link>
  );
}
