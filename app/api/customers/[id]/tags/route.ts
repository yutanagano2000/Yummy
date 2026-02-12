import { NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/db";
import { unauthorized, notFound, badRequest, success, created, handleApiError } from "@/lib/api-utils";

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

    // 顧客の所有権確認
    const customer = await prisma.customer.findFirst({
      where: { id, userId: user.id },
    });

    if (!customer) {
      return notFound("顧客が見つかりません");
    }

    const customerTags = await prisma.customerTag.findMany({
      where: { customerId: id },
      include: { tag: true },
    });

    const tags = customerTags.map((ct) => ct.tag);

    return success({ tags });
  } catch (error) {
    return handleApiError(error, "タグの取得に失敗しました");
  }
}

export async function POST(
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

    // 顧客の所有権確認
    const customer = await prisma.customer.findFirst({
      where: { id, userId: user.id },
    });

    if (!customer) {
      return notFound("顧客が見つかりません");
    }

    const body = await request.json();
    const { tagId } = body;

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

    // 既に付けられているか確認
    const existingTag = await prisma.customerTag.findUnique({
      where: {
        customerId_tagId: {
          customerId: id,
          tagId,
        },
      },
    });

    if (existingTag) {
      return badRequest("このタグは既に付けられています");
    }

    const customerTag = await prisma.customerTag.create({
      data: {
        customerId: id,
        tagId,
      },
      include: { tag: true },
    });

    return created({ tag: customerTag.tag });
  } catch (error) {
    return handleApiError(error, "タグの追加に失敗しました");
  }
}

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

    const { searchParams } = new URL(request.url);
    const tagId = searchParams.get("tagId");

    if (!tagId) {
      return badRequest("タグIDが必要です");
    }

    // 顧客の所有権確認
    const customer = await prisma.customer.findFirst({
      where: { id, userId: user.id },
    });

    if (!customer) {
      return notFound("顧客が見つかりません");
    }

    await prisma.customerTag.delete({
      where: {
        customerId_tagId: {
          customerId: id,
          tagId,
        },
      },
    });

    return success({ success: true });
  } catch (error) {
    return handleApiError(error, "タグの削除に失敗しました");
  }
}
