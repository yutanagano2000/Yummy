"use client";

import { useState, useEffect, useRef } from "react";
import { IconSend, IconHeart, IconCalendar, IconLoader2 } from "@tabler/icons-react";

interface Journal {
  id: string;
  content: string;
  type: string;
  createdAt: string;
}

export function JournalChat() {
  const [journals, setJournals] = useState<Journal[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const currentDate = new Date();
  const formattedDate = currentDate.toLocaleDateString("ja-JP", {
    year: "numeric",
    month: "long",
    day: "numeric",
    weekday: "long",
  });

  useEffect(() => {
    async function fetchJournals() {
      try {
        const today = new Date().toISOString().split("T")[0];
        const res = await fetch(`/api/journals?date=${today}`);
        if (res.ok) {
          const data = await res.json();
          setJournals(data.journals);
        }
      } catch (error) {
        console.error("Failed to fetch journals:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchJournals();
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [journals]);

  const handleSend = async () => {
    if (!inputValue.trim() || sending) return;

    setSending(true);
    try {
      const res = await fetch("/api/journals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: inputValue.trim(), type: "text" }),
      });

      if (res.ok) {
        const data = await res.json();
        setJournals((prev) => [...prev, data.journal]);
        setInputValue("");
      }
    } catch (error) {
      console.error("Failed to send journal:", error);
    } finally {
      setSending(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    // IME変換中でない場合のみエンターで送信
    if (e.key === "Enter" && !e.nativeEvent.isComposing) {
      e.preventDefault();
      handleSend();
    }
  };

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString("ja-JP", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="h-full flex flex-col min-h-0">
      {/* 日付表示 */}
      <div className="flex-shrink-0 pt-1 mb-3 sm:mb-4 pb-3 sm:pb-4 border-b-2 border-dashed border-[#e8b4c8]">
        <div className="flex items-center gap-2 text-[#5c3d4e]">
          <IconCalendar className="w-4 h-4 sm:w-5 sm:h-5 text-[#ff6b9d] flex-shrink-0" />
          <span className="text-sm sm:text-base font-bold">{formattedDate}</span>
        </div>
      </div>

      {/* メッセージエリア */}
      <div className="flex-1 overflow-y-auto space-y-2 sm:space-y-3 mb-3 sm:mb-4 pr-1 sm:pr-2 min-h-0">
        {loading ? (
          <div className="flex items-center justify-center h-full">
            <IconLoader2 className="w-6 h-6 text-[#f8a5c2] animate-spin" />
          </div>
        ) : journals.length === 0 ? (
          <div className="flex items-center justify-center h-full text-center">
            <div>
              <p className="text-sm text-[#8b7082] mb-1">今日のジャーナルはまだありません</p>
              <p className="text-xs text-[#c9a5b8]">サロンでの気づきを記録しましょう</p>
            </div>
          </div>
        ) : (
          journals.map((journal) => (
            <div key={journal.id} className="flex justify-end">
              <div className="max-w-[90%] sm:max-w-[85%]">
                <div className="rounded-xl sm:rounded-2xl px-3 py-2 sm:px-4 sm:py-3 bg-gradient-to-r from-[#f8a5c2] to-[#ff8fab] text-white rounded-br-md">
                  <p className="text-xs sm:text-sm leading-relaxed">{journal.content}</p>
                </div>
                <span className="text-[10px] sm:text-xs text-[#8b7082] mt-0.5 sm:mt-1 block text-right">
                  {formatTime(journal.createdAt)}
                </span>
              </div>
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* 入力エリア */}
      <div className="flex-shrink-0 relative">
        <div className="flex items-center gap-1.5 sm:gap-2 bg-white rounded-xl sm:rounded-2xl border-2 border-[#e8b4c8] p-1.5 sm:p-2 shadow-sm">
          {/* 入力フィールド */}
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="今日の気づきを記録..."
            disabled={sending}
            className="flex-1 bg-transparent outline-none text-xs sm:text-sm text-[#5c3d4e] placeholder-[#c9a5b8] disabled:opacity-50 pl-2"
          />

          {/* 送信ボタン */}
          <button
            onClick={handleSend}
            disabled={!inputValue.trim() || sending}
            className={`px-3 py-1.5 sm:px-4 sm:py-2 rounded-lg sm:rounded-xl font-bold text-xs sm:text-sm flex items-center gap-0.5 sm:gap-1 transition-all ${
              inputValue.trim() && !sending
                ? "bg-gradient-to-r from-[#ff8fab] to-[#f8a5c2] text-white hover:shadow-md hover:scale-105"
                : "bg-[#e8b4c8] text-white cursor-not-allowed"
            }`}
          >
            {sending ? (
              <IconLoader2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 animate-spin" />
            ) : (
              <>
                <span className="hidden sm:inline">SEND</span>
                <span className="sm:hidden">送</span>
                <IconSend className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </>
            )}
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
