import { NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/db";
import { appointmentSchema } from "@/lib/validations/appointment";
import { unauthorized, notFound, badRequest, success, created, handleApiError } from "@/lib/api-utils";

// 予約一覧取得
export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return unauthorized();
    }

    const { searchParams } = new URL(request.url);
    const date = searchParams.get("date"); // YYYY-MM-DD
    const startDate = searchParams.get("startDate");
    const endDate = searchParams.get("endDate");
    const status = searchParams.get("status");

    interface WhereClause {
      userId: string;
      startTime?: { gte?: Date; lte?: Date };
      status?: string;
    }

    const where: WhereClause = {
      userId: user.id,
    };

    // 特定日の予約
    if (date) {
      const targetDate = new Date(date);
      const nextDate = new Date(date);
      nextDate.setDate(nextDate.getDate() + 1);
      where.startTime = {
        gte: targetDate,
        lte: nextDate,
      };
    }

    // 日付範囲での絞り込み
    if (startDate && endDate) {
      where.startTime = {
        gte: new Date(startDate),
        lte: new Date(endDate),
      };
    }

    // ステータスでの絞り込み
    if (status) {
      where.status = status;
    }

    const appointments = await prisma.appointment.findMany({
      where,
      include: {
        customer: {
          select: {
            id: true,
            name: true,
            nameKana: true,
            phone: true,
          },
        },
      },
      orderBy: { startTime: "asc" },
    });

    return success({ appointments });
  } catch (error) {
    return handleApiError(error, "予約一覧の取得に失敗しました");
  }
}

// 予約作成
export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return unauthorized();
    }

    const body = await request.json();
    const result = appointmentSchema.safeParse(body);

    if (!result.success) {
      return badRequest(result.error.issues[0].message);
    }

    // 顧客IDが指定されている場合、所有権確認
    if (result.data.customerId) {
      const customer = await prisma.customer.findFirst({
        where: { id: result.data.customerId, userId: user.id },
      });
      if (!customer) {
        return notFound("顧客が見つかりません");
      }
    }

    const appointment = await prisma.appointment.create({
      data: {
        userId: user.id,
        customerId: result.data.customerId || null,
        customerName: result.data.customerName || null,
        startTime: new Date(result.data.startTime),
        endTime: result.data.endTime ? new Date(result.data.endTime) : null,
        menuName: result.data.menuName,
        memo: result.data.memo || null,
        status: result.data.status || "scheduled",
      },
      include: {
        customer: {
          select: {
            id: true,
            name: true,
            nameKana: true,
            phone: true,
          },
        },
      },
    });

    return created({ appointment });
  } catch (error) {
    return handleApiError(error, "予約の作成に失敗しました");
  }
}
