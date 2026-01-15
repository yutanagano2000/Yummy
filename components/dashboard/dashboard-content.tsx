"use client";

import { IconHeart, IconCalendar, IconTrendingUp, IconUsers, IconStar, IconTarget, IconCrown, IconRepeat } from "@tabler/icons-react";

// 今日の施術予定データ
const todayAppointments = [
  { time: "10:00", name: "山田様", service: "カラー相談" },
  { time: "14:00", name: "佐藤様", service: "スタイルチェンジ" },
  { time: "16:00", name: "鈴木様", service: "トーンアップ" },
];

// カードコンポーネント
interface DashboardCardProps {
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  children: React.ReactNode;
  hasBookmark?: boolean;
  className?: string;
}

function DashboardCard({ title, icon: Icon, children, hasBookmark = false, className = "" }: DashboardCardProps) {
  return (
    <div className={`relative rounded-xl sm:rounded-2xl border-2 border-[#e8b4c8] bg-white p-3 sm:p-4 hover:shadow-md transition-shadow aspect-square flex flex-col overflow-hidden ${className}`}>
      {/* ブックマーク */}
      {hasBookmark && (
        <div className="absolute -top-0.5 right-3 sm:right-4 w-4 h-6 sm:w-5 sm:h-8 bg-[#f8a5c2] rounded-b-sm flex items-end justify-center pb-0.5 sm:pb-1 z-10">
          <IconHeart className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-white fill-white" />
        </div>
      )}
      
      {/* タイトル */}
      <div className="flex-shrink-0 flex items-center gap-2 mb-2 sm:mb-3">
        <div className="p-1.5 sm:p-2 rounded-lg bg-gradient-to-br from-[#f8a5c2] to-[#ff8fab]">
          <Icon className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
        </div>
        <h3 className="font-black text-base sm:text-lg text-[#5c3d4e]">{title}</h3>
      </div>
      
      {/* コンテンツ - スクロール可能 */}
      <div className="flex-1 overflow-y-auto min-h-0 pr-1">
        {children}
      </div>
    </div>
  );
}

// 左上: 今日の施術予定
function TodayAppointmentsCard() {
  return (
    <DashboardCard title="今日の施術予定" icon={IconCalendar} hasBookmark>
      <div className="space-y-2 sm:space-y-3">
        {todayAppointments.map((appointment, index) => (
          <div key={index} className="border-t-2 border-dashed border-[#f8bbd9] pt-2 sm:pt-3 first:border-0 first:pt-0">
            <div className="flex items-center justify-between mb-1">
              <span className="text-sm sm:text-base font-bold text-[#5c3d4e] px-2 py-0.5 rounded-full border border-[#e8b4c8] bg-[#fff0f5]">
                {appointment.time}
              </span>
            </div>
            <p className="text-sm sm:text-base font-bold text-[#5c3d4e]">{appointment.name}</p>
            <p className="text-xs sm:text-sm font-semibold text-[#8b7082]">{appointment.service}</p>
          </div>
        ))}
      </div>
    </DashboardCard>
  );
}

// 右上: 売上目標
function SalesTargetCard() {
  const currentSales = "¥1,549,000";
  const targetSales = "¥2,000,000";
  const progress = 77.45; // 77.45%
  
  return (
    <DashboardCard title="売上目標" icon={IconTarget}>
      <div className="space-y-3 sm:space-y-4">
        <div>
          <div className="text-3xl sm:text-4xl font-black text-[#5c3d4e] mb-1">{currentSales}</div>
          <div className="text-sm sm:text-base font-bold text-[#8b7082]">目標: {targetSales}</div>
        </div>
        
        {/* プログレスバー */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs sm:text-sm">
            <span className="font-bold text-[#8b7082]">進捗</span>
            <span className="font-bold text-[#5c3d4e]">{progress.toFixed(1)}%</span>
          </div>
          <div className="h-2 sm:h-3 bg-[#fce4ec] rounded-full overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-[#f8a5c2] to-[#ff8fab] rounded-full transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </div>
    </DashboardCard>
  );
}

// 左下: ロイヤル顧客
function LoyalCustomersCard() {
  const loyalCustomers = [
    { name: "山田 太郎", amount: "¥245,000", decile: 1 },
    { name: "佐藤 花子", amount: "¥198,000", decile: 1 },
    { name: "鈴木 一郎", amount: "¥156,000", decile: 2 },
  ];
  
  return (
    <DashboardCard title="ロイヤル顧客" icon={IconCrown} hasBookmark>
      <div className="space-y-2 sm:space-y-3">
        {loyalCustomers.map((customer, index) => (
          <div key={index} className="border-t-2 border-dashed border-[#f8bbd9] pt-2 sm:pt-3 first:border-0 first:pt-0">
            <div className="flex items-center justify-between mb-1">
              <p className="text-sm sm:text-base font-bold text-[#5c3d4e]">{customer.name}</p>
              <span className="inline-flex items-center justify-center w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-gradient-to-br from-[#ffd700] to-[#ffb347] text-white text-xs sm:text-sm font-black">
                {customer.decile}
              </span>
            </div>
            <p className="text-xs sm:text-sm font-bold text-[#8b7082]">{customer.amount}</p>
          </div>
        ))}
      </div>
    </DashboardCard>
  );
}

// 右下: 再訪顧客
function RepeatCustomersCard() {
  const repeatCustomers = [
    { name: "中村 悠太", daysElapsed: 43, cycle: "30日" },
    { name: "小林 結衣", daysElapsed: 59, cycle: "45日" },
    { name: "加藤 拓海", daysElapsed: 24, cycle: "20日" },
  ];
  
  return (
    <DashboardCard title="再訪顧客" icon={IconRepeat} hasBookmark>
      <div className="space-y-2 sm:space-y-3">
        {repeatCustomers.map((customer, index) => (
          <div key={index} className="border-t-2 border-dashed border-[#f8bbd9] pt-2 sm:pt-3 first:border-0 first:pt-0">
            <p className="text-sm sm:text-base font-bold text-[#5c3d4e] mb-1">{customer.name}</p>
            <div className="flex items-center gap-2 text-xs sm:text-sm">
              <span className={`px-2 py-0.5 rounded-full font-black ${
                customer.daysElapsed > 60 
                  ? "bg-gradient-to-r from-[#ffcdd2] to-[#ef9a9a] text-[#b71c1c]" 
                  : customer.daysElapsed > 30
                  ? "bg-gradient-to-r from-[#fff9c4] to-[#fff59d] text-[#f57f17]"
                  : "bg-gradient-to-r from-[#c8e6c9] to-[#a5d6a7] text-[#2e7d32]"
              }`}>
                {customer.daysElapsed}日
              </span>
              <span className="font-semibold text-[#8b7082]">周期: {customer.cycle}</span>
            </div>
          </div>
        ))}
      </div>
    </DashboardCard>
  );
}

export function DashboardContent() {
  return (
    <div className="h-full flex flex-col min-h-0">
      {/* 4枚のカードグリッド */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 flex-1 min-h-0 auto-rows-fr">
        {/* 左上: 今日の施術予定 */}
        <TodayAppointmentsCard />
        
        {/* 右上: 売上目標 */}
        <SalesTargetCard />
        
        {/* 左下: ロイヤル顧客 */}
        <LoyalCustomersCard />
        
        {/* 右下: 再訪顧客 */}
        <RepeatCustomersCard />
      </div>
    </div>
  );
}
