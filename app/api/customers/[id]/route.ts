import { NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/db";
import { customerSchema } from "@/lib/validations/customer";
import { unauthorized, notFound, badRequest, success, handleApiError } from "@/lib/api-utils";

// 顧客詳細取得
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return unauthorized();
    }

    const customer = await prisma.customer.findFirst({
      where: {
        id,
        userId: user.id,
      },
      include: {
        visits: {
          orderBy: { visitDate: "desc" },
        },
      },
    });

    if (!customer) {
      return notFound("顧客が見つかりません");
    }

    return success({ customer });
  } catch (error) {
    return handleApiError(error, "顧客の取得に失敗しました");
  }
}

// 顧客更新
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return unauthorized();
    }

    // 所有権確認
    const existing = await prisma.customer.findFirst({
      where: { id, userId: user.id },
    });

    if (!existing) {
      return notFound("顧客が見つかりません");
    }

    const body = await request.json();
    const result = customerSchema.safeParse(body);

    if (!result.success) {
      return badRequest(result.error.issues[0].message);
    }

    const customer = await prisma.customer.update({
      where: { id },
      data: {
        name: result.data.name,
        nameKana: result.data.nameKana || null,
        phone: result.data.phone || null,
        email: result.data.email || null,
        birthDate: result.data.birthDate ? new Date(result.data.birthDate) : null,
        memo: result.data.memo || null,
      },
    });

    return success({ customer });
  } catch (error) {
    return handleApiError(error, "顧客の更新に失敗しました");
  }
}

// 顧客削除
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return unauthorized();
    }

    // 所有権確認
    const existing = await prisma.customer.findFirst({
      where: { id, userId: user.id },
    });

    if (!existing) {
      return notFound("顧客が見つかりません");
    }

    await prisma.customer.delete({ where: { id } });

    return success({ success: true });
  } catch (error) {
    return handleApiError(error, "顧客の削除に失敗しました");
  }
}
