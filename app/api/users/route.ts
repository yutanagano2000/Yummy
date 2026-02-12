import { NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/db";
import { userUpdateSchema } from "@/lib/validations/user";
import { unauthorized, notFound, badRequest, success, handleApiError } from "@/lib/api-utils";

export async function GET() {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return unauthorized();
    }

    const dbUser = await prisma.user.findUnique({
      where: { id: user.id },
      select: {
        id: true,
        email: true,
        name: true,
        salonName: true,
        monthlyTarget: true,
        createdAt: true,
      },
    });

    if (!dbUser) {
      return notFound("ユーザーが見つかりません");
    }

    return success({ user: dbUser });
  } catch (error) {
    return handleApiError(error, "ユーザー情報の取得に失敗しました");
  }
}

export async function PUT(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return unauthorized();
    }

    const body = await request.json();
    const result = userUpdateSchema.safeParse(body);

    if (!result.success) {
      return badRequest(result.error.issues[0].message);
    }

    const updatedUser = await prisma.user.update({
      where: { id: user.id },
      data: {
        ...(result.data.name !== undefined && { name: result.data.name }),
        ...(result.data.salonName !== undefined && { salonName: result.data.salonName }),
        ...(result.data.monthlyTarget !== undefined && { monthlyTarget: result.data.monthlyTarget }),
      },
      select: {
        id: true,
        email: true,
        name: true,
        salonName: true,
        monthlyTarget: true,
        createdAt: true,
      },
    });

    return success({ user: updatedUser });
  } catch (error) {
    return handleApiError(error, "ユーザー情報の更新に失敗しました");
  }
}
