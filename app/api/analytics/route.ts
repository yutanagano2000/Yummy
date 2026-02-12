import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/db";
import { unauthorized, success, handleApiError } from "@/lib/api-utils";

interface MonthlySales {
  month: string;
  amount: number;
}

interface DecileData {
  decile: number;
  customerCount: number;
  totalAmount: number;
}

export async function GET() {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return unauthorized();
    }

    // 過去12ヶ月の売上推移
    const now = new Date();
    const monthlySales: MonthlySales[] = [];

    for (let i = 11; i >= 0; i--) {
      const startDate = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const endDate = new Date(now.getFullYear(), now.getMonth() - i + 1, 0, 23, 59, 59, 999);

      const salesResult = await prisma.visit.aggregate({
        _sum: { amount: true },
        where: {
          customer: { userId: user.id },
          visitDate: {
            gte: startDate,
            lte: endDate,
          },
        },
      });

      monthlySales.push({
        month: startDate.toLocaleDateString("ja-JP", { month: "short" }),
        amount: salesResult._sum.amount || 0,
      });
    }

    // デシル分析
    const customers = await prisma.customer.findMany({
      where: { userId: user.id },
      include: {
        visits: {
          select: { amount: true },
        },
      },
    });

    interface CustomerWithTotal {
      id: string;
      name: string;
      totalAmount: number;
    }

    const customerTotals: CustomerWithTotal[] = customers.map((c) => ({
      id: c.id,
      name: c.name,
      totalAmount: c.visits.reduce((sum, v) => sum + v.amount, 0),
    }));

    customerTotals.sort((a, b) => b.totalAmount - a.totalAmount);

    const decileAnalysis: DecileData[] = [];
    const totalCustomers = customerTotals.length;

    if (totalCustomers > 0) {
      for (let d = 1; d <= 10; d++) {
        const startIdx = Math.floor(((d - 1) / 10) * totalCustomers);
        const endIdx = Math.floor((d / 10) * totalCustomers);
        const decileCustomers = customerTotals.slice(startIdx, endIdx);

        decileAnalysis.push({
          decile: d,
          customerCount: decileCustomers.length,
          totalAmount: decileCustomers.reduce((sum, c) => sum + c.totalAmount, 0),
        });
      }
    }

    // リピート率計算
    const customersWithMultipleVisits = await prisma.customer.count({
      where: {
        userId: user.id,
        visits: {
          some: {},
        },
      },
    });

    const customersWithRepeatVisits = await prisma.customer.findMany({
      where: {
        userId: user.id,
      },
      include: {
        _count: {
          select: { visits: true },
        },
      },
    });

    const repeatCustomers = customersWithRepeatVisits.filter((c) => c._count.visits >= 2).length;
    const repeatRate = customersWithMultipleVisits > 0
      ? Math.round((repeatCustomers / customersWithMultipleVisits) * 100)
      : 0;

    // 顧客統計
    const totalCustomerCount = await prisma.customer.count({
      where: { userId: user.id },
    });

    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const newCustomersThisMonth = await prisma.customer.count({
      where: {
        userId: user.id,
        createdAt: {
          gte: startOfMonth,
        },
      },
    });

    // 総売上
    const totalSalesResult = await prisma.visit.aggregate({
      _sum: { amount: true },
      where: {
        customer: { userId: user.id },
      },
    });

    // 平均客単価
    const visitCount = await prisma.visit.count({
      where: {
        customer: { userId: user.id },
      },
    });

    const averageSpend = visitCount > 0
      ? Math.round((totalSalesResult._sum.amount || 0) / visitCount)
      : 0;

    return success({
      monthlySales,
      decileAnalysis,
      repeatRate,
      customerStats: {
        total: totalCustomerCount,
        newThisMonth: newCustomersThisMonth,
      },
      totalSales: totalSalesResult._sum.amount || 0,
      averageSpend,
      totalVisits: visitCount,
    });
  } catch (error) {
    return handleApiError(error, "分析データの取得に失敗しました");
  }
}
