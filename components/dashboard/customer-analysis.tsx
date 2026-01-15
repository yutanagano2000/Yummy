"use client";

import { IconHeart, IconSparkles, IconCrown, IconStar, IconCalendarHeart, IconClockHeart } from "@tabler/icons-react";

// ロイヤル顧客データ
interface LoyalCustomerData {
  name: string;
  purchaseAmount: string;
  visitCount: number;
  decile: number;
  recommendation: string;
}

const loyalCustomerData: LoyalCustomerData[] = [
  {
    name: "山田 太郎",
    purchaseAmount: "¥245,000",
    visitCount: 24,
    decile: 1,
    recommendation: "VIP特典の案内",
  },
  {
    name: "佐藤 花子",
    purchaseAmount: "¥198,000",
    visitCount: 18,
    decile: 1,
    recommendation: "新商品の優先案内",
  },
  {
    name: "鈴木 一郎",
    purchaseAmount: "¥156,000",
    visitCount: 15,
    decile: 2,
    recommendation: "ポイント2倍キャンペーン",
  },
  {
    name: "田中 美咲",
    purchaseAmount: "¥134,000",
    visitCount: 12,
    decile: 2,
    recommendation: "来店促進クーポン",
  },
  {
    name: "高橋 健太",
    purchaseAmount: "¥98,000",
    visitCount: 8,
    decile: 3,
    recommendation: "リピート割引の案内",
  },
];

// 再来店促進顧客データ
interface ReturnCustomerData {
  name: string;
  lastVisitDate: string;
  daysPassed: number;
  visitCycle: string;
}

const returnCustomerData: ReturnCustomerData[] = [
  {
    name: "伊藤 誠",
    lastVisitDate: "2025/12/15",
    daysPassed: 29,
    visitCycle: "月1回",
  },
  {
    name: "渡辺 真理",
    lastVisitDate: "2025/12/01",
    daysPassed: 43,
    visitCycle: "月2回",
  },
  {
    name: "小林 大輔",
    lastVisitDate: "2025/11/20",
    daysPassed: 54,
    visitCycle: "月1回",
  },
  {
    name: "加藤 恵",
    lastVisitDate: "2025/11/10",
    daysPassed: 64,
    visitCycle: "2週間に1回",
  },
  {
    name: "吉田 翔太",
    lastVisitDate: "2025/10/25",
    daysPassed: 80,
    visitCycle: "月1回",
  },
];

function CuteTableCard({ 
  title, 
  children, 
  hasBookmark = false,
  icon: Icon = IconHeart 
}: { 
  title: string; 
  children: React.ReactNode; 
  hasBookmark?: boolean;
  icon?: React.ComponentType<{ className?: string }>;
}) {
  return (
    <div className="cute-card relative overflow-hidden">
      {/* ブックマークリボン */}
      {hasBookmark && (
        <div className="ribbon">
          <IconHeart className="absolute top-2 left-1/2 -translate-x-1/2 w-3 h-3 text-white fill-white" />
        </div>
      )}
      
      {/* 装飾背景 */}
      <div className="absolute top-4 right-16 opacity-10">
        <Icon className="w-16 h-16 text-[#ff6b9d]" />
      </div>
      
      {/* ヘッダー */}
      <div className="px-5 py-4 border-b-2 border-dashed border-[#f8bbd9] bg-gradient-to-r from-white/50 to-transparent">
        <div className="cute-badge inline-flex">
          <Icon className="w-3 h-3" />
          <span>{title}</span>
        </div>
      </div>
      
      {/* コンテンツ */}
      <div className="p-5 bg-dots">
        {children}
      </div>
    </div>
  );
}

function DecileBadge({ value }: { value: number }) {
  const colors = {
    1: "from-[#ffd700] to-[#ffb347] text-[#7a5c00]",
    2: "from-[#c0c0c0] to-[#a8a8a8] text-[#4a4a4a]",
    3: "from-[#cd7f32] to-[#b8703c] text-white",
  };
  
  const colorClass = colors[value as keyof typeof colors] || "from-[#f8a5c2] to-[#ff8fab] text-white";
  
  return (
    <span className={`inline-flex items-center justify-center w-8 h-8 rounded-full bg-gradient-to-br ${colorClass} text-sm font-black shadow-md`}>
      {value === 1 && <IconCrown className="w-4 h-4" />}
      {value === 2 && <IconStar className="w-4 h-4" />}
      {value === 3 && value}
    </span>
  );
}

export function CustomerAnalysis() {
  return (
    <div className="space-y-6">
      <h2 className="text-xl font-black text-[#5c3d4e] flex items-center gap-2">
        <IconSparkles className="w-5 h-5 text-[#ffb347]" />
        顧客分析
        <IconSparkles className="w-5 h-5 text-[#ffb347]" />
      </h2>
      
      {/* ロイヤル顧客テーブル */}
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
              {loyalCustomerData.map((customer, index) => (
                <tr 
                  key={index} 
                  className="border-b border-[#fce4ec] last:border-0 hover:bg-[#fff0f5] transition-colors group"
                >
                  <td className="py-4 px-4 font-bold text-[#5c3d4e] group-hover:text-[#ff6b9d] transition-colors">
                    {customer.name}
                  </td>
                  <td className="py-4 px-4 text-[#5c3d4e] font-medium">{customer.purchaseAmount}</td>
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

      {/* 再来店促進顧客テーブル */}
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
              {returnCustomerData.map((customer, index) => (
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
                    <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold shadow-sm ${
                      customer.daysPassed > 60 
                        ? "bg-gradient-to-r from-[#ffcdd2] to-[#ef9a9a] text-[#b71c1c]" 
                        : customer.daysPassed > 30
                        ? "bg-gradient-to-r from-[#fff9c4] to-[#fff59d] text-[#f57f17]"
                        : "bg-gradient-to-r from-[#c8e6c9] to-[#a5d6a7] text-[#2e7d32]"
                    }`}>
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
    </div>
  );
}
