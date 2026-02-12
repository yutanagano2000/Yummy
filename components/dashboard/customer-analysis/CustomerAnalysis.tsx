"use client";

import { IconSparkles } from "@tabler/icons-react";
import { LoyalCustomersTable } from "./LoyalCustomersTable";
import { ReturnCustomersTable } from "./ReturnCustomersTable";
import { loyalCustomerData, returnCustomerData } from "./_constants";

export function CustomerAnalysis() {
  return (
    <div className="space-y-6">
      <h2 className="text-xl font-black text-[#5c3d4e] flex items-center gap-2">
        <IconSparkles className="w-5 h-5 text-[#ffb347]" />
        顧客分析
        <IconSparkles className="w-5 h-5 text-[#ffb347]" />
      </h2>

      <LoyalCustomersTable customers={loyalCustomerData} />
      <ReturnCustomersTable customers={returnCustomerData} />
    </div>
  );
}
