import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/db";
import { unauthorized, handleApiError } from "@/lib/api-utils";

export async function GET() {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return unauthorized();
    }

    const customers = await prisma.customer.findMany({
      where: { userId: user.id },
      include: {
        visits: {
          orderBy: { visitDate: "desc" },
        },
        tags: {
          include: { tag: true },
        },
      },
      orderBy: { name: "asc" },
    });

    // CSV形式に変換
    const headers = [
      "名前",
      "フリガナ",
      "電話番号",
      "メールアドレス",
      "生年月日",
      "メモ",
      "来店回数",
      "累計売上",
      "最終来店日",
      "タグ",
      "登録日",
    ];

    const rows = customers.map((customer) => {
      const totalAmount = customer.visits.reduce((sum, v) => sum + v.amount, 0);
      const lastVisitDate = customer.visits[0]?.visitDate;
      const tags = customer.tags.map((t) => t.tag.name).join(";");

      return [
        customer.name,
        customer.nameKana || "",
        customer.phone || "",
        customer.email || "",
        customer.birthDate ? customer.birthDate.toISOString().split("T")[0] : "",
        customer.memo?.replace(/[\r\n]/g, " ") || "",
        customer.visits.length.toString(),
        totalAmount.toString(),
        lastVisitDate ? lastVisitDate.toISOString().split("T")[0] : "",
        tags,
        customer.createdAt.toISOString().split("T")[0],
      ];
    });

    // CSV文字列を生成（BOM付きUTF-8でExcel対応）
    const csvContent = [headers, ...rows]
      .map((row) =>
        row
          .map((cell) => {
            // セル内にカンマやダブルクォートがあればエスケープ
            if (cell.includes(",") || cell.includes('"') || cell.includes("\n")) {
              return `"${cell.replace(/"/g, '""')}"`;
            }
            return cell;
          })
          .join(",")
      )
      .join("\r\n");

    const bom = "\uFEFF";
    const csvWithBom = bom + csvContent;

    return new NextResponse(csvWithBom, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="customers_${new Date().toISOString().split("T")[0]}.csv"`,
      },
    });
  } catch (error) {
    return handleApiError(error, "エクスポートに失敗しました");
  }
}
