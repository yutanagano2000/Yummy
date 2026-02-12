import { NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/db";
import { visitSchema, visitUpdateSchema } from "@/lib/validations/customer";
import { unauthorized, notFound, badRequest, success, created, handleApiError } from "@/lib/api-utils";

// 来店記録作成
export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return unauthorized();
    }

    const body = await request.json();
    const result = visitSchema.safeParse(body);

    if (!result.success) {
      return badRequest(result.error.issues[0].message);
    }

    // 顧客の所有権確認
    const customer = await prisma.customer.findFirst({
      where: {
        id: result.data.customerId,
        userId: user.id,
      },
    });

    if (!customer) {
      return notFound("顧客が見つかりません");
    }

    const visit = await prisma.visit.create({
      data: {
        customerId: result.data.customerId,
        visitDate: new Date(result.data.visitDate),
        menuName: result.data.menuName,
        amount: result.data.amount,
        memo: result.data.memo || null,
      },
    });

    return created({ visit });
  } catch (error) {
    return handleApiError(error, "来店記録の作成に失敗しました");
  }
}

// 来店記録更新
export async function PUT(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return unauthorized();
    }

    const { searchParams } = new URL(request.url);
    const visitId = searchParams.get("id");

    if (!visitId) {
      return badRequest("来店記録IDが必要です");
    }

    // 来店記録と顧客の所有権確認
    const existingVisit = await prisma.visit.findFirst({
      where: { id: visitId },
      include: { customer: true },
    });

    if (!existingVisit || existingVisit.customer.userId !== user.id) {
      return notFound("来店記録が見つかりません");
    }

    const body = await request.json();
    const result = visitUpdateSchema.safeParse(body);

    if (!result.success) {
      return badRequest(result.error.issues[0].message);
    }

    const visit = await prisma.visit.update({
      where: { id: visitId },
      data: {
        ...(result.data.visitDate && { visitDate: new Date(result.data.visitDate) }),
        ...(result.data.menuName && { menuName: result.data.menuName }),
        ...(result.data.amount !== undefined && { amount: result.data.amount }),
        ...(result.data.memo !== undefined && { memo: result.data.memo }),
      },
    });

    return success({ visit });
  } catch (error) {
    return handleApiError(error, "来店記録の更新に失敗しました");
  }
}

// 来店記録削除
export async function DELETE(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return unauthorized();
    }

    const { searchParams } = new URL(request.url);
    const visitId = searchParams.get("id");

    if (!visitId) {
      return badRequest("来店記録IDが必要です");
    }

    // 来店記録と顧客の所有権確認
    const visit = await prisma.visit.findFirst({
      where: { id: visitId },
      include: { customer: true },
    });

    if (!visit || visit.customer.userId !== user.id) {
      return notFound("来店記録が見つかりません");
    }

    await prisma.visit.delete({ where: { id: visitId } });

    return success({ success: true });
  } catch (error) {
    return handleApiError(error, "来店記録の削除に失敗しました");
  }
}
