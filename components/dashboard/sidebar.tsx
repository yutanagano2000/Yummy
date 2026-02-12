"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { IconHome, IconSettings, IconUsers, IconChartBar, IconNotebook, IconHeart, IconSparkles, IconStar, IconMenu2, IconX, IconLock, IconLogout, IconCalendarEvent, IconCut, IconBell } from "@tabler/icons-react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

const navItems = [
  { href: "/dashboard", label: "ホーム", icon: IconHome, locked: false },
  { href: "/dashboard/appointments", label: "予約管理", icon: IconCalendarEvent, locked: false },
  { href: "/dashboard/customers", label: "顧客管理", icon: IconUsers, locked: false },
  { href: "/dashboard/menus", label: "メニュー", icon: IconCut, locked: false },
  { href: "/dashboard/reminders", label: "リマインダー", icon: IconBell, locked: false },
  { href: "/dashboard/analytics", label: "分析", icon: IconChartBar, locked: false },
  { href: "/dashboard/journal", label: "ジャーナル", icon: IconNotebook, locked: false },
  { href: "/dashboard/settings", label: "設定", icon: IconSettings, locked: false },
];

function YummyLogo({ className }: { className?: string }) {
  return (
    <div className={`relative ${className}`}>
      <svg
        viewBox="0 0 70 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full"
      >
        {/* 左目 - 丸い点 */}
        <circle cx="12" cy="16" r="2.5" fill="currentColor" />
        
        {/* 右目 - 丸い点 */}
        <circle cx="24" cy="16" r="2.5" fill="currentColor" />
        
        {/* 笑顔の口の曲線 - ハートの中を通って右へ抜ける */}
        <path
          d="M4 26 Q18 36, 38 26 Q50 20, 62 26"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
          fill="none"
        />
        
        {/* ハート - 左半分 */}
        <path
          d="M50 26 Q40 18, 44 10 Q48 4, 52 8 Q56 12, 52 18"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
          fill="none"
        />
        
        {/* ハート - 右半分 */}
        <path
          d="M52 18 Q56 12, 60 8 Q66 4, 70 10 Q76 18, 64 26"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
          fill="none"
        />
      </svg>
    </div>
  );
}

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);

  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  };

  return (
    <>
      {/* モバイル用ハンバーガーボタン */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-white rounded-xl border-2 border-[#f8bbd9] shadow-md hover:bg-[#fff0f5] transition-colors"
      >
        {isOpen ? (
          <IconX className="w-6 h-6 text-[#5c3d4e]" />
        ) : (
          <IconMenu2 className="w-6 h-6 text-[#5c3d4e]" />
        )}
      </button>

      {/* オーバーレイ（モバイル用） */}
      {isOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/20 z-40"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* サイドバー */}
      <aside className={`
        fixed lg:sticky top-0 left-0 z-40
        w-72 h-screen
        bg-gradient-to-b from-[#fff5f8] to-[#ffe8f0] 
        border-r-2 border-[#f8bbd9]
        transform transition-transform duration-300 ease-in-out
        ${isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
      `}>
      {/* 装飾背景 */}
      <div className="absolute inset-0 bg-dots opacity-30 pointer-events-none" />
      
      {/* 装飾スター */}
      <div className="absolute top-20 right-4 opacity-20">
        <IconStar className="w-8 h-8 text-[#ffb347] fill-[#ffb347]" />
      </div>
      <div className="absolute bottom-32 left-4 opacity-20">
        <IconHeart className="w-6 h-6 text-[#ff6b9d] fill-[#ff6b9d]" />
      </div>
      
      {/* ロゴエリア */}
      <div className="relative p-6 flex items-center gap-3">
        <div className="relative">
          <div className="absolute -inset-1 bg-gradient-to-r from-[#ff8fab] to-[#f8a5c2] rounded-2xl blur opacity-30" />
          <div className="relative bg-white rounded-xl p-2 shadow-sm border-2 border-[#f8bbd9]">
            <YummyLogo className="w-10 h-10 text-[#ff6b9d]" />
          </div>
        </div>
        <div>
          <h2 className="text-2xl font-black text-[#5c3d4e] tracking-wide flex items-center gap-1">
            Yummy
            <IconSparkles className="w-4 h-4 text-[#ffb347]" />
          </h2>
          <p className="text-xs text-[#8b7082] font-medium">Customer Dashboard</p>
        </div>
      </div>
      
      {/* ナビゲーション */}
      <nav className="relative px-4 space-y-2 mt-4">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href));
          
          // ロックされている場合はクリック不可にする
          if (item.locked) {
            return (
              <div
                key={item.href}
                className="group relative flex items-center gap-3 px-4 py-3.5 rounded-2xl transition-all duration-300 text-[#c9b5be] cursor-not-allowed opacity-60"
              >
                <div className="p-1.5 rounded-xl transition-all bg-[#f5e8ed]">
                  <Icon className="w-5 h-5" />
                </div>
                <span className="font-bold">{item.label}</span>
                
                {/* 鍵アイコン */}
                <IconLock className="w-4 h-4 ml-auto text-[#c9b5be]" />
              </div>
            );
          }
          
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`group relative flex items-center gap-3 px-4 py-3.5 rounded-2xl transition-all duration-300 ${
                isActive
                  ? "bg-gradient-to-r from-[#ff8fab] to-[#f8a5c2] text-white shadow-lg shadow-[#f8a5c2]/30"
                  : "hover:bg-white/80 text-[#8b7082] hover:text-[#5c3d4e] hover:shadow-md"
              }`}
            >
              {/* アクティブインジケーター */}
              {isActive && (
                <div className="absolute -left-1 top-1/2 -translate-y-1/2 w-1.5 h-8 bg-[#ff6b9d] rounded-full shadow-md" />
              )}
              
              <div className={`p-1.5 rounded-xl transition-all ${
                isActive 
                  ? "bg-white/20" 
                  : "bg-[#fce4ec] group-hover:bg-[#f8bbd9]"
              }`}>
                <Icon className="w-5 h-5" />
              </div>
              <span className="font-bold">{item.label}</span>
              
              {/* ホバーハート */}
              {!isActive && (
                <IconHeart className="w-4 h-4 ml-auto opacity-0 group-hover:opacity-50 transition-opacity text-[#ff6b9d]" />
              )}
            </Link>
          );
        })}
      </nav>
      
      {/* ログアウトボタン */}
      <div className="absolute bottom-20 left-0 right-0 px-4">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-[#8b7082] hover:bg-white/80 hover:text-[#5c3d4e] transition-all"
        >
          <div className="p-1.5 rounded-xl bg-[#fce4ec]">
            <IconLogout className="w-5 h-5" />
          </div>
          <span className="font-bold">ログアウト</span>
        </button>
      </div>

      {/* 下部装飾 */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-2 text-[#c9a5b8]">
        <IconHeart className="w-4 h-4 fill-current" />
        <span className="text-xs font-medium">Made with love</span>
        <IconHeart className="w-4 h-4 fill-current" />
      </div>
    </aside>
    </>
  );
}
