import { NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/db";
import { journalSchema } from "@/lib/validations/journal";
import { unauthorized, badRequest, success, created, handleApiError } from "@/lib/api-utils";

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return unauthorized();
    }

    const { searchParams } = new URL(request.url);
    const dateParam = searchParams.get("date");

    let startDate: Date;
    let endDate: Date;

    if (dateParam) {
      startDate = new Date(dateParam);
      startDate.setHours(0, 0, 0, 0);
      endDate = new Date(dateParam);
      endDate.setHours(23, 59, 59, 999);
    } else {
      startDate = new Date();
      startDate.setHours(0, 0, 0, 0);
      endDate = new Date();
      endDate.setHours(23, 59, 59, 999);
    }

    const journals = await prisma.journal.findMany({
      where: {
        userId: user.id,
        createdAt: {
          gte: startDate,
          lte: endDate,
        },
      },
      orderBy: { createdAt: "asc" },
    });

    return success({ journals });
  } catch (error) {
    return handleApiError(error, "ジャーナルの取得に失敗しました");
  }
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return unauthorized();
    }

    // ユーザーが存在しなければ作成
    await prisma.user.upsert({
      where: { id: user.id },
      update: {},
      create: {
        id: user.id,
        email: user.email || "",
        name: user.user_metadata?.name || user.email?.split("@")[0] || "ユーザー",
        salonName: user.user_metadata?.salon_name || null,
      },
    });

    const body = await request.json();
    const result = journalSchema.safeParse(body);

    if (!result.success) {
      return badRequest(result.error.issues[0].message);
    }

    const journal = await prisma.journal.create({
      data: {
        userId: user.id,
        content: result.data.content,
        type: result.data.type || "text",
      },
    });

    return created({ journal });
  } catch (error) {
    return handleApiError(error, "ジャーナルの作成に失敗しました");
  }
}
