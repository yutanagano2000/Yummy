"use client";

import { IconHeart, IconSparkles, IconTrendingUp, IconTrendingDown, IconStar } from "@tabler/icons-react";

interface StatCardProps {
  title: string;
  value: string | number;
  target: string | number;
  comparison?: {
    value: string;
    isPositive: boolean;
  };
  hasBookmark?: boolean;
  icon?: "heart" | "star" | "sparkle";
}

function StatCard({ title, value, target, comparison, hasBookmark = false, icon = "heart" }: StatCardProps) {
  const IconComponent = icon === "star" ? IconStar : icon === "sparkle" ? IconSparkles : IconHeart;
  
  return (
    <div className="cute-card relative p-5 min-w-[200px] group hover:scale-[1.02] transition-all duration-300">
      {/* ブックマークリボン */}
      {hasBookmark && (
        <div className="ribbon">
          <IconHeart className="absolute top-2 left-1/2 -translate-x-1/2 w-3 h-3 text-white fill-white" />
        </div>
      )}
      
      {/* デコレーションアイコン */}
      <div className="absolute top-3 left-3 opacity-20 group-hover:opacity-40 transition-opacity">
        <IconComponent className="w-8 h-8 text-[#ff6b9d]" />
      </div>
      
      {/* タイトルバッジ */}
      <div className="cute-badge mb-4 inline-flex">
        <IconSparkles className="w-3 h-3" />
        <span>{title}</span>
      </div>
      
      {/* 値 */}
      <div className="text-3xl font-black text-[#5c3d4e] mb-3 tracking-tight">{value}</div>
      
      {/* 点線区切り - キラキラ付き */}
      <div className="relative my-3">
        <div className="border-t-2 border-dashed border-[#f8bbd9]" />
        <div className="absolute -top-1.5 left-1/2 -translate-x-1/2 bg-white px-2">
          <IconSparkles className="w-3 h-3 text-[#ffb347]" />
        </div>
      </div>
      
      {/* 目標と比較 */}
      <div className="flex items-center justify-between text-sm">
        <span className="text-[#8b7082] font-medium flex items-center gap-1">
          <IconStar className="w-3 h-3 text-[#ffb347] fill-[#ffb347]" />
          目標 {target}
        </span>
        {comparison && (
          <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold shadow-sm ${
            comparison.isPositive 
              ? "bg-gradient-to-r from-[#a8e6cf] to-[#88d8b0] text-[#2d5a47]" 
              : "bg-gradient-to-r from-[#ffb3ba] to-[#ff8fa3] text-[#8b3a42]"
          }`}>
            {comparison.isPositive ? <IconTrendingUp className="w-3 h-3" /> : <IconTrendingDown className="w-3 h-3" />}
            {comparison.value}
          </span>
        )}
      </div>
    </div>
  );
}

const statsData: StatCardProps[] = [
  {
    title: "今月の売上実績",
    value: "¥1,549,000",
    target: "¥2,000,000",
    comparison: { value: "9%", isPositive: true },
    hasBookmark: true,
    icon: "heart",
  },
  {
    title: "今月の予約合計",
    value: "250",
    target: "300",
    comparison: { value: "3件", isPositive: true },
    icon: "star",
  },
  {
    title: "今月の新規顧客",
    value: "2,355",
    target: "2,500",
    comparison: { value: "7%", isPositive: true },
    hasBookmark: true,
    icon: "sparkle",
  },
  {
    title: "総顧客数",
    value: "890",
    target: "1,000",
    comparison: { value: "5%", isPositive: true },
    icon: "heart",
  },
];

export function StatsCards() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
      {statsData.map((stat, index) => (
        <StatCard key={index} {...stat} />
      ))}
    </div>
  );
}
