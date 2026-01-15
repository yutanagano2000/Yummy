"use client";

import { useState } from "react";
import { IconSend, IconHeart, IconPhoto, IconMoodSmile, IconPaperclip, IconCalendar } from "@tabler/icons-react";

interface Message {
  id: number;
  text: string;
  timestamp: string;
  isUser: boolean;
  avatar?: string;
}

const initialMessages: Message[] = [
  {
    id: 1,
    text: "今日のサロンワーク、とても充実していました！✨",
    timestamp: "09:30",
    isUser: true,
  },
  {
    id: 2,
    text: "新規のお客様が3名来店されて、みなさんとても喜んでくださいました💕",
    timestamp: "12:45",
    isUser: true,
  },
  {
    id: 3,
    text: "午後の予約も順調に進んでいます。田中様のカラーがとても綺麗に仕上がりました！",
    timestamp: "15:20",
    isUser: true,
  },
];

export function JournalChat() {
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [inputValue, setInputValue] = useState("");

  // システム日付を取得
  const currentDate = new Date();
  const formattedDate = currentDate.toLocaleDateString("ja-JP", {
    year: "numeric",
    month: "long",
    day: "numeric",
    weekday: "long",
  });

  const handleSend = () => {
    if (!inputValue.trim()) return;
    
    const newMessage: Message = {
      id: messages.length + 1,
      text: inputValue,
      timestamp: new Date().toLocaleTimeString("ja-JP", { hour: "2-digit", minute: "2-digit" }),
      isUser: true,
    };
    
    setMessages([...messages, newMessage]);
    setInputValue("");
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="h-full flex flex-col min-h-0">
      {/* 日付表示 */}
      <div className="flex-shrink-0 mb-3 sm:mb-4 pb-3 sm:pb-4 border-b-2 border-dashed border-[#e8b4c8]">
        <div className="flex items-center gap-2 text-[#5c3d4e]">
          <IconCalendar className="w-4 h-4 sm:w-5 sm:h-5 text-[#ff6b9d]" />
          <span className="text-sm sm:text-base font-bold">{formattedDate}</span>
        </div>
      </div>

      {/* メッセージエリア */}
      <div className="flex-1 overflow-y-auto space-y-2 sm:space-y-3 mb-3 sm:mb-4 pr-1 sm:pr-2 min-h-0">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex ${message.isUser ? "justify-end" : "justify-start"}`}
          >
            <div className={`max-w-[90%] sm:max-w-[85%] ${message.isUser ? "order-2" : "order-1"}`}>
              <div
                className={`rounded-xl sm:rounded-2xl px-3 py-2 sm:px-4 sm:py-3 ${
                  message.isUser
                    ? "bg-gradient-to-r from-[#f8a5c2] to-[#ff8fab] text-white rounded-br-md"
                    : "bg-white border-2 border-[#e8b4c8] text-[#5c3d4e] rounded-bl-md"
                }`}
              >
                <p className="text-xs sm:text-sm leading-relaxed">{message.text}</p>
              </div>
              <span className={`text-[10px] sm:text-xs text-[#8b7082] mt-0.5 sm:mt-1 block ${message.isUser ? "text-right" : "text-left"}`}>
                {message.timestamp}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* 入力エリア */}
      <div className="flex-shrink-0 relative">
        <div className="flex items-center gap-1.5 sm:gap-2 bg-white rounded-xl sm:rounded-2xl border-2 border-[#e8b4c8] p-1.5 sm:p-2 shadow-sm">
          {/* アクションボタン */}
          <div className="flex items-center gap-0.5 sm:gap-1 pl-1 sm:pl-2">
            <button className="p-1 sm:p-1.5 rounded-full hover:bg-[#fce4ec] transition-colors text-[#8b7082] hover:text-[#ff6b9d]">
              <IconPhoto className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
            <button className="p-1 sm:p-1.5 rounded-full hover:bg-[#fce4ec] transition-colors text-[#8b7082] hover:text-[#ff6b9d]">
              <IconPaperclip className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
            <button className="p-1 sm:p-1.5 rounded-full hover:bg-[#fce4ec] transition-colors text-[#8b7082] hover:text-[#ff6b9d]">
              <IconMoodSmile className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
          </div>
          
          {/* 入力フィールド */}
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type something..."
            className="flex-1 bg-transparent outline-none text-xs sm:text-sm text-[#5c3d4e] placeholder-[#c9a5b8]"
          />
          
          {/* 送信ボタン */}
          <button
            onClick={handleSend}
            className="bg-gradient-to-r from-[#ff8fab] to-[#f8a5c2] text-white px-3 py-1.5 sm:px-4 sm:py-2 rounded-lg sm:rounded-xl font-bold text-xs sm:text-sm hover:shadow-md hover:scale-105 transition-all flex items-center gap-0.5 sm:gap-1"
          >
            <span className="hidden sm:inline">SEND</span>
            <span className="sm:hidden">送</span>
            <IconSend className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </button>
        </div>
        
        {/* ハートアイコン装飾 */}
        <div className="absolute -bottom-2 -right-2 sm:-bottom-3 sm:-right-3">
          <div className="bg-white rounded-md sm:rounded-lg border-2 border-[#e8b4c8] p-1 sm:p-1.5 shadow-sm">
            <IconHeart className="w-3 h-3 sm:w-4 sm:h-4 text-[#ff6b9d] fill-[#ff6b9d]" />
          </div>
        </div>
      </div>
    </div>
  );
}
