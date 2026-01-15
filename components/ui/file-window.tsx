"use client";

import { cn } from "@/lib/utils";
import { IconX, IconChevronLeft, IconChevronRight, IconRefresh, IconHeart, IconBrandTwitter, IconBrandInstagram } from "@tabler/icons-react";

interface FileWindowProps {
  title: string;
  children: React.ReactNode;
  className?: string;
  showSocialBar?: boolean;
}

export function FileWindow({ title, children, className, showSocialBar = true }: FileWindowProps) {
  return (
    <div className={cn(
      "rounded-3xl border-2 border-[#c98ba3] overflow-hidden",
      "bg-gradient-to-br from-[#ffe8f0] to-[#ffd6e7]",
      "shadow-[0_8px_32px_rgba(248,165,194,0.3)]",
      className
    )}>
      {/* ウィンドウヘッダー - タイトルバー */}
      <div className="bg-gradient-to-r from-[#ffb6d3] to-[#ffc8dc] px-3 sm:px-4 py-2 sm:py-2.5 flex items-center justify-between border-b border-[#e8b4c8]">
        <div className="flex items-center gap-2 sm:gap-3">
          <h2 className="text-sm sm:text-base font-black text-[#5c3d4e] tracking-widest uppercase">
            {title}
          </h2>
        </div>
        
        <div className="flex items-center gap-1 sm:gap-1.5">
          {/* ナビゲーションボタン */}
          <button className="text-[#5c3d4e] hover:text-[#ff6b9d] transition-colors text-base sm:text-lg font-bold">
            ‹
          </button>
          <button className="text-[#5c3d4e] hover:text-[#ff6b9d] transition-colors text-base sm:text-lg font-bold">
            ›
          </button>
          <button className="text-[#5c3d4e] hover:text-[#ff6b9d] transition-colors ml-1">
            <IconRefresh className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </button>
          
          {/* 閉じるボタン */}
          <button className="w-5 h-5 sm:w-6 sm:h-6 rounded-full border border-[#c98ba3] bg-[#ffeef5] flex items-center justify-center hover:bg-[#ffcdd2] transition-all ml-1 sm:ml-2">
            <IconX className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-[#5c3d4e]" />
          </button>
        </div>
      </div>
      
      {/* SNSリンクバー */}
      {showSocialBar && (
        <div className="bg-[#ffd6e7] px-3 sm:px-4 py-2 flex items-center gap-2 sm:gap-3 border-b border-[#e8b4c8] overflow-x-auto">
          <div className="flex items-center gap-1 px-2 sm:px-3 py-1 rounded-full border border-[#c98ba3] bg-white/50 text-[10px] sm:text-xs text-[#5c3d4e] whitespace-nowrap">
            <IconBrandTwitter className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
            <span className="hidden sm:inline">/ yummy_salon</span>
            <span className="sm:hidden">/ yummy</span>
          </div>
          <div className="flex items-center gap-1 px-2 sm:px-3 py-1 rounded-full border border-[#c98ba3] bg-white/50 text-[10px] sm:text-xs text-[#5c3d4e] whitespace-nowrap">
            <IconBrandInstagram className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
            <span className="hidden sm:inline">/ yummy_salon</span>
            <span className="sm:hidden">/ yummy</span>
          </div>
          <div className="flex items-center gap-1 px-2 sm:px-3 py-1 rounded-full border border-[#c98ba3] bg-white/50 text-[10px] sm:text-xs text-[#5c3d4e] whitespace-nowrap">
            <IconHeart className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-[#ff6b9d]" />
            <span>/ yummy</span>
          </div>
        </div>
      )}
      
      {/* ウィンドウコンテンツ - ドット柄 */}
      <div className="p-3 sm:p-4 lg:p-5 bg-[#fff0f5] bg-dots relative flex-1 flex flex-col min-h-0 overflow-hidden">
        {children}
      </div>
    </div>
  );
}

interface FileWindowCardProps {
  children: React.ReactNode;
  className?: string;
  variant?: "default" | "dashed" | "solid";
  hasBookmark?: boolean;
}

export function FileWindowCard({ children, className, variant = "default", hasBookmark = false }: FileWindowCardProps) {
  const borderStyle = variant === "dashed" 
    ? "border-dashed border-2 border-[#d4a5b9]" 
    : variant === "solid"
    ? "border-2 border-[#d4a5b9]"
    : "border-2 border-[#e8b4c8]";

  return (
    <div className={cn(
      "relative rounded-2xl bg-gradient-to-br from-white to-[#fff8fa] p-4",
      borderStyle,
      "shadow-sm hover:shadow-md transition-shadow",
      className
    )}>
      {hasBookmark && (
        <div className="ribbon">
          <IconHeart className="absolute top-2 left-1/2 -translate-x-1/2 w-3 h-3 text-white" />
        </div>
      )}
      {children}
    </div>
  );
}
