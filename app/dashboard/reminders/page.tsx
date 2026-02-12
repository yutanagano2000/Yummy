"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  IconBell, IconLoader2, IconCalendarEvent, IconCake, IconRepeat,
  IconUser, IconClock, IconAlertTriangle, IconCheck
} from "@tabler/icons-react";

interface VisitReminder {
  type: "revisit";
  customerId: string;
  customerName: string;
  daysElapsed: number;
  averageCycle: number;
  lastVisitDate: string;
  priority: "high" | "medium" | "low";
}

interface BirthdayReminder {
  type: "birthday";
  customerId: string;
  customerName: string;
  birthDate: string;
  daysUntil: number;
  age: number | null;
}

interface AppointmentReminder {
  type: "appointment";
  appointmentId: string;
  customerName: string;
  startTime: string;
  menuName: string;
  isToday: boolean;
}

type Reminder = VisitReminder | BirthdayReminder | AppointmentReminder;

interface Stats {
  total: number;
  revisit: number;
  birthday: number;
  appointment: number;
  highPriority: number;
}

export default function RemindersPage() {
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "revisit" | "birthday" | "appointment">("all");

  useEffect(() => {
    fetchReminders();
  }, []);

  const fetchReminders = async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/reminders");
      const data = await res.json();
      if (data.reminders) {
        setReminders(data.reminders);
        setStats(data.stats);
      }
    } catch (error) {
      console.error("Failed to fetch reminders:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const filteredReminders = reminders.filter((r) => {
    if (filter === "all") return true;
    return r.type === filter;
  });

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString("ja-JP", {
      month: "short",
      day: "numeric",
    });
  };

  const formatTime = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleTimeString("ja-JP", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getPriorityColor = (priority: "high" | "medium" | "low") => {
    switch (priority) {
      case "high":
        return "bg-red-100 text-red-700 border-red-200";
      case "medium":
        return "bg-yellow-100 text-yellow-700 border-yellow-200";
      case "low":
        return "bg-green-100 text-green-700 border-green-200";
    }
  };

  return (
    <div className="space-y-6">
      {/* ヘッダー */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h1 className="text-2xl font-black text-[#5c3d4e] flex items-center gap-2">
          <IconBell className="w-6 h-6 text-[#ff6b9d]" />
          リマインダー
        </h1>
      </div>

      {/* 統計カード */}
      {stats && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <button
            onClick={() => setFilter("all")}
            className={`bg-white rounded-xl border-2 p-4 text-left transition-all ${
              filter === "all" ? "border-[#ff8fab] shadow-md" : "border-[#e8b4c8] hover:border-[#f8a5c2]"
            }`}
          >
            <p className="text-xs text-[#8b7082] mb-1">すべて</p>
            <p className="text-2xl font-black text-[#5c3d4e]">{stats.total}</p>
          </button>
          <button
            onClick={() => setFilter("appointment")}
            className={`bg-white rounded-xl border-2 p-4 text-left transition-all ${
              filter === "appointment" ? "border-[#ff8fab] shadow-md" : "border-[#e8b4c8] hover:border-[#f8a5c2]"
            }`}
          >
            <p className="text-xs text-[#8b7082] mb-1 flex items-center gap-1">
              <IconCalendarEvent className="w-3 h-3" />
              予約
            </p>
            <p className="text-2xl font-black text-[#5c3d4e]">{stats.appointment}</p>
          </button>
          <button
            onClick={() => setFilter("birthday")}
            className={`bg-white rounded-xl border-2 p-4 text-left transition-all ${
              filter === "birthday" ? "border-[#ff8fab] shadow-md" : "border-[#e8b4c8] hover:border-[#f8a5c2]"
            }`}
          >
            <p className="text-xs text-[#8b7082] mb-1 flex items-center gap-1">
              <IconCake className="w-3 h-3" />
              誕生日
            </p>
            <p className="text-2xl font-black text-[#5c3d4e]">{stats.birthday}</p>
          </button>
          <button
            onClick={() => setFilter("revisit")}
            className={`bg-white rounded-xl border-2 p-4 text-left transition-all ${
              filter === "revisit" ? "border-[#ff8fab] shadow-md" : "border-[#e8b4c8] hover:border-[#f8a5c2]"
            }`}
          >
            <p className="text-xs text-[#8b7082] mb-1 flex items-center gap-1">
              <IconRepeat className="w-3 h-3" />
              再来店
            </p>
            <p className="text-2xl font-black text-[#5c3d4e]">
              {stats.revisit}
              {stats.highPriority > 0 && (
                <span className="text-sm text-red-500 ml-2">
                  ({stats.highPriority}件緊急)
                </span>
              )}
            </p>
          </button>
        </div>
      )}

      {/* リマインダーリスト */}
      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <IconLoader2 className="w-8 h-8 text-[#f8a5c2] animate-spin" />
        </div>
      ) : filteredReminders.length === 0 ? (
        <div className="text-center py-12">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-[#fce4ec] mb-4">
            <IconCheck className="w-8 h-8 text-[#ff6b9d]" />
          </div>
          <p className="text-[#8b7082]">
            {filter === "all" ? "リマインダーはありません" : `${filter === "appointment" ? "予約" : filter === "birthday" ? "誕生日" : "再来店"}のリマインダーはありません`}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredReminders.map((reminder, index) => (
            <div key={`${reminder.type}-${index}`}>
              {reminder.type === "appointment" && (
                <Link
                  href={`/dashboard/appointments/${(reminder as AppointmentReminder).appointmentId}/edit`}
                  className={`block bg-white rounded-2xl border-2 p-4 transition-all hover:shadow-md ${
                    (reminder as AppointmentReminder).isToday
                      ? "border-blue-300 bg-blue-50"
                      : "border-[#e8b4c8] hover:border-[#f8a5c2]"
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div className={`p-3 rounded-xl ${
                      (reminder as AppointmentReminder).isToday
                        ? "bg-blue-100"
                        : "bg-[#fce4ec]"
                    }`}>
                      <IconCalendarEvent className={`w-6 h-6 ${
                        (reminder as AppointmentReminder).isToday
                          ? "text-blue-600"
                          : "text-[#ff6b9d]"
                      }`} />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-bold text-[#5c3d4e]">
                          {(reminder as AppointmentReminder).customerName}様
                        </span>
                        {(reminder as AppointmentReminder).isToday && (
                          <span className="px-2 py-0.5 text-xs font-bold bg-blue-500 text-white rounded-full">
                            今日
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-3 text-sm text-[#8b7082]">
                        <span className="flex items-center gap-1">
                          <IconClock className="w-4 h-4" />
                          {formatTime((reminder as AppointmentReminder).startTime)}
                        </span>
                        <span>{(reminder as AppointmentReminder).menuName}</span>
                      </div>
                    </div>
                  </div>
                </Link>
              )}

              {reminder.type === "birthday" && (
                <Link
                  href={`/dashboard/customers/${(reminder as BirthdayReminder).customerId}`}
                  className={`block bg-white rounded-2xl border-2 p-4 transition-all hover:shadow-md ${
                    (reminder as BirthdayReminder).daysUntil === 0
                      ? "border-pink-300 bg-pink-50"
                      : "border-[#e8b4c8] hover:border-[#f8a5c2]"
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div className={`p-3 rounded-xl ${
                      (reminder as BirthdayReminder).daysUntil === 0
                        ? "bg-pink-200"
                        : "bg-[#fce4ec]"
                    }`}>
                      <IconCake className="w-6 h-6 text-[#ff6b9d]" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-bold text-[#5c3d4e]">
                          {(reminder as BirthdayReminder).customerName}様
                        </span>
                        {(reminder as BirthdayReminder).daysUntil === 0 ? (
                          <span className="px-2 py-0.5 text-xs font-bold bg-gradient-to-r from-[#ff8fab] to-[#f8a5c2] text-white rounded-full">
                            今日が誕生日！
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 text-xs font-bold bg-[#fce4ec] text-[#5c3d4e] rounded-full">
                            あと{(reminder as BirthdayReminder).daysUntil}日
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-[#8b7082]">
                        {formatDate((reminder as BirthdayReminder).birthDate)}
                        {(reminder as BirthdayReminder).age && ` (${(reminder as BirthdayReminder).age}歳)`}
                      </p>
                    </div>
                  </div>
                </Link>
              )}

              {reminder.type === "revisit" && (
                <Link
                  href={`/dashboard/customers/${(reminder as VisitReminder).customerId}`}
                  className={`block bg-white rounded-2xl border-2 p-4 transition-all hover:shadow-md ${
                    getPriorityColor((reminder as VisitReminder).priority).includes("red")
                      ? "border-red-200"
                      : "border-[#e8b4c8] hover:border-[#f8a5c2]"
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div className={`p-3 rounded-xl ${
                      (reminder as VisitReminder).priority === "high"
                        ? "bg-red-100"
                        : (reminder as VisitReminder).priority === "medium"
                        ? "bg-yellow-100"
                        : "bg-[#fce4ec]"
                    }`}>
                      {(reminder as VisitReminder).priority === "high" ? (
                        <IconAlertTriangle className="w-6 h-6 text-red-500" />
                      ) : (
                        <IconRepeat className={`w-6 h-6 ${
                          (reminder as VisitReminder).priority === "medium"
                            ? "text-yellow-600"
                            : "text-[#ff6b9d]"
                        }`} />
                      )}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-bold text-[#5c3d4e]">
                          {(reminder as VisitReminder).customerName}様
                        </span>
                        <span className={`px-2 py-0.5 text-xs font-bold rounded-full ${
                          getPriorityColor((reminder as VisitReminder).priority)
                        }`}>
                          {(reminder as VisitReminder).priority === "high"
                            ? "要対応"
                            : (reminder as VisitReminder).priority === "medium"
                            ? "注意"
                            : "確認"}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 text-sm text-[#8b7082]">
                        <span>
                          最終来店から{(reminder as VisitReminder).daysElapsed}日経過
                        </span>
                        <span className="text-xs">
                          (通常サイクル: {(reminder as VisitReminder).averageCycle}日)
                        </span>
                      </div>
                    </div>
                  </div>
                </Link>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
