"use client";

import Link from "next/link";
import { IconCalendarEvent, IconClock } from "@tabler/icons-react";
import { DashboardCard } from "./DashboardCard";
import { Appointment } from "./_types";

interface Props {
  appointments: Appointment[];
}

export function TodayAppointmentsCard({ appointments }: Props) {
  const formatTime = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleTimeString("ja-JP", { hour: "2-digit", minute: "2-digit" });
  };

  const getCustomerName = (apt: Appointment) => {
    if (apt.customer) return apt.customer.name;
    return apt.customerName || "未登録顧客";
  };

  const scheduledAppointments = appointments.filter((a) => a.status === "scheduled");

  return (
    <DashboardCard title="今日の予約" icon={IconCalendarEvent} hasBookmark className="md:col-span-2">
      <div className="space-y-2 sm:space-y-3">
        {scheduledAppointments.length === 0 ? (
          <div className="text-center py-4">
            <p className="text-sm text-[#8b7082] mb-3">今日の予約はありません</p>
            <Link
              href="/dashboard/appointments/new"
              className="inline-flex items-center gap-1 px-4 py-2 bg-gradient-to-r from-[#ff8fab] to-[#f8a5c2] text-white text-sm font-bold rounded-xl hover:opacity-90 transition-opacity"
            >
              予約を追加
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 sm:gap-3">
            {scheduledAppointments.slice(0, 6).map((apt) => (
              <Link
                key={apt.id}
                href={`/dashboard/appointments/${apt.id}/edit`}
                className="flex items-center gap-3 p-3 rounded-xl border-2 border-[#e8b4c8] hover:border-[#f8a5c2] hover:bg-[#fff5f8] transition-all"
              >
                <div className="text-center min-w-[50px]">
                  <div className="text-sm font-black text-[#5c3d4e]">
                    {formatTime(apt.startTime)}
                  </div>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-[#5c3d4e] truncate">
                    {getCustomerName(apt)}様
                  </p>
                  <p className="text-xs text-[#8b7082] truncate flex items-center gap-1">
                    <IconClock className="w-3 h-3" />
                    {apt.menuName}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
        {scheduledAppointments.length > 6 && (
          <Link
            href="/dashboard/appointments"
            className="block text-center text-sm font-bold text-[#ff6b9d] hover:underline mt-2"
          >
            すべての予約を見る（{scheduledAppointments.length}件）
          </Link>
        )}
      </div>
    </DashboardCard>
  );
}
