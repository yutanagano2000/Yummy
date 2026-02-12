import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/db";

interface SalesData {
  date: string;
  amount: number;
  count: number;
}

interface MenuStats {
  menuName: string;
  count: number;
  totalAmount: number;
  averageAmount: number;
}

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "認証が必要です" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const period = searchParams.get("period") || "monthly"; // daily, weekly, monthly
    const startDateParam = searchParams.get("startDate");
    const endDateParam = searchParams.get("endDate");

    const now = new Date();
    let startDate: Date;
    let endDate: Date = new Date(now);

    // 期間に基づいてデフォルトの範囲を設定
    if (startDateParam && endDateParam) {
      startDate = new Date(startDateParam);
      endDate = new Date(endDateParam);
    } else {
      switch (period) {
        case "daily":
          // 過去30日
          startDate = new Date(now);
          startDate.setDate(startDate.getDate() - 30);
          break;
        case "weekly":
          // 過去12週
          startDate = new Date(now);
          startDate.setDate(startDate.getDate() - 84);
          break;
        case "monthly":
        default:
          // 過去12ヶ月
          startDate = new Date(now);
          startDate.setMonth(startDate.getMonth() - 12);
          break;
      }
    }

    // 売上データを取得
    const visits = await prisma.visit.findMany({
      where: {
        customer: { userId: user.id },
        visitDate: {
          gte: startDate,
          lte: endDate,
        },
      },
      select: {
        visitDate: true,
        amount: true,
        menuName: true,
      },
      orderBy: { visitDate: "asc" },
    });

    // 期間別集計
    const salesByPeriod: Map<string, { amount: number; count: number }> = new Map();

    visits.forEach((visit) => {
      let key: string;
      const date = new Date(visit.visitDate);

      switch (period) {
        case "daily":
          key = date.toISOString().split("T")[0];
          break;
        case "weekly":
          // 週の開始日（日曜日）を取得
          const weekStart = new Date(date);
          weekStart.setDate(date.getDate() - date.getDay());
          key = weekStart.toISOString().split("T")[0];
          break;
        case "monthly":
        default:
          key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
          break;
      }

      const existing = salesByPeriod.get(key) || { amount: 0, count: 0 };
      salesByPeriod.set(key, {
        amount: existing.amount + visit.amount,
        count: existing.count + 1,
      });
    });

    const salesData: SalesData[] = Array.from(salesByPeriod.entries())
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([date, data]) => ({
        date: formatDateLabel(date, period),
        amount: data.amount,
        count: data.count,
      }));

    // メニュー別集計
    const menuStats: Map<string, { count: number; totalAmount: number }> = new Map();

    visits.forEach((visit) => {
      const existing = menuStats.get(visit.menuName) || { count: 0, totalAmount: 0 };
      menuStats.set(visit.menuName, {
        count: existing.count + 1,
        totalAmount: existing.totalAmount + visit.amount,
      });
    });

    const menuAnalysis: MenuStats[] = Array.from(menuStats.entries())
      .map(([menuName, data]) => ({
        menuName,
        count: data.count,
        totalAmount: data.totalAmount,
        averageAmount: Math.round(data.totalAmount / data.count),
      }))
      .sort((a, b) => b.totalAmount - a.totalAmount);

    // サマリー統計
    const totalAmount = visits.reduce((sum, v) => sum + v.amount, 0);
    const totalCount = visits.length;
    const averageAmount = totalCount > 0 ? Math.round(totalAmount / totalCount) : 0;

    // 前期比較
    const previousPeriodStart = new Date(startDate);
    const previousPeriodEnd = new Date(startDate);
    const periodDuration = endDate.getTime() - startDate.getTime();
    previousPeriodStart.setTime(startDate.getTime() - periodDuration);

    const previousVisits = await prisma.visit.aggregate({
      _sum: { amount: true },
      _count: true,
      where: {
        customer: { userId: user.id },
        visitDate: {
          gte: previousPeriodStart,
          lt: startDate,
        },
      },
    });

    const previousAmount = previousVisits._sum.amount || 0;
    const growthRate = previousAmount > 0
      ? Math.round(((totalAmount - previousAmount) / previousAmount) * 100)
      : 0;

    return NextResponse.json({
      salesData,
      menuAnalysis,
      summary: {
        totalAmount,
        totalCount,
        averageAmount,
        growthRate,
        startDate: startDate.toISOString(),
        endDate: endDate.toISOString(),
      },
    });
  } catch (error) {
    console.error("Failed to fetch sales analytics:", error);
    return NextResponse.json({ error: "売上データの取得に失敗しました" }, { status: 500 });
  }
}

function formatDateLabel(dateStr: string, period: string): string {
  if (period === "monthly") {
    const [year, month] = dateStr.split("-");
    return `${month}月`;
  } else if (period === "weekly") {
    const date = new Date(dateStr);
    const month = date.getMonth() + 1;
    const day = date.getDate();
    return `${month}/${day}〜`;
  } else {
    const date = new Date(dateStr);
    const month = date.getMonth() + 1;
    const day = date.getDate();
    return `${month}/${day}`;
  }
}
