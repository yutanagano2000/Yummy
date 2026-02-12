import { NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/db";
import { menuSchema } from "@/lib/validations/menu";
import { unauthorized, badRequest, success, created, handleApiError } from "@/lib/api-utils";

// メニュー一覧取得
export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return unauthorized();
    }

    const { searchParams } = new URL(request.url);
    const activeOnly = searchParams.get("activeOnly") === "true";

    const where: { userId: string; isActive?: boolean } = {
      userId: user.id,
    };

    if (activeOnly) {
      where.isActive = true;
    }

    const menus = await prisma.menu.findMany({
      where,
      orderBy: [
        { displayOrder: "asc" },
        { name: "asc" },
      ],
    });

    return success({ menus });
  } catch (error) {
    return handleApiError(error, "メニュー一覧の取得に失敗しました");
  }
}

// メニュー作成
export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return unauthorized();
    }

    const body = await request.json();
    const result = menuSchema.safeParse(body);

    if (!result.success) {
      return badRequest(result.error.issues[0].message);
    }

    // 同名メニューの存在チェック
    const existingMenu = await prisma.menu.findUnique({
      where: {
        userId_name: {
          userId: user.id,
          name: result.data.name,
        },
      },
    });

    if (existingMenu) {
      return badRequest("同じ名前のメニューが既に存在します");
    }

    const menu = await prisma.menu.create({
      data: {
        userId: user.id,
        name: result.data.name,
        price: result.data.price,
        duration: result.data.duration,
        description: result.data.description || null,
        isActive: result.data.isActive,
        displayOrder: result.data.displayOrder,
      },
    });

    return created({ menu });
  } catch (error) {
    return handleApiError(error, "メニューの作成に失敗しました");
  }
}
