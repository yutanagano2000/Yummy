import { NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/db";
import { z } from "zod";
import { unauthorized, notFound, badRequest, success, created, handleApiError } from "@/lib/api-utils";

const tagSchema = z.object({
  name: z.string().min(1, "タグ名を入力してください").max(20, "タグ名は20文字以内です"),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/, "有効な色コードを入力してください").optional(),
});

export async function GET() {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return unauthorized();
    }

    const tags = await prisma.tag.findMany({
      where: { userId: user.id },
      include: {
        _count: {
          select: { customers: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return success({ tags });
  } catch (error) {
    return handleApiError(error, "タグの取得に失敗しました");
  }
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return unauthorized();
    }

    const body = await request.json();
    const result = tagSchema.safeParse(body);

    if (!result.success) {
      return badRequest(result.error.issues[0].message);
    }

    // 同名タグが存在するか確認
    const existingTag = await prisma.tag.findUnique({
      where: {
        userId_name: {
          userId: user.id,
          name: result.data.name,
        },
      },
    });

    if (existingTag) {
      return badRequest("同じ名前のタグが既に存在します");
    }

    const tag = await prisma.tag.create({
      data: {
        userId: user.id,
        name: result.data.name,
        color: result.data.color || "#f8a5c2",
      },
    });

    return created({ tag });
  } catch (error) {
    return handleApiError(error, "タグの作成に失敗しました");
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return unauthorized();
    }

    const { searchParams } = new URL(request.url);
    const tagId = searchParams.get("id");

    if (!tagId) {
      return badRequest("タグIDが必要です");
    }

    // タグの所有権確認
    const tag = await prisma.tag.findFirst({
      where: { id: tagId, userId: user.id },
    });

    if (!tag) {
      return notFound("タグが見つかりません");
    }

    await prisma.tag.delete({ where: { id: tagId } });

    return success({ success: true });
  } catch (error) {
    return handleApiError(error, "タグの削除に失敗しました");
  }
}
