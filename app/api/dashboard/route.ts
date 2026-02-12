import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/db";
import { unauthorized, success, handleApiError } from "@/lib/api-utils";

interface LoyalCustomer {
  name: string;
  amount: number;
  decile: number;
}

interface RevisitCustomer {
  name: string;
  daysElapsed: number;
  cycle: number;
}

interface RecentCustomer {
  name: string;
  lastVisitDate: string;
}

interface CustomerWithSales {
  id: string;
  name: string;
  visits: { amount: number }[];
}

interface CustomerWithVisitDates {
  id: string;
  name: string;
  visits: { visitDate: Date }[];
}

export async function GET() {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return unauthorized();
    }

    // ユーザー情報を取得（存在しなければ作成）
    const dbUser = await prisma.user.upsert({
      where: { id: user.id },
      update: {},
      create: {
        id: user.id,
        email: user.email || "",
        name: user.user_metadata?.name || user.email?.split("@")[0] || "ユーザー",
        salonName: user.user_metadata?.salon_name || null,
      },
    });

    const monthlyTarget = dbUser?.monthlyTarget || 0;

    // 今月の売上を計算
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);

    const monthlySalesResult = await prisma.visit.aggregate({
      _sum: { amount: true },
      where: {
        customer: { userId: user.id },
        visitDate: {
          gte: startOfMonth,
          lte: endOfMonth,
        },
      },
    });

    const currentSales = monthlySalesResult._sum.amount || 0;
    const progress = monthlyTarget > 0 ? (currentSales / monthlyTarget) * 100 : 0;

    // ロイヤル顧客（累計売上TOP3 + デシル計算）
    const customersWithTotalSales = await prisma.customer.findMany({
      where: { userId: user.id },
      include: {
        visits: {
          select: { amount: true },
        },
      },
    });

    const customerSales = (customersWithTotalSales as CustomerWithSales[]).map((customer) => ({
      id: customer.id,
      name: customer.name,
      totalAmount: customer.visits.reduce((sum, visit) => sum + visit.amount, 0),
    }));

    // 売上でソートしてデシル計算
    customerSales.sort((a, b) => b.totalAmount - a.totalAmount);
    const totalCustomers = customerSales.length;

    const loyalCustomers: LoyalCustomer[] = customerSales.slice(0, 3).map((customer, index) => {
      const percentile = totalCustomers > 0 ? ((index + 1) / totalCustomers) * 100 : 100;
      const decile = Math.min(Math.ceil(percentile / 10), 10);
      return {
        name: customer.name,
        amount: customer.totalAmount,
        decile,
      };
    });

    // 再訪顧客（来店サイクル超過顧客）
    const customersWithVisitsData = await prisma.customer.findMany({
      where: { userId: user.id },
      include: {
        visits: {
          orderBy: { visitDate: "desc" },
          select: { visitDate: true },
        },
      },
    });

    const revisitCustomers: RevisitCustomer[] = [];

    for (const customer of customersWithVisitsData as CustomerWithVisitDates[]) {
      if (customer.visits.length < 2) continue;

      // 平均来店間隔を計算
      const visitDates = customer.visits.map((v) => v.visitDate.getTime());
      let totalInterval = 0;
      for (let i = 0; i < visitDates.length - 1; i++) {
        totalInterval += visitDates[i] - visitDates[i + 1];
      }
      const avgCycle = Math.round(totalInterval / (visitDates.length - 1) / (1000 * 60 * 60 * 24));

      // 最終来店からの経過日数
      const lastVisit = customer.visits[0].visitDate;
      const daysElapsed = Math.round((now.getTime() - lastVisit.getTime()) / (1000 * 60 * 60 * 24));

      // サイクル超過の場合のみ追加
      if (daysElapsed > avgCycle * 0.8) {
        revisitCustomers.push({
          name: customer.name,
          daysElapsed,
          cycle: avgCycle,
        });
      }
    }

    // 経過日数でソートして上位3件
    revisitCustomers.sort((a, b) => b.daysElapsed - a.daysElapsed);
    const topRevisitCustomers = revisitCustomers.slice(0, 3);

    // 最近の顧客（直近来店した顧客TOP3）
    const recentVisits = await prisma.visit.findMany({
      where: {
        customer: { userId: user.id },
      },
      orderBy: { visitDate: "desc" },
      take: 10,
      include: {
        customer: {
          select: { name: true },
        },
      },
    });

    // 重複を除いて上位3件
    const seenCustomers = new Set<string>();
    const recentCustomers: RecentCustomer[] = [];

    for (const visit of recentVisits) {
      if (!seenCustomers.has(visit.customer.name) && recentCustomers.length < 3) {
        seenCustomers.add(visit.customer.name);
        recentCustomers.push({
          name: visit.customer.name,
          lastVisitDate: visit.visitDate.toISOString(),
        });
      }
    }

    return success({
      salesTarget: {
        current: currentSales,
        target: monthlyTarget,
        progress: Math.round(progress * 100) / 100,
      },
      loyalCustomers,
      revisitCustomers: topRevisitCustomers,
      recentCustomers,
    });
  } catch (error) {
    return handleApiError(error, "ダッシュボードデータの取得に失敗しました");
  }
}
