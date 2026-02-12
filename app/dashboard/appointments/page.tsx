"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  IconPlus, IconCalendarEvent, IconClock, IconUser, IconChevronLeft, IconChevronRight,
  IconLoader2, IconCheck, IconX, IconEdit, IconTrash
} from "@tabler/icons-react";
import { Button } from "@/components/ui/button";

interface Customer {
  id: string;
  name: string;
  nameKana: string | null;
  phone: string | null;
}

interface Appointment {
  id: string;
  customerId: string | null;
  customer: Customer | null;
  customerName: string | null;
  startTime: string;
  endTime: string | null;
  menuName: string;
  memo: string | null;
  status: "scheduled" | "completed" | "cancelled";
  createdAt: string;
}

const statusLabels = {
  scheduled: { label: "予約中", color: "bg-blue-100 text-blue-700" },
  completed: { label: "完了", color: "bg-green-100 text-green-700" },
  cancelled: { label: "キャンセル", color: "bg-gray-100 text-gray-500" },
};

export default function AppointmentsPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [view, setView] = useState<"day" | "week">("day");

  useEffect(() => {
    fetchAppointments();
  }, [selectedDate, view]);

  const fetchAppointments = async () => {
    setIsLoading(true);
    try {
      let url = "/api/appointments?";

      if (view === "day") {
        const dateStr = selectedDate.toISOString().split("T")[0];
        url += `date=${dateStr}`;
      } else {
        // 週の開始日を日曜日の0:00に設定
        const startOfWeek = new Date(selectedDate);
        startOfWeek.setDate(startOfWeek.getDate() - startOfWeek.getDay());
        startOfWeek.setHours(0, 0, 0, 0);
        // 週の終了日を翌週日曜日の0:00に設定（7日後）
        const endOfWeek = new Date(startOfWeek);
        endOfWeek.setDate(endOfWeek.getDate() + 7);
        url += `startDate=${startOfWeek.toISOString()}&endDate=${endOfWeek.toISOString()}`;
      }

      const res = await fetch(url);
      const data = await res.json();
      if (data.appointments) {
        setAppointments(data.appointments);
      }
    } catch (error) {
      console.error("Failed to fetch appointments:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleStatusChange = async (id: string, status: "completed" | "cancelled") => {
    try {
      const res = await fetch(`/api/appointments/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });

      if (res.ok) {
        fetchAppointments();
      }
    } catch (error) {
      console.error("Failed to update appointment:", error);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("この予約を削除しますか？")) return;

    try {
      const res = await fetch(`/api/appointments/${id}`, {
        method: "DELETE",
      });

      if (res.ok) {
        fetchAppointments();
      }
    } catch (error) {
      console.error("Failed to delete appointment:", error);
    }
  };

  const goToPreviousDay = () => {
    const newDate = new Date(selectedDate);
    newDate.setDate(newDate.getDate() - (view === "day" ? 1 : 7));
    setSelectedDate(newDate);
  };

  const goToNextDay = () => {
    const newDate = new Date(selectedDate);
    newDate.setDate(newDate.getDate() + (view === "day" ? 1 : 7));
    setSelectedDate(newDate);
  };

  const goToToday = () => {
    setSelectedDate(new Date());
  };

  const formatDate = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth() + 1;
    const day = date.getDate();
    const weekDay = ["日", "月", "火", "水", "木", "金", "土"][date.getDay()];
    return `${year}年${month}月${day}日（${weekDay}）`;
  };

  const formatTime = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleTimeString("ja-JP", { hour: "2-digit", minute: "2-digit" });
  };

  const getCustomerName = (appointment: Appointment) => {
    if (appointment.customer) {
      return appointment.customer.name;
    }
    return appointment.customerName || "未登録顧客";
  };

  return (
    <div className="space-y-6">
      {/* ヘッダー */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h1 className="text-2xl font-black text-[#5c3d4e] flex items-center gap-2">
          <IconCalendarEvent className="w-6 h-6 text-[#ff6b9d]" />
          予約管理
        </h1>
        <Link href="/dashboard/appointments/new">
          <Button className="bg-gradient-to-r from-[#ff8fab] to-[#f8a5c2] hover:from-[#ff7a9e] hover:to-[#f596b5] text-white font-bold">
            <IconPlus className="w-4 h-4 mr-1" />
            新規予約
          </Button>
        </Link>
      </div>

      {/* 日付ナビゲーション */}
      <div className="bg-white rounded-2xl border-2 border-[#e8b4c8] p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button
              onClick={goToPreviousDay}
              className="p-2 hover:bg-[#fff0f5] rounded-xl transition-colors"
            >
              <IconChevronLeft className="w-5 h-5 text-[#5c3d4e]" />
            </button>
            <h2 className="text-lg font-bold text-[#5c3d4e] min-w-[200px] text-center">
              {formatDate(selectedDate)}
            </h2>
            <button
              onClick={goToNextDay}
              className="p-2 hover:bg-[#fff0f5] rounded-xl transition-colors"
            >
              <IconChevronRight className="w-5 h-5 text-[#5c3d4e]" />
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={goToToday}
              className="px-3 py-1.5 text-sm font-bold text-[#ff6b9d] hover:bg-[#fff0f5] rounded-xl transition-colors"
            >
              今日
            </button>
            <div className="flex bg-[#f5f5f5] rounded-xl p-1">
              <button
                onClick={() => setView("day")}
                className={`px-3 py-1.5 text-sm font-bold rounded-lg transition-colors ${
                  view === "day"
                    ? "bg-white text-[#5c3d4e] shadow-sm"
                    : "text-[#8b7082]"
                }`}
              >
                日
              </button>
              <button
                onClick={() => setView("week")}
                className={`px-3 py-1.5 text-sm font-bold rounded-lg transition-colors ${
                  view === "week"
                    ? "bg-white text-[#5c3d4e] shadow-sm"
                    : "text-[#8b7082]"
                }`}
              >
                週
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 予約リスト */}
      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <IconLoader2 className="w-8 h-8 text-[#f8a5c2] animate-spin" />
        </div>
      ) : appointments.length === 0 ? (
        <div className="text-center py-12">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-[#fce4ec] mb-4">
            <IconCalendarEvent className="w-8 h-8 text-[#ff6b9d]" />
          </div>
          <p className="text-[#8b7082] mb-4">予約がありません</p>
          <Link href="/dashboard/appointments/new">
            <Button className="bg-gradient-to-r from-[#ff8fab] to-[#f8a5c2] text-white font-bold">
              <IconPlus className="w-4 h-4 mr-1" />
              予約を追加
            </Button>
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {appointments.map((appointment) => (
            <div
              key={appointment.id}
              className={`bg-white rounded-2xl border-2 p-4 transition-all ${
                appointment.status === "cancelled"
                  ? "border-gray-200 opacity-60"
                  : "border-[#e8b4c8] hover:shadow-md hover:border-[#f8a5c2]"
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-4">
                  {/* 時間 */}
                  <div className="text-center min-w-[60px]">
                    <div className="text-lg font-black text-[#5c3d4e]">
                      {formatTime(appointment.startTime)}
                    </div>
                    {appointment.endTime && (
                      <div className="text-xs text-[#8b7082]">
                        〜{formatTime(appointment.endTime)}
                      </div>
                    )}
                  </div>

                  {/* 詳細 */}
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-bold text-[#5c3d4e]">
                        {getCustomerName(appointment)}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                          statusLabels[appointment.status].color
                        }`}
                      >
                        {statusLabels[appointment.status].label}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 text-sm text-[#8b7082]">
                      <span className="flex items-center gap-1">
                        <IconClock className="w-4 h-4" />
                        {appointment.menuName}
                      </span>
                      {appointment.customer?.phone && (
                        <span className="flex items-center gap-1">
                          <IconUser className="w-4 h-4" />
                          {appointment.customer.phone}
                        </span>
                      )}
                    </div>
                    {appointment.memo && (
                      <p className="mt-2 text-sm text-[#8b7082] bg-[#fff5f8] px-3 py-2 rounded-lg">
                        {appointment.memo}
                      </p>
                    )}
                  </div>
                </div>

                {/* アクション */}
                <div className="flex items-center gap-1">
                  {appointment.status === "scheduled" && (
                    <>
                      <button
                        onClick={() => handleStatusChange(appointment.id, "completed")}
                        className="p-2 hover:bg-green-50 rounded-lg transition-colors"
                        title="完了にする"
                      >
                        <IconCheck className="w-5 h-5 text-green-600" />
                      </button>
                      <button
                        onClick={() => handleStatusChange(appointment.id, "cancelled")}
                        className="p-2 hover:bg-red-50 rounded-lg transition-colors"
                        title="キャンセル"
                      >
                        <IconX className="w-5 h-5 text-red-400" />
                      </button>
                    </>
                  )}
                  <Link href={`/dashboard/appointments/${appointment.id}/edit`}>
                    <button className="p-2 hover:bg-[#fff0f5] rounded-lg transition-colors">
                      <IconEdit className="w-5 h-5 text-[#8b7082]" />
                    </button>
                  </Link>
                  <button
                    onClick={() => handleDelete(appointment.id)}
                    className="p-2 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    <IconTrash className="w-5 h-5 text-red-400" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
