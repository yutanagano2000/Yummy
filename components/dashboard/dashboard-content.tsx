"use client";

import { useEffect, useState } from "react";
import { IconCalendar, IconTarget, IconCrown, IconRepeat, IconCalendarEvent } from "@tabler/icons-react";
import {
  DashboardData,
  Appointment,
  LoadingCard,
  RecentCustomersCard,
  SalesTargetCard,
  LoyalCustomersCard,
  RepeatCustomersCard,
  TodayAppointmentsCard,
} from "./_components";

export function DashboardContent() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchDashboard() {
      try {
        const results = await Promise.allSettled([
          fetch("/api/dashboard"),
          fetch(`/api/appointments?date=${new Date().toISOString().split("T")[0]}`),
        ]);

        const [dashboardResult, appointmentsResult] = results;

        if (dashboardResult.status === "fulfilled" && dashboardResult.value.ok) {
          const dashboardJson = await dashboardResult.value.json();
          setData(dashboardJson);
        } else {
          throw new Error("データの取得に失敗しました");
        }

        if (appointmentsResult.status === "fulfilled" && appointmentsResult.value.ok) {
          const appointmentsJson = await appointmentsResult.value.json();
          setAppointments(appointmentsJson.appointments || []);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "エラーが発生しました");
      } finally {
        setLoading(false);
      }
    }

    fetchDashboard();
  }, []);

  if (loading) {
    return (
      <div className="h-full flex flex-col min-h-0">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4 flex-1 min-h-0 overflow-y-auto md:overflow-hidden">
          <LoadingCard title="今日の予約" icon={IconCalendarEvent} />
          <LoadingCard title="売上目標" icon={IconTarget} />
          <LoadingCard title="最近のお客様" icon={IconCalendar} />
          <LoadingCard title="ロイヤル顧客" icon={IconCrown} />
          <LoadingCard title="再訪顧客" icon={IconRepeat} />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-center">
          <p className="text-[#5c3d4e] font-bold mb-2">データを読み込めませんでした</p>
          <p className="text-sm text-[#8b7082]">{error}</p>
        </div>
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="h-full flex flex-col min-h-0">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4 flex-1 min-h-0 overflow-y-auto md:overflow-hidden">
        <TodayAppointmentsCard appointments={appointments} />
        <SalesTargetCard salesTarget={data.salesTarget} />
        <RecentCustomersCard customers={data.recentCustomers} />
        <LoyalCustomersCard customers={data.loyalCustomers} />
        <RepeatCustomersCard customers={data.revisitCustomers} />
      </div>
    </div>
  );
}
