import { NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/db";
import { menuUpdateSchema } from "@/lib/validations/menu";
import { unauthorized, notFound, badRequest, success, handleApiError } from "@/lib/api-utils";

// メニュー詳細取得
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

    const menu = await prisma.menu.findFirst({
      where: { id, userId: user.id },
    });

    if (!menu) {
      return notFound("メニューが見つかりません");
    }

    return success({ menu });
  } catch (error) {
    return handleApiError(error, "メニューの取得に失敗しました");
  }
}

// メニュー更新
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

    // メニューの所有権確認
    const existingMenu = await prisma.menu.findFirst({
      where: { id, userId: user.id },
    });

    if (!existingMenu) {
      return notFound("メニューが見つかりません");
    }

    const body = await request.json();
    const result = menuUpdateSchema.safeParse(body);

    if (!result.success) {
      return badRequest(result.error.issues[0].message);
    }

    // 名前変更時、同名メニューの存在チェック
    if (result.data.name && result.data.name !== existingMenu.name) {
      const duplicateMenu = await prisma.menu.findUnique({
        where: {
          userId_name: {
            userId: user.id,
            name: result.data.name,
          },
        },
      });

      if (duplicateMenu) {
        return badRequest("同じ名前のメニューが既に存在します");
      }
    }

    const updateData: Record<string, unknown> = {};
    if (result.data.name !== undefined) updateData.name = result.data.name;
    if (result.data.price !== undefined) updateData.price = result.data.price;
    if (result.data.duration !== undefined) updateData.duration = result.data.duration;
    if (result.data.description !== undefined) updateData.description = result.data.description;
    if (result.data.isActive !== undefined) updateData.isActive = result.data.isActive;
    if (result.data.displayOrder !== undefined) updateData.displayOrder = result.data.displayOrder;

    const menu = await prisma.menu.update({
      where: { id },
      data: updateData,
    });

    return success({ menu });
  } catch (error) {
    return handleApiError(error, "メニューの更新に失敗しました");
  }
}

// メニュー削除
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

    // メニューの所有権確認
    const menu = await prisma.menu.findFirst({
      where: { id, userId: user.id },
    });

    if (!menu) {
      return notFound("メニューが見つかりません");
    }

    await prisma.menu.delete({
      where: { id },
    });

    return success({ success: true });
  } catch (error) {
    return handleApiError(error, "メニューの削除に失敗しました");
  }
}
