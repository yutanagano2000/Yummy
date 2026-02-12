import { NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/db";
import { appointmentUpdateSchema } from "@/lib/validations/appointment";
import { unauthorized, notFound, badRequest, success, handleApiError } from "@/lib/api-utils";

// 予約詳細取得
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

    const appointment = await prisma.appointment.findFirst({
      where: { id, userId: user.id },
      include: {
        customer: {
          select: {
            id: true,
            name: true,
            nameKana: true,
            phone: true,
            email: true,
          },
        },
      },
    });

    if (!appointment) {
      return notFound("予約が見つかりません");
    }

    return success({ appointment });
  } catch (error) {
    return handleApiError(error, "予約の取得に失敗しました");
  }
}

// 予約更新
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

    // 予約の所有権確認
    const existingAppointment = await prisma.appointment.findFirst({
      where: { id, userId: user.id },
    });

    if (!existingAppointment) {
      return notFound("予約が見つかりません");
    }

    const body = await request.json();
    const result = appointmentUpdateSchema.safeParse(body);

    if (!result.success) {
      return badRequest(result.error.issues[0].message);
    }

    // 顧客IDが変更される場合、所有権確認
    if (result.data.customerId) {
      const customer = await prisma.customer.findFirst({
        where: { id: result.data.customerId, userId: user.id },
      });
      if (!customer) {
        return notFound("顧客が見つかりません");
      }
    }

    const updateData: Record<string, unknown> = {};
    if (result.data.customerId !== undefined) updateData.customerId = result.data.customerId;
    if (result.data.customerName !== undefined) updateData.customerName = result.data.customerName;
    if (result.data.startTime) updateData.startTime = new Date(result.data.startTime);
    if (result.data.endTime !== undefined) {
      updateData.endTime = result.data.endTime ? new Date(result.data.endTime) : null;
    }
    if (result.data.menuName) updateData.menuName = result.data.menuName;
    if (result.data.memo !== undefined) updateData.memo = result.data.memo;
    if (result.data.status) updateData.status = result.data.status;

    const appointment = await prisma.appointment.update({
      where: { id },
      data: updateData,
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

    return success({ appointment });
  } catch (error) {
    return handleApiError(error, "予約の更新に失敗しました");
  }
}

// 予約削除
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

    // 予約の所有権確認
    const appointment = await prisma.appointment.findFirst({
      where: { id, userId: user.id },
    });

    if (!appointment) {
      return notFound("予約が見つかりません");
    }

    await prisma.appointment.delete({
      where: { id },
    });

    return success({ success: true });
  } catch (error) {
    return handleApiError(error, "予約の削除に失敗しました");
  }
}
