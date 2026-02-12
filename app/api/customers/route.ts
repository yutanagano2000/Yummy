import { NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/db";
import { customerSchema } from "@/lib/validations/customer";
import { unauthorized, badRequest, success, created, handleApiError } from "@/lib/api-utils";

// 顧客一覧取得
export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return unauthorized();
    }

    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search") || "";
    const tagIds = searchParams.get("tags")?.split(",").filter(Boolean) || [];
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "20");
    const skip = (page - 1) * limit;

    interface WhereClause {
      userId: string;
      OR?: Array<{ name?: { contains: string; mode: "insensitive" }; nameKana?: { contains: string; mode: "insensitive" }; phone?: { contains: string } }>;
      tags?: { some: { tagId: { in: string[] } } };
    }

    const where: WhereClause = {
      userId: user.id,
      ...(search && {
        OR: [
          { name: { contains: search, mode: "insensitive" as const } },
          { nameKana: { contains: search, mode: "insensitive" as const } },
          { phone: { contains: search } },
        ],
      }),
      ...(tagIds.length > 0 && {
        tags: {
          some: {
            tagId: { in: tagIds },
          },
        },
      }),
    };

    const [customers, total] = await Promise.all([
      prisma.customer.findMany({
        where,
        include: {
          visits: {
            orderBy: { visitDate: "desc" },
            take: 1,
          },
          tags: {
            include: {
              tag: true,
            },
          },
          _count: {
            select: { visits: true },
          },
        },
        orderBy: { updatedAt: "desc" },
        skip,
        take: limit,
      }),
      prisma.customer.count({ where }),
    ]);

    // タグ情報を整形
    const customersWithTags = customers.map((customer) => ({
      ...customer,
      tags: customer.tags.map((ct) => ct.tag),
    }));

    return success({
      customers: customersWithTags,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    return handleApiError(error, "顧客一覧の取得に失敗しました");
  }
}

// 顧客作成
export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return unauthorized();
    }

    const body = await request.json();
    const result = customerSchema.safeParse(body);

    if (!result.success) {
      return badRequest(result.error.issues[0].message);
    }

    const customer = await prisma.customer.create({
      data: {
        userId: user.id,
        name: result.data.name,
        nameKana: result.data.nameKana || null,
        phone: result.data.phone || null,
        email: result.data.email || null,
        birthDate: result.data.birthDate ? new Date(result.data.birthDate) : null,
        memo: result.data.memo || null,
      },
    });

    return created({ customer });
  } catch (error) {
    return handleApiError(error, "顧客の作成に失敗しました");
  }
}
