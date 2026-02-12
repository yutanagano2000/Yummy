"use client";

import { useState, useEffect, useRef } from "react";
import { FileWindow } from "@/components/ui/file-window";
import { VoiceRecorder } from "@/components/dashboard/voice-recorder";
import {
  IconSend,
  IconHeart,
  IconCalendar,
  IconLoader2,
  IconChevronLeft,
  IconChevronRight,
  IconMicrophone,
} from "@tabler/icons-react";

interface Journal {
  id: string;
  content: string;
  type: string;
  createdAt: string;
}

export default function JournalPage() {
  const [journals, setJournals] = useState<Journal[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const formattedDate = selectedDate.toLocaleDateString("ja-JP", {
    year: "numeric",
    month: "long",
    day: "numeric",
    weekday: "long",
  });

  const isToday = selectedDate.toDateString() === new Date().toDateString();

  useEffect(() => {
    async function fetchJournals() {
      setLoading(true);
      try {
        const dateStr = selectedDate.toISOString().split("T")[0];
        const res = await fetch(`/api/journals?date=${dateStr}`);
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
  }, [selectedDate]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [journals]);

  const handleSend = async () => {
    if (!inputValue.trim() || sending || !isToday) return;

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

  const handleVoiceTranscribed = async (text: string) => {
    if (!text.trim() || !isToday) return;

    setSending(true);
    try {
      const res = await fetch("/api/journals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: text.trim(), type: "voice" }),
      });

      if (res.ok) {
        const data = await res.json();
        setJournals((prev) => [...prev, data.journal]);
      }
    } catch (error) {
      console.error("Failed to send voice journal:", error);
    } finally {
      setSending(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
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

  const goToPreviousDay = () => {
    const newDate = new Date(selectedDate);
    newDate.setDate(newDate.getDate() - 1);
    setSelectedDate(newDate);
  };

  const goToNextDay = () => {
    const newDate = new Date(selectedDate);
    newDate.setDate(newDate.getDate() + 1);
    if (newDate <= new Date()) {
      setSelectedDate(newDate);
    }
  };

  const goToToday = () => {
    setSelectedDate(new Date());
  };

  return (
    <FileWindow title="JOURNAL" className="flex-1 flex flex-col min-h-0">
      <div className="flex flex-col h-full">
        {/* ヘッダー */}
        <div className="flex-shrink-0 mb-4">
          <div className="flex items-center justify-between">
            <h1 className="text-xl sm:text-2xl font-black text-[#5c3d4e] flex items-center gap-2">
              <IconHeart className="w-5 h-5 sm:w-6 sm:h-6 text-[#ff6b9d]" />
              ジャーナル
            </h1>
            {!isToday && (
              <button
                onClick={goToToday}
                className="px-3 py-1 rounded-full text-sm font-bold bg-gradient-to-r from-[#ff8fab] to-[#f8a5c2] text-white hover:shadow-md transition-all"
              >
                今日へ戻る
              </button>
            )}
          </div>
          <p className="text-sm text-[#8b7082] mt-1">サロンでの気づきや出来事を記録しましょう</p>
        </div>

        {/* 日付ナビゲーション */}
        <div className="flex-shrink-0 mb-4 pb-4 border-b-2 border-dashed border-[#e8b4c8]">
          <div className="flex items-center justify-between">
            <button
              onClick={goToPreviousDay}
              className="p-2 rounded-full hover:bg-[#fce4ec] transition-colors text-[#8b7082] hover:text-[#ff6b9d]"
            >
              <IconChevronLeft className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-[#5c3d4e]">
              <IconCalendar className="w-5 h-5 text-[#ff6b9d]" />
              <span className="text-base font-bold">{formattedDate}</span>
              {isToday && (
                <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-[#ff8fab] text-white">
                  今日
                </span>
              )}
            </div>
            <button
              onClick={goToNextDay}
              disabled={isToday}
              className={`p-2 rounded-full transition-colors ${
                isToday
                  ? "text-[#d4a5b9] cursor-not-allowed"
                  : "hover:bg-[#fce4ec] text-[#8b7082] hover:text-[#ff6b9d]"
              }`}
            >
              <IconChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* メッセージエリア */}
        <div className="flex-1 overflow-y-auto space-y-3 mb-4 pr-2 min-h-0">
          {loading ? (
            <div className="flex items-center justify-center h-full">
              <IconLoader2 className="w-8 h-8 text-[#f8a5c2] animate-spin" />
            </div>
          ) : journals.length === 0 ? (
            <div className="flex items-center justify-center h-full text-center">
              <div>
                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-[#fce4ec] flex items-center justify-center">
                  <IconHeart className="w-8 h-8 text-[#f8a5c2]" />
                </div>
                <p className="text-base text-[#8b7082] mb-1">
                  {isToday ? "今日のジャーナルはまだありません" : "この日の記録はありません"}
                </p>
                {isToday && (
                  <p className="text-sm text-[#c9a5b8]">下の入力欄から記録を始めましょう</p>
                )}
              </div>
            </div>
          ) : (
            journals.map((journal) => (
              <div key={journal.id} className="flex justify-end">
                <div className="max-w-[80%]">
                  <div className="rounded-2xl px-4 py-3 bg-gradient-to-r from-[#f8a5c2] to-[#ff8fab] text-white rounded-br-md shadow-sm">
                    <p className="text-sm leading-relaxed">{journal.content}</p>
                    {journal.type === "voice" && (
                      <div className="flex items-center gap-1 mt-2 text-xs opacity-70">
                        <IconMicrophone className="w-3 h-3" />
                        <span>音声入力</span>
                      </div>
                    )}
                  </div>
                  <span className="text-xs text-[#8b7082] mt-1 block text-right">
                    {formatTime(journal.createdAt)}
                  </span>
                </div>
              </div>
            ))
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* 入力エリア */}
        {isToday ? (
          <div className="flex-shrink-0 relative">
            <div className="flex items-center gap-2 bg-white rounded-2xl border-2 border-[#e8b4c8] p-2 shadow-sm">
              <div className="flex items-center gap-1 pl-2">
                <VoiceRecorder onTranscribed={handleVoiceTranscribed} disabled={sending} />
              </div>

              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="今日の気づきを記録..."
                disabled={sending}
                className="flex-1 bg-transparent outline-none text-sm text-[#5c3d4e] placeholder-[#c9a5b8] disabled:opacity-50"
              />

              <button
                onClick={handleSend}
                disabled={!inputValue.trim() || sending}
                className={`px-4 py-2 rounded-xl font-bold text-sm flex items-center gap-1 transition-all ${
                  inputValue.trim() && !sending
                    ? "bg-gradient-to-r from-[#ff8fab] to-[#f8a5c2] text-white hover:shadow-md hover:scale-105"
                    : "bg-[#e8b4c8] text-white cursor-not-allowed"
                }`}
              >
                {sending ? (
                  <IconLoader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <span>送信</span>
                    <IconSend className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </div>
        ) : (
          <div className="flex-shrink-0 text-center py-4 bg-[#fff0f5] rounded-2xl border-2 border-dashed border-[#e8b4c8]">
            <p className="text-sm text-[#8b7082]">過去の日付には記録を追加できません</p>
          </div>
        )}
      </div>
    </FileWindow>
  );
}
